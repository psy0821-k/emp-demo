package com.example.server.item;

import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import java.util.Map;

/** 분류와 단위의 이름 검사 */
final class Names {

    private Names() {
    }

    static String read(Map<String, Object> body, int max) {
        String name = Inputs.text(body, "name");
        if (name.isEmpty()) {
            throw ApiException.invalidFields(Map.of("name", "이름을 입력해 주세요."));
        }
        if (Inputs.length(name) > max) {
            throw ApiException.invalidFields(Map.of("name", "이름은 " + max + "자 이하로 입력해 주세요."));
        }
        return name;
    }
}
