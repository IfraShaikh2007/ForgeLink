
package com.forgelink.repository;

import com.forgelink.entity.ProductionTracking;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductionTrackingRepository
        extends JpaRepository<ProductionTracking, Long> {

    Optional<ProductionTracking> findByOrder_OrderId(Long orderId);

    boolean existsByOrder_OrderId(Long orderId);

    // Retrieve all production orders requiring admin review
    List<ProductionTracking> findByDisputeRequiredTrue();
}
