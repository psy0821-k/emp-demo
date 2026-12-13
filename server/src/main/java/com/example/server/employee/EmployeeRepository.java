package com.example.server.employee;

import java.util.Collection;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    long countByDepartmentIdAndStatus(Long departmentId, String status);

    /** keyword는 소문자로 바꾸고 LIKE 특수문자를 !로 이스케이프한 %...% 값이다 */
    @Query("""
            select e from Employee e join Department d on d.id = e.departmentId
            where (:status = 'all' or e.status = :status)
              and (:allDepartments = true or e.departmentId in :departmentIds)
              and (lower(e.name) like :keyword escape '!' or lower(e.employeeNo) like :keyword escape '!'
                   or lower(e.position) like :keyword escape '!' or lower(d.name) like :keyword escape '!')
            order by e.id desc
            """)
    Page<Employee> search(@Param("status") String status, @Param("allDepartments") boolean allDepartments,
            @Param("departmentIds") Collection<Long> departmentIds, @Param("keyword") String keyword, Pageable pageable);
}
