
package com.forgelink.repository;

import com.forgelink.entity.OrderContract;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrderContractRepository
        extends JpaRepository<OrderContract, Long> {

    List<OrderContract> findByOrder_OrderIdOrderByContractVersionDesc(
            Long orderId
    );

    Optional<OrderContract>
    findByOrder_OrderIdAndContractVersion(
            Long orderId,
            Integer contractVersion
    );

    Optional<OrderContract>
    findFirstByOrder_OrderIdOrderByContractVersionDesc(
            Long orderId
    );

    boolean existsByOrder_OrderIdAndContractVersion(
            Long orderId,
            Integer contractVersion
    );
}
