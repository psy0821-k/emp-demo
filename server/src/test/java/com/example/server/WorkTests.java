package com.example.server;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.ResultActions;
import tools.jackson.databind.JsonNode;

/** 결재, 근태, 경비, 급여, 증명서, 교육 */
class WorkTests extends ApiTestBase {

    private record Person(String id, String token) {
    }

    @Test
    void approvesLeaveAndExpense() throws Exception {
        String admin = adminToken();
        Person manager = newPerson(admin);
        LocalDate monday = LocalDate.of(2027, 3, 1).with(TemporalAdjusters.nextOrSame(DayOfWeek.MONDAY));

        read("/approvers", admin).andExpect(jsonPath("$[?(@.id=='" + manager.id() + "')]").isNotEmpty());
        create("/approvals", admin, Map.of("form", "general", "title", "제목", "content", "내용", "approverIds", List.of("1")))
                .andExpect(status().isBadRequest());
        create("/approvals", admin, Map.of("form", "leave", "title", "휴가", "content", "내용", "approverIds", List.of(manager.id()),
                "leave", Map.of("type", "annual", "startDate", monday.toString(), "endDate", monday.plusDays(6).toString())))
                .andExpect(status().isNoContent());
        String leaveId = json("/approvals?box=mine", admin).get("items").get(0).get("id").asString();

        create("/approvals/" + leaveId + "/decision", admin, Map.of("decision", "approve")).andExpect(status().isForbidden());
        create("/approvals/" + leaveId + "/decision", manager.token(), Map.of("decision", "reject"))
                .andExpect(status().isBadRequest());
        create("/approvals/" + leaveId + "/decision", manager.token(), Map.of("decision", "approve"))
                .andExpect(status().isNoContent());
        create("/approvals/" + leaveId + "/withdraw", admin, Map.of()).andExpect(status().isConflict());
        // 주말을 뺀 5일만 연차에서 뺀다
        read("/attendance/me?month=" + monday.toString().substring(0, 7), admin).andExpect(jsonPath("$.usedDays").value(5.0))
                .andExpect(jsonPath("$.remainingDays").value(10.0));

        create("/approvals", admin, Map.of("form", "expense", "title", "식대", "content", "내용", "approverIds", List.of(manager.id()),
                "expense", Map.of("usedAt", "2027-03-02", "amount", 12000, "category", "식비")))
                .andExpect(status().isNoContent());
        String expenseId = json("/approvals?box=mine", admin).get("items").get(0).get("id").asString();
        create("/expenses/" + expenseId + "/pay", admin, Map.of("paidAt", "2027-03-05")).andExpect(status().isNotFound());
        create("/approvals/" + expenseId + "/decision", manager.token(), Map.of("decision", "approve"))
                .andExpect(status().isNoContent());
        read("/expenses/me?month=2027-03", admin).andExpect(jsonPath("$.totalAmount").value(12000));
        create("/expenses/" + expenseId + "/pay", admin, Map.of("paidAt", "2027-03-05")).andExpect(status().isNoContent());
        create("/expenses/" + expenseId + "/pay", admin, Map.of("paidAt", "2027-03-05")).andExpect(status().isConflict());
        update("/expenses/budgets", admin, Map.of("year", 2027, "category", "식비", "amount", 20000))
                .andExpect(status().isNoContent());
        read("/expenses/budgets?year=2027", admin).andExpect(jsonPath("$[0].remaining").value(8000));
    }

