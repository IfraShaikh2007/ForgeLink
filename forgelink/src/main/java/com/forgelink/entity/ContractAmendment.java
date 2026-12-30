
package com.forgelink.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "contract_amendments")
public class ContractAmendment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "amendment_id")
    private Long amendmentId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "base_contract_id", nullable = false)
    private OrderContract baseContract;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "proposed_by_business_id", nullable = false)
    private Business proposedBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "responded_by_business_id")
    private Business respondedBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resulting_contract_id")
    private OrderContract resultingContract;

    @Column(nullable = false, length = 1000)
    private String amendmentReason;

    @Column(nullable = false, length = 30)
    private String amendmentStatus = "PENDING";

    // Proposed technical changes

    @Column(length = 255)
    private String componentName;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(length = 255)
    private String material;

    @Column(length = 255)
    private String dimensions;

    @Column(length = 255)
    private String tolerances;

    private Long quantity;

    // Proposed commercial changes

    @Column(precision = 12, scale = 2)
    private BigDecimal unitPrice;

    private Integer batchLeadTimeDays;

    // Proposed delivery changes

    private LocalDate requiredDeliveryDate;

    @Column(length = 255)
    private String deliveryCity;

    @Column(length = 255)
    private String deliveryState;

    @Column(length = 255)
    private String deliveryCountry;

    // Proposed production and quality changes

    @Column(columnDefinition = "TEXT")
    private String productionNotes;

    @Column(columnDefinition = "TEXT")
    private String technicalComments;

    @Column(columnDefinition = "TEXT")
    private String inspectionRequirements;

    // Response information

    @Column(columnDefinition = "TEXT")
    private String responseReason;

    private LocalDateTime proposedAt;

    private LocalDateTime respondedAt;

    @Version
    private Long version;

    @PrePersist
    protected void onCreate() {
        proposedAt = LocalDateTime.now();
    }

    public Long getAmendmentId() {
        return amendmentId;
    }

    public OrderContract getBaseContract() {
        return baseContract;
    }

    public void setBaseContract(OrderContract baseContract) {
        this.baseContract = baseContract;
    }

    public Business getProposedBy() {
        return proposedBy;
    }

    public void setProposedBy(Business proposedBy) {
        this.proposedBy = proposedBy;
    }

    public Business getRespondedBy() {
        return respondedBy;
    }

    public void setRespondedBy(Business respondedBy) {
        this.respondedBy = respondedBy;
    }

    public OrderContract getResultingContract() {
        return resultingContract;
    }

    public void setResultingContract(OrderContract resultingContract) {
        this.resultingContract = resultingContract;
    }

    public String getAmendmentReason() {
        return amendmentReason;
    }

    public void setAmendmentReason(String amendmentReason) {
        this.amendmentReason = amendmentReason;
    }

    public String getAmendmentStatus() {
        return amendmentStatus;
    }

    public void setAmendmentStatus(String amendmentStatus) {
        this.amendmentStatus = amendmentStatus;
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

    public String getResponseReason() {
        return responseReason;
    }

    public void setResponseReason(String responseReason) {
        this.responseReason = responseReason;
    }

    public LocalDateTime getProposedAt() {
        return proposedAt;
    }

    public LocalDateTime getRespondedAt() {
        return respondedAt;
    }

    public void setRespondedAt(LocalDateTime respondedAt) {
        this.respondedAt = respondedAt;
    }
}
