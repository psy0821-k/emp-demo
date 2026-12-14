package com.example.server.audit;

import java.time.Instant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    @Query("select log from AuditLog log where lower(log.actor) like :actor escape '!' and log.at >= :from and log.at < :until")
    Page<AuditLog> search(String actor, Instant from, Instant until, Pageable pageable);
}
