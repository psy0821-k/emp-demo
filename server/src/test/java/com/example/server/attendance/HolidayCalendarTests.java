package com.example.server.attendance;

import static org.assertj.core.api.Assertions.assertThat;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Function;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;

/** 공휴일 API의 응답 처리. 밖으로 요청하지 않고 이 컴퓨터에 띄운 가짜 서버를 쓴다 */
class HolidayCalendarTests {

    private final List<String> queries = new ArrayList<>();
    private HttpServer server;

    @AfterEach
    void stopServer() {
        server.stop(0);
    }

    @Test
    void failedYearIsNotRequestedForEveryDate() throws IOException {
        String url = start(query -> null);
        HolidayCalendar calendar = new HolidayCalendar(url, url, "", new ObjectMapper());

        for (int day = 1; day <= 5; day++) {
            assertThat(calendar.nameOf(LocalDate.of(2026, 1, day))).isEmpty();
        }
        assertThat(queries).hasSize(1);
    }

    @Test
    void readsSpecialDayApiWhenKeyIsGiven() throws IOException {
        String url = start(query -> {
            if (query.contains("solMonth=01")) {
                return special("{\"item\":[{\"locdate\":20260101,\"dateName\":\"새해\",\"isHoliday\":\"Y\"},"
                        + "{\"locdate\":20260102,\"dateName\":\"평일 기념일\",\"isHoliday\":\"N\"}]}");
            }
            // 한 건뿐인 달은 배열이 아니라 객체로, 없는 달은 빈 글자로 온다
            return special(query.contains("solMonth=03")
                    ? "{\"item\":{\"locdate\":20260301,\"dateName\":\"삼일절\",\"isHoliday\":\"Y\"}}" : "\"\"");
        });
        HolidayCalendar calendar = new HolidayCalendar(url, url, "a+b/c==", new ObjectMapper());

        assertThat(calendar.nameOf(LocalDate.of(2026, 1, 1))).isEqualTo("새해");
        assertThat(calendar.nameOf(LocalDate.of(2026, 1, 2))).isEmpty();
        assertThat(calendar.nameOf(LocalDate.of(2026, 3, 1))).isEqualTo("삼일절");
        assertThat(queries).hasSize(12);
        assertThat(queries.getFirst()).contains("serviceKey=a%2Bb%2Fc%3D%3D", "solYear=2026", "_type=json");
    }

    @Test
    void alreadyEncodedKeyIsNotEncodedAgain() throws IOException {
        String url = start(query -> special("\"\""));
        new HolidayCalendar(url, url, "a%2Bb%3D%3D", new ObjectMapper()).nameOf(LocalDate.of(2026, 1, 1));

        assertThat(queries.getFirst()).contains("serviceKey=a%2Bb%3D%3D&");
    }

    @Test
    void stopsAtFirstErrorResponse() throws IOException {
        // 인증키가 틀리면 상태 200에 XML 오류가 온다
        String url = start(query -> "<OpenAPI_ServiceResponse><cmmMsgHeader/></OpenAPI_ServiceResponse>");
        HolidayCalendar calendar = new HolidayCalendar(url, url, "wrong", new ObjectMapper());

        assertThat(calendar.nameOf(LocalDate.of(2026, 1, 1))).isEmpty();
        assertThat(queries).hasSize(1);
    }

    private static String special(String items) {
        return "{\"response\":{\"header\":{\"resultCode\":\"00\"},\"body\":{\"items\":" + items + "}}}";
    }

    /** body가 null이면 500으로 답한다 */
    private String start(Function<String, String> body) throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", exchange -> respond(exchange, body));
        server.start();
        return "http://127.0.0.1:" + server.getAddress().getPort();
    }

    private void respond(HttpExchange exchange, Function<String, String> body) throws IOException {
        String query = String.valueOf(exchange.getRequestURI().getRawQuery());
        queries.add(query);
        String content = body.apply(query);
        byte[] bytes = content == null ? new byte[0] : content.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(content == null ? 500 : 200, content == null ? -1 : bytes.length);
        if (content != null) {
            exchange.getResponseBody().write(bytes);
        }
        exchange.close();
    }
}
