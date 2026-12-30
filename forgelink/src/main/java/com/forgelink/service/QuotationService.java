
package com.forgelink.service;

import com.forgelink.dto.BuyerQuotationResponse;
import com.forgelink.dto.QuotationRequest;
import com.forgelink.dto.QuotationResponse;

import com.forgelink.entity.Business;
import com.forgelink.entity.BusinessRole;
import com.forgelink.entity.Order;
import com.forgelink.entity.Quotation;
import com.forgelink.entity.RFQ;

import com.forgelink.repository.BusinessRepository;
import com.forgelink.repository.OrderRepository;
import com.forgelink.repository.QuotationRepository;
import com.forgelink.repository.RFQRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.forgelink.dto.MutualIdentityResponse;

import java.time.LocalDateTime;
import java.util.List;
import com.forgelink.entity.OrderContract;
import com.forgelink.repository.OrderContractRepository;

@Service
public class QuotationService {

    private final QuotationRepository quotationRepository;
    private final RFQRepository rfqRepository;
    private final BusinessRepository businessRepository;
    private final OrderRepository orderRepository;
    private final OrderContractRepository orderContractRepository;
    private final ContractPdfService contractPdfService;

   public QuotationService(
        QuotationRepository quotationRepository,
        RFQRepository rfqRepository,
        BusinessRepository businessRepository,
        OrderRepository orderRepository,
        OrderContractRepository orderContractRepository,
        ContractPdfService contractPdfService) {

    this.quotationRepository = quotationRepository;
    this.rfqRepository = rfqRepository;
    this.businessRepository = businessRepository;
    this.orderRepository = orderRepository;
    this.orderContractRepository = orderContractRepository;
    this.contractPdfService = contractPdfService;
}

    // SUBMIT QUOTATION
    @Transactional
    public QuotationResponse submitQuotation(
            Long rfqId,
            QuotationRequest request,
            Authentication authentication) {

        Business manufacturer = getAuthenticatedManufacturer(authentication);

        RFQ rfq = rfqRepository.findById(rfqId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "RFQ not found"
                ));

        if (!"OPEN".equalsIgnoreCase(rfq.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This RFQ is no longer accepting quotations"
            );
        }

        if (rfq.getBuyer().getBusinessId()
                .equals(manufacturer.getBusinessId())) {

            throw new AccessDeniedException(
                    "You cannot submit a quotation on your own RFQ"
            );
        }

