
package com.forgelink.controller;

import com.forgelink.dto.RegisterRequest;
import com.forgelink.dto.LoginRequest;
import com.forgelink.dto.LoginResponse;

import com.forgelink.service.RegistrationService;
import com.forgelink.jwt.JwtService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final RegistrationService registrationService;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthController(
            RegistrationService registrationService,
            AuthenticationManager authenticationManager,
            JwtService jwtService) {

        this.registrationService = registrationService;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    // REGISTER
    @PostMapping("/register")
    public ResponseEntity<String> register(
            @Valid @RequestBody RegisterRequest request) {

        registrationService.register(
                request.getEmail(),
                request.getPassword(),
                request.getBusinessName(),
                request.getContactPerson(),
                request.getPhoneNumber(),
                request.getGstin(),
                request.getAddress(),
                request.getIndustryCategory(),
                request.getWebsite(),
                request.getDescription(),
                request.getRoles()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body("Company registered successfully!");
    }

    // LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequest request) {

        try {
            Authentication authentication =
                    authenticationManager.authenticate(
                            new UsernamePasswordAuthenticationToken(
                                    request.getEmail(),
                                    request.getPassword()
                            )
                    );

            String email = authentication.getName();

            String token = jwtService.generateToken(email);

            List<String> roles = authentication.getAuthorities()
                    .stream()
                    .map(authority -> authority.getAuthority())
                    .filter(authority -> authority.startsWith("ROLE_"))
                    .map(authority -> authority.substring(5))
                    .toList();

            LoginResponse response =
                    new LoginResponse(token, email, roles);

            return ResponseEntity.ok(response);

        } catch (org.springframework.security.authentication.BadCredentialsException ex) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Invalid email or password");
        }
    }
}
