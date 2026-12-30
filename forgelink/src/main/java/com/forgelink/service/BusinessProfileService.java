package com.forgelink.service;

import com.forgelink.dto.BusinessProfileResponse;
import com.forgelink.dto.BusinessProfileUpdateRequest;
import com.forgelink.entity.Business;
import com.forgelink.repository.BusinessRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BusinessProfileService {

    private final BusinessRepository businessRepository;

    public BusinessProfileService(BusinessRepository businessRepository) {
        this.businessRepository = businessRepository;
    }

    // Get company profile of logged-in user
    @Transactional(readOnly = true)
    public BusinessProfileResponse getProfile(String email) {

        Business business = businessRepository
                .findByUser_Email(email)
                .orElseThrow(() ->
                        new RuntimeException("Company profile not found")
                );

        return convertToResponse(business);
    }

    // Update company profile of logged-in user
    @Transactional
    public BusinessProfileResponse updateProfile(
            String email,
            BusinessProfileUpdateRequest request) {

        Business business = businessRepository
                .findByUser_Email(email)
                .orElseThrow(() ->
                        new RuntimeException("Company profile not found")
                );

        business.setBusinessName(request.getBusinessName());
        business.setContactPerson(request.getContactPerson());
        business.setPhoneNumber(request.getPhoneNumber());
        business.setAddress(request.getAddress());
        business.setIndustryCategory(request.getIndustryCategory());
        business.setWebsite(request.getWebsite());
        business.setDescription(request.getDescription());

        Business updatedBusiness = businessRepository.save(business);

        return convertToResponse(updatedBusiness);
    }

    // Convert Business entity into response DTO
    private BusinessProfileResponse convertToResponse(Business business) {

        return new BusinessProfileResponse(
                business.getBusinessId(),
                business.getBusinessName(),
                business.getContactPerson(),
                business.getPhoneNumber(),
                business.getGstin(),
                business.getAddress(),
                business.getIndustryCategory(),
                business.getWebsite(),
                business.getDescription(),
                business.getReputationScore(),
                business.getUser().getEmail()
        );
    }
}