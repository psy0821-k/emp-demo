package com.example.server.inventory;

import org.springframework.data.jpa.repository.JpaRepository;

interface StorageLocationRepository extends JpaRepository<StorageLocation, Long> {
}
