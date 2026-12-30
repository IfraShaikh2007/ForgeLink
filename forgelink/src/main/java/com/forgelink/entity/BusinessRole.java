
package com.forgelink.entity;

import jakarta.persistence.*;

@Entity
@Table(
    name = "business_roles",
    uniqueConstraints = {
        @UniqueConstraint(
            columnNames = {"business_id", "role"}
        )
    }
)
public class BusinessRole {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "business_role_id")
    private Long businessRoleId;

    @ManyToOne
    @JoinColumn(name = "business_id", nullable = false)
    private Business business;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    public Long getBusinessRoleId() {
        return businessRoleId;
    }

    public Business getBusiness() {
        return business;
    }

    public void setBusiness(Business business) {
        this.business = business;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public enum Role {
        BUYER,
        MANUFACTURER
    }
}
