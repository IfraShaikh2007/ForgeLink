
package com.forgelink.service;

import com.forgelink.dto.OrderContractResponse;
import com.forgelink.dto.ContractAmendmentRequest;
import com.forgelink.dto.ContractAmendmentDecisionRequest;
import com.forgelink.dto.ContractAmendmentResponse;

import com.forgelink.entity.Business;
import com.forgelink.entity.Order;
import com.forgelink.entity.OrderContract;
import com.forgelink.entity.ProductionTracking;
import com.forgelink.entity.ProductionMilestone;
import com.forgelink.entity.ContractAmendment;
import com.forgelink.entity.RFQ;
import com.forgelink.entity.Quotation;

import com.forgelink.repository.BusinessRepository;
import com.forgelink.repository.OrderContractRepository;
import com.forgelink.repository.OrderRepository;
import com.forgelink.repository.ContractAmendmentRepository;
import com.forgelink.repository.ProductionTrackingRepository;
import com.forgelink.repository.ProductionMilestoneRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class OrderContractService {

    private final OrderRepository orderRepository;
    private final OrderContractRepository orderContractRepository;
    private final BusinessRepository businessRepository;
    private final ContractAmendmentRepository amendmentRepository;
    private final ContractPdfService contractPdfService;
    private final ProductionTrackingRepository productionTrackingRepository;
    private final ProductionMilestoneRepository productionMilestoneRepository;

    public OrderContractService(
            OrderRepository orderRepository,
            OrderContractRepository orderContractRepository,
            BusinessRepository businessRepository,
            ContractAmendmentRepository amendmentRepository,
            ContractPdfService contractPdfService,
            ProductionTrackingRepository productionTrackingRepository,
            ProductionMilestoneRepository productionMilestoneRepository) {

        this.orderRepository = orderRepository;
        this.orderContractRepository = orderContractRepository;
        this.businessRepository = businessRepository;
        this.amendmentRepository = amendmentRepository;
        this.contractPdfService = contractPdfService;
        this.productionTrackingRepository = productionTrackingRepository;
        this.productionMilestoneRepository = productionMilestoneRepository;
    }

    // GET LATEST CONTRACT
    @Transactional(readOnly = true)
    public OrderContractResponse getContract(
            Long orderId,
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);
        Order order = getOrder(orderId);

        verifyOrderParty(order, business);

        return new OrderContractResponse(getLatestContract(orderId));
    }

    // DOWNLOAD LATEST CONTRACT PDF
    @Transactional(readOnly = true)
    public byte[] downloadContract(
            Long orderId,
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);
        Order order = getOrder(orderId);

        verifyOrderParty(order, business);

        OrderContract contract = getLatestContract(orderId);

        if (contract.getDocumentPath() == null
                || contract.getDocumentPath().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Contract PDF is not available"
            );
        }

        try {
            return contractPdfService.downloadContractPdf(
                    orderId,
                    contract.getContractVersion()
            );

        } catch (IllegalStateException e) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Contract PDF could not be found"
            );
        }
    }

    // ACCEPT LATEST CONTRACT VERSION
    @Transactional
    public OrderContractResponse acceptContract(
            Long orderId,
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);

        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));

        verifyOrderParty(order, business);

        OrderContract contract = getLatestContract(orderId);

        boolean initialContract =
                "AWAITING_CONTRACT".equals(order.getOrderStatus())
                && contract.getContractVersion() == 1;

        boolean amendmentContract =
                "CONFIRMED".equals(order.getOrderStatus())
                && contract.getContractVersion() > 1;

        // VERIFY THAT AN AMENDED CONTRACT IS LINKED
        // TO A VALID APPROVED AMENDMENT
        if (amendmentContract) {

            ContractAmendment approvedAmendment =
                    amendmentRepository
                            .findByResultingContract_ContractId(
                                    contract.getContractId()
                            )
                            .orElseThrow(() ->
                                    new ResponseStatusException(
                                            HttpStatus.CONFLICT,
                                            "This contract version is not linked to an approved amendment"
                                    )
                            );

            if (!"APPROVED".equals(
                    approvedAmendment.getAmendmentStatus())) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Only approved amendments can be accepted"
                );
            }

            if (!"FULLY_ACCEPTED".equals(
                    approvedAmendment.getBaseContract()
                            .getContractStatus())) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "The previous contract version must be fully accepted"
                );
            }
        }

        if (!initialContract && !amendmentContract) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This order is not awaiting contract acceptance"
            );
        }

        if (!"PENDING".equals(contract.getContractStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This contract is no longer pending acceptance"
            );
        }

        LocalDateTime acceptedAt = LocalDateTime.now();

        if (order.getBuyer().getBusinessId()
                .equals(business.getBusinessId())) {

            if (contract.getBuyerAcceptedAt() != null) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Buyer has already accepted this contract version"
                );
            }

            contract.setBuyerAcceptedAt(acceptedAt);
        }

        else if (order.getManufacturer().getBusinessId()
                .equals(business.getBusinessId())) {

            if (contract.getManufacturerAcceptedAt() != null) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Manufacturer has already accepted this contract version"
                );
            }

            contract.setManufacturerAcceptedAt(acceptedAt);
        }

        // BOTH PARTIES HAVE ACCEPTED THE CONTRACT
        if (contract.getBuyerAcceptedAt() != null
                && contract.getManufacturerAcceptedAt() != null) {

            contract.setContractStatus("FULLY_ACCEPTED");
            order.setOrderStatus("CONFIRMED");

            // INITIALIZE PRODUCTION ONLY AFTER INITIAL CONTRACT ACCEPTANCE
            if (initialContract
                    && !productionTrackingRepository
                            .existsByOrder_OrderId(orderId)) {

                ProductionTracking productionTracking =
                        new ProductionTracking();

                productionTracking.setOrder(order);
                productionTracking.setCurrentStage("NOT_STARTED");

                productionTracking =
                        productionTrackingRepository.save(productionTracking);

                // CREATE THE FOUR INITIAL PRODUCTION MILESTONES
                String[] milestoneNames = {
                        "RAW_MATERIAL_PREPARATION",
                        "PRODUCTION_STARTED",
                        "QUALITY_INSPECTION",
                        "READY_FOR_DISPATCH"
                };

                for (String milestoneName : milestoneNames) {

                    ProductionMilestone milestone =
                            new ProductionMilestone();

                    milestone.setProductionTracking(productionTracking);
                    milestone.setMilestoneName(milestoneName);
                    milestone.setMilestoneStatus("NOT_STARTED");

                    productionMilestoneRepository.save(milestone);
                }
            }
        }

        OrderContract savedContract =
                orderContractRepository.save(contract);

        orderRepository.save(order);

        return new OrderContractResponse(savedContract);
    }

    // PROPOSE CONTRACT AMENDMENT
    @Transactional
    public ContractAmendmentResponse proposeAmendment(
            Long orderId,
            ContractAmendmentRequest request,
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);

        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));

        verifyOrderParty(order, business);

        if (!"CONFIRMED".equals(order.getOrderStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only confirmed orders can be amended"
            );
        }

        OrderContract latestContract = getLatestContract(orderId);

        if (!"FULLY_ACCEPTED".equals(
                latestContract.getContractStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "The latest contract version must be fully accepted first"
            );
        }

        if (amendmentRepository
                .existsByBaseContract_Order_OrderIdAndAmendmentStatus(
                        orderId,
                        "PENDING")) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A pending amendment already exists for this order"
            );
        }

        validateAmendmentHasChanges(request);

        ContractAmendment amendment = new ContractAmendment();

        amendment.setBaseContract(latestContract);
        amendment.setProposedBy(business);
        amendment.setAmendmentReason(
                request.getAmendmentReason().trim()
        );

        copyRequestFields(request, amendment);

        amendment.setAmendmentStatus("PENDING");

        ContractAmendment savedAmendment =
                amendmentRepository.save(amendment);

        return new ContractAmendmentResponse(
                savedAmendment,
                business.getBusinessId()
        );
    }

    // APPROVE OR REJECT AMENDMENT
    @Transactional
    public ContractAmendmentResponse decideAmendment(
            Long orderId,
            Long amendmentId,
            ContractAmendmentDecisionRequest request,
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);

        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));

        verifyOrderParty(order, business);

        // PREVENT AMENDMENT DECISIONS ON CANCELLED
        // OR CANCELLATION-PENDING ORDERS
        if (!"CONFIRMED".equals(order.getOrderStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Amendments can only be processed for confirmed orders"
            );
        }

        ContractAmendment amendment = amendmentRepository
                .findByAmendmentIdAndBaseContract_Order_OrderId(
                        amendmentId,
                        orderId
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Amendment not found"
                ));

        if (!"PENDING".equals(amendment.getAmendmentStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This amendment has already been processed"
            );
        }

        if (amendment.getProposedBy().getBusinessId()
                .equals(business.getBusinessId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot approve or reject your own amendment"
            );
        }

        OrderContract latestContract = getLatestContract(orderId);

        if (!latestContract.getContractId()
                .equals(amendment.getBaseContract().getContractId())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "The contract has changed since this amendment was proposed"
            );
        }

        if (!"FULLY_ACCEPTED".equals(
                latestContract.getContractStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "The current contract version is not fully accepted"
            );
        }

        amendment.setRespondedBy(business);
        amendment.setResponseReason(
                request.getResponseReason().trim()
        );
        amendment.setRespondedAt(LocalDateTime.now());

        if (!Boolean.TRUE.equals(request.getApproved())) {

            amendment.setAmendmentStatus("REJECTED");

            ContractAmendment saved =
                    amendmentRepository.save(amendment);

            return new ContractAmendmentResponse(
                    saved,
                    business.getBusinessId()
            );
        }

        // APPROVED: MERGE ALL PREVIOUS CHANGES
        ContractAmendment effectiveTerms =
                buildEffectiveTerms(order, latestContract);

        applyAmendment(amendment, effectiveTerms);

        effectiveTerms.setAmendmentReason(
                amendment.getAmendmentReason()
        );

        int newVersion = latestContract.getContractVersion() + 1;

        OrderContract newContract = new OrderContract();

        newContract.setOrder(order);
        newContract.setContractVersion(newVersion);
        newContract.setContractStatus("PENDING");
        newContract.setAmendmentReason(
                amendment.getAmendmentReason()
        );

        String documentPath;

        try {
            documentPath = contractPdfService.generateAmendedContractPdf(
                    order,
                    newVersion,
                    effectiveTerms
            );

        } catch (IllegalStateException e) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Could not generate the amended contract PDF"
            );
        }

        newContract.setDocumentPath(documentPath);

        OrderContract savedContract =
                orderContractRepository.save(newContract);

        amendment.setAmendmentStatus("APPROVED");
        amendment.setResultingContract(savedContract);

        ContractAmendment savedAmendment =
                amendmentRepository.save(amendment);

        return new ContractAmendmentResponse(
                savedAmendment,
                business.getBusinessId()
        );
    }

    // GET AMENDMENT HISTORY
    @Transactional(readOnly = true)
    public List<ContractAmendmentResponse> getAmendmentHistory(
            Long orderId,
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);
        Order order = getOrder(orderId);

        verifyOrderParty(order, business);

        List<ContractAmendment> amendments =
                amendmentRepository
                        .findByBaseContract_Order_OrderIdOrderByProposedAtDesc(
                                orderId
                        );

        List<ContractAmendmentResponse> responses =
                new ArrayList<>();

        for (ContractAmendment amendment : amendments) {

            responses.add(new ContractAmendmentResponse(
                    amendment,
                    business.getBusinessId()
            ));
        }

        return responses;
    }

    // BUILD EFFECTIVE TERMS INCLUDING ALL PREVIOUS AMENDMENTS
    private ContractAmendment buildEffectiveTerms(
            Order order,
            OrderContract currentContract) {

        RFQ rfq = order.getQuotation().getRfq();
        Quotation quotation = order.getQuotation();

        ContractAmendment effective = new ContractAmendment();

        // ORIGINAL CONTRACT VALUES
        effective.setComponentName(rfq.getComponentName());
        effective.setDescription(rfq.getDescription());
        effective.setMaterial(rfq.getMaterial());
        effective.setDimensions(rfq.getDimensions());
        effective.setTolerances(rfq.getTolerances());
        effective.setQuantity(rfq.getQuantity());
        effective.setUnitPrice(quotation.getUnitPrice());
        effective.setBatchLeadTimeDays(
                quotation.getBatchLeadTimeDays()
        );
        effective.setRequiredDeliveryDate(
                rfq.getRequiredDeliveryDate()
        );
        effective.setDeliveryCity(rfq.getDeliveryCity());
        effective.setDeliveryState(rfq.getDeliveryState());
        effective.setDeliveryCountry(rfq.getDeliveryCountry());
        effective.setProductionNotes(
                quotation.getProductionNotes()
        );
        effective.setTechnicalComments(
                quotation.getTechnicalComments()
        );
        effective.setInspectionRequirements(
                rfq.getInspectionRequirements()
        );

        // WALK BACK THROUGH THE CONTRACT VERSION CHAIN
        List<ContractAmendment> previousAmendments =
                new ArrayList<>();

        OrderContract version = currentContract;

        while (version.getContractVersion() > 1) {

            ContractAmendment previous = amendmentRepository
                    .findByResultingContract_ContractId(
                            version.getContractId()
                    )
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Contract amendment history is incomplete"
                    ));

            previousAmendments.add(previous);
            version = previous.getBaseContract();
        }

        // APPLY OLDEST AMENDMENT FIRST
        Collections.reverse(previousAmendments);

        for (ContractAmendment previous : previousAmendments) {
            applyAmendment(previous, effective);
        }

        return effective;
    }

    // APPLY NON-NULL AMENDMENT FIELDS
    private void applyAmendment(
            ContractAmendment source,
            ContractAmendment target) {

        if (source.getComponentName() != null)
            target.setComponentName(source.getComponentName());

        if (source.getDescription() != null)
            target.setDescription(source.getDescription());

        if (source.getMaterial() != null)
            target.setMaterial(source.getMaterial());

        if (source.getDimensions() != null)
            target.setDimensions(source.getDimensions());

        if (source.getTolerances() != null)
            target.setTolerances(source.getTolerances());

        if (source.getQuantity() != null)
            target.setQuantity(source.getQuantity());

        if (source.getUnitPrice() != null)
            target.setUnitPrice(source.getUnitPrice());

        if (source.getBatchLeadTimeDays() != null)
            target.setBatchLeadTimeDays(
                    source.getBatchLeadTimeDays()
            );

        if (source.getRequiredDeliveryDate() != null)
            target.setRequiredDeliveryDate(
                    source.getRequiredDeliveryDate()
            );

        if (source.getDeliveryCity() != null)
            target.setDeliveryCity(source.getDeliveryCity());

        if (source.getDeliveryState() != null)
            target.setDeliveryState(source.getDeliveryState());

        if (source.getDeliveryCountry() != null)
            target.setDeliveryCountry(source.getDeliveryCountry());

        if (source.getProductionNotes() != null)
            target.setProductionNotes(source.getProductionNotes());

        if (source.getTechnicalComments() != null)
            target.setTechnicalComments(
                    source.getTechnicalComments()
            );

        if (source.getInspectionRequirements() != null)
            target.setInspectionRequirements(
                    source.getInspectionRequirements()
            );
    }

    // COPY REQUEST VALUES INTO AMENDMENT
    private void copyRequestFields(
            ContractAmendmentRequest request,
            ContractAmendment amendment) {

        amendment.setComponentName(request.getComponentName());
        amendment.setDescription(request.getDescription());
        amendment.setMaterial(request.getMaterial());
        amendment.setDimensions(request.getDimensions());
        amendment.setTolerances(request.getTolerances());
        amendment.setQuantity(request.getQuantity());
        amendment.setUnitPrice(request.getUnitPrice());
        amendment.setBatchLeadTimeDays(
                request.getBatchLeadTimeDays()
        );
        amendment.setRequiredDeliveryDate(
                request.getRequiredDeliveryDate()
        );
        amendment.setDeliveryCity(request.getDeliveryCity());
        amendment.setDeliveryState(request.getDeliveryState());
        amendment.setDeliveryCountry(request.getDeliveryCountry());
        amendment.setProductionNotes(request.getProductionNotes());
        amendment.setTechnicalComments(
                request.getTechnicalComments()
        );
        amendment.setInspectionRequirements(
                request.getInspectionRequirements()
        );
    }

    // REQUIRE AT LEAST ONE FIELD TO CHANGE
    private void validateAmendmentHasChanges(
            ContractAmendmentRequest request) {

        boolean hasChanges =
                request.getComponentName() != null
                || request.getDescription() != null
                || request.getMaterial() != null
                || request.getDimensions() != null
                || request.getTolerances() != null
                || request.getQuantity() != null
                || request.getUnitPrice() != null
                || request.getBatchLeadTimeDays() != null
                || request.getRequiredDeliveryDate() != null
                || request.getDeliveryCity() != null
                || request.getDeliveryState() != null
                || request.getDeliveryCountry() != null
                || request.getProductionNotes() != null
                || request.getTechnicalComments() != null
                || request.getInspectionRequirements() != null;

        if (!hasChanges) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "At least one contract field must be changed"
            );
        }
    }

    // FIND ORDER
    private Order getOrder(Long orderId) {

        return orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));
    }

    // FIND LATEST CONTRACT VERSION
    private OrderContract getLatestContract(Long orderId) {

        return orderContractRepository
                .findFirstByOrder_OrderIdOrderByContractVersionDesc(
                        orderId
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Contract not found for this order"
                ));
    }

    // AUTHENTICATED BUSINESS
    private Business getAuthenticatedBusiness(
            Authentication authentication) {

        if (authentication == null
                || authentication.getName() == null) {

            throw new AccessDeniedException(
                    "User is not authenticated"
            );
        }

        return businessRepository
                .findByUser_Email(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Business profile not found"
                ));
    }

    // VERIFY ORDER PARTY
    private void verifyOrderParty(
            Order order,
            Business business) {

        boolean isBuyer = order.getBuyer()
                .getBusinessId()
                .equals(business.getBusinessId());

        boolean isManufacturer = order.getManufacturer()
                .getBusinessId()
                .equals(business.getBusinessId());

        if (!isBuyer && !isManufacturer) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Order not found"
            );
        }
    }

    // GET ALL CONTRACT VERSIONS
    @Transactional(readOnly = true)
    public List<OrderContractResponse> getContractVersions(
            Long orderId,
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);
        Order order = getOrder(orderId);

        verifyOrderParty(order, business);

        List<OrderContract> contracts =
                orderContractRepository
                        .findByOrder_OrderIdOrderByContractVersionDesc(
                                orderId
                        );

        return contracts.stream()
                .map(OrderContractResponse::new)
                .toList();
    }

    // DOWNLOAD A SPECIFIC CONTRACT VERSION
    @Transactional(readOnly = true)
    public byte[] downloadContractVersion(
            Long orderId,
            Integer version,
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);
        Order order = getOrder(orderId);

        verifyOrderParty(order, business);

        OrderContract contract = orderContractRepository
                .findByOrder_OrderIdAndContractVersion(orderId, version)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Contract version not found"
                        )
                );

        if (contract.getDocumentPath() == null
                || contract.getDocumentPath().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Contract PDF is not available"
            );
        }

        try {
            return contractPdfService.downloadContractPdf(
                    orderId,
                    version
            );

        } catch (IllegalStateException e) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Contract PDF could not be found"
            );
        }
    }
}
