package com.example.server.inventory;

import org.springframework.data.jpa.repository.JpaRepository;

interface SafetyStockRepository extends JpaRepository<SafetyStock, Long> {
}
