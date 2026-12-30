package com.forgelink.dto;

public class BusinessProfileResponse {

    private Long businessId;
    private String businessName;
    private String contactPerson;
    private String phoneNumber;
    private String gstin;
    private String address;
    private String industryCategory;
    private String website;
    private String description;
    private Double reputationScore;
    private String email;

    public BusinessProfileResponse() {
    }

    public BusinessProfileResponse(
            Long businessId,
            String businessName,
            String contactPerson,
            String phoneNumber,
            String gstin,
            String address,
            String industryCategory,
            String website,
            String description,
            Double reputationScore,
            String email) {

        this.businessId = businessId;
        this.businessName = businessName;
        this.contactPerson = contactPerson;
        this.phoneNumber = phoneNumber;
        this.gstin = gstin;
        this.address = address;
        this.industryCategory = industryCategory;
        this.website = website;
        this.description = description;
        this.reputationScore = reputationScore;
        this.email = email;
    }

    public Long getBusinessId() {
        return businessId;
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

    public String getAddress() {
        return address;
    }

    public String getIndustryCategory() {
        return industryCategory;
    }

    public String getWebsite() {
        return website;
    }

    public String getDescription() {
        return description;
    }

    public Double getReputationScore() {
        return reputationScore;
    }

    public String getEmail() {
        return email;
    }
}