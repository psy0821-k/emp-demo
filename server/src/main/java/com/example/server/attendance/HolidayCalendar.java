package com.example.server.attendance;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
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
 * 공휴일 조회. 인증키가 있으면 한국천문연구원 특일 정보 API를, 없으면 목 서버와 같은 Nager.Date(키 없음)를 쓴다.
 * 받지 못하면 공휴일 없이 동작하고 잠시 뒤에 다시 시도한다. 주소(`holiday-api-url`)를 비우면 요청하지 않는다.
 */
@Component
class HolidayCalendar {

    private static final Logger LOG = LoggerFactory.getLogger(HolidayCalendar.class);
    private static final Duration TIMEOUT = Duration.ofSeconds(3);
    private static final Duration RETRY_DELAY = Duration.ofMinutes(10);

    private final String url;
    private final String specialDayUrl;
    /** 주소에 바로 붙일 수 있게 인코딩한 인증키. 없으면 빈 글자 */
    private final String serviceKey;
    private final ObjectMapper mapper;
    private final HttpClient client = HttpClient.newBuilder().connectTimeout(TIMEOUT).build();
    private final Map<Integer, Map<LocalDate, String>> byYear = new ConcurrentHashMap<>();
    private final Map<Integer, Instant> retryAfter = new ConcurrentHashMap<>();

    HolidayCalendar(@Value("${app.holiday-api-url}") String url,
            @Value("${app.holiday-special-day-url}") String specialDayUrl,
            @Value("${app.holiday-api-key}") String apiKey, ObjectMapper mapper) {
        this.url = url;
        this.specialDayUrl = specialDayUrl;
        this.serviceKey = encode(apiKey.strip());
        this.mapper = mapper;
    }

    /** 공공데이터포털은 인코딩한 키와 디코딩한 키를 함께 준다. 이미 인코딩한 키는 그대로 쓴다 */
    private static String encode(String apiKey) {
        return apiKey.contains("%") ? apiKey : URLEncoder.encode(apiKey, StandardCharsets.UTF_8);
    }

    /** 공휴일이 아니면 빈 글자 */
    String nameOf(LocalDate date) {
        Map<LocalDate, String> year = byYear.get(date.getYear());
        if (year == null) {
            year = load(date.getYear());
        }
        return year.getOrDefault(date, "");
    }

    /** 받지 못한 연도는 잠시 다시 요청하지 않는다. 날짜마다 요청하면 화면이 응답 제한 시간만큼 계속 밀린다 */
    private Map<LocalDate, String> load(int year) {
        if (retryAfter.getOrDefault(year, Instant.MIN).isAfter(Instant.now())) {
            return Map.of();
        }
        Map<LocalDate, String> holidays = fetch(year);
        if (holidays.isEmpty()) {
            retryAfter.put(year, Instant.now().plus(RETRY_DELAY));
        } else {
            byYear.put(year, holidays);
        }
        return holidays;
    }

    private Map<LocalDate, String> fetch(int year) {
        if (url.isBlank()) {
            return Map.of();
        }
        try {
            return serviceKey.isEmpty() ? fetchPublic(year) : fetchSpecialDays(year);
        } catch (InterruptedException error) {
            Thread.currentThread().interrupt();
            return Map.of();
        } catch (Exception error) {
            LOG.warn("공휴일을 받지 못했습니다: {}", withoutKey(error.toString()));
            return Map.of();
        }
    }

    private Map<LocalDate, String> fetchPublic(int year) throws IOException, InterruptedException {
        JsonNode body = request("%s/%d/KR".formatted(url, year));
        return StreamSupport.stream(body.spliterator(), false)
                .collect(Collectors.toMap(node -> LocalDate.parse(node.get("date").asString()),
                        node -> node.get("localName").asString(), (first, second) -> first));
    }

    /** 월이 필수 값이라 달마다 요청한다. 한 달이라도 실패하면 그해는 다시 받는다 */
    private Map<LocalDate, String> fetchSpecialDays(int year) throws IOException, InterruptedException {
        Map<LocalDate, String> holidays = new HashMap<>();
        for (int month = 1; month <= 12; month++) {
            JsonNode response = request("%s?serviceKey=%s&solYear=%d&solMonth=%02d&numOfRows=100&_type=json"
                    .formatted(specialDayUrl, serviceKey, year, month)).path("response");
            String resultCode = response.path("header").path("resultCode").asString("");
            if (!resultCode.equals("00")) {
                throw new IOException("특일 정보 API 결과 코드: " + resultCode);
            }
            addHolidays(response.path("body").path("items").path("item"), holidays);
        }
        return holidays;
    }

    /** 한 건이면 객체, 여러 건이면 배열이고 없으면 항목 자체가 없다 */
    private static void addHolidays(JsonNode item, Map<LocalDate, String> holidays) {
        if (item.isArray()) {
            item.forEach(each -> addHolidays(each, holidays));
        } else if (item.path("isHoliday").asString("").equals("Y")) {
            LocalDate date = LocalDate.parse(item.get("locdate").asString(), DateTimeFormatter.BASIC_ISO_DATE);
            holidays.putIfAbsent(date, item.get("dateName").asString());
        }
    }

    private JsonNode request(String address) throws IOException, InterruptedException {
        HttpRequest request = HttpRequest.newBuilder(URI.create(address)).timeout(TIMEOUT).build();
        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() != 200) {
            throw new IOException("HTTP 상태 " + response.statusCode());
        }
        return mapper.readTree(response.body());
    }

    /** 오류 문구에 요청 주소가 담겨도 인증키가 로그에 남지 않게 한다 */
    private String withoutKey(String message) {
        return serviceKey.isEmpty() ? message : message.replace(serviceKey, "***");
    }
}
