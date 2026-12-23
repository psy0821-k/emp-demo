package com.example.server.common;

import java.util.HashMap;
import java.util.Map;
import org.springframework.boot.EnvironmentPostProcessor;
import org.springframework.boot.SpringApplication;
import org.springframework.core.Ordered;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

/**
 * `app.database-url`이 있으면(`neon` profile) 그 접속 문자열로 DB를 잡는다.
 * 앱은 pooled 주소를, 마이그레이션은 직접 연결 주소를 쓴다.
 */
public class DatabaseUrlProcessor implements EnvironmentPostProcessor, Ordered {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String pooled = environment.getProperty("app.database-url", "");
        if (pooled.isBlank()) {
            return;
        }
        String direct = environment.getProperty("app.database-url-direct", "");
        Map<String, Object> properties = new HashMap<>();
        put(properties, "spring.datasource.url", "spring.datasource.username", "spring.datasource.password",
                DatabaseUrl.parse(pooled));
        put(properties, "spring.flyway.url", "spring.flyway.user", "spring.flyway.password",
                DatabaseUrl.parse(direct.isBlank() ? pooled : direct));
        environment.getPropertySources().addFirst(new MapPropertySource("databaseUrl", properties));
    }

    private static void put(Map<String, Object> properties, String urlKey, String userKey, String passwordKey,
            DatabaseUrl url) {
        properties.put(urlKey, url.jdbcUrl());
        properties.put(userKey, url.username());
        properties.put(passwordKey, url.password());
    }

    /** 설정 파일을 모두 읽은 뒤에 실행한다 */
    @Override
    public int getOrder() {
        return Ordered.LOWEST_PRECEDENCE;
    }
}
