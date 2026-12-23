package com.example.server.common;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/** `postgresql://사용자:비밀번호@호스트/DB` 형식의 접속 문자열을 JDBC 접속 정보로 바꾼다 */
public record DatabaseUrl(String jdbcUrl, String username, String password) {

    public static DatabaseUrl parse(String value) {
        URI uri = URI.create(unquote(value.strip()));
        String userInfo = uri.getRawUserInfo();
        int colon = userInfo == null ? -1 : userInfo.indexOf(':');
        if (colon < 0 || uri.getHost() == null) {
            // 접속 문자열에는 비밀번호가 있으므로 오류 문구에 값을 넣지 않는다
            throw new IllegalArgumentException("DB 접속 문자열 형식이 올바르지 않습니다.");
        }
        String port = uri.getPort() < 0 ? "" : ":" + uri.getPort();
        String jdbcUrl = "jdbc:postgresql://" + uri.getHost() + port + uri.getPath() + query(uri.getRawQuery());
        return new DatabaseUrl(jdbcUrl, decode(userInfo.substring(0, colon)), decode(userInfo.substring(colon + 1)));
    }

    /** JDBC 드라이버가 아는 보안 설정만 남긴다 */
    private static String query(String rawQuery) {
        if (rawQuery == null) {
            return "";
        }
        List<String> kept = new ArrayList<>();
        for (String pair : rawQuery.split("&")) {
            if (pair.startsWith("sslmode=")) {
                kept.add(pair);
            } else if (pair.startsWith("channel_binding=")) {
                kept.add("channelBinding=" + pair.substring("channel_binding=".length()));
            }
        }
        return kept.isEmpty() ? "" : "?" + String.join("&", kept);
    }

    private static String unquote(String value) {
        boolean quoted = value.length() > 1
                && (value.startsWith("\"") && value.endsWith("\"") || value.startsWith("'") && value.endsWith("'"));
        return quoted ? value.substring(1, value.length() - 1) : value;
    }

    private static String decode(String value) {
        // URLDecoder는 +를 공백으로 바꾸므로 미리 막는다
        return URLDecoder.decode(value.replace("+", "%2B"), StandardCharsets.UTF_8);
    }
}
