
package com.forgelink.controller;

import com.forgelink.dto.RFQRequest;
import com.forgelink.dto.RFQResponse;
import com.forgelink.service.RFQService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/buyer/rfqs")
public class RFQController {

    private final RFQService rfqService;

    public RFQController(RFQService rfqService) {
        this.rfqService = rfqService;
    }

    @PostMapping
    public ResponseEntity<RFQResponse> createRFQ(
            @Valid @RequestBody RFQRequest request,
            Authentication authentication) {

        RFQResponse response =
                rfqService.createRFQ(request, authentication);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<RFQResponse>> getMyRFQs(
            Authentication authentication) {

        return ResponseEntity.ok(
                rfqService.getMyRFQs(authentication)
        );
    }
    @GetMapping("/{rfqId}")
public ResponseEntity<RFQResponse> getMyRFQ(
        @PathVariable Long rfqId,
        Authentication authentication) {

    return ResponseEntity.ok(
            rfqService.getMyRFQ(rfqId, authentication)
    );
}
    @PutMapping("/{rfqId}")
public ResponseEntity<RFQResponse> updateRFQ(
        @PathVariable Long rfqId,
        @Valid @RequestBody RFQRequest request,
        Authentication authentication) {

    RFQResponse response =
            rfqService.updateRFQ(rfqId, request, authentication);

    return ResponseEntity.ok(response);
}
@PutMapping("/{rfqId}/cancel")
public ResponseEntity<String> cancelRFQ(
        @PathVariable Long rfqId,
        Authentication authentication) {

    rfqService.cancelRFQ(rfqId, authentication);

    return ResponseEntity.ok("RFQ cancelled successfully");
}
}
