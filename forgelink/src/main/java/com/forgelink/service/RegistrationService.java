
package com.forgelink.service;

import com.forgelink.entity.User;
import com.forgelink.entity.Business;
import com.forgelink.entity.BusinessRole;

import com.forgelink.repository.UserRepository;
import com.forgelink.repository.BusinessRepository;
import com.forgelink.repository.BusinessRoleRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import com.forgelink.exception.EmailAlreadyExistsException;
import com.forgelink.exception.GstinAlreadyExistsException;

@Service
public class RegistrationService {

    private final UserRepository userRepository;
    private final BusinessRepository businessRepository;
    private final BusinessRoleRepository businessRoleRepository;
    private final PasswordEncoder passwordEncoder;

    public RegistrationService(
            UserRepository userRepository,
            BusinessRepository businessRepository,
            BusinessRoleRepository businessRoleRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.businessRepository = businessRepository;
        this.businessRoleRepository = businessRoleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public void register(
            String email,
            String password,
            String businessName,
            String contactPerson,
            String phoneNumber,
            String gstin,
            String address,
            String industryCategory,
            String website,
            String description,
            List<BusinessRole.Role> roles) {

        // 1. Check duplicate email
        if (userRepository.findByEmail(email).isPresent()) {
    throw new EmailAlreadyExistsException(
        "This email is already registered."
    );
}
        if (businessRepository.existsByGstin(gstin)) {
    throw new GstinAlreadyExistsException(
        "This GSTIN is already registered."
    );
}
    
        // 3. Create and save User
        User user = new User();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));

        userRepository.save(user);

        // 4. Create and save Business
        Business business = new Business();

        business.setUser(user);
        business.setBusinessName(businessName);
        business.setContactPerson(contactPerson);
        business.setPhoneNumber(phoneNumber);
        business.setGstin(gstin);
        business.setAddress(address);
        business.setIndustryCategory(industryCategory);
        business.setWebsite(website);
        business.setDescription(description);

        businessRepository.save(business);

        // 5. Create and save selected roles
        for (BusinessRole.Role role : roles) {

            BusinessRole businessRole = new BusinessRole();
            businessRole.setBusiness(business);
            businessRole.setRole(role);

            businessRoleRepository.save(businessRole);
        }
    }
}
