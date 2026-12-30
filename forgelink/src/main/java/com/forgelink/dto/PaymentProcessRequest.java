
package com.forgelink.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class PaymentProcessRequest {

    @NotBlank(message = "Payment method is required")
    @Pattern(
        regexp = "UPI|CARD|NET_BANKING",
        message = "Invalid payment method"
    )
    private String paymentMethod;

    private boolean simulateFailure = false;

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public boolean isSimulateFailure() {
        return simulateFailure;
    }

    public void setSimulateFailure(boolean simulateFailure) {
        this.simulateFailure = simulateFailure;
    }
}
