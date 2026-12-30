
package com.forgelink.repository;

import com.forgelink.entity.PaymentTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PaymentTransactionRepository
        extends JpaRepository<PaymentTransaction, Long> {

    List<PaymentTransaction>
    findByMilestone_MilestoneIdOrderByTransactionDateDesc(
        Long milestoneId
    );

    List<PaymentTransaction>
    findByMilestone_Payment_PaymentIdOrderByTransactionDateDesc(
        Long paymentId
    );
}
