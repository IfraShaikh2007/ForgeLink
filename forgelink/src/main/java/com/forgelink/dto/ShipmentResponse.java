
package com.forgelink.dto;

import com.forgelink.entity.Shipment;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class ShipmentResponse {

    private Long shipmentId;
    private Long orderId;

    private String carrierName;
    private String trackingNumber;

    private LocalDate dispatchDate;
    private LocalDate expectedDeliveryDate;

    private LocalDateTime deliveredAt;

    private String shipmentStatus;
    private String dispatchRemarks;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public ShipmentResponse(Shipment shipment) {

        this.shipmentId = shipment.getShipmentId();

        this.orderId = shipment.getOrder().getOrderId();

        this.carrierName = shipment.getCarrierName();
        this.trackingNumber = shipment.getTrackingNumber();

        this.dispatchDate = shipment.getDispatchDate();
        this.expectedDeliveryDate =
                shipment.getExpectedDeliveryDate();

        this.deliveredAt = shipment.getDeliveredAt();

        this.shipmentStatus = shipment.getShipmentStatus();
        this.dispatchRemarks = shipment.getDispatchRemarks();

        this.createdAt = shipment.getCreatedAt();
        this.updatedAt = shipment.getUpdatedAt();
    }

    public Long getShipmentId() {
        return shipmentId;
    }

    public Long getOrderId() {
        return orderId;
    }

    public String getCarrierName() {
        return carrierName;
    }

    public String getTrackingNumber() {
        return trackingNumber;
    }

    public LocalDate getDispatchDate() {
        return dispatchDate;
    }

    public LocalDate getExpectedDeliveryDate() {
        return expectedDeliveryDate;
    }

    public LocalDateTime getDeliveredAt() {
        return deliveredAt;
    }

    public String getShipmentStatus() {
        return shipmentStatus;
    }

    public String getDispatchRemarks() {
        return dispatchRemarks;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
