package com.example.server.audit;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.Instant;

@Entity
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Instant at;
    private String actor;
    private String action;
    /** 요청한 주소. 본문(비밀번호, 개인정보)은 남기지 않는다 */
    private String target;

    protected AuditLog() {
    }

    AuditLog(String actor, String action, String target) {
        this.at = Instant.now();
        this.actor = actor;
        this.action = action;
        this.target = target;
    }

    Long getId() {
        return id;
    }

    Instant getAt() {
        return at;
    }

    String getActor() {
        return actor;
    }

    String getAction() {
        return action;
    }

    String getTarget() {
        return target;
    }
}
