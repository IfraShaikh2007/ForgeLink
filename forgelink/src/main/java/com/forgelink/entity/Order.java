
package com.forgelink.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.Set;

@Entity
@Table(
    name = "orders",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_order_quotation",
            columnNames = {"quotation_id"}
        )
    }
)
public class Order {

    private static final Set<String> VALID_STATUSES = Set.of(
    "CONFIRMED",
    "AWAITING_CONTRACT",
    "CANCELLATION_REQUESTED",
    "CANCELLED",
    "DISPATCHED",
    "IN_TRANSIT",
    "OUT_FOR_DELIVERY",
    "DELIVERED"
);

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "order_id")
    private Long orderId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quotation_id", nullable = false)
    private Quotation quotation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "buyer_business_id", nullable = false)
    private Business buyer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "manufacturer_business_id", nullable = false)
    private Business manufacturer;

    @Column(nullable = false, length = 40)
    private String orderStatus = "CONFIRMED";

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @Version
    private Long version;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = createdAt;
        validateOrder();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
        validateOrder();
    }

    private void validateOrder() {

        if (orderStatus == null
                || !VALID_STATUSES.contains(orderStatus)) {

            throw new IllegalStateException(
                "Invalid order status: " + orderStatus
            );
        }

        if (buyer != null
                && manufacturer != null
                && buyer.getBusinessId().equals(
                    manufacturer.getBusinessId())) {

            throw new IllegalStateException(
                "Buyer and manufacturer cannot be the same business"
            );
        }
    }

    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }

    public Quotation getQuotation() {
        return quotation;
    }

    public void setQuotation(Quotation quotation) {
        this.quotation = quotation;
    }

    public Business getBuyer() {
        return buyer;
    }

    public void setBuyer(Business buyer) {
        this.buyer = buyer;
    }

    public Business getManufacturer() {
        return manufacturer;
    }

    public void setManufacturer(Business manufacturer) {
        this.manufacturer = manufacturer;
    }

    public String getOrderStatus() {
        return orderStatus;
    }

    public void setOrderStatus(String orderStatus) {
        this.orderStatus = orderStatus;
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
