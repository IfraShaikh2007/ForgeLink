
package com.forgelink.repository;

import com.forgelink.entity.Quotation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuotationRepository extends JpaRepository<Quotation, Long> {

    // Get all quotations submitted by a manufacturer
    List<Quotation> findByManufacturer_BusinessId(Long businessId);

    // Get all quotations submitted for a particular RFQ
    List<Quotation> findByRfq_RfqId(Long rfqId);

    // Get all quotations received by a particular buyer
    List<Quotation> findByRfq_Buyer_BusinessId(Long businessId);

    // Check whether a manufacturer has already quoted on an RFQ
    Optional<Quotation> findByRfq_RfqIdAndManufacturer_BusinessId(
            Long rfqId,
            Long businessId
    );
}
