
package com.forgelink.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "order_cancellations")
public class OrderCancellation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "cancellation_id")
    private Long cancellationId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requested_by_business_id", nullable = false)
    private Business requestedBy;

    @Column(nullable = false, length = 1000)
    private String requestReason;

    @Column(nullable = false, length = 30)
    private String cancellationStatus = "PENDING";

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "responded_by_business_id")
    private Business respondedBy;

    @Column(length = 1000)
    private String responseReason;

    private LocalDateTime requestedAt;

    private LocalDateTime respondedAt;

    @PrePersist
    protected void onCreate() {
        requestedAt = LocalDateTime.now();

        validateCancellation();
    }

    @PreUpdate
    protected void onUpdate() {
        validateCancellation();
    }

    private void validateCancellation() {

        if (!"PENDING".equals(cancellationStatus)
                && !"APPROVED".equals(cancellationStatus)
                && !"REJECTED".equals(cancellationStatus)) {

            throw new IllegalStateException(
                    "Invalid cancellation status"
            );
        }

        if (requestReason == null
                || requestReason.isBlank()
                || requestReason.length() > 1000) {

            throw new IllegalStateException(
                    "A valid cancellation reason is required"
            );
        }

        if ("PENDING".equals(cancellationStatus)) {

            if (respondedBy != null
                    || respondedAt != null
                    || responseReason != null) {

                throw new IllegalStateException(
                        "Pending cancellation cannot have response details"
                );
            }

        } else {

            if (respondedBy == null
                    || respondedAt == null
                    || responseReason == null
                    || responseReason.isBlank()) {

                throw new IllegalStateException(
                        "Processed cancellation must have complete response details"
                );
            }
        }
    }

    public Long getCancellationId() {
        return cancellationId;
    }

    public Order getOrder() {
        return order;
    }

    public void setOrder(Order order) {
        this.order = order;
    }

    public Business getRequestedBy() {
        return requestedBy;
    }

    public void setRequestedBy(Business requestedBy) {
        this.requestedBy = requestedBy;
    }

    public String getRequestReason() {
        return requestReason;
    }

    public void setRequestReason(String requestReason) {
        this.requestReason = requestReason;
    }

    public String getCancellationStatus() {
        return cancellationStatus;
    }

    public void setCancellationStatus(String cancellationStatus) {
        this.cancellationStatus = cancellationStatus;
    }

    public Business getRespondedBy() {
        return respondedBy;
    }

    public void setRespondedBy(Business respondedBy) {
        this.respondedBy = respondedBy;
    }

    public String getResponseReason() {
        return responseReason;
    }

    public void setResponseReason(String responseReason) {
        this.responseReason = responseReason;
    }

    public LocalDateTime getRequestedAt() {
        return requestedAt;
    }

    public LocalDateTime getRespondedAt() {
        return respondedAt;
    }

    public void setRespondedAt(LocalDateTime respondedAt) {
        this.respondedAt = respondedAt;
    }
}
