package com.example.server.notification;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import jakarta.servlet.http.HttpServletResponse;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
public class NotificationController {

    private final NotificationHub hub;
    private final Access access;

    NotificationController(NotificationHub hub, Access access) {
        this.hub = hub;
        this.access = access;
    }

    @PostMapping("/notifications/ticket")
    Map<String, String> ticket() {
        access.require("approvals", Action.READ);
        return Map.of("ticket", hub.issueTicket(access.currentAccount().getId()));
    }

    /** 인증은 티켓으로 한다(SecurityConfig에서 열어 둔 경로) */
    @GetMapping("/notifications/stream")
    SseEmitter stream(@RequestParam String ticket, HttpServletResponse response) {
        SseEmitter emitter = hub.connect(ticket);
        // nginx가 응답을 모아 두지 않고 바로 보내게 한다
        response.setHeader("X-Accel-Buffering", "no");
        return emitter;
    }
}
