
package com.forgelink.controller;

import com.forgelink.dto.OrderResponse;
import com.forgelink.dto.OrderCancellationRequest;
import com.forgelink.dto.OrderCancellationResponse;
import com.forgelink.dto.OrderCancellationResponseRequest;

import com.forgelink.service.OrderService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // BUYER ORDERS
    @GetMapping("/api/buyer/orders")
    public ResponseEntity<List<OrderResponse>> getBuyerOrders(
            Authentication authentication) {

        return ResponseEntity.ok(
                orderService.getBuyerOrders(authentication));
    }

    // MANUFACTURER ORDERS
    @GetMapping("/api/manufacturer/orders")
    public ResponseEntity<List<OrderResponse>> getManufacturerOrders(
            Authentication authentication) {

        return ResponseEntity.ok(
                orderService.getManufacturerOrders(authentication));
    }

    // REQUEST CANCELLATION
    @PostMapping("/api/orders/{orderId}/cancellation-requests")
    public ResponseEntity<OrderCancellationResponse> requestCancellation(
            @PathVariable Long orderId,
            @Valid @RequestBody OrderCancellationRequest request,
            Authentication authentication) {

        return ResponseEntity.status(HttpStatus.CREATED).body(
                orderService.requestCancellation(
                        orderId, request, authentication));
    }

    // APPROVE OR REJECT CANCELLATION
    @PutMapping("/api/orders/{orderId}/cancellation-requests/{cancellationId}/respond")
    public ResponseEntity<OrderCancellationResponse> respondToCancellation(
            @PathVariable Long orderId,
            @PathVariable Long cancellationId,
            @Valid @RequestBody OrderCancellationResponseRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                orderService.respondToCancellation(
                        orderId, cancellationId, request, authentication));
    }

    // GET CANCELLATION HISTORY
    @GetMapping("/api/orders/{orderId}/cancellation-requests")
    public ResponseEntity<List<OrderCancellationResponse>>
            getCancellationHistory(
                    @PathVariable Long orderId,
                    Authentication authentication) {

        return ResponseEntity.ok(
                orderService.getCancellationHistory(
                        orderId, authentication));
    }
}
