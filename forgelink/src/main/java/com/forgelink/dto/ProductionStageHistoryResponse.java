package com.forgelink.dto;

import com.forgelink.entity.ProductionStageHistory;

import java.time.LocalDateTime;

public class ProductionStageHistoryResponse {

    private Long historyId;
    private String previousStage;
    private String newStage;
    private String notes;
    private LocalDateTime changedAt;

    public ProductionStageHistoryResponse(ProductionStageHistory history) {

        this.historyId = history.getHistoryId();
        this.previousStage = history.getPreviousStage();
        this.newStage = history.getNewStage();
        this.notes = history.getNotes();
        this.changedAt = history.getChangedAt();
    }

    public Long getHistoryId() {
        return historyId;
    }

    public String getPreviousStage() {
        return previousStage;
    }

    public String getNewStage() {
        return newStage;
    }

    public String getNotes() {
        return notes;
    }

    public LocalDateTime getChangedAt() {
        return changedAt;
    }
}