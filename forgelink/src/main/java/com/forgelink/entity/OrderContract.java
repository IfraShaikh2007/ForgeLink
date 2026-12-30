
package com.forgelink.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "order_contracts",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_contract_order_version",
            columnNames = {"order_id", "contract_version"}
        )
    }
)
public class OrderContract {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "contract_id")
    private Long contractId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @Column(nullable = false, length = 40)
    private String contractStatus = "PENDING";

    @Column(nullable = false)
    private Integer contractVersion = 1;

    @Column(length = 500)
    private String documentPath;

    @Column(length = 1000)
    private String amendmentReason;

    private LocalDateTime createdAt;

    private LocalDateTime buyerAcceptedAt;

    private LocalDateTime manufacturerAcceptedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getContractId() {
        return contractId;
    }

    public Order getOrder() {
        return order;
    }

    public void setOrder(Order order) {
        this.order = order;
    }

    public String getContractStatus() {
        return contractStatus;
    }

    public void setContractStatus(String contractStatus) {
        this.contractStatus = contractStatus;
    }

    public Integer getContractVersion() {
        return contractVersion;
    }

    public void setContractVersion(Integer contractVersion) {
        this.contractVersion = contractVersion;
    }

    public String getDocumentPath() {
        return documentPath;
    }

    public void setDocumentPath(String documentPath) {
        this.documentPath = documentPath;
    }

    public String getAmendmentReason() {
        return amendmentReason;
    }

    public void setAmendmentReason(String amendmentReason) {
        this.amendmentReason = amendmentReason;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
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
}
