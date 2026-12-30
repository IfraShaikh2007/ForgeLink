
package com.forgelink.repository;

import com.forgelink.entity.BusinessRole;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BusinessRoleRepository
        extends JpaRepository<BusinessRole, Long> {

    List<BusinessRole> findByBusiness_User_Email(String email);

}
