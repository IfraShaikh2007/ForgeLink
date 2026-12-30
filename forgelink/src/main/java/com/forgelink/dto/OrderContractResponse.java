
package com.forgelink.dto;

import com.forgelink.entity.OrderContract;

import java.time.LocalDateTime;

public class OrderContractResponse {

    private Long contractId;
    private Long orderId;
    private Integer contractVersion;
    private String contractStatus;

    private boolean buyerAccepted;
    private boolean manufacturerAccepted;

    private LocalDateTime createdAt;
    private LocalDateTime buyerAcceptedAt;
    private LocalDateTime manufacturerAcceptedAt;

    private String amendmentReason;

    public OrderContractResponse(OrderContract contract) {

        this.contractId = contract.getContractId();

        this.orderId = contract.getOrder().getOrderId();

        this.contractVersion = contract.getContractVersion();

        this.contractStatus = contract.getContractStatus();

        this.buyerAccepted =
                contract.getBuyerAcceptedAt() != null;

        this.manufacturerAccepted =
                contract.getManufacturerAcceptedAt() != null;

        this.createdAt = contract.getCreatedAt();

        this.buyerAcceptedAt =
                contract.getBuyerAcceptedAt();

        this.manufacturerAcceptedAt =
                contract.getManufacturerAcceptedAt();

        this.amendmentReason =
                contract.getAmendmentReason();
    }

    public Long getContractId() {
        return contractId;
    }

    public Long getOrderId() {
        return orderId;
    }

    public Integer getContractVersion() {
        return contractVersion;
    }

    public String getContractStatus() {
        return contractStatus;
    }

    public boolean isBuyerAccepted() {
        return buyerAccepted;
    }

    public boolean isManufacturerAccepted() {
        return manufacturerAccepted;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getBuyerAcceptedAt() {
        return buyerAcceptedAt;
    }

    public LocalDateTime getManufacturerAcceptedAt() {
        return manufacturerAcceptedAt;
    }

    public String getAmendmentReason() {
        return amendmentReason;
    }
}
