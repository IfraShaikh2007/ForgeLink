
package com.forgelink.dto;

import com.forgelink.entity.ProductionTracking;

import java.time.LocalDateTime;

public class ProductionTrackingResponse {

    private Long productionId;
    private Long orderId;
    private String currentStage;
    private String progressNotes;
    private LocalDateTime startedAt;
    private LocalDateTime lastUpdatedAt;

    public ProductionTrackingResponse(ProductionTracking production) {

        this.productionId = production.getProductionId();

        this.orderId = production.getOrder()
                .getOrderId();

        this.currentStage = production.getCurrentStage();

        this.progressNotes = production.getProgressNotes();

        this.startedAt = production.getStartedAt();

        this.lastUpdatedAt = production.getLastUpdatedAt();
    }

    public Long getProductionId() {
        return productionId;
    }

    public Long getOrderId() {
        return orderId;
    }

    public String getCurrentStage() {
        return currentStage;
    }

    public String getProgressNotes() {
        return progressNotes;
    }

    public LocalDateTime getStartedAt() {
        return startedAt;
    }

    public LocalDateTime getLastUpdatedAt() {
        return lastUpdatedAt;
    }
}
