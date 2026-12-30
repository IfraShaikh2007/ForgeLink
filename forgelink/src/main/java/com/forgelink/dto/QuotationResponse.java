
package com.forgelink.dto;

import com.forgelink.entity.Quotation;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class QuotationResponse {

    private Long quotationId;
    private Long rfqId;
    private String componentName;
    private BigDecimal unitPrice;
    private Integer batchLeadTimeDays;
    private String productionNotes;
    private String technicalComments;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public QuotationResponse(Quotation quotation) {
        this.quotationId = quotation.getQuotationId();
        this.rfqId = quotation.getRfq().getRfqId();
        this.componentName = quotation.getRfq().getComponentName();
        this.unitPrice = quotation.getUnitPrice();
        this.batchLeadTimeDays = quotation.getBatchLeadTimeDays();
        this.productionNotes = quotation.getProductionNotes();
        this.technicalComments = quotation.getTechnicalComments();
        this.status = quotation.getStatus();
        this.createdAt = quotation.getCreatedAt();
        this.updatedAt = quotation.getUpdatedAt();
    }

    public Long getQuotationId() {
        return quotationId;
    }

    public Long getRfqId() {
        return rfqId;
    }

    public String getComponentName() {
        return componentName;
    }

    public BigDecimal getUnitPrice() {
        return unitPrice;
    }

    public Integer getBatchLeadTimeDays() {
        return batchLeadTimeDays;
    }

    public String getProductionNotes() {
        return productionNotes;
    }

    public String getTechnicalComments() {
        return technicalComments;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
