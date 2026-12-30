
package com.forgelink.dto;

import com.forgelink.entity.Business;
import com.forgelink.entity.Order;
import com.forgelink.entity.ProductionEvidence;
import com.forgelink.entity.ProductionMilestone;
import com.forgelink.entity.ProductionMilestoneSubmission;
import com.forgelink.entity.ProductionTracking;

import java.time.LocalDateTime;
import java.util.List;

public class AdminDisputeResponse {

    private Long orderId;
    private String orderStatus;

    private Long productionId;
    private String currentStage;

    private String buyerBusinessName;
    private String buyerContactPerson;

    private String manufacturerBusinessName;
    private String manufacturerContactPerson;

    private String disputeReason;
    private LocalDateTime disputeRequiredAt;

    private Long milestoneId;
    private String milestoneName;
    private String milestoneStatus;

    private Boolean finalResubmissionAuthorized;
    private Boolean finalResubmissionUsed;

    private String adminDecisionRemarks;
    private String adminAuthorizedByEmail;
    private LocalDateTime adminAuthorizedAt;

    private List<SubmissionDetails> submissions;

    public AdminDisputeResponse(
            ProductionTracking tracking,
            ProductionMilestone milestone,
            List<ProductionMilestoneSubmission> submissions,
            List<ProductionEvidence> evidence) {

        Order order = tracking.getOrder();

        Business buyer = order.getBuyer();
        Business manufacturer = order.getManufacturer();

        this.orderId = order.getOrderId();
        this.orderStatus = order.getOrderStatus();

        this.productionId = tracking.getProductionId();
        this.currentStage = tracking.getCurrentStage();

        this.buyerBusinessName = buyer.getBusinessName();
        this.buyerContactPerson = buyer.getContactPerson();

        this.manufacturerBusinessName =
                manufacturer.getBusinessName();

        this.manufacturerContactPerson =
                manufacturer.getContactPerson();

        this.disputeReason = tracking.getDisputeReason();
        this.disputeRequiredAt = tracking.getDisputeRequiredAt();

        this.milestoneId = milestone.getMilestoneId();
        this.milestoneName = milestone.getMilestoneName();
        this.milestoneStatus = milestone.getMilestoneStatus();

        this.finalResubmissionAuthorized =
                tracking.getFinalResubmissionAuthorized();

        this.finalResubmissionUsed =
                tracking.getFinalResubmissionUsed();

        this.adminDecisionRemarks =
                tracking.getAdminDecisionRemarks();

        this.adminAuthorizedByEmail =
                tracking.getAdminAuthorizedByEmail();

        this.adminAuthorizedAt =
                tracking.getAdminAuthorizedAt();

        this.submissions = submissions.stream()
                .map(submission -> {

                    List<EvidenceDetails> submissionEvidence =
                            evidence.stream()
                                    .filter(item -> item.getSubmission()
                                            .getSubmissionId()
                                            .equals(submission.getSubmissionId()))
                                    .map(EvidenceDetails::new)
                                    .toList();

                    return new SubmissionDetails(
                            submission,
                            submissionEvidence
                    );
                })
                .toList();
    }

    public Long getOrderId() {
        return orderId;
    }

    public String getOrderStatus() {
        return orderStatus;
    }

    public Long getProductionId() {
        return productionId;
    }

    public String getCurrentStage() {
        return currentStage;
    }

    public String getBuyerBusinessName() {
        return buyerBusinessName;
    }

    public String getBuyerContactPerson() {
        return buyerContactPerson;
    }

    public String getManufacturerBusinessName() {
        return manufacturerBusinessName;
    }

    public String getManufacturerContactPerson() {
        return manufacturerContactPerson;
    }

    public String getDisputeReason() {
        return disputeReason;
    }

    public LocalDateTime getDisputeRequiredAt() {
        return disputeRequiredAt;
    }

    public Long getMilestoneId() {
        return milestoneId;
    }

    public String getMilestoneName() {
        return milestoneName;
    }

    public String getMilestoneStatus() {
        return milestoneStatus;
    }

    public Boolean getFinalResubmissionAuthorized() {
        return finalResubmissionAuthorized;
    }

    public Boolean getFinalResubmissionUsed() {
        return finalResubmissionUsed;
    }

    public String getAdminDecisionRemarks() {
        return adminDecisionRemarks;
    }

    public String getAdminAuthorizedByEmail() {
        return adminAuthorizedByEmail;
    }

    public LocalDateTime getAdminAuthorizedAt() {
        return adminAuthorizedAt;
    }

    public List<SubmissionDetails> getSubmissions() {
        return submissions;
    }

    public static class SubmissionDetails {

        private Long submissionId;
        private Integer submissionNumber;
        private String manufacturerNotes;
        private String submissionStatus;
        private String buyerRemarks;
        private LocalDateTime submittedAt;
        private LocalDateTime reviewedAt;
        private String reviewedByBusiness;
        private List<EvidenceDetails> evidence;

        public SubmissionDetails(
                ProductionMilestoneSubmission submission,
                List<EvidenceDetails> evidence) {

            this.submissionId = submission.getSubmissionId();
            this.submissionNumber = submission.getSubmissionNumber();
            this.manufacturerNotes = submission.getManufacturerNotes();
            this.submissionStatus = submission.getSubmissionStatus();
            this.buyerRemarks = submission.getBuyerRemarks();
            this.submittedAt = submission.getSubmittedAt();
            this.reviewedAt = submission.getReviewedAt();

            this.reviewedByBusiness =
                    submission.getReviewedBy() != null
                            ? submission.getReviewedBy().getBusinessName()
                            : null;

            this.evidence = evidence;
        }

        public Long getSubmissionId() {
            return submissionId;
        }

        public Integer getSubmissionNumber() {
            return submissionNumber;
        }

        public String getManufacturerNotes() {
            return manufacturerNotes;
        }

        public String getSubmissionStatus() {
            return submissionStatus;
        }

        public String getBuyerRemarks() {
            return buyerRemarks;
        }

        public LocalDateTime getSubmittedAt() {
            return submittedAt;
        }

        public LocalDateTime getReviewedAt() {
            return reviewedAt;
        }

        public String getReviewedByBusiness() {
            return reviewedByBusiness;
        }

        public List<EvidenceDetails> getEvidence() {
            return evidence;
        }
    }

    public static class EvidenceDetails {

        private Long evidenceId;
        private String originalFileName;
        private String contentType;
        private Long fileSize;
        private LocalDateTime uploadedAt;

        public EvidenceDetails(ProductionEvidence evidence) {

            this.evidenceId = evidence.getEvidenceId();
            this.originalFileName = evidence.getOriginalFileName();
            this.contentType = evidence.getContentType();
            this.fileSize = evidence.getFileSize();
            this.uploadedAt = evidence.getUploadedAt();
        }

        public Long getEvidenceId() {
            return evidenceId;
        }

        public String getOriginalFileName() {
            return originalFileName;
        }

        public String getContentType() {
            return contentType;
        }

        public Long getFileSize() {
            return fileSize;
        }

        public LocalDateTime getUploadedAt() {
            return uploadedAt;
        }
    }
}
