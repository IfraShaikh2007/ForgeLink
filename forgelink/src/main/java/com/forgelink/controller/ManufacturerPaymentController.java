package com.forgelink.controller;

import com.forgelink.dto.PaymentDetailsResponse;
import com.forgelink.entity.Payment;
import com.forgelink.entity.PaymentMilestone;
import com.forgelink.entity.PaymentTransaction;
import com.forgelink.service.PaymentService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/manufacturer/orders")
public class ManufacturerPaymentController {

    private final PaymentService paymentService;

    public ManufacturerPaymentController(
            PaymentService paymentService
    ) {
        this.paymentService = paymentService;
    }

    // GET PAYMENT DETAILS FOR MANUFACTURER
    @GetMapping("/{orderId}/payment/details")
    public ResponseEntity<PaymentDetailsResponse> getPaymentDetails(
            @PathVariable Long orderId,
            Authentication authentication
    ) {

        Payment payment = paymentService.getManufacturerPayment(
                orderId,
                authentication
        );

        List<PaymentMilestone> milestones =
                paymentService.getPaymentMilestones(
                        payment.getPaymentId()
                );

        List<PaymentTransaction> transactions =
                paymentService.getManufacturerTransactionHistory(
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
}