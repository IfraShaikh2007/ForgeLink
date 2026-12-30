
package com.forgelink.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "production_milestone_submissions",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_milestone_submission_number",
            columnNames = {"milestone_id", "submission_number"}
        )
    }
)
public class ProductionMilestoneSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "submission_id")
    private Long submissionId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "milestone_id", nullable = false)
    private ProductionMilestone milestone;

    @Column(name = "submission_number", nullable = false)
    private Integer submissionNumber;

    @Column(nullable = false, length = 2000)
    private String manufacturerNotes;

    @Column(nullable = false, length = 30)
    private String submissionStatus = "SUBMITTED";

    @Column(length = 1000)
    private String buyerRemarks;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by_business_id")
    private Business reviewedBy;

    @Column(nullable = false, updatable = false)
    private LocalDateTime submittedAt;

    private LocalDateTime reviewedAt;

    @PrePersist
    protected void onCreate() {
        submittedAt = LocalDateTime.now();
    }

    public Long getSubmissionId() {
        return submissionId;
    }

    public ProductionMilestone getMilestone() {
        return milestone;
    }

    public void setMilestone(ProductionMilestone milestone) {
        this.milestone = milestone;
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

    public Business getReviewedBy() {
        return reviewedBy;
    }

    public void setReviewedBy(Business reviewedBy) {
        this.reviewedBy = reviewedBy;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }

    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }

    public void setReviewedAt(LocalDateTime reviewedAt) {
        this.reviewedAt = reviewedAt;
    }
}
