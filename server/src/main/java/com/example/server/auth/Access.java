package com.example.server.auth;

import com.example.server.common.ApiException;
import java.util.Arrays;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/** 로그인 사용자와 권한 확인. 잠금과 역할 변경이 바로 반영되게 요청마다 DB를 읽는다 */
@Component
public class Access {

    private final AccountRepository accounts;
    private final Roles roles;

    public Access(AccountRepository accounts, Roles roles) {
        this.accounts = accounts;
        this.roles = roles;
    }

    public Account currentAccount() {
        String subject = SecurityContextHolder.getContext().getAuthentication().getName();
        return accounts.findById(Long.valueOf(subject))
                .filter(account -> !account.isLocked())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "로그인이 필요합니다."));
    }

    public void require(String pageId, Action action) {
        requireAny(action, pageId);
    }

    /** 여러 화면의 자료를 모아 보여줄 때 볼 수 있는 것만 거른다 */
    public boolean can(String pageId, Action action) {
        return roles.find(currentAccount().getRoleId()).map(role -> role.can(pageId, action)).orElse(false);
    }

    /** 페이지 중 하나라도 권한이 있으면 통과한다(여러 화면이 함께 쓰는 선택지 목록) */
    public void requireAny(Action action, String... pageIds) {
        String roleId = currentAccount().getRoleId();
        boolean isAllowed = roles.find(roleId)
                .map(role -> Arrays.stream(pageIds).anyMatch(pageId -> role.can(pageId, action)))
                .orElse(false);
        if (!isAllowed) {
            throw new ApiException(HttpStatus.FORBIDDEN, "권한이 없습니다.");
        }
    }
}
