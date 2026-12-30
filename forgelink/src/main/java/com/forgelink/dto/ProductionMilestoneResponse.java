package com.forgelink.dto;

import com.forgelink.entity.ProductionMilestone;

import java.time.LocalDateTime;

public class ProductionMilestoneResponse {

    private Long milestoneId;
    private String milestoneName;
    private String milestoneStatus;
    private String manufacturerNotes;
    private String buyerRemarks;
    private LocalDateTime submittedAt;
    private LocalDateTime reviewedAt;

    public ProductionMilestoneResponse(ProductionMilestone milestone) {

        this.milestoneId = milestone.getMilestoneId();
        this.milestoneName = milestone.getMilestoneName();
        this.milestoneStatus = milestone.getMilestoneStatus();
        this.manufacturerNotes = milestone.getManufacturerNotes();
        this.buyerRemarks = milestone.getBuyerRemarks();
        this.submittedAt = milestone.getSubmittedAt();
        this.reviewedAt = milestone.getReviewedAt();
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

    public String getManufacturerNotes() {
        return manufacturerNotes;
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
}