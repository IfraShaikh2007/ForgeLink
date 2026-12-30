
package com.forgelink.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "quotations",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_rfq_manufacturer",
            columnNames = {"rfq_id", "manufacturer_business_id"}
        )
    }
)
public class Quotation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "quotation_id")
    private Long quotationId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "rfq_id", nullable = false)
    private RFQ rfq;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "manufacturer_business_id", nullable = false)
    private Business manufacturer;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal unitPrice;

    @Column(nullable = false)
    private Integer batchLeadTimeDays;

    @Column(length = 1000)
    private String productionNotes;

    @Column(length = 1000)
    private String technicalComments;

    @Column(nullable = false, length = 30)
    private String status = "SUBMITTED";

    // Acceptance timestamps

    private LocalDateTime buyerAcceptedAt;

    private LocalDateTime manufacturerAcceptedAt;

    private LocalDateTime mutuallyAcceptedAt;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    // Optimistic locking
    @Version
    private Long version;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getQuotationId() {
        return quotationId;
    }

    public RFQ getRfq() {
        return rfq;
    }

    public void setRfq(RFQ rfq) {
        this.rfq = rfq;
    }

    public Business getManufacturer() {
        return manufacturer;
    }

    public void setManufacturer(Business manufacturer) {
        this.manufacturer = manufacturer;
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

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getBuyerAcceptedAt() {
        return buyerAcceptedAt;
    }

    public void setBuyerAcceptedAt(LocalDateTime buyerAcceptedAt) {
        this.buyerAcceptedAt = buyerAcceptedAt;
    }

    public LocalDateTime getManufacturerAcceptedAt() {
        return manufacturerAcceptedAt;
    }

    public void setManufacturerAcceptedAt(
            LocalDateTime manufacturerAcceptedAt) {
        this.manufacturerAcceptedAt = manufacturerAcceptedAt;
    }

    public LocalDateTime getMutuallyAcceptedAt() {
        return mutuallyAcceptedAt;
    }

    public void setMutuallyAcceptedAt(LocalDateTime mutuallyAcceptedAt) {
        this.mutuallyAcceptedAt = mutuallyAcceptedAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public Long getVersion() {
        return version;
    }
}
