package com.example.server.attendance;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.LocalDate;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

/**
 * 공휴일 공개 API(Nager.Date, 키 없음). 목 서버와 같은 곳에서 받는다.
 * 받지 못하면 공휴일 없이 동작하고 다음에 다시 시도한다. 주소를 비우면 요청하지 않는다.
 */
@Component
class HolidayCalendar {

    private static final Logger LOG = LoggerFactory.getLogger(HolidayCalendar.class);
    private static final Duration TIMEOUT = Duration.ofSeconds(3);

    private final String url;
    private final ObjectMapper mapper;
    private final HttpClient client = HttpClient.newBuilder().connectTimeout(TIMEOUT).build();
    private final Map<Integer, Map<LocalDate, String>> byYear = new ConcurrentHashMap<>();

    HolidayCalendar(@Value("${app.holiday-api-url}") String url, ObjectMapper mapper) {
        this.url = url;
        this.mapper = mapper;
    }

    /** 공휴일이 아니면 빈 글자 */
    String nameOf(LocalDate date) {
        Map<LocalDate, String> year = byYear.get(date.getYear());
        if (year == null) {
            year = fetch(date.getYear());
            if (!year.isEmpty()) {
                byYear.put(date.getYear(), year);
            }
        }
        return year.getOrDefault(date, "");
    }

    private Map<LocalDate, String> fetch(int year) {
        if (url.isBlank()) {
            return Map.of();
        }
        try {
            HttpRequest request = HttpRequest.newBuilder(URI.create("%s/%d/KR".formatted(url, year))).timeout(TIMEOUT).build();
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                return Map.of();
            }
            JsonNode body = mapper.readTree(response.body());
            return StreamSupport.stream(body.spliterator(), false)
                    .collect(Collectors.toMap(node -> LocalDate.parse(node.get("date").asString()),
                            node -> node.get("localName").asString(), (first, second) -> first));
        } catch (InterruptedException error) {
            Thread.currentThread().interrupt();
            return Map.of();
        } catch (Exception error) {
            LOG.warn("공휴일을 받지 못했습니다: {}", error.toString());
            return Map.of();
        }
    }
}
