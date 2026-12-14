package com.example.server.item;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ItemRepository extends JpaRepository<Item, Long> {

    long countByCategoryId(Long categoryId);

    boolean existsByCategoryIdAndActiveTrue(Long categoryId);

    boolean existsByUnitIdAndActiveTrue(Long unitId);
}
