
package com.forgelink.controller;

import com.forgelink.dto.BuyerQuotationResponse;
import com.forgelink.dto.BuyerProductResponse;
import com.forgelink.service.ProductService;
import com.forgelink.service.QuotationService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/buyer")
public class BuyerController {

    private final ProductService productService;
    private final QuotationService quotationService;

    public BuyerController(
            ProductService productService,
            QuotationService quotationService) {

        this.productService = productService;
        this.quotationService = quotationService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<String> dashboard() {

        return ResponseEntity.ok(
                "Welcome to the ForgeLink Buyer Dashboard!"
        );
    }

    @GetMapping("/products")
public ResponseEntity<List<BuyerProductResponse>> getActiveProducts() {
    return ResponseEntity.ok(
            productService.getActiveProductsForBuyers()
    );
}

    // Get quotations received by the authenticated buyer
    @GetMapping("/quotations")
    public ResponseEntity<List<BuyerQuotationResponse>> getBuyerQuotations(
            Authentication authentication) {

        return ResponseEntity.ok(
                quotationService.getBuyerQuotations(authentication)
        );
    }
}