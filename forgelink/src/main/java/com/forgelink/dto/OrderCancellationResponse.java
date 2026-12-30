
package com.forgelink.dto;

import com.forgelink.entity.OrderCancellation;

import java.time.LocalDateTime;

public class OrderCancellationResponse {

    private Long cancellationId;
    private Long orderId;
    private Long requestedByBusinessId;
    private String requestReason;
    private String cancellationStatus;
    private Long respondedByBusinessId;
    private String responseReason;
    private LocalDateTime requestedAt;
    private LocalDateTime respondedAt;
    private boolean requestedByCurrentBusiness;

    public OrderCancellationResponse(
            OrderCancellation cancellation,
            Long currentBusinessId) {

        this.cancellationId = cancellation.getCancellationId();
        this.orderId = cancellation.getOrder().getOrderId();

        this.requestedByBusinessId =
                cancellation.getRequestedBy().getBusinessId();

        this.requestedByCurrentBusiness =
                this.requestedByBusinessId.equals(currentBusinessId);

        this.requestReason = cancellation.getRequestReason();
        this.cancellationStatus = cancellation.getCancellationStatus();

        if (cancellation.getRespondedBy() != null) {
            this.respondedByBusinessId =
                    cancellation.getRespondedBy().getBusinessId();
        }

        this.responseReason = cancellation.getResponseReason();
        this.requestedAt = cancellation.getRequestedAt();
        this.respondedAt = cancellation.getRespondedAt();
    }

    public Long getCancellationId() {
        return cancellationId;
    }

    public Long getOrderId() {
        return orderId;
    }

    public Long getRequestedByBusinessId() {
        return requestedByBusinessId;
    }

    public String getRequestReason() {
        return requestReason;
    }

    public String getCancellationStatus() {
        return cancellationStatus;
    }

    public Long getRespondedByBusinessId() {
        return respondedByBusinessId;
    }

    public String getResponseReason() {
        return responseReason;
    }

    public LocalDateTime getRequestedAt() {
        return requestedAt;
    }

    public LocalDateTime getRespondedAt() {
        return respondedAt;
    }

    public boolean isRequestedByCurrentBusiness() {
        return requestedByCurrentBusiness;
    }
}
