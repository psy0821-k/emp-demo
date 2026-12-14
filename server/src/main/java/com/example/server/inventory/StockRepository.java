package com.example.server.inventory;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface StockRepository extends JpaRepository<Stock, Long> {

    Optional<Stock> findByItemIdAndLotNumberAndLocationId(Long itemId, String lotNumber, Long locationId);

    List<Stock> findByItemIdAndQuantityGreaterThanAndExpiryDateGreaterThanEqualOrderByExpiryDateAscIdAsc(Long itemId,
            int quantity, LocalDate expiryDate);

    /**
     * 재고 수량과 발주를 바꾸는 요청은 트랜잭션이 끝날 때까지 하나씩 처리한다.
     * 동시 출고로 재고가 음수가 되거나, 마주 보는 이동끼리 교착에 빠지지 않는다.
     */
    @Query(value = "select 1 from (select pg_advisory_xact_lock(1)) as locked", nativeQuery = true)
    int lockForUpdate();
}
