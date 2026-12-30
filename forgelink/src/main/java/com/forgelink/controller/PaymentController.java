
package com.forgelink.controller;

import com.forgelink.dto.PaymentProcessRequest;
import com.forgelink.dto.PaymentResponse;
import com.forgelink.dto.PaymentTransactionResponse;
import com.forgelink.dto.PaymentTransactionHistoryResponse;
import com.forgelink.dto.PaymentDetailsResponse;

import com.forgelink.entity.Payment;
import com.forgelink.entity.PaymentMilestone;
import com.forgelink.entity.PaymentTransaction;

import com.forgelink.service.PaymentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/buyer/orders")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    // INITIALIZE PAYMENT SCHEDULE
    @PostMapping("/{orderId}/payment/initialize")
    public ResponseEntity<PaymentResponse> initializePayment(
            @PathVariable Long orderId,
            Authentication authentication) {

        Payment payment = paymentService.initializePayment(
                orderId,
                authentication
        );

        List<PaymentMilestone> milestones =
                paymentService.getPaymentMilestones(
                        payment.getPaymentId()
                );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new PaymentResponse(payment, milestones));
    }

    // GET PAYMENT DETAILS
    @GetMapping("/{orderId}/payment")
    public ResponseEntity<PaymentResponse> getPayment(
            @PathVariable Long orderId,
            Authentication authentication) {

        Payment payment = paymentService.getPayment(
                orderId,
                authentication
        );

        List<PaymentMilestone> milestones =
                paymentService.getPaymentMilestones(
                        payment.getPaymentId()
                );

        return ResponseEntity.ok(
                new PaymentResponse(payment, milestones)
        );
    }

    // GET COMPLETE PAYMENT DETAILS
    @GetMapping("/{orderId}/payment/details")
    public ResponseEntity<PaymentDetailsResponse> getPaymentDetails(
            @PathVariable Long orderId,
            Authentication authentication) {

        Payment payment = paymentService.getPayment(
                orderId,
                authentication
        );

        List<PaymentMilestone> milestones =
                paymentService.getPaymentMilestones(
                        payment.getPaymentId()
                );

        List<PaymentTransaction> transactions =
                paymentService.getTransactionHistory(
                        orderId,
                        authentication
                );

        PaymentDetailsResponse response =
                new PaymentDetailsResponse(
                        payment,
                        milestones,
                        transactions
                );

        return ResponseEntity.ok(response);
    }

    // PROCESS PAYMENT
    @PostMapping("/{orderId}/payment/{milestoneType}/process")
    public ResponseEntity<PaymentTransactionResponse> processPayment(
            @PathVariable Long orderId,
            @PathVariable String milestoneType,
            @Valid @RequestBody PaymentProcessRequest request,
            Authentication authentication) {

        PaymentTransaction transaction =
                paymentService.processPayment(
                        orderId,
                        milestoneType,
                        request.getPaymentMethod(),
                        request.isSimulateFailure(),
                        authentication
                );

        return ResponseEntity.ok(
                new PaymentTransactionResponse(transaction)
        );
    }

    // GET PAYMENT TRANSACTION HISTORY
    @GetMapping("/{orderId}/payment/transactions")
    public ResponseEntity<List<PaymentTransactionHistoryResponse>>
    getTransactionHistory(
            @PathVariable Long orderId,
            Authentication authentication) {

        List<PaymentTransaction> transactions =
                paymentService.getTransactionHistory(
                        orderId,
                        authentication
                );

        List<PaymentTransactionHistoryResponse> response =
                transactions.stream()
                        .map(PaymentTransactionHistoryResponse::new)
                        .toList();

        return ResponseEntity.ok(response);
    }
}
