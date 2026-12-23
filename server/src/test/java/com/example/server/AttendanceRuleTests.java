package com.example.server;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

/** 초과 근무와 휴가 차감 규칙 */
class AttendanceRuleTests extends ApiTestBase {

    @Test
    void countsOvertimeInHalfHourUnits() throws Exception {
        assertDay("day", "09:00", "18:29", 0);
        assertDay("day", "09:00", "18:30", 30);
    }

    @Test
    void countsAllWorkOnDayOffAsOvertime() throws Exception {
        assertDay("off", "09:00", "11:00", 120);
    }

    @Test
    void treatsEarlierClockOutOfNightShiftAsNextDay() throws Exception {
        assertDay("night", "22:00", "08:00", 60);
    }

    @Test
    void doesNotDeductSickLeave() throws Exception {
        String admin = adminToken();
        Member member = newMember(admin, "ADMIN");
        requestLeave(member, "sick", "2027-05-10", "2027-05-11").andExpect(status().isNoContent());
        String id = mapper.readTree(read("/approvals?box=mine", member.token()).andReturn().getResponse().getContentAsString())
                .get("items").get(0).get("id").asString();
        create("/approvals/" + id + "/decision", admin, Map.of("decision", "approve")).andExpect(status().isNoContent());

        read("/attendance/me?month=2027-05", member.token()).andExpect(jsonPath("$.usedDays").value(0.0));
    }

    @Test
    void rejectsHalfDayOverTwoDates() throws Exception {
        Member member = newMember(adminToken(), "ADMIN");
        requestLeave(member, "half", "2027-05-10", "2027-05-11").andExpect(status().isBadRequest());
    }

    private org.springframework.test.web.servlet.ResultActions requestLeave(Member member, String type, String start,
            String end) throws Exception {
        return create("/approvals", member.token(), Map.of("form", "leave", "title", "휴가", "content", "내용",
                "approverIds", List.of("1"), "leave", Map.of("type", type, "startDate", start, "endDate", end)));
    }

    /** 오늘 근무를 정하고 출퇴근 시각을 고친 뒤 초과 시간(분)을 확인한다 */
    private void assertDay(String shift, String clockIn, String clockOut, int overtimeMinutes) throws Exception {
        String admin = adminToken();
        Member member = newMember(admin, "ADMIN");
        create("/attendance/clock-in", member.token(), Map.of()).andExpect(status().isNoContent());
        String today = LocalDate.now().toString();
        String url = "/attendance/me?month=" + today.substring(0, 7);
        String recordId = mapper.readTree(read(url, member.token()).andReturn().getResponse().getContentAsString())
                .get("records").get(0).get("id").asString();
        update("/attendance/schedule", admin, Map.of("userId", member.id(), "date", today, "shift", shift))
                .andExpect(status().isNoContent());
        update("/attendance/records/" + recordId, admin, Map.of("clockIn", clockIn, "clockOut", clockOut, "note", "정정"))
                .andExpect(status().isNoContent());

        read(url, member.token()).andExpect(jsonPath("$.records[0].overtimeMinutes").value(overtimeMinutes));
    }
}
