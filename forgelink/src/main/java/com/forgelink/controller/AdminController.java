
package com.forgelink.controller;

import com.forgelink.dto.AdminDisputeResponse;
import com.forgelink.dto.AdminFinalResubmissionRequest;
import com.forgelink.dto.AdminUserResponse;

import com.forgelink.dto.ProductionTrackingResponse;


import com.forgelink.service.AdminDisputeService;
import com.forgelink.service.AdminUserService;
import com.forgelink.service.ProductionTrackingService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.forgelink.dto.AdminOrderResponse;
import com.forgelink.service.AdminOrderService;


import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ProductionTrackingService productionTrackingService;
    private final AdminDisputeService adminDisputeService;
    private final AdminUserService adminUserService;
    private final AdminOrderService adminOrderService;

    public AdminController(
            ProductionTrackingService productionTrackingService,
            AdminDisputeService adminDisputeService,
            AdminUserService adminUserService,
            AdminOrderService adminOrderService) {

        this.productionTrackingService = productionTrackingService;
        this.adminDisputeService = adminDisputeService;
        this.adminUserService = adminUserService;
        this.adminOrderService = adminOrderService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<String> dashboard() {
        return ResponseEntity.ok(
                "Welcome to the ForgeLink Admin Dashboard!"
        );
    }

    // GET ALL REGISTERED USERS
    @GetMapping("/users")
    public ResponseEntity<List<AdminUserResponse>> getAllUsers() {

        return ResponseEntity.ok(
                adminUserService.getAllUsers()
        );
    }

    // GET USER COUNTS
    @GetMapping("/users/summary")
    public ResponseEntity<Map<String, Long>> getUserSummary() {

        return ResponseEntity.ok(
                Map.of(
                        "totalRegisteredUsers",
                        adminUserService.getTotalRegisteredUsers(),

                        "activeUsers",
                        adminUserService.getActiveUsersCount()
                )
        );
    }

    @PostMapping("/orders/{orderId}/production/initialize")
    public ResponseEntity<ProductionTrackingResponse> initializeProductionTracking(
            @PathVariable Long orderId) {

        ProductionTrackingResponse response =
                productionTrackingService.initializeProductionTracking(orderId);

        return ResponseEntity.ok(response);
    }

    @PostMapping(
        "/orders/{orderId}/production/milestones/{milestoneId}/authorize-final-resubmission"
    )
    public ResponseEntity<ProductionTrackingResponse> authorizeFinalResubmission(
            @PathVariable Long orderId,
            @PathVariable Long milestoneId,
            @Valid @RequestBody AdminFinalResubmissionRequest request,
            Authentication authentication) {

        ProductionTrackingResponse response =
                productionTrackingService.authorizeFinalResubmission(
                        orderId,
                        milestoneId,
                        request,
                        authentication
                );

        return ResponseEntity.ok(response);
    }

    // GET ALL PRODUCTION DISPUTES
    @GetMapping("/production/disputes")
    public ResponseEntity<List<AdminDisputeResponse>> getDisputedOrders() {

        List<AdminDisputeResponse> disputes =
                adminDisputeService.getDisputedOrders();

        return ResponseEntity.ok(disputes);
    }
    // GET ALL ORDER HISTORY
@GetMapping("/orders")
public ResponseEntity<List<AdminOrderResponse>> getAllOrders() {

    return ResponseEntity.ok(
            adminOrderService.getAllOrders()
    );
}

// GET TOTAL ORDER COUNT

// GET ORDER SUMMARY
@GetMapping("/orders/summary")
public ResponseEntity<Map<String, Long>> getOrderSummary() {

    return ResponseEntity.ok(
            Map.of(
                    "totalOrders",
                    adminOrderService.getTotalOrders(),

                    "deliveredOrders",
                    adminOrderService.getDeliveredOrders()
            )
    );
}


}
