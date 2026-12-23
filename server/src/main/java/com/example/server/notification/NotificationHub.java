package com.example.server.notification;

import com.example.server.common.ApiException;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.context.event.ContextClosedEvent;
import org.springframework.context.event.EventListener;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

/**
 * 열려 있는 알림 연결. EventSource는 Authorization 헤더를 보낼 수 없어, 로그인한 요청으로 받은 일회용 티켓으로 연결한다.
 * 연결을 메모리에 두므로 서버 한 대에서만 동작한다.
 */
@Component
class NotificationHub {

    private static final Duration TICKET_LIFETIME = Duration.ofSeconds(30);
    /** 잠금이나 권한 변경이 반영되도록 연결을 주기적으로 끊어 다시 확인한다 */
    private static final Duration CONNECTION_LIFETIME = Duration.ofMinutes(15);

    private record Ticket(Long accountId, Instant expiresAt) {
    }

    private record Payload(String type, String approvalId, String number, String title) {
    }

    private final Map<String, Ticket> tickets = new ConcurrentHashMap<>();
    private final Map<Long, List<SseEmitter>> connections = new ConcurrentHashMap<>();

    String issueTicket(Long accountId) {
        tickets.values().removeIf(ticket -> ticket.expiresAt().isBefore(Instant.now()));
        String value = UUID.randomUUID().toString();
        tickets.put(value, new Ticket(accountId, Instant.now().plus(TICKET_LIFETIME)));
        return value;
    }

    /** 티켓은 한 번만 쓸 수 있다 */
    SseEmitter connect(String value) {
        Ticket ticket = tickets.remove(value);
        if (ticket == null || ticket.expiresAt().isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "로그인이 필요합니다.");
        }
        SseEmitter emitter = new SseEmitter(CONNECTION_LIFETIME.toMillis());
        connections.computeIfAbsent(ticket.accountId(), id -> new CopyOnWriteArrayList<>()).add(emitter);
        emitter.onCompletion(() -> remove(ticket.accountId(), emitter));
        send(ticket.accountId(), emitter, SseEmitter.event().comment("connected"));
        return emitter;
    }

    /** 저장이 확정된 뒤에만 보낸다 */
    @TransactionalEventListener
    void notify(ApprovalNotice notice) {
        Payload payload = new Payload(notice.type(), notice.approvalId(), notice.number(), notice.title());
        for (SseEmitter emitter : connections.getOrDefault(notice.recipientId(), List.of())) {
            send(notice.recipientId(), emitter, SseEmitter.event().name("approval").data(payload));
        }
    }

    /** 프록시가 조용한 연결을 끊지 않게 하고, 끊긴 연결을 정리한다 */
    @Scheduled(fixedRate = 25_000)
    void heartbeat() {
        connections.forEach((accountId, emitters) ->
                emitters.forEach(emitter -> send(accountId, emitter, SseEmitter.event().comment("ping"))));
    }

    /** 열린 연결이 서버 종료를 붙잡지 않게 닫는다 */
    @EventListener(ContextClosedEvent.class)
    void closeAll() {
        connections.values().forEach(emitters -> emitters.forEach(SseEmitter::complete));
    }

    private void send(Long accountId, SseEmitter emitter, SseEmitter.SseEventBuilder event) {
        try {
            emitter.send(event);
        } catch (IOException | IllegalStateException e) {
            remove(accountId, emitter);
        }
    }

    private void remove(Long accountId, SseEmitter emitter) {
        connections.computeIfPresent(accountId, (id, emitters) -> {
            emitters.remove(emitter);
            return emitters.isEmpty() ? null : emitters;
        });
    }
}
