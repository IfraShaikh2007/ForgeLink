
package com.forgelink.repository;

import com.forgelink.entity.PaymentMilestone;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentMilestoneRepository
        extends JpaRepository<PaymentMilestone, Long> {

    List<PaymentMilestone>
    findByPayment_PaymentIdOrderByMilestoneIdAsc(Long paymentId);

    Optional<PaymentMilestone>
    findByPayment_PaymentIdAndMilestoneType(
        Long paymentId,
        String milestoneType
    );

    boolean existsByPayment_PaymentIdAndMilestoneType(
        Long paymentId,
        String milestoneType
    );
}