        if (rfq.getProduct() != null &&
                !rfq.getProduct().getManufacturer()
                        .getBusinessId()
                        .equals(manufacturer.getBusinessId())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "RFQ not found"
            );
        }

        boolean alreadyQuoted =
                quotationRepository
                        .findByRfq_RfqIdAndManufacturer_BusinessId(
                                rfqId,
                                manufacturer.getBusinessId()
                        )
                        .isPresent();

        if (alreadyQuoted) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already submitted a quotation for this RFQ"
            );
        }

        Quotation quotation = new Quotation();

        quotation.setRfq(rfq);
        quotation.setManufacturer(manufacturer);
        quotation.setUnitPrice(request.getUnitPrice());
        quotation.setBatchLeadTimeDays(request.getBatchLeadTimeDays());
        quotation.setProductionNotes(request.getProductionNotes());
        quotation.setTechnicalComments(request.getTechnicalComments());
        quotation.setStatus("SUBMITTED");

        Quotation savedQuotation = quotationRepository.save(quotation);

        return new QuotationResponse(savedQuotation);
    }

    // GET MANUFACTURER'S QUOTATIONS
    @Transactional(readOnly = true)
    public List<QuotationResponse> getMyQuotations(
            Authentication authentication) {

        Business manufacturer = getAuthenticatedManufacturer(authentication);

        return quotationRepository
                .findByManufacturer_BusinessId(manufacturer.getBusinessId())
                .stream()
                .map(QuotationResponse::new)
                .toList();
    }

    // GET QUOTATIONS RECEIVED BY BUYER
    @Transactional(readOnly = true)
    public List<BuyerQuotationResponse> getBuyerQuotations(
            Authentication authentication) {

        Business buyer = getAuthenticatedBuyer(authentication);

        return quotationRepository
                .findByRfq_Buyer_BusinessId(buyer.getBusinessId())
                .stream()
                .map(BuyerQuotationResponse::new)
                .toList();
    }

    // BUYER ACCEPTS QUOTATION
    @Transactional
    public BuyerQuotationResponse acceptQuotation(
            Long quotationId,
            Authentication authentication) {

        Business buyer = getAuthenticatedBuyer(authentication);

        Quotation quotation = getQuotation(quotationId);

        verifyBuyerOwnership(quotation, buyer);

        if (!"SUBMITTED".equals(quotation.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only submitted quotations can be accepted"
            );
        }

        quotation.setStatus("BUYER_ACCEPTED");
        quotation.setBuyerAcceptedAt(LocalDateTime.now());

        return new BuyerQuotationResponse(
                quotationRepository.save(quotation)
        );
    }

    // BUYER REJECTS QUOTATION
    @Transactional
    public BuyerQuotationResponse rejectQuotation(
            Long quotationId,
            Authentication authentication) {

        Business buyer = getAuthenticatedBuyer(authentication);

        Quotation quotation = getQuotation(quotationId);

        verifyBuyerOwnership(quotation, buyer);

        if (!"SUBMITTED".equals(quotation.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only submitted quotations can be rejected"
            );
        }

        quotation.setStatus("REJECTED");

        return new BuyerQuotationResponse(
                quotationRepository.save(quotation)
        );
    }

    // MANUFACTURER CONFIRMS BUYER'S ACCEPTANCE
    // CREATES ORDER AND INITIAL CONTRACT
    @Transactional
    public QuotationResponse confirmQuotation(
            Long quotationId,
            Authentication authentication) {

        Business manufacturer =
                getAuthenticatedManufacturer(authentication);

        Quotation quotation = getQuotation(quotationId);

        verifyManufacturerOwnership(quotation, manufacturer);

        if (!"BUYER_ACCEPTED".equals(quotation.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This quotation has not been accepted by the buyer"
            );
        }

        // Prevent duplicate order creation.
        if (orderRepository.existsByQuotation_QuotationId(quotationId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An order already exists for this quotation"
            );
        }

        LocalDateTime acceptedAt = LocalDateTime.now();

        quotation.setManufacturerAcceptedAt(acceptedAt);
        quotation.setMutuallyAcceptedAt(acceptedAt);
        quotation.setStatus("MUTUALLY_ACCEPTED");

        Quotation savedQuotation =
                quotationRepository.save(quotation);

        // Create the order.
        Order order = new Order();

        order.setQuotation(savedQuotation);
        order.setBuyer(savedQuotation.getRfq().getBuyer());
        order.setManufacturer(savedQuotation.getManufacturer());

        // Order is not confirmed until both parties
        // digitally accept the contract.
        order.setOrderStatus("AWAITING_CONTRACT");

        Order savedOrder = orderRepository.save(order);

        // Generate the first contract PDF.
        Integer contractVersion = 1;

        String pdfFileName =
                contractPdfService.generateContractPdf(
                        savedOrder,
                        contractVersion
                );

        // Save contract details in the database.
        OrderContract contract = new OrderContract();

        contract.setOrder(savedOrder);
        contract.setContractVersion(contractVersion);
        contract.setContractStatus("PENDING");
        contract.setDocumentPath(pdfFileName);

        orderContractRepository.save(contract);

        return new QuotationResponse(savedQuotation);
    }

    
   
    // MANUFACTURER REJECTS BUYER'S ACCEPTANCE
    @Transactional
    public QuotationResponse rejectBuyerAcceptance(
            Long quotationId,
            Authentication authentication) {

        Business manufacturer =
                getAuthenticatedManufacturer(authentication);

        Quotation quotation = getQuotation(quotationId);

        verifyManufacturerOwnership(quotation, manufacturer);

        if (!"BUYER_ACCEPTED".equals(quotation.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only buyer-accepted quotations can be rejected here"
            );
        }

        quotation.setStatus("REJECTED");

        return new QuotationResponse(
                quotationRepository.save(quotation)
        );
    }

    // REVEAL IDENTITIES AFTER MUTUAL ACCEPTANCE
    @Transactional(readOnly = true)
    public MutualIdentityResponse getMutualIdentities(
            Long quotationId,
            Authentication authentication) {

        if (authentication == null
                || authentication.getName() == null) {

            throw new AccessDeniedException(
                    "User is not authenticated");
        }

        Quotation quotation = getQuotation(quotationId);

        // Both parties must have accepted.
        if (!"MUTUALLY_ACCEPTED".equals(quotation.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Business identities are available only after mutual acceptance"
            );
        }

        Business loggedInBusiness = businessRepository
                .findByUser_Email(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Business profile not found"
                ));

        Business buyer = quotation.getRfq().getBuyer();
        Business manufacturer = quotation.getManufacturer();

        // Only the buyer or the intended manufacturer can access identities.
        boolean isBuyer = buyer.getBusinessId()
                .equals(loggedInBusiness.getBusinessId());

        boolean isManufacturer = manufacturer.getBusinessId()
                .equals(loggedInBusiness.getBusinessId());

        if (!isBuyer && !isManufacturer) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Quotation not found"
            );
        }

        return new MutualIdentityResponse(buyer, manufacturer);
    }


    // FIND QUOTATION
    private Quotation getQuotation(Long quotationId) {

        return quotationRepository.findById(quotationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Quotation not found"
                ));
    }

    // VERIFY BUYER OWNS THE RFQ
    private void verifyBuyerOwnership(
            Quotation quotation,
            Business buyer) {

        if (!quotation.getRfq().getBuyer().getBusinessId()
                .equals(buyer.getBusinessId())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Quotation not found"
            );
        }
    }

    // VERIFY MANUFACTURER SUBMITTED THE QUOTATION
    private void verifyManufacturerOwnership(
            Quotation quotation,
            Business manufacturer) {

        if (!quotation.getManufacturer().getBusinessId()
                .equals(manufacturer.getBusinessId())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Quotation not found"
            );
        }
    }

    // AUTHENTICATED MANUFACTURER VALIDATION
    private Business getAuthenticatedManufacturer(
            Authentication authentication) {

        if (authentication == null
                || authentication.getName() == null) {

            throw new AccessDeniedException("User is not authenticated");
        }

        Business business = businessRepository
                .findByUser_Email(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Business profile not found"
                ));

        boolean isManufacturer = businessRepository.hasBusinessRole(
                business.getBusinessId(),
                BusinessRole.Role.MANUFACTURER
        );

        if (!isManufacturer) {
            throw new AccessDeniedException(
                    "Only manufacturers can manage quotations"
            );
        }

        return business;
    }

    // AUTHENTICATED BUYER VALIDATION
    private Business getAuthenticatedBuyer(
            Authentication authentication) {

        if (authentication == null
                || authentication.getName() == null) {

            throw new AccessDeniedException("User is not authenticated");
        }

        Business business = businessRepository
                .findByUser_Email(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Business profile not found"
                ));

        boolean isBuyer = businessRepository.hasBusinessRole(
                business.getBusinessId(),
                BusinessRole.Role.BUYER
        );

        if (!isBuyer) {
            throw new AccessDeniedException(
                    "Only buyers can manage received quotations"
            );
        }

        return business;
    }
}
