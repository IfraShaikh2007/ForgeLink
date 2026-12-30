
package com.forgelink.security;

import com.forgelink.entity.User;
import com.forgelink.repository.UserRepository;
import com.forgelink.repository.BusinessRoleRepository;
import com.forgelink.repository.AdminRepository;

import org.springframework.stereotype.Service;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.List;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final BusinessRoleRepository businessRoleRepository;
    private final AdminRepository adminRepository;

    public CustomUserDetailsService(
            UserRepository userRepository,
            BusinessRoleRepository businessRoleRepository,
            AdminRepository adminRepository) {

        this.userRepository = userRepository;
        this.businessRoleRepository = businessRoleRepository;
        this.adminRepository = adminRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email)
            throws UsernameNotFoundException {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new UsernameNotFoundException("User not found"));

        List<SimpleGrantedAuthority> authorities;

        if (adminRepository.findByUser_Email(email).isPresent()) {

            authorities = List.of(
                new SimpleGrantedAuthority("ROLE_ADMIN")
            );

        } else {

            authorities = businessRoleRepository
                    .findByBusiness_User_Email(email)
                    .stream()
                    .map(role -> new SimpleGrantedAuthority(
                        "ROLE_" + role.getRole().name()))
                    .toList();
        }

        return org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(user.getPasswordHash())
                .authorities(authorities)
                .disabled(!"ACTIVE".equalsIgnoreCase(user.getStatus()))
                .build();
    }
}
