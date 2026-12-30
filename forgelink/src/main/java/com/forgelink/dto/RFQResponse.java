
package com.forgelink.dto;

import com.forgelink.entity.RFQ;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class RFQResponse {

    private Long rfqId;
    private String componentName;
    private String description;
    private String material;
    private String dimensions;
    private String tolerances;
    private Long quantity;
    private BigDecimal targetBudget;
    private String deliveryCity;
    private String deliveryState;
    private String deliveryCountry;
    private LocalDate requiredDeliveryDate;
    private String inspectionRequirements;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public RFQResponse(RFQ rfq) {
        this.rfqId = rfq.getRfqId();
        this.componentName = rfq.getComponentName();
        this.description = rfq.getDescription();
        this.material = rfq.getMaterial();
        this.dimensions = rfq.getDimensions();
        this.tolerances = rfq.getTolerances();
        this.quantity = rfq.getQuantity();
        this.targetBudget = rfq.getTargetBudget();
        this.deliveryCity = rfq.getDeliveryCity();
        this.deliveryState = rfq.getDeliveryState();
        this.deliveryCountry = rfq.getDeliveryCountry();
        this.requiredDeliveryDate = rfq.getRequiredDeliveryDate();
        this.inspectionRequirements = rfq.getInspectionRequirements();
        this.status = rfq.getStatus();
        this.createdAt = rfq.getCreatedAt();
        this.updatedAt = rfq.getUpdatedAt();
    }

    public Long getRfqId() { return rfqId; }
    public String getComponentName() { return componentName; }
    public String getDescription() { return description; }
    public String getMaterial() { return material; }
    public String getDimensions() { return dimensions; }
    public String getTolerances() { return tolerances; }
    public Long getQuantity() { return quantity; }
    public BigDecimal getTargetBudget() { return targetBudget; }
    public String getDeliveryCity() { return deliveryCity; }
    public String getDeliveryState() { return deliveryState; }
    public String getDeliveryCountry() { return deliveryCountry; }
    public LocalDate getRequiredDeliveryDate() { return requiredDeliveryDate; }
    public String getInspectionRequirements() { return inspectionRequirements; }
    public String getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}