
package com.forgelink.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "production_milestones")
public class ProductionMilestone {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "milestone_id")
    private Long milestoneId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "production_id", nullable = false)
    private ProductionTracking productionTracking;

    @Column(nullable = false, length = 100)
    private String milestoneName;

    @Column(nullable = false, length = 30)
    private String milestoneStatus = "NOT_STARTED";

    @Column(length = 2000)
    private String manufacturerNotes;

    @Column(length = 1000)
    private String buyerRemarks;

    private LocalDateTime submittedAt;

    private LocalDateTime reviewedAt;

    @PrePersist
    protected void onCreate() {
        if (milestoneStatus == null) {
            milestoneStatus = "NOT_STARTED";
        }
    }

    public Long getMilestoneId() {
        return milestoneId;
    }

    public ProductionTracking getProductionTracking() {
        return productionTracking;
    }

    public void setProductionTracking(ProductionTracking productionTracking) {
        this.productionTracking = productionTracking;
    }

    public String getMilestoneName() {
        return milestoneName;
    }

    public void setMilestoneName(String milestoneName) {
        this.milestoneName = milestoneName;
    }

    public String getMilestoneStatus() {
        return milestoneStatus;
    }

    public void setMilestoneStatus(String milestoneStatus) {
        this.milestoneStatus = milestoneStatus;
    }

    public String getManufacturerNotes() {
        return manufacturerNotes;
    }

    public void setManufacturerNotes(String manufacturerNotes) {
        this.manufacturerNotes = manufacturerNotes;
    }

    public String getBuyerRemarks() {
        return buyerRemarks;
    }

    public void setBuyerRemarks(String buyerRemarks) {
        this.buyerRemarks = buyerRemarks;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }

    public void setSubmittedAt(LocalDateTime submittedAt) {
        this.submittedAt = submittedAt;
    }

    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }

    public void setReviewedAt(LocalDateTime reviewedAt) {
        this.reviewedAt = reviewedAt;
    }
}
