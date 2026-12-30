package com.forgelink.controller;

import com.forgelink.dto.BusinessProfileResponse;
import com.forgelink.dto.BusinessProfileUpdateRequest;
import com.forgelink.service.BusinessProfileService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/business")
public class BusinessController {

    private final BusinessProfileService businessProfileService;

    public BusinessController(
            BusinessProfileService businessProfileService) {
        this.businessProfileService = businessProfileService;
    }

    // Get logged-in user's company profile
    @GetMapping("/profile")
    public ResponseEntity<BusinessProfileResponse> getProfile(
            Authentication authentication) {

        return ResponseEntity.ok(
                businessProfileService.getProfile(
                        authentication.getName()
                )
        );
    }

    // Update logged-in user's company profile
    @PutMapping("/profile")
    public ResponseEntity<BusinessProfileResponse> updateProfile(
            @Valid @RequestBody BusinessProfileUpdateRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                businessProfileService.updateProfile(
                        authentication.getName(),
                        request
                )
        );
    }
}