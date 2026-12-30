
package com.forgelink.dto;

import com.forgelink.entity.Payment;
import com.forgelink.entity.PaymentMilestone;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class PaymentResponse {

    private Long paymentId;
    private Long orderId;
    private BigDecimal totalAmount;
    private String currency;
    private String paymentStatus;

    private List<MilestoneResponse> milestones;

    public PaymentResponse(
            Payment payment,
            List<PaymentMilestone> milestones
    ) {
        this.paymentId = payment.getPaymentId();
        this.orderId = payment.getOrder().getOrderId();
        this.totalAmount = payment.getTotalAmount();
        this.currency = payment.getCurrency();
        this.paymentStatus = payment.getPaymentStatus();

        this.milestones = milestones.stream()
                .map(MilestoneResponse::new)
                .toList();
    }

    public Long getPaymentId() {
        return paymentId;
    }

    public Long getOrderId() {
        return orderId;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public String getCurrency() {
        return currency;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public List<MilestoneResponse> getMilestones() {
        return milestones;
    }

    public static class MilestoneResponse {

        private Long milestoneId;
        private String milestoneType;
        private BigDecimal percentage;
        private BigDecimal amount;
        private String milestoneStatus;
        private LocalDateTime eligibleAt;
        private LocalDateTime paidAt;

        public MilestoneResponse(PaymentMilestone milestone) {
            this.milestoneId = milestone.getMilestoneId();
            this.milestoneType = milestone.getMilestoneType();
            this.percentage = milestone.getPercentage();
            this.amount = milestone.getAmount();
            this.milestoneStatus = milestone.getMilestoneStatus();
            this.eligibleAt = milestone.getEligibleAt();
            this.paidAt = milestone.getPaidAt();
        }

        public Long getMilestoneId() {
            return milestoneId;
        }

        public String getMilestoneType() {
            return milestoneType;
        }

        public BigDecimal getPercentage() {
            return percentage;
        }

        public BigDecimal getAmount() {
            return amount;
        }

        public String getMilestoneStatus() {
            return milestoneStatus;
        }

        public LocalDateTime getEligibleAt() {
            return eligibleAt;
        }

        public LocalDateTime getPaidAt() {
            return paidAt;
        }
    }
}
