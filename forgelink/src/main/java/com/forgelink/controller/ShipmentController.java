
package com.forgelink.controller;

import com.forgelink.dto.ShipmentCreateRequest;
import com.forgelink.dto.ShipmentResponse;
import com.forgelink.entity.Shipment;
import com.forgelink.service.ShipmentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ShipmentController {

    private final ShipmentService shipmentService;

    public ShipmentController(ShipmentService shipmentService) {
        this.shipmentService = shipmentService;
    }

    // MANUFACTURER CREATES SHIPMENT

    @PostMapping("/manufacturer/orders/{orderId}/shipment")
    public ResponseEntity<ShipmentResponse> createShipment(
            @PathVariable Long orderId,
            @Valid @RequestBody ShipmentCreateRequest request,
            Authentication authentication) {

        Shipment shipment = shipmentService.createShipment(
                orderId,
                request,
                authentication
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ShipmentResponse(shipment));
    }

    // MANUFACTURER UPDATES SHIPMENT STATUS

    @PatchMapping("/manufacturer/orders/{orderId}/shipment/status")
    public ResponseEntity<ShipmentResponse> updateShipmentStatus(
            @PathVariable Long orderId,
            @RequestParam String status,
            Authentication authentication) {

        Shipment shipment = shipmentService.updateShipmentStatus(
                orderId,
                status,
                authentication
        );

        return ResponseEntity.ok(new ShipmentResponse(shipment));
    }

    // BUYER CONFIRMS DELIVERY

    @PatchMapping("/buyer/orders/{orderId}/shipment/confirm-delivery")
    public ResponseEntity<ShipmentResponse> confirmDelivery(
            @PathVariable Long orderId,
            Authentication authentication) {

        Shipment shipment = shipmentService.confirmDelivery(
                orderId,
                authentication
        );

        return ResponseEntity.ok(new ShipmentResponse(shipment));
    }

    // BUYER OR MANUFACTURER VIEWS ONE SHIPMENT

    @GetMapping("/orders/{orderId}/shipment")
    public ResponseEntity<ShipmentResponse> getShipment(
            @PathVariable Long orderId,
            Authentication authentication) {

        Shipment shipment = shipmentService.getShipment(
                orderId,
                authentication
        );

        return ResponseEntity.ok(new ShipmentResponse(shipment));
    }

    // MANUFACTURER VIEWS ALL SHIPMENTS

    @GetMapping("/manufacturer/shipments")
    public ResponseEntity<List<ShipmentResponse>> getManufacturerShipments(
            Authentication authentication) {

        List<ShipmentResponse> shipments = shipmentService
                .getManufacturerShipments(authentication)
                .stream()
                .map(ShipmentResponse::new)
                .toList();

        return ResponseEntity.ok(shipments);
    }

    // BUYER VIEWS ALL SHIPMENTS

    @GetMapping("/buyer/shipments")
    public ResponseEntity<List<ShipmentResponse>> getBuyerShipments(
            Authentication authentication) {

        List<ShipmentResponse> shipments = shipmentService
                .getBuyerShipments(authentication)
                .stream()
                .map(ShipmentResponse::new)
                .toList();

        return ResponseEntity.ok(shipments);
    }
}
