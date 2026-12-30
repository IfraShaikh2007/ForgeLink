
package com.forgelink.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

public class ContractAmendmentRequest {

    @NotBlank(message = "Amendment reason is required")
    @Size(max = 1000)
    private String amendmentReason;

    @Size(max = 255)
    private String componentName;

    private String description;

    @Size(max = 255)
    private String material;

    @Size(max = 255)
    private String dimensions;

    @Size(max = 255)
    private String tolerances;

    @Positive(message = "Quantity must be greater than zero")
    private Long quantity;

    @DecimalMin(value = "0.01",
            message = "Unit price must be greater than zero")
    @Digits(integer = 10, fraction = 2)
    private BigDecimal unitPrice;

    @Positive(message = "Lead time must be greater than zero")
    private Integer batchLeadTimeDays;

    @FutureOrPresent(
            message = "Delivery date cannot be in the past"
    )
    private LocalDate requiredDeliveryDate;

    @Size(max = 255)
    private String deliveryCity;

    @Size(max = 255)
    private String deliveryState;

    @Size(max = 255)
    private String deliveryCountry;

    private String productionNotes;

    private String technicalComments;

    private String inspectionRequirements;

    public String getAmendmentReason() {
        return amendmentReason;
    }

    public void setAmendmentReason(String amendmentReason) {
        this.amendmentReason = amendmentReason;
    }

    public String getComponentName() {
        return componentName;
    }

    public void setComponentName(String componentName) {
        this.componentName = componentName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getMaterial() {
        return material;
    }

    public void setMaterial(String material) {
        this.material = material;
    }

    public String getDimensions() {
        return dimensions;
    }

    public void setDimensions(String dimensions) {
        this.dimensions = dimensions;
    }

    public String getTolerances() {
        return tolerances;
    }

    public void setTolerances(String tolerances) {
        this.tolerances = tolerances;
    }

    public Long getQuantity() {
        return quantity;
    }

    public void setQuantity(Long quantity) {
        this.quantity = quantity;
    }

    public BigDecimal getUnitPrice() {
        return unitPrice;
    }

    public void setUnitPrice(BigDecimal unitPrice) {
        this.unitPrice = unitPrice;
    }

    public Integer getBatchLeadTimeDays() {
        return batchLeadTimeDays;
    }

    public void setBatchLeadTimeDays(Integer batchLeadTimeDays) {
        this.batchLeadTimeDays = batchLeadTimeDays;
    }

    public LocalDate getRequiredDeliveryDate() {
        return requiredDeliveryDate;
    }

    public void setRequiredDeliveryDate(LocalDate requiredDeliveryDate) {
        this.requiredDeliveryDate = requiredDeliveryDate;
    }

    public String getDeliveryCity() {
        return deliveryCity;
    }

    public void setDeliveryCity(String deliveryCity) {
        this.deliveryCity = deliveryCity;
    }

    public String getDeliveryState() {
        return deliveryState;
    }

    public void setDeliveryState(String deliveryState) {
        this.deliveryState = deliveryState;
    }

    public String getDeliveryCountry() {
        return deliveryCountry;
    }

    public void setDeliveryCountry(String deliveryCountry) {
        this.deliveryCountry = deliveryCountry;
    }

    public String getProductionNotes() {
        return productionNotes;
    }

    public void setProductionNotes(String productionNotes) {
        this.productionNotes = productionNotes;
    }

    public String getTechnicalComments() {
        return technicalComments;
    }

    public void setTechnicalComments(String technicalComments) {
        this.technicalComments = technicalComments;
    }

    public String getInspectionRequirements() {
        return inspectionRequirements;
    }

    public void setInspectionRequirements(String inspectionRequirements) {
        this.inspectionRequirements = inspectionRequirements;
    }
}
