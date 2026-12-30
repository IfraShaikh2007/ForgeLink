
package com.forgelink.dto;

import com.forgelink.entity.ContractAmendment;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class ContractAmendmentResponse {

    private Long amendmentId;
    private Long orderId;
    private Integer baseContractVersion;
    private Integer resultingContractVersion;

    private String amendmentReason;
    private String amendmentStatus;

    private String proposedByBusinessName;
    private boolean proposedByCurrentBusiness;

    private String respondedByBusinessName;
    private String responseReason;

    private String componentName;
    private String description;
    private String material;
    private String dimensions;
    private String tolerances;
    private Long quantity;

    private BigDecimal unitPrice;
    private Integer batchLeadTimeDays;

    private LocalDate requiredDeliveryDate;
    private String deliveryCity;
    private String deliveryState;
    private String deliveryCountry;

    private String productionNotes;
    private String technicalComments;
    private String inspectionRequirements;

    private LocalDateTime proposedAt;
    private LocalDateTime respondedAt;

    public ContractAmendmentResponse(
            ContractAmendment amendment,
            Long currentBusinessId) {

        this.amendmentId = amendment.getAmendmentId();

        this.orderId = amendment.getBaseContract()
                .getOrder().getOrderId();

        this.baseContractVersion = amendment.getBaseContract()
                .getContractVersion();

        this.resultingContractVersion =
                amendment.getResultingContract() != null
                        ? amendment.getResultingContract()
                                .getContractVersion()
                        : null;

        this.amendmentReason = amendment.getAmendmentReason();
        this.amendmentStatus = amendment.getAmendmentStatus();

        this.proposedByBusinessName =
                amendment.getProposedBy().getBusinessName();

        this.proposedByCurrentBusiness =
                amendment.getProposedBy().getBusinessId()
                        .equals(currentBusinessId);

        this.respondedByBusinessName =
                amendment.getRespondedBy() != null
                        ? amendment.getRespondedBy().getBusinessName()
                        : null;

        this.responseReason = amendment.getResponseReason();

        this.componentName = amendment.getComponentName();
        this.description = amendment.getDescription();
        this.material = amendment.getMaterial();
        this.dimensions = amendment.getDimensions();
        this.tolerances = amendment.getTolerances();
        this.quantity = amendment.getQuantity();

        this.unitPrice = amendment.getUnitPrice();
        this.batchLeadTimeDays =
                amendment.getBatchLeadTimeDays();

        this.requiredDeliveryDate =
                amendment.getRequiredDeliveryDate();

        this.deliveryCity = amendment.getDeliveryCity();
        this.deliveryState = amendment.getDeliveryState();
        this.deliveryCountry = amendment.getDeliveryCountry();

        this.productionNotes = amendment.getProductionNotes();
        this.technicalComments = amendment.getTechnicalComments();
        this.inspectionRequirements =
                amendment.getInspectionRequirements();

        this.proposedAt = amendment.getProposedAt();
        this.respondedAt = amendment.getRespondedAt();
    }

    public Long getAmendmentId() {
        return amendmentId;
    }

    public Long getOrderId() {
        return orderId;
    }

    public Integer getBaseContractVersion() {
        return baseContractVersion;
    }

    public Integer getResultingContractVersion() {
        return resultingContractVersion;
    }

    public String getAmendmentReason() {
        return amendmentReason;
    }

    public String getAmendmentStatus() {
        return amendmentStatus;
    }

    public String getProposedByBusinessName() {
        return proposedByBusinessName;
    }

    public boolean isProposedByCurrentBusiness() {
        return proposedByCurrentBusiness;
    }

    public String getRespondedByBusinessName() {
        return respondedByBusinessName;
    }

    public String getResponseReason() {
        return responseReason;
    }

    public String getComponentName() {
        return componentName;
    }

    public String getDescription() {
        return description;
    }

    public String getMaterial() {
        return material;
    }

    public String getDimensions() {
        return dimensions;
    }

    public String getTolerances() {
        return tolerances;
    }

    public Long getQuantity() {
        return quantity;
    }

    public BigDecimal getUnitPrice() {
        return unitPrice;
    }

    public Integer getBatchLeadTimeDays() {
        return batchLeadTimeDays;
    }

    public LocalDate getRequiredDeliveryDate() {
        return requiredDeliveryDate;
    }

    public String getDeliveryCity() {
        return deliveryCity;
    }

    public String getDeliveryState() {
        return deliveryState;
    }

    public String getDeliveryCountry() {
        return deliveryCountry;
    }

    public String getProductionNotes() {
        return productionNotes;
    }

    public String getTechnicalComments() {
        return technicalComments;
    }

    public String getInspectionRequirements() {
        return inspectionRequirements;
    }

    public LocalDateTime getProposedAt() {
        return proposedAt;
    }

    public LocalDateTime getRespondedAt() {
        return respondedAt;
    }
}
