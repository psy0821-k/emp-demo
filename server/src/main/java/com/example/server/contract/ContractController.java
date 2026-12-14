package com.example.server.contract;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import com.example.server.common.ListQuery;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/contracts")
public class ContractController {

    private static final String PAGE_ID = "contracts";

    private final ContractService contracts;
    private final Access access;

    ContractController(ContractService contracts, Access access) {
        this.contracts = contracts;
        this.access = access;
    }

    @GetMapping("/options")
    ContractService.Options options() {
        access.require(PAGE_ID, Action.READ);
        return contracts.options();
    }

    @GetMapping
    ListQuery.Page<ContractService.Contract> list() {
        access.require(PAGE_ID, Action.READ);
        return contracts.list();
    }

    @GetMapping("/{id}")
    ContractService.Contract get(@PathVariable String id) {
        access.require(PAGE_ID, Action.READ);
        return contracts.get(id);
    }

    @GetMapping("/{id}/attachment")
    ContractService.Attachment attachment(@PathVariable String id) {
        access.require(PAGE_ID, Action.READ);
        return contracts.attachment(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void create(@RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.CREATE);
        contracts.save(null, body);
    }

    @PutMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void update(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        contracts.save(id, body);
    }

    @PutMapping("/{id}/attachment")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void attach(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        contracts.attach(id, body);
    }

    @PostMapping("/{id}/renew")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void renew(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        contracts.renew(id, body);
    }

    @PostMapping("/{id}/terminate")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void terminate(@PathVariable String id) {
        access.require(PAGE_ID, Action.UPDATE);
        contracts.terminate(id);
    }
}
