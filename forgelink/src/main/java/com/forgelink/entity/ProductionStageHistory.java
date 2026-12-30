
package com.forgelink.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "production_stage_history")
public class ProductionStageHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "history_id")
    private Long historyId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "production_id", nullable = false)
    private ProductionTracking productionTracking;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "changed_by_business_id", nullable = false)
    private Business changedBy;

    @Column(name = "previous_stage", length = 50)
    private String previousStage;

    @Column(name = "new_stage", nullable = false, length = 50)
    private String newStage;

    @Column(length = 2000)
    private String notes;

    @Column(nullable = false, updatable = false)
    private LocalDateTime changedAt;

    @PrePersist
    protected void onCreate() {
        changedAt = LocalDateTime.now();
    }

    public Long getHistoryId() {
        return historyId;
    }

    public ProductionTracking getProductionTracking() {
        return productionTracking;
    }

    public void setProductionTracking(ProductionTracking productionTracking) {
        this.productionTracking = productionTracking;
    }

    public Business getChangedBy() {
        return changedBy;
    }

    public void setChangedBy(Business changedBy) {
        this.changedBy = changedBy;
    }

    public String getPreviousStage() {
        return previousStage;
    }

    public void setPreviousStage(String previousStage) {
        this.previousStage = previousStage;
    }

    public String getNewStage() {
        return newStage;
    }

    public void setNewStage(String newStage) {
        this.newStage = newStage;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public LocalDateTime getChangedAt() {
        return changedAt;
    }
}
