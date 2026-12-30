
package com.forgelink.service;

import com.forgelink.dto.ProductRequest;
import com.forgelink.dto.ProductResponse;
import com.forgelink.entity.Business;
import com.forgelink.entity.BusinessRole;
import com.forgelink.entity.Product;
import com.forgelink.repository.BusinessRepository;
import com.forgelink.repository.BusinessRoleRepository;
import com.forgelink.repository.ProductRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.forgelink.dto.BuyerProductResponse;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final BusinessRepository businessRepository;
    private final BusinessRoleRepository businessRoleRepository;

    public ProductService(
            ProductRepository productRepository,
            BusinessRepository businessRepository,
            BusinessRoleRepository businessRoleRepository) {

        this.productRepository = productRepository;
        this.businessRepository = businessRepository;
        this.businessRoleRepository = businessRoleRepository;
    }

    private Business getManufacturerBusiness(String email) {

        boolean isManufacturer = businessRoleRepository
                .findByBusiness_User_Email(email)
                .stream()
                .anyMatch(role ->
                    role.getRole() == BusinessRole.Role.MANUFACTURER
                );

        if (!isManufacturer) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Manufacturer role is required"
            );
        }

        return businessRepository.findByUser_Email(email)
                .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Business not found"
                    )
                );
    }

    @Transactional
    public ProductResponse createProduct(
            ProductRequest request,
            String email) {

        Business business = getManufacturerBusiness(email);

        Product product = new Product();

        product.setManufacturer(business);

        mapRequestToProduct(request, product);

        product.setStatus("ACTIVE");

        Product savedProduct = productRepository.save(product);

        return mapToResponse(savedProduct);
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getMyProducts(String email) {

        Business business = getManufacturerBusiness(email);

        return productRepository
                .findByManufacturer_BusinessId(business.getBusinessId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }
  @Transactional(readOnly = true)
public List<BuyerProductResponse> getActiveProductsForBuyers() {

    return productRepository.findByStatus("ACTIVE")
            .stream()
            .map(product -> new BuyerProductResponse(
                    product.getProductId(),
                    product.getProductName(),
                    product.getDescription(),
                    product.getMaterial(),
                    product.getDimensions(),
                    product.getTolerances(),
                    product.getMinimumOrderQuantity(),
                    product.getProductionCapacity(),
                    product.getIndicativePrice(),
                    product.getLeadTime(),
                    product.getDispatchState(),
                    product.getDispatchCountry(),
                    product.getTechnicalDrawingUrl(),
                    product.getCreatedAt(),
                    product.getUpdatedAt()
            ))
            .toList();
}

    @Transactional
    public ProductResponse updateProduct(
            Long productId,
            ProductRequest request,
            String email) {

        Business business = getManufacturerBusiness(email);

        Product product = productRepository
                .findByProductIdAndManufacturer_BusinessId(
                        productId,
                        business.getBusinessId()
                )
                .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Product not found"
                    )
                );

        mapRequestToProduct(request, product);

        Product updatedProduct = productRepository.save(product);

        return mapToResponse(updatedProduct);
    }

    @Transactional
    public void deleteProduct(Long productId, String email) {

        Business business = getManufacturerBusiness(email);

        Product product = productRepository
                .findByProductIdAndManufacturer_BusinessId(
                        productId,
                        business.getBusinessId()
                )
                .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Product not found"
                    )
                );

        product.setStatus("INACTIVE");

        productRepository.save(product);
    }

    private void mapRequestToProduct(
            ProductRequest request,
            Product product) {

        product.setProductName(request.getProductName());
        product.setDescription(request.getDescription());
        product.setMaterial(request.getMaterial());
        product.setDimensions(request.getDimensions());
        product.setTolerances(request.getTolerances());
        product.setMinimumOrderQuantity(
                request.getMinimumOrderQuantity()
        );
        product.setProductionCapacity(
                request.getProductionCapacity()
        );
        product.setIndicativePrice(request.getIndicativePrice());
        product.setLeadTime(request.getLeadTime());
        product.setDispatchCity(request.getDispatchCity());
        product.setDispatchState(request.getDispatchState());
        product.setDispatchCountry(request.getDispatchCountry());
        product.setTechnicalDrawingUrl(
                request.getTechnicalDrawingUrl()
        );
    }

    private ProductResponse mapToResponse(Product product) {

        return new ProductResponse(
                product.getProductId(),
                product.getProductName(),
                product.getDescription(),
                product.getMaterial(),
                product.getDimensions(),
                product.getTolerances(),
                product.getMinimumOrderQuantity(),
                product.getProductionCapacity(),
                product.getIndicativePrice(),
                product.getLeadTime(),
                product.getDispatchCity(),
                product.getDispatchState(),
                product.getDispatchCountry(),
                product.getTechnicalDrawingUrl(),
                product.getCreatedAt(),
                product.getUpdatedAt()
        );
    }
}
