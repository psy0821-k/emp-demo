package com.example.server.employee;

import java.time.LocalDate;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** 시연용 직원. `APP_SEED_SAMPLE_DATA=true`이고 직원이 한 명도 없을 때만 넣는다 */
@Component
public class SampleEmployeeSeeder implements ApplicationRunner {

    private record Sample(String name, long departmentId, String position, long positionId, String joinedAt) {
    }

    /** 부서와 직급 id는 `V2__seed_organization.sql`의 값이다 */
    private static final List<Sample> SAMPLES = List.of(
            new Sample("김하늘", 2, "부장", 5, "2019-03-04"), new Sample("이도윤", 3, "과장", 3, "2020-07-01"),
            new Sample("박서연", 5, "차장", 4, "2021-01-11"), new Sample("최지호", 5, "대리", 2, "2022-05-02"),
            new Sample("정수아", 6, "사원", 1, "2024-02-19"), new Sample("강민준", 8, "과장", 3, "2023-09-04"),
            new Sample("윤예린", 8, "사원", 1, "2025-03-03"), new Sample("임태양", 6, "대리", 2, "2026-01-05"));

    private final EmployeeRepository employees;
    private final boolean isEnabled;

    SampleEmployeeSeeder(EmployeeRepository employees, @Value("${app.seed-sample-data}") boolean isEnabled) {
        this.employees = employees;
        this.isEnabled = isEnabled;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments arguments) {
        if (!isEnabled || employees.count() > 0) {
            return;
        }
        for (Sample sample : SAMPLES) {
            Employee employee = employees.save(Employee.hire(new EmployeeInput(sample.name(), sample.departmentId(),
                    sample.position(), sample.positionId(), LocalDate.parse(sample.joinedAt()), "", "")));
            employee.assignEmployeeNo();
        }
    }
}
