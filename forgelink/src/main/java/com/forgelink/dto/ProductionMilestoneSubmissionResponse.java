
package com.forgelink.dto;

import java.time.LocalDateTime;

public class ProductionMilestoneSubmissionResponse {

    private Long submissionId;
    private Long milestoneId;
    private String milestoneName;
    private Integer submissionNumber;
    private String manufacturerNotes;
    private String submissionStatus;
    private String buyerRemarks;
    private LocalDateTime reviewedAt;

    public ProductionMilestoneSubmissionResponse() {
    }

    public Long getSubmissionId() {
        return submissionId;
    }

    public void setSubmissionId(Long submissionId) {
        this.submissionId = submissionId;
    }

    public Long getMilestoneId() {
        return milestoneId;
    }

    public void setMilestoneId(Long milestoneId) {
        this.milestoneId = milestoneId;
    }

    public String getMilestoneName() {
        return milestoneName;
    }

    public void setMilestoneName(String milestoneName) {
        this.milestoneName = milestoneName;
    }

    public Integer getSubmissionNumber() {
        return submissionNumber;
    }

    public void setSubmissionNumber(Integer submissionNumber) {
        this.submissionNumber = submissionNumber;
    }

    public String getManufacturerNotes() {
        return manufacturerNotes;
    }

    public void setManufacturerNotes(String manufacturerNotes) {
        this.manufacturerNotes = manufacturerNotes;
    }

    public String getSubmissionStatus() {
        return submissionStatus;
    }

    public void setSubmissionStatus(String submissionStatus) {
        this.submissionStatus = submissionStatus;
    }

    public String getBuyerRemarks() {
        return buyerRemarks;
    }

    public void setBuyerRemarks(String buyerRemarks) {
        this.buyerRemarks = buyerRemarks;
    }

    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }

    public void setReviewedAt(LocalDateTime reviewedAt) {
        this.reviewedAt = reviewedAt;
    }
}
