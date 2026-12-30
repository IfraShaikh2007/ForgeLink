
package com.forgelink.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public class ShipmentCreateRequest {

    @NotBlank(message = "Carrier name is required")
    @Size(max = 150)
    private String carrierName;

    @NotBlank(message = "Tracking number is required")
    @Size(max = 150)
    private String trackingNumber;

    @NotNull(message = "Dispatch date is required")
    @FutureOrPresent(message = "Dispatch date cannot be in the past")
    private LocalDate dispatchDate;

    @NotNull(message = "Expected delivery date is required")
    @FutureOrPresent(message = "Expected delivery date cannot be in the past")
    private LocalDate expectedDeliveryDate;

    @Size(max = 2000)
    private String dispatchRemarks;

    public String getCarrierName() {
        return carrierName;
    }

    public void setCarrierName(String carrierName) {
        this.carrierName = carrierName;
    }

    public String getTrackingNumber() {
        return trackingNumber;
    }

    public void setTrackingNumber(String trackingNumber) {
        this.trackingNumber = trackingNumber;
    }

    public LocalDate getDispatchDate() {
        return dispatchDate;
    }

    public void setDispatchDate(LocalDate dispatchDate) {
        this.dispatchDate = dispatchDate;
    }

    public LocalDate getExpectedDeliveryDate() {
        return expectedDeliveryDate;
    }

    public void setExpectedDeliveryDate(LocalDate expectedDeliveryDate) {
        this.expectedDeliveryDate = expectedDeliveryDate;
    }

    public String getDispatchRemarks() {
        return dispatchRemarks;
    }

    public void setDispatchRemarks(String dispatchRemarks) {
        this.dispatchRemarks = dispatchRemarks;
    }
}
