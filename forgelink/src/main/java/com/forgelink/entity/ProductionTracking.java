
package com.forgelink.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "production_tracking",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_production_tracking_order",
            columnNames = {"order_id"}
        )
    }
)
public class ProductionTracking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "production_id")
    private Long productionId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false, unique = true)
    private Order order;

    @Column(nullable = false, length = 50)
    private String currentStage = "NOT_STARTED";

    @Column(length = 2000)
    private String progressNotes;

    private LocalDateTime startedAt;

    private LocalDateTime lastUpdatedAt;

    // ADMIN REVIEW / DISPUTE TRACKING

    @Column(nullable = false)
    private Boolean disputeRequired = false;

    @Column(length = 1000)
    private String disputeReason;

    private LocalDateTime disputeRequiredAt;

    // ADMIN FINAL RESUBMISSION AUTHORIZATION

    @Column(nullable = false)
    private Boolean finalResubmissionAuthorized = false;

    @Column(nullable = false)
    private Boolean finalResubmissionUsed = false;

    @Column(name = "final_resubmission_milestone_id")
    private Long finalResubmissionMilestoneId;

    @Column(length = 1000)
    private String adminDecisionRemarks;

    @Column(length = 255)
    private String adminAuthorizedByEmail;

    private LocalDateTime adminAuthorizedAt;

    // LIFECYCLE CALLBACKS

    @PrePersist
    protected void onCreate() {

        LocalDateTime now = LocalDateTime.now();

        if (startedAt == null) {
            startedAt = now;
        }

        lastUpdatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        lastUpdatedAt = LocalDateTime.now();
    }

    // GETTERS AND SETTERS

    public Long getProductionId() {
        return productionId;
    }

    public void setProductionId(Long productionId) {
        this.productionId = productionId;
    }

    public Order getOrder() {
        return order;
    }

    public void setOrder(Order order) {
        this.order = order;
    }

    public String getCurrentStage() {
        return currentStage;
    }

    public void setCurrentStage(String currentStage) {
        this.currentStage = currentStage;
    }

    public String getProgressNotes() {
        return progressNotes;
    }

    public void setProgressNotes(String progressNotes) {
        this.progressNotes = progressNotes;
    }

    public LocalDateTime getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(LocalDateTime startedAt) {
        this.startedAt = startedAt;
    }

    public LocalDateTime getLastUpdatedAt() {
        return lastUpdatedAt;
    }

    public void setLastUpdatedAt(LocalDateTime lastUpdatedAt) {
        this.lastUpdatedAt = lastUpdatedAt;
    }

    public Boolean getDisputeRequired() {
        return disputeRequired;
    }

    public void setDisputeRequired(Boolean disputeRequired) {
        this.disputeRequired = disputeRequired;
    }

    public String getDisputeReason() {
        return disputeReason;
    }

    public void setDisputeReason(String disputeReason) {
        this.disputeReason = disputeReason;
    }

    public LocalDateTime getDisputeRequiredAt() {
        return disputeRequiredAt;
    }

    public void setDisputeRequiredAt(LocalDateTime disputeRequiredAt) {
        this.disputeRequiredAt = disputeRequiredAt;
    }

    public Boolean getFinalResubmissionAuthorized() {
        return finalResubmissionAuthorized;
    }

    public void setFinalResubmissionAuthorized(Boolean authorized) {
        this.finalResubmissionAuthorized = authorized;
    }

    public Boolean getFinalResubmissionUsed() {
        return finalResubmissionUsed;
    }

    public void setFinalResubmissionUsed(Boolean used) {
        this.finalResubmissionUsed = used;
    }

    public Long getFinalResubmissionMilestoneId() {
        return finalResubmissionMilestoneId;
    }

    public void setFinalResubmissionMilestoneId(Long milestoneId) {
        this.finalResubmissionMilestoneId = milestoneId;
    }

    public String getAdminDecisionRemarks() {
        return adminDecisionRemarks;
    }

    public void setAdminDecisionRemarks(String remarks) {
        this.adminDecisionRemarks = remarks;
    }

    public String getAdminAuthorizedByEmail() {
        return adminAuthorizedByEmail;
    }

    public void setAdminAuthorizedByEmail(String email) {
        this.adminAuthorizedByEmail = email;
    }

    public LocalDateTime getAdminAuthorizedAt() {
        return adminAuthorizedAt;
    }

    public void setAdminAuthorizedAt(LocalDateTime authorizedAt) {
        this.adminAuthorizedAt = authorizedAt;
    }
}
