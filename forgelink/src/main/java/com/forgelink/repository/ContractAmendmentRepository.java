
package com.forgelink.repository;

import com.forgelink.entity.ContractAmendment;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ContractAmendmentRepository
        extends JpaRepository<ContractAmendment, Long> {

    List<ContractAmendment>
    findByBaseContract_Order_OrderIdOrderByProposedAtDesc(
            Long orderId
    );

    Optional<ContractAmendment>
    findByAmendmentIdAndBaseContract_Order_OrderId(
            Long amendmentId,
            Long orderId
    );

    Optional<ContractAmendment>
    findByResultingContract_ContractId(Long contractId);

    boolean
    existsByBaseContract_Order_OrderIdAndAmendmentStatus(
            Long orderId,
            String amendmentStatus
    );
}
