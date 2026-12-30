
package com.forgelink.repository;

import com.forgelink.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PaymentRepository
        extends JpaRepository<Payment, Long> {

    Optional<Payment> findByOrder_OrderId(Long orderId);

    boolean existsByOrder_OrderId(Long orderId);
}
