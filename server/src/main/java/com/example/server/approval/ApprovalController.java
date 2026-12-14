package com.example.server.approval;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import com.example.server.common.ListQuery;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ApprovalController {

    private static final String PAGE_ID = "approvals";

    private final ApprovalService approvals;
    private final Access access;

    ApprovalController(ApprovalService approvals, Access access) {
        this.approvals = approvals;
        this.access = access;
    }

    @GetMapping("/approvers")
    List<ApprovalService.Approver> approvers() {
        access.require(PAGE_ID, Action.READ);
        return approvals.approvers(me());
    }

    @GetMapping("/approvals")
    ListQuery.Page<ApprovalView> list(@RequestParam(required = false) String box) {
        access.require(PAGE_ID, Action.READ);
        return approvals.list(me(), "mine".equals(box));
    }

    @GetMapping("/approvals/{id}")
    ApprovalView get(@PathVariable String id) {
        access.require(PAGE_ID, Action.READ);
        return approvals.get(id, me());
    }

    @PostMapping("/approvals")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void create(@RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.CREATE);
        approvals.create(access.currentAccount(), body);
    }

    @PostMapping("/approvals/{id}/decision")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void decide(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        approvals.decide(id, me(), body);
    }

    @PostMapping("/approvals/{id}/withdraw")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void withdraw(@PathVariable String id) {
        access.require(PAGE_ID, Action.UPDATE);
        approvals.withdraw(id, me());
    }

    private Long me() {
        return access.currentAccount().getId();
    }
}
