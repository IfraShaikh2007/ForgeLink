
package com.forgelink.repository;

import com.forgelink.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByManufacturer_BusinessId(Long businessId);

    List<Product> findByStatus(String status);

    Optional<Product> findByProductIdAndManufacturer_BusinessId(
            Long productId,
            Long businessId
    );
}
