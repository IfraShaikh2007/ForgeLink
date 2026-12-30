
package com.forgelink.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class QuotationRequest {

    @NotNull(message = "Unit price is required")
    @DecimalMin(value = "0.01", message = "Unit price must be greater than zero")
    private BigDecimal unitPrice;

    @NotNull(message = "Batch lead time is required")
    @Min(value = 1, message = "Batch lead time must be at least 1 day")
    private Integer batchLeadTimeDays;

    @Size(max = 1000, message = "Production notes cannot exceed 1000 characters")
    private String productionNotes;

    @Size(max = 1000, message = "Technical comments cannot exceed 1000 characters")
    private String technicalComments;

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
}
