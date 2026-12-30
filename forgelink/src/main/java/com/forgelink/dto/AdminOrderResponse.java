
package com.forgelink.dto;

import com.forgelink.entity.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class AdminOrderResponse {

    // ORDER DETAILS

    private Long orderId;
    private String componentName;
    private Long quantity;

    private BigDecimal unitPrice;
    private BigDecimal totalAmount;

    private Integer batchLeadTimeDays;
    private String orderStatus;

    private String buyerBusinessName;
    private String buyerEmail;

    private String manufacturerBusinessName;
    private String manufacturerEmail;

    private String deliveryCity;
    private String deliveryState;
    private String deliveryCountry;

    private LocalDate requiredDeliveryDate;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // PRODUCTION DETAILS

    private ProductionDetails production;

    // SHIPMENT DETAILS

    private ShipmentDetails shipment;

    // EXISTING CONSTRUCTOR

    public AdminOrderResponse(Order order) {
        this(order, null, null, null, null, null);
    }

    // COMPLETE CONSTRUCTOR

    public AdminOrderResponse(
            Order order,
            ProductionTracking tracking,
            List<ProductionMilestone> milestones,
            Shipment shipment,
            Map<Long, List<ProductionMilestoneSubmission>> submissionsByMilestone,
            Map<Long, List<ProductionEvidence>> evidenceBySubmission
    ) {

        Quotation quotation = order.getQuotation();
        RFQ rfq = quotation.getRfq();

        this.orderId = order.getOrderId();
        this.componentName = rfq.getComponentName();
        this.quantity = rfq.getQuantity();

        this.unitPrice = quotation.getUnitPrice();

        this.totalAmount = quotation.getUnitPrice()
                .multiply(BigDecimal.valueOf(rfq.getQuantity()));

        this.batchLeadTimeDays = quotation.getBatchLeadTimeDays();
        this.orderStatus = order.getOrderStatus();

        this.buyerBusinessName =
                order.getBuyer().getBusinessName();

        this.buyerEmail =
                order.getBuyer().getUser().getEmail();

        this.manufacturerBusinessName =
                order.getManufacturer().getBusinessName();

        this.manufacturerEmail =
                order.getManufacturer().getUser().getEmail();

        this.deliveryCity = rfq.getDeliveryCity();
        this.deliveryState = rfq.getDeliveryState();
        this.deliveryCountry = rfq.getDeliveryCountry();

        this.requiredDeliveryDate = rfq.getRequiredDeliveryDate();

        this.createdAt = order.getCreatedAt();
        this.updatedAt = order.getUpdatedAt();

        // PRODUCTION MAPPING

        if (tracking != null) {
            this.production = new ProductionDetails(
                    tracking,
                    milestones,
                    submissionsByMilestone,
                    evidenceBySubmission
            );
        }

        // SHIPMENT MAPPING

        if (shipment != null) {
            this.shipment = new ShipmentDetails(shipment);
        }
    }

    // PRODUCTION DETAILS DTO

    public static class ProductionDetails {

        private Long productionId;
        private String currentStage;
        private String progressNotes;

        private LocalDateTime startedAt;
        private LocalDateTime lastUpdatedAt;

        private Boolean disputeRequired;
        private String disputeReason;
        private LocalDateTime disputeRequiredAt;

        private Boolean finalResubmissionAuthorized;
        private Boolean finalResubmissionUsed;

        private String adminDecisionRemarks;
        private String adminAuthorizedByEmail;
        private LocalDateTime adminAuthorizedAt;

        private List<MilestoneDetails> milestones = new ArrayList<>();

        public ProductionDetails(
                ProductionTracking tracking,
                List<ProductionMilestone> milestoneList,
                Map<Long, List<ProductionMilestoneSubmission>> submissionsByMilestone,
                Map<Long, List<ProductionEvidence>> evidenceBySubmission
        ) {

            this.productionId = tracking.getProductionId();
            this.currentStage = tracking.getCurrentStage();
            this.progressNotes = tracking.getProgressNotes();

            this.startedAt = tracking.getStartedAt();
            this.lastUpdatedAt = tracking.getLastUpdatedAt();

            this.disputeRequired = tracking.getDisputeRequired();
            this.disputeReason = tracking.getDisputeReason();
            this.disputeRequiredAt = tracking.getDisputeRequiredAt();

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

            if (milestoneList != null) {
                for (ProductionMilestone milestone : milestoneList) {

                    Long milestoneId = milestone.getMilestoneId();

                    List<ProductionMilestoneSubmission> submissions =
                            submissionsByMilestone.getOrDefault(
                                    milestoneId,
                                    new ArrayList<>()
                            );

                    this.milestones.add(
                            new MilestoneDetails(
                                    milestone,
                                    submissions,
                                    evidenceBySubmission
                            )
                    );
                }
            }
        }

        public Long getProductionId() { return productionId; }
        public String getCurrentStage() { return currentStage; }
        public String getProgressNotes() { return progressNotes; }
        public LocalDateTime getStartedAt() { return startedAt; }
        public LocalDateTime getLastUpdatedAt() { return lastUpdatedAt; }
        public Boolean getDisputeRequired() { return disputeRequired; }
        public String getDisputeReason() { return disputeReason; }
        public LocalDateTime getDisputeRequiredAt() { return disputeRequiredAt; }
        public Boolean getFinalResubmissionAuthorized() { return finalResubmissionAuthorized; }
        public Boolean getFinalResubmissionUsed() { return finalResubmissionUsed; }
        public String getAdminDecisionRemarks() { return adminDecisionRemarks; }
        public String getAdminAuthorizedByEmail() { return adminAuthorizedByEmail; }
        public LocalDateTime getAdminAuthorizedAt() { return adminAuthorizedAt; }
        public List<MilestoneDetails> getMilestones() { return milestones; }
    }

    // MILESTONE DETAILS DTO

    public static class MilestoneDetails {

        private Long milestoneId;
        private String milestoneName;
        private String milestoneStatus;
        private String manufacturerNotes;
        private String buyerRemarks;
        private LocalDateTime submittedAt;
        private LocalDateTime reviewedAt;

        private List<SubmissionDetails> submissions = new ArrayList<>();

        public MilestoneDetails(
                ProductionMilestone milestone,
                List<ProductionMilestoneSubmission> submissionList,
                Map<Long, List<ProductionEvidence>> evidenceBySubmission
        ) {

            this.milestoneId = milestone.getMilestoneId();
            this.milestoneName = milestone.getMilestoneName();
            this.milestoneStatus = milestone.getMilestoneStatus();
            this.manufacturerNotes = milestone.getManufacturerNotes();
            this.buyerRemarks = milestone.getBuyerRemarks();
            this.submittedAt = milestone.getSubmittedAt();
            this.reviewedAt = milestone.getReviewedAt();

            if (submissionList != null) {
                for (ProductionMilestoneSubmission submission : submissionList) {

                    List<ProductionEvidence> evidence =
                            evidenceBySubmission.getOrDefault(
                                    submission.getSubmissionId(),
                                    new ArrayList<>()
                            );

                    this.submissions.add(
                            new SubmissionDetails(submission, evidence)
                    );
                }
            }
        }

        public Long getMilestoneId() { return milestoneId; }
        public String getMilestoneName() { return milestoneName; }
        public String getMilestoneStatus() { return milestoneStatus; }
        public String getManufacturerNotes() { return manufacturerNotes; }
        public String getBuyerRemarks() { return buyerRemarks; }
        public LocalDateTime getSubmittedAt() { return submittedAt; }
        public LocalDateTime getReviewedAt() { return reviewedAt; }
        public List<SubmissionDetails> getSubmissions() { return submissions; }
    }

    // SUBMISSION DETAILS DTO

    public static class SubmissionDetails {

        private Long submissionId;
        private Integer submissionNumber;
        private String manufacturerNotes;
        private String submissionStatus;
        private String buyerRemarks;

        private String reviewedByBusinessName;
        private String reviewedByEmail;

        private LocalDateTime submittedAt;
        private LocalDateTime reviewedAt;

        private List<EvidenceDetails> evidence = new ArrayList<>();

        public SubmissionDetails(
                ProductionMilestoneSubmission submission,
                List<ProductionEvidence> evidenceList
        ) {

            this.submissionId = submission.getSubmissionId();
            this.submissionNumber = submission.getSubmissionNumber();
            this.manufacturerNotes = submission.getManufacturerNotes();
            this.submissionStatus = submission.getSubmissionStatus();
            this.buyerRemarks = submission.getBuyerRemarks();

            if (submission.getReviewedBy() != null) {
                this.reviewedByBusinessName =
                        submission.getReviewedBy().getBusinessName();

                this.reviewedByEmail =
                        submission.getReviewedBy().getUser().getEmail();
            }

            this.submittedAt = submission.getSubmittedAt();
            this.reviewedAt = submission.getReviewedAt();

            if (evidenceList != null) {
                for (ProductionEvidence item : evidenceList) {
                    this.evidence.add(new EvidenceDetails(item));
                }
            }
        }

        public Long getSubmissionId() { return submissionId; }
        public Integer getSubmissionNumber() { return submissionNumber; }
        public String getManufacturerNotes() { return manufacturerNotes; }
        public String getSubmissionStatus() { return submissionStatus; }
        public String getBuyerRemarks() { return buyerRemarks; }
        public String getReviewedByBusinessName() { return reviewedByBusinessName; }
        public String getReviewedByEmail() { return reviewedByEmail; }
        public LocalDateTime getSubmittedAt() { return submittedAt; }
        public LocalDateTime getReviewedAt() { return reviewedAt; }
        public List<EvidenceDetails> getEvidence() { return evidence; }
    }

    // EVIDENCE DETAILS DTO

    public static class EvidenceDetails {

        private Long evidenceId;
        private String originalFileName;
        private String contentType;
        private Long fileSize;
        private LocalDateTime uploadedAt;
        private String uploadedByBusinessName;

        public EvidenceDetails(ProductionEvidence evidence) {

            this.evidenceId = evidence.getEvidenceId();
            this.originalFileName = evidence.getOriginalFileName();
            this.contentType = evidence.getContentType();
            this.fileSize = evidence.getFileSize();
            this.uploadedAt = evidence.getUploadedAt();

            if (evidence.getUploadedBy() != null) {
                this.uploadedByBusinessName =
                        evidence.getUploadedBy().getBusinessName();
            }
        }

        public Long getEvidenceId() { return evidenceId; }
        public String getOriginalFileName() { return originalFileName; }
        public String getContentType() { return contentType; }
        public Long getFileSize() { return fileSize; }
        public LocalDateTime getUploadedAt() { return uploadedAt; }
        public String getUploadedByBusinessName() { return uploadedByBusinessName; }
    }

    // SHIPMENT DETAILS DTO

    public static class ShipmentDetails {

        private Long shipmentId;
        private String carrierName;
        private String trackingNumber;

        private LocalDate dispatchDate;
        private LocalDate expectedDeliveryDate;

        private LocalDateTime deliveredAt;

        private String shipmentStatus;
        private String dispatchRemarks;

        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        public ShipmentDetails(Shipment shipment) {

            this.shipmentId = shipment.getShipmentId();
            this.carrierName = shipment.getCarrierName();
            this.trackingNumber = shipment.getTrackingNumber();

            this.dispatchDate = shipment.getDispatchDate();
            this.expectedDeliveryDate = shipment.getExpectedDeliveryDate();

            this.deliveredAt = shipment.getDeliveredAt();

            this.shipmentStatus = shipment.getShipmentStatus();
            this.dispatchRemarks = shipment.getDispatchRemarks();

            this.createdAt = shipment.getCreatedAt();
            this.updatedAt = shipment.getUpdatedAt();
        }

        public Long getShipmentId() { return shipmentId; }
        public String getCarrierName() { return carrierName; }
        public String getTrackingNumber() { return trackingNumber; }
        public LocalDate getDispatchDate() { return dispatchDate; }
        public LocalDate getExpectedDeliveryDate() { return expectedDeliveryDate; }
        public LocalDateTime getDeliveredAt() { return deliveredAt; }
        public String getShipmentStatus() { return shipmentStatus; }
        public String getDispatchRemarks() { return dispatchRemarks; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public LocalDateTime getUpdatedAt() { return updatedAt; }
    }

    // MAIN GETTERS

    public Long getOrderId() { return orderId; }
    public String getComponentName() { return componentName; }
    public Long getQuantity() { return quantity; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public Integer getBatchLeadTimeDays() { return batchLeadTimeDays; }
    public String getOrderStatus() { return orderStatus; }
    public String getBuyerBusinessName() { return buyerBusinessName; }
    public String getBuyerEmail() { return buyerEmail; }
    public String getManufacturerBusinessName() { return manufacturerBusinessName; }
    public String getManufacturerEmail() { return manufacturerEmail; }
    public String getDeliveryCity() { return deliveryCity; }
    public String getDeliveryState() { return deliveryState; }
    public String getDeliveryCountry() { return deliveryCountry; }
    public LocalDate getRequiredDeliveryDate() { return requiredDeliveryDate; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public ProductionDetails getProduction() { return production; }
    public ShipmentDetails getShipment() { return shipment; }
}
