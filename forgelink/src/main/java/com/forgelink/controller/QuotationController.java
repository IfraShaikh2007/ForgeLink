
package com.forgelink.controller;

import com.forgelink.dto.QuotationRequest;
import com.forgelink.dto.QuotationResponse;
import com.forgelink.service.QuotationService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/manufacturer")
public class QuotationController {

    private final QuotationService quotationService;

    public QuotationController(QuotationService quotationService) {
        this.quotationService = quotationService;
    }

    // SUBMIT QUOTATION
    @PostMapping("/rfqs/{rfqId}/quotations")
    public ResponseEntity<QuotationResponse> submitQuotation(
            @PathVariable Long rfqId,
            @Valid @RequestBody QuotationRequest request,
            Authentication authentication) {

        QuotationResponse response =
                quotationService.submitQuotation(
                        rfqId, request, authentication);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // VIEW MY QUOTATIONS
    @GetMapping("/quotations")
    public ResponseEntity<List<QuotationResponse>> getMyQuotations(
            Authentication authentication) {

        return ResponseEntity.ok(
                quotationService.getMyQuotations(authentication));
    }

    // CONFIRM BUYER'S ACCEPTANCE
    @PutMapping("/quotations/{quotationId}/confirm")
    public ResponseEntity<QuotationResponse> confirmQuotation(
            @PathVariable Long quotationId,
            Authentication authentication) {

        return ResponseEntity.ok(
                quotationService.confirmQuotation(
                        quotationId, authentication));
    }

    // REJECT BUYER'S ACCEPTANCE
    @PutMapping("/quotations/{quotationId}/reject")
    public ResponseEntity<QuotationResponse> rejectBuyerAcceptance(
            @PathVariable Long quotationId,
            Authentication authentication) {

        return ResponseEntity.ok(
                quotationService.rejectBuyerAcceptance(
                        quotationId, authentication));
    }
}
