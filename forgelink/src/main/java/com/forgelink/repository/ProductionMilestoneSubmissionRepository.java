
package com.forgelink.repository;

import com.forgelink.entity.ProductionMilestoneSubmission;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductionMilestoneSubmissionRepository
        extends JpaRepository<ProductionMilestoneSubmission, Long> {

    List<ProductionMilestoneSubmission>
    findByMilestone_MilestoneIdOrderBySubmissionNumberAsc(
            Long milestoneId
    );

    Optional<ProductionMilestoneSubmission>
    findBySubmissionIdAndMilestone_MilestoneId(
            Long submissionId,
            Long milestoneId
    );

    Optional<ProductionMilestoneSubmission>
    findTopByMilestone_MilestoneIdOrderBySubmissionNumberDesc(
            Long milestoneId
    );

    boolean existsByMilestone_MilestoneIdAndSubmissionStatus(
            Long milestoneId,
            String submissionStatus
    );
}
