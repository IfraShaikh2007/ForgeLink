
package com.forgelink.repository;

import com.forgelink.entity.Order;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    Optional<Order> findByQuotation_QuotationId(Long quotationId);

    List<Order> findByBuyer_BusinessId(Long businessId);

    List<Order> findByManufacturer_BusinessId(Long businessId);

    boolean existsByQuotation_QuotationId(Long quotationId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("SELECT o FROM Order o WHERE o.orderId = :orderId")
Optional<Order> findByIdForUpdate(
        @Param("orderId") Long orderId
);
}
