
package com.forgelink.repository;

import com.forgelink.entity.OrderCancellation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderCancellationRepository
        extends JpaRepository<OrderCancellation, Long> {

    List<OrderCancellation> findByOrder_OrderIdOrderByRequestedAtDesc(
            Long orderId
    );

    Optional<OrderCancellation> findByCancellationIdAndOrder_OrderId(
            Long cancellationId,
            Long orderId
    );

    boolean existsByOrder_OrderIdAndCancellationStatus(
            Long orderId,
            String cancellationStatus
    );
}
