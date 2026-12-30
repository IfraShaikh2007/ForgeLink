
package com.forgelink.repository;

import com.forgelink.entity.Business;
import com.forgelink.entity.BusinessRole;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface BusinessRepository extends JpaRepository<Business, Long> {

    boolean existsByGstin(String gstin);

    Optional<Business> findByUser_Email(String email);

    @Query("""
        SELECT CASE WHEN COUNT(br) > 0 THEN true ELSE false END
        FROM BusinessRole br
        WHERE br.business.businessId = :businessId
        AND br.role = :role
    """)
    boolean hasBusinessRole(
            @Param("businessId") Long businessId,
            @Param("role") BusinessRole.Role role
    );
}