    @Test
    void recordsAttendanceAndPaysSalary() throws Exception {
        String admin = adminToken();
        Person staff = newPerson(admin);

        create("/attendance/clock-out", staff.token(), Map.of()).andExpect(status().isConflict());
        create("/attendance/clock-in", staff.token(), Map.of()).andExpect(status().isNoContent());
        create("/attendance/clock-in", staff.token(), Map.of()).andExpect(status().isConflict());
        create("/attendance/clock-out", staff.token(), Map.of()).andExpect(status().isNoContent());
        LocalDate today = LocalDate.now();
        String month = today.toString().substring(0, 7);
        String recordId = json("/attendance/me?month=" + month, staff.token()).get("records").get(0).get("id").asString();
        // 주간 근무(18시 종료)보다 2시간 더 일한 것으로 고친다
        update("/attendance/schedule", admin, Map.of("userId", staff.id(), "date", today.toString(), "shift", "day"))
                .andExpect(status().isNoContent());
        update("/attendance/records/" + recordId, admin, Map.of("clockIn", "09:00", "clockOut", "20:00", "note", "정정"))
                .andExpect(status().isNoContent());
        read("/attendance/me?month=" + month, staff.token()).andExpect(jsonPath("$.records[0].overtimeMinutes").value(120));
        read("/attendance/team?month=" + month, admin).andExpect(status().isOk());
        read("/attendance/schedule?weekStart=" + today, admin).andExpect(jsonPath("$.dates.length()").value(7));
        read("/attendance/settings", admin).andExpect(jsonPath("$.shifts.day.start").value("09:00"));

        update("/payroll/settings/wages/" + staff.id(), admin,
                Map.of("type", "standard", "annualSalary", 25_080_000, "includedHours", 0, "allowance", 100_000))
                .andExpect(status().isNoContent());
        // 시급 10,000원 × 2시간 × 1.5
        JsonNode line = lineOf(json("/payroll/ledger?month=" + month, admin), staff.id());
        assertThat(line.get("annualSalary").asLong()).isEqualTo(25_080_000);
        assertThat(line.get("payDate").asString()).isEqualTo(month + "-25");
        assertThat(line.get("overtimePay").asLong()).isEqualTo(30_000);
        assertThat(line.get("gross").asLong()).isEqualTo(2_220_000);
        assertThat(line.get("deductions").get("pension").asLong()).isEqualTo(105_450);

        create("/payroll/ledger/" + month + "/close", admin, Map.of()).andExpect(status().isNoContent());
        update("/payroll/ledger/" + month + "/" + staff.id(), admin,
                Map.of("overtimeHours", 1, "deductions", Map.of())).andExpect(status().isConflict());
        read("/payroll/payslips", staff.token()).andExpect(jsonPath("$[0].month").value(month))
                .andExpect(jsonPath("$[0].gross").value(2_220_000));
        JsonNode voucher = json("/payroll/voucher?month=" + month, admin).get("voucher");
        assertThat(voucher.get("totalDebit").asLong()).isEqualTo(voucher.get("totalCredit").asLong());
        create("/payroll/ledger/" + month + "/reopen", admin, Map.of()).andExpect(status().isNoContent());
        update("/payroll/ledger/" + month + "/" + staff.id(), admin,
                Map.of("overtimeHours", 0, "deductions", Map.of("pension", 0))).andExpect(status().isNoContent());
        assertThat(lineOf(json("/payroll/ledger?month=" + month, admin), staff.id()).get("deductions").get("pension").asLong())
                .isZero();
    }

    @Test
    void issuesCertificatesAndManagesTrainings() throws Exception {
        String token = adminToken();
        String employeeId = json(create("/employees", token,
                Map.of("name", "교육대상", "departmentId", "3", "positionId", "1", "joinedAt", "2025-01-02"))
                .andReturn().getResponse().getContentAsString()).get("id").asString();

        create("/certificates", token, Map.of("employeeId", employeeId, "type", "employment", "purpose", "제출"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.departmentName").value("재무팀"))
                .andExpect(jsonPath("$.leftAt").doesNotExist());

        create("/trainings", token, Map.of("title", "보안 교육", "date", LocalDate.now().toString(), "capacity", 1,
                "required", true, "approval", "manager", "description", " 개인정보 보호 ")).andExpect(status().isNoContent());
        read("/trainings", token).andExpect(jsonPath("$.items[0].description").value("개인정보 보호"));
        String courseId = json("/trainings", token).get("items").get(0).get("id").asString();
        create("/trainings/" + courseId + "/enrollments", token, Map.of("employeeId", employeeId)).andExpect(status().isNoContent());
        create("/trainings/" + courseId + "/enrollments", token, Map.of("employeeId", employeeId)).andExpect(status().isConflict());
        String enrollmentId = json("/trainings", token).get("items").get(0).get("enrollments").get(0).get("id").asString();
        String path = "/trainings/" + courseId + "/enrollments/" + enrollmentId;
        create(path + "/complete", token, Map.of()).andExpect(status().isConflict());
        create(path + "/approve", token, Map.of()).andExpect(status().isNoContent());
        read("/trainings/missing", token).andExpect(jsonPath("$.items[?(@.employeeId=='" + employeeId + "')]").isNotEmpty());
        create(path + "/complete", token, Map.of()).andExpect(status().isNoContent());
        read("/trainings/missing", token).andExpect(jsonPath("$.items[?(@.employeeId=='" + employeeId + "')]").isEmpty());
    }

    /** 관리자 계정을 만들고 전달받은 임시 비밀번호로 로그인한다 */
    @Test
    void rejectsLeaveOverBalance() throws Exception {
        String admin = adminToken();
        Person person = newPerson(admin);
        // 2027-07-05는 월요일이다. 2주는 평일 10일이라 두 번이면 15일을 넘는다
        LocalDate monday = LocalDate.of(2027, 7, 5);

        requestLeave(person, "annual", monday, monday.plusDays(11)).andExpect(status().isNoContent());
        // 결재를 기다리는 휴가도 뺀다
        requestLeave(person, "annual", monday.plusWeeks(4), monday.plusWeeks(4).plusDays(11))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("남은 연차가 부족합니다."));
        requestLeave(person, "sick", monday.plusWeeks(4), monday.plusWeeks(4).plusDays(11)).andExpect(status().isNoContent());
        requestLeave(person, "half", monday.plusWeeks(8), monday.plusWeeks(8)).andExpect(status().isNoContent());
    }

    @Test
    void rejectsOverlappingLeave() throws Exception {
        Person person = newPerson(adminToken());
        LocalDate monday = LocalDate.of(2027, 3, 1);
        LocalDate halfDay = monday.plusWeeks(1);

        requestLeave(person, "annual", monday.plusDays(1), monday.plusDays(3)).andExpect(status().isNoContent());
        requestLeave(person, "sick", monday.plusDays(3), monday.plusDays(4))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("이미 휴가를 신청한 날짜가 있습니다."))
                .andExpect(jsonPath("$.fieldErrors.startDate").exists());
        requestLeave(person, "annual", monday.plusDays(4), monday.plusDays(4)).andExpect(status().isNoContent());
        // 같은 날 반차는 두 번까지
        requestLeave(person, "half", halfDay, halfDay).andExpect(status().isNoContent());
        requestLeave(person, "half", halfDay, halfDay).andExpect(status().isNoContent());
        requestLeave(person, "half", halfDay, halfDay).andExpect(status().isConflict());
        // 회수한 휴가의 날짜는 다시 신청할 수 있다
        LocalDate later = monday.plusWeeks(2);
        requestLeave(person, "annual", later, later).andExpect(status().isNoContent());
        String id = json("/approvals?box=mine", person.token()).get("items").get(0).get("id").asString();
        create("/approvals/" + id + "/withdraw", person.token(), Map.of()).andExpect(status().isNoContent());
        requestLeave(person, "annual", later, later).andExpect(status().isNoContent());
    }

