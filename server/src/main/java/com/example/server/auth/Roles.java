package com.example.server.auth;

import java.io.IOException;
import java.io.InputStream;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

/** 역할별 페이지 권한. 화면의 src/db/mocks/default-roles.ts에서 뽑은 roles.json을 읽는다 */
@Component
public class Roles {

    public record Role(String id, String name, Map<String, Map<String, Integer>> permissions) {

        public boolean can(String pageId, Action action) {
            return permissions.getOrDefault(pageId, Map.of()).getOrDefault(action.name().toLowerCase(Locale.ROOT), 0) == 1;
        }
    }

    private final Map<String, Role> roles;

    public Roles(ObjectMapper mapper) throws IOException {
        try (InputStream input = new ClassPathResource("roles.json").getInputStream()) {
            roles = Arrays.stream(mapper.readValue(input, Role[].class)).collect(Collectors.toMap(Role::id, Function.identity()));
        }
    }

    public List<Role> all() {
        return roles.values().stream().sorted(Comparator.comparing(Role::id)).toList();
    }

    public Optional<Role> find(String id) {
        return Optional.ofNullable(roles.get(id));
    }
}
