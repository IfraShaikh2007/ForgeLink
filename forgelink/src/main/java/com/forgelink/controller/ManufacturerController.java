
package com.forgelink.controller;

import com.forgelink.dto.ProductRequest;
import com.forgelink.dto.ProductResponse;
import com.forgelink.dto.ManufacturerRFQResponse;
import com.forgelink.service.ProductService;
import com.forgelink.service.RFQService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/manufacturer")
public class ManufacturerController {

    private final ProductService productService;
    private final RFQService rfqService;

    public ManufacturerController(
            ProductService productService,
            RFQService rfqService) {
        this.productService = productService;
        this.rfqService = rfqService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<String> dashboard() {
        return ResponseEntity.ok(
                "Welcome to the ForgeLink Manufacturer Dashboard!"
        );
    }

    // Create a new product
    @PostMapping("/products")
    public ResponseEntity<ProductResponse> createProduct(
            @Valid @RequestBody ProductRequest request,
            Authentication authentication) {

        ProductResponse response = productService.createProduct(
                request,
                authentication.getName()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Get products belonging to the logged-in manufacturer
    @GetMapping("/products")
    public ResponseEntity<List<ProductResponse>> getMyProducts(
            Authentication authentication) {

        return ResponseEntity.ok(
                productService.getMyProducts(authentication.getName())
        );
    }

    // Update an existing product
    @PutMapping("/products/{productId}")
    public ResponseEntity<ProductResponse> updateProduct(
            @PathVariable Long productId,
            @Valid @RequestBody ProductRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                productService.updateProduct(
                        productId,
                        request,
                        authentication.getName()
                )
        );
    }

    // Deactivate a product
    @DeleteMapping("/products/{productId}")
    public ResponseEntity<Void> deleteProduct(
            @PathVariable Long productId,
            Authentication authentication) {

        productService.deleteProduct(
                productId,
                authentication.getName()
        );

        return ResponseEntity.noContent().build();
    }

    // View all open RFQs anonymously as a manufacturer
    @GetMapping("/rfqs")
    public ResponseEntity<List<ManufacturerRFQResponse>> getOpenRFQs(
            Authentication authentication) {

        return ResponseEntity.ok(
                rfqService.getOpenRFQsForManufacturers(authentication)
        );
    }

    // View details of one selected RFQ
    @GetMapping("/rfqs/{rfqId}")
    public ResponseEntity<ManufacturerRFQResponse> getRFQDetails(
            @PathVariable Long rfqId,
            Authentication authentication) {

        return ResponseEntity.ok(
                rfqService.getRFQDetailsForManufacturer(
                        rfqId,
                        authentication
                )
        );
    }
}
