package com.forgelink.dto;

import java.time.LocalDateTime;
import java.util.List;

public class AdminUserResponse {

    private Long userId;
    private String email;
    private String status;
    private LocalDateTime createdAt;

    private String businessName;
    private String contactPerson;
    private String phoneNumber;
    private String gstin;
    private String industryCategory;

    private List<String> roles;

    public AdminUserResponse(
            Long userId,
            String email,
            String status,
            LocalDateTime createdAt,
            String businessName,
            String contactPerson,
            String phoneNumber,
            String gstin,
            String industryCategory,
            List<String> roles) {

        this.userId = userId;
        this.email = email;
        this.status = status;
        this.createdAt = createdAt;
        this.businessName = businessName;
        this.contactPerson = contactPerson;
        this.phoneNumber = phoneNumber;
        this.gstin = gstin;
        this.industryCategory = industryCategory;
        this.roles = roles;
    }

    public Long getUserId() {
        return userId;
    }

    public String getEmail() {
        return email;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public String getBusinessName() {
        return businessName;
    }

    public String getContactPerson() {
        return contactPerson;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public String getGstin() {
        return gstin;
    }

    public String getIndustryCategory() {
        return industryCategory;
    }

    public List<String> getRoles() {
        return roles;
    }
}