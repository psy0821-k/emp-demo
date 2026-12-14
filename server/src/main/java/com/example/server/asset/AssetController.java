package com.example.server.asset;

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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AssetController {

    private static final String PAGE_ID = "assets";
    private static final String AUDIT_PAGE_ID = "asset-audits";

    record Created(String id) {
    }

    private final AssetService assets;
    private final Access access;

    AssetController(AssetService assets, Access access) {
        this.assets = assets;
        this.access = access;
    }

    @GetMapping("/assets/options")
    AssetService.Options options() {
        access.require(PAGE_ID, Action.READ);
        return assets.options();
    }

    @GetMapping("/assets")
    ListQuery.Page<AssetService.Asset> list(@RequestParam Map<String, String> params) {
        access.require(PAGE_ID, Action.READ);
        return assets.list(params);
    }

    @GetMapping("/assets/{id}")
    AssetService.Asset get(@PathVariable String id) {
        access.require(PAGE_ID, Action.READ);
        return assets.get(id);
    }

    @PostMapping("/assets")
    @ResponseStatus(HttpStatus.CREATED)
    Created create(@RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.CREATE);
        return new Created(assets.save(null, body));
    }

    @PutMapping("/assets/{id}")
    Created update(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        return new Created(assets.save(id, body));
    }

    @PostMapping("/assets/{id}/dispose")
    Created dispose(@PathVariable String id) {
        access.require(PAGE_ID, Action.UPDATE);
        return new Created(assets.dispose(id));
    }

    @GetMapping("/asset-audits")
    ListQuery.Page<AssetService.Audit> audits() {
        access.require(AUDIT_PAGE_ID, Action.READ);
        return assets.audits();
    }

    @PostMapping("/asset-audits")
    @ResponseStatus(HttpStatus.CREATED)
    Created startAudit(@RequestBody Map<String, Object> body) {
        access.require(AUDIT_PAGE_ID, Action.CREATE);
        return new Created(assets.startAudit(body));
    }

    @PostMapping("/asset-audits/{id}/entries")
    Created mark(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(AUDIT_PAGE_ID, Action.UPDATE);
        return new Created(assets.mark(id, body));
    }

    @PostMapping("/asset-audits/{id}/close")
    Created close(@PathVariable String id) {
        access.require(AUDIT_PAGE_ID, Action.UPDATE);
        return new Created(assets.close(id));
    }
}
