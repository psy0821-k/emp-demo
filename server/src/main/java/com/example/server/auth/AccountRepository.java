package com.example.server.auth;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface AccountRepository extends JpaRepository<Account, Long> {

    Optional<Account> findByLoginId(String loginId);

    java.util.Optional<Account> findByEmployeeId(Long employeeId);

    boolean existsByLoginIdIgnoreCase(String loginId);

    /** 동시에 시도해도 실패 횟수를 빠짐없이 세도록 계정을 잠그고 읽는다 */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select account from Account account where account.loginId = :loginId")
    Optional<Account> findForLogin(String loginId);

    /** 관리자끼리 서로 잠가 아무도 남지 않는 일을 막으려고 잠그고 읽는다 */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    List<Account> findByRoleIdAndLockedFalseOrderById(String roleId);

    @Query("select account from Account account where lower(account.loginId) like :pattern escape '!' "
            + "or lower(account.name) like :pattern escape '!' or lower(account.email) like :pattern escape '!'")
    Page<Account> search(String pattern, Pageable pageable);
}
