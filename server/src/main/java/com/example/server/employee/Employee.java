package com.example.server.employee;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.LocalDate;

@Entity
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String employeeNo;
    private String status = "active";
    private String name;
    private Long departmentId;
    private String position;
    private Long positionId;
    private LocalDate joinedAt;
    private String email;
    private String phone;
    private LocalDate leftAt;
    private String leaveReason;

    protected Employee() {
    }

    static Employee hire(EmployeeInput input) {
        Employee employee = new Employee();
        employee.apply(input);
        return employee;
    }

    void apply(EmployeeInput input) {
        this.name = input.name();
        this.departmentId = input.departmentId();
        this.position = input.position();
        this.positionId = input.positionId();
        this.joinedAt = input.joinedAt();
        this.email = input.email();
        this.phone = input.phone();
    }

    /** 사번은 서버가 `입사연도-순번`으로 정한다 */
    void assignEmployeeNo() {
        this.employeeNo = "%d-%04d".formatted(joinedAt.getYear(), id);
    }

    /** 인사 발령 반영. null인 항목은 그대로다 */
    public void move(Long newDepartmentId, Position rank) {
        if (newDepartmentId != null) {
            this.departmentId = newDepartmentId;
        }
        if (rank != null) {
            this.position = rank.getName();
            this.positionId = rank.getId();
        }
    }

    boolean hasLeft() {
        return "left".equals(status);
    }

    public Long getId() {
        return id;
    }

    public String getEmployeeNo() {
        return employeeNo;
    }

    public String getStatus() {
        return status;
    }

    public String getName() {
        return name;
    }

    public Long getDepartmentId() {
        return departmentId;
    }

    public String getPosition() {
        return position;
    }

    public Long getPositionId() {
        return positionId;
    }

    public LocalDate getJoinedAt() {
        return joinedAt;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public LocalDate getLeftAt() {
        return leftAt;
    }

    public String getLeaveReason() {
        return leaveReason;
    }
}
