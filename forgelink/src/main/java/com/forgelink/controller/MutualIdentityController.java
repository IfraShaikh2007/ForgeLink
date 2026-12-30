
package com.forgelink.controller;

import com.forgelink.dto.MutualIdentityResponse;
import com.forgelink.service.QuotationService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/quotations")
public class MutualIdentityController {

    private final QuotationService quotationService;

    public MutualIdentityController(
            QuotationService quotationService) {

        this.quotationService = quotationService;
    }

    // REVEAL BUSINESS IDENTITIES AFTER MUTUAL ACCEPTANCE
    @GetMapping("/{quotationId}/identities")
    public ResponseEntity<MutualIdentityResponse> getMutualIdentities(
            @PathVariable Long quotationId,
            Authentication authentication) {

        return ResponseEntity.ok(
                quotationService.getMutualIdentities(
                        quotationId,
                        authentication
                )
        );
    }
}
