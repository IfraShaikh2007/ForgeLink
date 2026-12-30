
package com.forgelink.dto;

import com.forgelink.entity.Payment;
import com.forgelink.entity.PaymentMilestone;
import com.forgelink.entity.PaymentTransaction;

import java.util.List;

public class PaymentDetailsResponse {

    private PaymentResponse payment;
    private List<PaymentTransactionHistoryResponse> transactions;

    public PaymentDetailsResponse(
            Payment payment,
            List<PaymentMilestone> milestones,
            List<PaymentTransaction> transactions
    ) {

        this.payment = new PaymentResponse(payment, milestones);

        this.transactions = transactions.stream()
                .map(PaymentTransactionHistoryResponse::new)
                .toList();
    }

    public PaymentResponse getPayment() {
        return payment;
    }

    public List<PaymentTransactionHistoryResponse> getTransactions() {
        return transactions;
    }
}
