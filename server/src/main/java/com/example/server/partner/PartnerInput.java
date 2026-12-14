package com.example.server.partner;

import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Pattern;

/** 검증을 마친 등록, 수정 값 */
record PartnerInput(String name, boolean isSupplier, boolean isCustomer, String businessNumber, String representative,
        String businessType, String businessItem, String phone, String email, String address, String memo) {

    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final int[] CHECK_WEIGHTS = {1, 3, 7, 1, 3, 7, 1, 3, 5};

    static PartnerInput read(Map<String, Object> body) {
        Map<String, String> errors = new LinkedHashMap<>();
        PartnerInput input = new PartnerInput(limited(body, "name", 50, errors), Boolean.TRUE.equals(body.get("isSupplier")),
                Boolean.TRUE.equals(body.get("isCustomer")), Inputs.text(body, "businessNumber"),
                limited(body, "representative", 30, errors), limited(body, "businessType", 50, errors),
                limited(body, "businessItem", 50, errors), limited(body, "phone", 20, errors),
                limited(body, "email", 100, errors), limited(body, "address", 200, errors), limited(body, "memo", 200, errors));
        if (input.name.isEmpty()) {
            errors.put("name", "상호를 입력해 주세요.");
        }
        if (!input.isSupplier && !input.isCustomer) {
            errors.put("isSupplier", "매입처 또는 매출처 중 하나는 선택해 주세요.");
        }
        if (!input.email.isEmpty() && !EMAIL.matcher(input.email).matches()) {
            errors.put("email", "이메일 형식이 올바르지 않습니다.");
        }
        if (!input.businessNumber.isEmpty() && !isValidBusinessNumber(input.businessNumber)) {
            errors.put("businessNumber", "사업자등록번호가 올바르지 않습니다.");
        }
        if (!errors.isEmpty()) {
            throw ApiException.invalidFields(errors);
        }
        return input;
    }

    private static String limited(Map<String, Object> body, String key, int max, Map<String, String> errors) {
        String value = Inputs.text(body, key);
        if (Inputs.length(value) > max) {
            errors.put(key, max + "자 이하로 입력해 주세요.");
        }
        return value;
    }

    /** 10자리 숫자와 검증 숫자가 맞는지. 실제 등록 여부는 확인하지 않는다 */
    private static boolean isValidBusinessNumber(String number) {
        if (!number.matches("[0-9]{10}")) {
            return false;
        }
        int sum = 0;
        for (int index = 0; index < CHECK_WEIGHTS.length; index++) {
            sum += (number.charAt(index) - '0') * CHECK_WEIGHTS[index];
        }
        sum += (number.charAt(8) - '0') * 5 / 10;
        return (10 - sum % 10) % 10 == number.charAt(9) - '0';
    }
}
