
package com.forgelink.dto;

import com.forgelink.entity.PaymentTransaction;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class PaymentTransactionHistoryResponse {

    private Long transactionId;
    private Long milestoneId;
    private BigDecimal amount;
    private String paymentMethod;
    private String transactionStatus;
    private String transactionReference;
    private String failureReason;
    private LocalDateTime transactionDate;

    public PaymentTransactionHistoryResponse(
            PaymentTransaction transaction) {

        this.transactionId = transaction.getTransactionId();
        this.milestoneId = transaction.getMilestone().getMilestoneId();
        this.amount = transaction.getAmount();
        this.paymentMethod = transaction.getPaymentMethod();
        this.transactionStatus = transaction.getTransactionStatus();
        this.transactionReference = transaction.getTransactionReference();
        this.failureReason = transaction.getFailureReason();
        this.transactionDate = transaction.getTransactionDate();
    }

    public Long getTransactionId() {
        return transactionId;
    }

    public Long getMilestoneId() {
        return milestoneId;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public String getTransactionStatus() {
        return transactionStatus;
    }

    public String getTransactionReference() {
        return transactionReference;
    }

    public String getFailureReason() {
        return failureReason;
    }

    public LocalDateTime getTransactionDate() {
        return transactionDate;
    }
}
