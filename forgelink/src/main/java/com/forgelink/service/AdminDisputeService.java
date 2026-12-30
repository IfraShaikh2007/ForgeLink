
package com.forgelink.service;

import com.forgelink.dto.AdminDisputeResponse;
import com.forgelink.entity.ProductionEvidence;
import com.forgelink.entity.ProductionMilestone;
import com.forgelink.entity.ProductionMilestoneSubmission;
import com.forgelink.entity.ProductionTracking;

import com.forgelink.repository.ProductionEvidenceRepository;
import com.forgelink.repository.ProductionMilestoneRepository;
import com.forgelink.repository.ProductionMilestoneSubmissionRepository;
import com.forgelink.repository.ProductionTrackingRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class AdminDisputeService {

    private final ProductionTrackingRepository trackingRepository;
    private final ProductionMilestoneRepository milestoneRepository;
    private final ProductionMilestoneSubmissionRepository submissionRepository;
    private final ProductionEvidenceRepository evidenceRepository;

    public AdminDisputeService(
            ProductionTrackingRepository trackingRepository,
            ProductionMilestoneRepository milestoneRepository,
            ProductionMilestoneSubmissionRepository submissionRepository,
            ProductionEvidenceRepository evidenceRepository) {

        this.trackingRepository = trackingRepository;
        this.milestoneRepository = milestoneRepository;
        this.submissionRepository = submissionRepository;
        this.evidenceRepository = evidenceRepository;
    }

    @Transactional(readOnly = true)
    public List<AdminDisputeResponse> getDisputedOrders() {

        List<ProductionTracking> disputedTrackings =
                trackingRepository.findByDisputeRequiredTrue();

        List<AdminDisputeResponse> responses = new ArrayList<>();

        for (ProductionTracking tracking : disputedTrackings) {

            Optional<ProductionMilestone> milestoneOptional =
                    findDisputedMilestone(tracking);

            if (milestoneOptional.isEmpty()) {
                continue;
            }

            ProductionMilestone milestone = milestoneOptional.get();

            List<ProductionMilestoneSubmission> submissions =
                    submissionRepository
                            .findByMilestone_MilestoneIdOrderBySubmissionNumberAsc(
                                    milestone.getMilestoneId());

            List<ProductionEvidence> evidenceList = new ArrayList<>();

            for (ProductionMilestoneSubmission submission : submissions) {

                List<ProductionEvidence> evidence =
                        evidenceRepository
                                .findBySubmission_SubmissionIdOrderByUploadedAtAsc(
                                        submission.getSubmissionId());

                evidenceList.addAll(evidence);
            }

            responses.add(
                    new AdminDisputeResponse(
                            tracking,
                            milestone,
                            submissions,
                            evidenceList
                    )
            );
        }

        return responses;
    }

    private Optional<ProductionMilestone> findDisputedMilestone(
            ProductionTracking tracking) {

        // Once authorized, use the exact milestone saved by the admin action.
        if (tracking.getFinalResubmissionMilestoneId() != null) {

            return milestoneRepository
                    .findByMilestoneIdAndProductionTracking_ProductionId(
                            tracking.getFinalResubmissionMilestoneId(),
                            tracking.getProductionId()
                    );
        }

        // Before authorization, identify the milestone that reached
        // three rejected submissions and requires rework.
        List<ProductionMilestone> milestones =
                milestoneRepository
                        .findByProductionTracking_ProductionIdOrderByMilestoneIdAsc(
                                tracking.getProductionId());

        ProductionMilestone matchingMilestone = null;

        for (ProductionMilestone milestone : milestones) {

            if (!"REWORK_REQUIRED".equals(
                    milestone.getMilestoneStatus())) {
                continue;
            }

            List<ProductionMilestoneSubmission> submissions =
                    submissionRepository
                            .findByMilestone_MilestoneIdOrderBySubmissionNumberAsc(
                                    milestone.getMilestoneId());

            if (hasThreeRejectedAttempts(submissions)) {

                // Do not guess if multiple milestones match.
                if (matchingMilestone != null) {
                    return Optional.empty();
                }

                matchingMilestone = milestone;
            }
        }

        return Optional.ofNullable(matchingMilestone);
    }

    private boolean hasThreeRejectedAttempts(
            List<ProductionMilestoneSubmission> submissions) {

        if (submissions.size() < 3) {
            return false;
        }

        for (int i = 0; i < 3; i++) {

            ProductionMilestoneSubmission submission = submissions.get(i);

            if (!Integer.valueOf(i + 1).equals(
                    submission.getSubmissionNumber())) {
                return false;
            }

            if (!"REJECTED".equals(
                    submission.getSubmissionStatus())) {
                return false;
            }
        }

        return true;
    }
}
