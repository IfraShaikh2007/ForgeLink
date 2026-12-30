
package com.forgelink.service;

import com.forgelink.dto.RFQRequest;
import com.forgelink.dto.RFQResponse;
import com.forgelink.dto.ManufacturerRFQResponse;

import com.forgelink.entity.Business;
import com.forgelink.entity.BusinessRole;
import com.forgelink.entity.Product;
import com.forgelink.entity.RFQ;

import com.forgelink.repository.BusinessRepository;
import com.forgelink.repository.ProductRepository;
import com.forgelink.repository.RFQRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class RFQService {

    private final RFQRepository rfqRepository;
    private final BusinessRepository businessRepository;
    private final ProductRepository productRepository;

    public RFQService(
            RFQRepository rfqRepository,
            BusinessRepository businessRepository,
            ProductRepository productRepository) {

        this.rfqRepository = rfqRepository;
        this.businessRepository = businessRepository;
        this.productRepository = productRepository;
    }

    // CREATE RFQ
    @Transactional
    public RFQResponse createRFQ(
            RFQRequest request,
            Authentication authentication) {

        Business buyer = getAuthenticatedBuyer(authentication);

        RFQ rfq = new RFQ();

        rfq.setBuyer(buyer);

        // PRODUCT-BASED RFQ
        if (request.getProductId() != null) {

            Product product = productRepository
                    .findById(request.getProductId())
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "Selected product not found"
                            )
                    );

            if (!"ACTIVE".equalsIgnoreCase(product.getStatus())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "This product is no longer available"
                );
            }

            if (product.getManufacturer()
                    .getBusinessId()
                    .equals(buyer.getBusinessId())) {

                throw new AccessDeniedException(
                        "You cannot request a quotation for your own product"
                );
            }

            rfq.setProduct(product);
        }

        // RFQ DETAILS
        rfq.setComponentName(request.getComponentName());
        rfq.setDescription(request.getDescription());
        rfq.setMaterial(request.getMaterial());
        rfq.setDimensions(request.getDimensions());
        rfq.setTolerances(request.getTolerances());
        rfq.setQuantity(request.getQuantity());
        rfq.setTargetBudget(request.getTargetBudget());
        rfq.setDeliveryCity(request.getDeliveryCity());
        rfq.setDeliveryState(request.getDeliveryState());
        rfq.setDeliveryCountry(request.getDeliveryCountry());
        rfq.setRequiredDeliveryDate(request.getRequiredDeliveryDate());
        rfq.setInspectionRequirements(request.getInspectionRequirements());
        rfq.setStatus("OPEN");

        RFQ savedRFQ = rfqRepository.save(rfq);

        return new RFQResponse(savedRFQ);
    }

    // UPDATE RFQ
    @Transactional
    public RFQResponse updateRFQ(
            Long rfqId,
            RFQRequest request,
            Authentication authentication) {

        Business buyer = getAuthenticatedBuyer(authentication);

        RFQ rfq = rfqRepository
                .findByRfqIdAndBuyer_BusinessId(
                        rfqId,
                        buyer.getBusinessId()
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "RFQ not found or you do not have permission to edit it"
                        ));

        if (!"OPEN".equalsIgnoreCase(rfq.getStatus())) {
            throw new IllegalStateException(
                    "Only OPEN RFQs can be edited"
            );
        }

        rfq.setComponentName(request.getComponentName());
        rfq.setDescription(request.getDescription());
        rfq.setMaterial(request.getMaterial());
        rfq.setDimensions(request.getDimensions());
        rfq.setTolerances(request.getTolerances());
        rfq.setQuantity(request.getQuantity());
        rfq.setTargetBudget(request.getTargetBudget());
        rfq.setDeliveryCity(request.getDeliveryCity());
        rfq.setDeliveryState(request.getDeliveryState());
        rfq.setDeliveryCountry(request.getDeliveryCountry());
        rfq.setRequiredDeliveryDate(request.getRequiredDeliveryDate());
        rfq.setInspectionRequirements(
                request.getInspectionRequirements()
        );

        // The original product association is intentionally preserved.

        RFQ updatedRFQ = rfqRepository.save(rfq);

        return new RFQResponse(updatedRFQ);
    }

    // GET BUYER'S RFQS
    @Transactional(readOnly = true)
    public List<RFQResponse> getMyRFQs(
            Authentication authentication) {

        Business buyer = getAuthenticatedBuyer(authentication);

        return rfqRepository
                .findByBuyer_BusinessId(buyer.getBusinessId())
                .stream()
                .map(RFQResponse::new)
                .toList();
    }

    // CANCEL RFQ
    @Transactional
    public void cancelRFQ(
            Long rfqId,
            Authentication authentication) {

        Business buyer = getAuthenticatedBuyer(authentication);

        RFQ rfq = rfqRepository
                .findByRfqIdAndBuyer_BusinessId(
                        rfqId,
                        buyer.getBusinessId()
                )
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "RFQ not found"
                        )
                );

        if (!"OPEN".equalsIgnoreCase(rfq.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only OPEN RFQs can be cancelled"
            );
        }

        rfq.setStatus("CANCELLED");

        rfqRepository.save(rfq);
    }

    // GET ONE RFQ FOR BUYER
    @Transactional(readOnly = true)
    public RFQResponse getMyRFQ(
            Long rfqId,
            Authentication authentication) {

        Business buyer = getAuthenticatedBuyer(authentication);

        RFQ rfq = rfqRepository
                .findByRfqIdAndBuyer_BusinessId(
                        rfqId,
                        buyer.getBusinessId()
                )
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "RFQ not found"
                        )
                );

        return new RFQResponse(rfq);
    }

    // GET RFQS VISIBLE TO MANUFACTURER
    @Transactional(readOnly = true)
    public List<ManufacturerRFQResponse> getOpenRFQsForManufacturers(
            Authentication authentication) {

        Business business = getAuthenticatedManufacturer(authentication);

        return rfqRepository
                .findVisibleRFQsForManufacturer(
                        "OPEN",
                        business.getBusinessId()
                )
                .stream()
                // A business with both roles must not see its own RFQ.
                .filter(rfq ->
                        !rfq.getBuyer().getBusinessId()
                                .equals(business.getBusinessId())
                )
                .map(ManufacturerRFQResponse::new)
                .toList();
    }

    // GET RFQ DETAILS FOR MANUFACTURER
    @Transactional(readOnly = true)
    public ManufacturerRFQResponse getRFQDetailsForManufacturer(
            Long rfqId,
            Authentication authentication) {

        Business business = getAuthenticatedManufacturer(authentication);

        RFQ rfq = rfqRepository.findById(rfqId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "RFQ not found"
                        )
                );

        if (!"OPEN".equalsIgnoreCase(rfq.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This RFQ is no longer available"
            );
        }

        if (rfq.getBuyer().getBusinessId()
                .equals(business.getBusinessId())) {

            throw new AccessDeniedException(
                    "You cannot view your own RFQ as a manufacturer"
            );
        }

        // Restrict product-linked RFQs to their product's manufacturer.
        if (rfq.getProduct() != null &&
                !rfq.getProduct()
                        .getManufacturer()
                        .getBusinessId()
                        .equals(business.getBusinessId())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "RFQ not found"
            );
        }

        return new ManufacturerRFQResponse(rfq);
    }

    // AUTHENTICATED MANUFACTURER VALIDATION
    private Business getAuthenticatedManufacturer(
            Authentication authentication) {

        if (authentication == null || authentication.getName() == null) {
            throw new AccessDeniedException("User is not authenticated");
        }

        Business business = businessRepository
                .findByUser_Email(authentication.getName())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Business profile not found"
                        )
                );

        boolean isManufacturer = businessRepository.hasBusinessRole(
                business.getBusinessId(),
                BusinessRole.Role.MANUFACTURER
        );

        if (!isManufacturer) {
            throw new AccessDeniedException(
                    "Only manufacturers can access incoming RFQs"
            );
        }

        return business;
    }

    // AUTHENTICATED BUYER VALIDATION
    private Business getAuthenticatedBuyer(
            Authentication authentication) {

        if (authentication == null || authentication.getName() == null) {
            throw new AccessDeniedException("User is not authenticated");
        }

        Business business = businessRepository
                .findByUser_Email(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("Business profile not found")
                );

        boolean isBuyer = businessRepository.hasBusinessRole(
                business.getBusinessId(),
                BusinessRole.Role.BUYER
        );

        if (!isBuyer) {
            throw new AccessDeniedException(
                    "Only buyers can create and view RFQs"
            );
        }

        return business;
    }
}
