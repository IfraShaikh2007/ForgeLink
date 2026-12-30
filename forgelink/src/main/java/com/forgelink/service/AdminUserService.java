package com.forgelink.service;

import com.forgelink.dto.AdminUserResponse;
import com.forgelink.entity.Business;
import com.forgelink.entity.BusinessRole;
import com.forgelink.entity.User;

import com.forgelink.repository.BusinessRepository;
import com.forgelink.repository.BusinessRoleRepository;
import com.forgelink.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminUserService {

    private final UserRepository userRepository;
    private final BusinessRepository businessRepository;
    private final BusinessRoleRepository businessRoleRepository;

    public AdminUserService(
            UserRepository userRepository,
            BusinessRepository businessRepository,
            BusinessRoleRepository businessRoleRepository) {

        this.userRepository = userRepository;
        this.businessRepository = businessRepository;
        this.businessRoleRepository = businessRoleRepository;
    }

    @Transactional(readOnly = true)
    public List<AdminUserResponse> getAllUsers() {

        List<User> users = userRepository.findAll();

        return users.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    private AdminUserResponse convertToResponse(User user) {

        Business business = businessRepository
                .findByUser_Email(user.getEmail())
                .orElse(null);

        List<String> roles = List.of();

        if (business != null) {
            roles = businessRoleRepository
                    .findByBusiness_User_Email(user.getEmail())
                    .stream()
                    .map(businessRole -> businessRole
                            .getRole()
                            .name())
                    .distinct()
                    .collect(Collectors.toList());
        }

        return new AdminUserResponse(
                user.getUserId(),
                user.getEmail(),
                user.getStatus(),
                user.getCreatedAt(),

                business != null ? business.getBusinessName() : null,
                business != null ? business.getContactPerson() : null,
                business != null ? business.getPhoneNumber() : null,
                business != null ? business.getGstin() : null,
                business != null ? business.getIndustryCategory() : null,

                roles
        );
    }

    @Transactional(readOnly = true)
    public long getTotalRegisteredUsers() {
        return userRepository.count();
    }

    @Transactional(readOnly = true)
    public long getActiveUsersCount() {
        return userRepository.findAll()
                .stream()
                .filter(user -> "ACTIVE".equalsIgnoreCase(user.getStatus()))
                .count();
    }
}