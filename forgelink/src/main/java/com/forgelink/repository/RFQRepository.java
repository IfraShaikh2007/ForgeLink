
package com.forgelink.repository;

import com.forgelink.entity.RFQ;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RFQRepository extends JpaRepository<RFQ, Long> {

    // Get all RFQs created by a particular buyer
    List<RFQ> findByBuyer_BusinessId(Long businessId);

    // Get all RFQs with a particular status
    List<RFQ> findByStatus(String status);

    // Find a specific RFQ belonging to a particular buyer
    Optional<RFQ> findByRfqIdAndBuyer_BusinessId(
            Long rfqId,
            Long businessId
    );

    // General RFQs are visible to all manufacturers.
    // Product-linked RFQs are visible only to the product's manufacturer.
    @Query("""
            SELECT r FROM RFQ r
            LEFT JOIN r.product p
            WHERE r.status = :status
            AND (
                p IS NULL
                OR p.manufacturer.businessId = :manufacturerId
            )
            """)
    List<RFQ> findVisibleRFQsForManufacturer(
            @Param("status") String status,
            @Param("manufacturerId") Long manufacturerId
    );
}