    @Test
    void countsOvertimeFromClockInAfterShiftEnd() throws Exception {
        String admin = adminToken();
        Person person = newPerson(admin);
        LocalDate today = LocalDate.now();
        create("/attendance/clock-in", person.token(), Map.of()).andExpect(status().isNoContent());
        String url = "/attendance/me?month=" + today.toString().substring(0, 7);
        String recordId = json(url, person.token()).get("records").get(0).get("id").asString();
        update("/attendance/schedule", admin, Map.of("userId", person.id(), "date", today.toString(), "shift", "day"))
                .andExpect(status().isNoContent());
        update("/attendance/records/" + recordId, admin, Map.of("clockIn", "19:00", "clockOut", "20:00", "note", "정정"))
                .andExpect(status().isNoContent());

        read(url, person.token()).andExpect(jsonPath("$.records[0].overtimeMinutes").value(60));
    }

    private ResultActions requestLeave(Person person, String type, LocalDate start, LocalDate end) throws Exception {
        return create("/approvals", person.token(), Map.of("form", "leave", "title", "휴가", "content", "내용",
                "approverIds", List.of("1"),
                "leave", Map.of("type", type, "startDate", start.toString(), "endDate", end.toString())));
    }

    private Person newPerson(String admin) throws Exception {
        String loginId = "work" + UUID.randomUUID().toString().substring(0, 8);
        String id = json(create("/admin-accounts", admin,
                Map.of("loginId", loginId, "name", loginId, "email", loginId + "@example.com", "roleId", "ADMIN"))
                .andReturn().getResponse().getContentAsString()).get("id").asString();
        String token = json(login(loginId, temporaryPassword(loginId)).andReturn().getResponse().getContentAsString())
                .get("accessToken").asString();
        return new Person(id, "Bearer " + token);
    }

    private static String temporaryPassword(String loginId) throws IOException {
        return Files.readAllLines(Path.of("build/outbox", loginId + ".txt")).get(1).split(": ")[1];
    }

    private JsonNode json(String url, String token) throws Exception {
        return json(read(url, token).andReturn().getResponse().getContentAsString());
    }

    private JsonNode json(String body) {
        return mapper.readTree(body);
    }

    private static JsonNode lineOf(JsonNode ledger, String userId) {
        for (JsonNode line : ledger.get("lines")) {
            if (line.get("userId").asString().equals(userId)) {
                return line;
            }
        }
        throw new AssertionError("급여 대상이 없습니다: " + userId);
    }
}
