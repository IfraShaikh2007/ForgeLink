
package com.forgelink.config;

import com.forgelink.repository.AdminRepository;
import com.forgelink.service.AdminService;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(
    name = "app.admin-bootstrap.enabled",
    havingValue = "true"
)
public class AdminBootstrap implements CommandLineRunner {

    private final AdminService adminService;
    private final AdminRepository adminRepository;

    @Value("${FORGELINK_ADMIN_EMAIL:}")
    private String email;

    @Value("${FORGELINK_ADMIN_PASSWORD:}")
    private String password;

    public AdminBootstrap(
            AdminService adminService,
            AdminRepository adminRepository) {

        this.adminService = adminService;
        this.adminRepository = adminRepository;
    }

    @Override
    public void run(String... args) {

        if (email.isBlank() || password.isBlank()) {
            throw new IllegalStateException(
                "Admin credentials are not configured"
            );
        }

        if (adminRepository.findByUser_Email(email).isPresent()) {
            System.out.println("Admin account already exists.");
            return;
        }

        adminService.createAdmin(email, password);

        System.out.println("Initial admin account created.");
    }
}
