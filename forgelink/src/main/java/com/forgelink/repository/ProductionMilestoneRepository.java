
package com.forgelink.repository;

import com.forgelink.entity.ProductionMilestone;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductionMilestoneRepository
        extends JpaRepository<ProductionMilestone, Long> {

    List<ProductionMilestone>
    findByProductionTracking_ProductionIdOrderByMilestoneIdAsc(
            Long productionId
    );

    Optional<ProductionMilestone>
    findByMilestoneIdAndProductionTracking_ProductionId(
            Long milestoneId,
            Long productionId
    );

    boolean existsByProductionTracking_ProductionIdAndMilestoneName(
            Long productionId,
            String milestoneName
    );
    boolean existsByProductionTracking_ProductionIdAndMilestoneNameAndMilestoneStatus(
        Long productionId,
        String milestoneName,
        String milestoneStatus
);
}
