
package com.forgelink.controller;

import com.forgelink.dto.BuyerQuotationResponse;
import com.forgelink.service.QuotationService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/buyer/quotations")
public class BuyerQuotationController {

    private final QuotationService quotationService;

    public BuyerQuotationController(
            QuotationService quotationService) {

        this.quotationService = quotationService;
    }

    // ACCEPT QUOTATION
    @PutMapping("/{quotationId}/accept")
    public ResponseEntity<BuyerQuotationResponse> acceptQuotation(
            @PathVariable Long quotationId,
            Authentication authentication) {

        return ResponseEntity.ok(
                quotationService.acceptQuotation(
                        quotationId, authentication));
    }

    // REJECT QUOTATION
    @PutMapping("/{quotationId}/reject")
    public ResponseEntity<BuyerQuotationResponse> rejectQuotation(
            @PathVariable Long quotationId,
            Authentication authentication) {

        return ResponseEntity.ok(
                quotationService.rejectQuotation(
                        quotationId, authentication));
    }
}
