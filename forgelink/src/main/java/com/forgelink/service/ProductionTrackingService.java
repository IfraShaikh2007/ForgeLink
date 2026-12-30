
package com.forgelink.service;

import com.forgelink.dto.AdminFinalResubmissionRequest;
import com.forgelink.dto.ProductionMilestoneSubmissionRequest;
import com.forgelink.dto.ProductionMilestoneReviewRequest;
import com.forgelink.dto.ProductionMilestoneSubmissionResponse;
import com.forgelink.dto.ProductionTrackingResponse;
import com.forgelink.dto.ProductionMilestoneResponse;
import com.forgelink.dto.ProductionStageUpdateRequest;
import com.forgelink.dto.ProductionStageHistoryResponse;

import com.forgelink.entity.Business;
import com.forgelink.entity.Order;
import com.forgelink.entity.OrderContract;
import com.forgelink.entity.ProductionTracking;
import com.forgelink.entity.ProductionMilestone;
import com.forgelink.entity.ProductionMilestoneSubmission;
import com.forgelink.entity.ProductionStageHistory;

import com.forgelink.repository.BusinessRepository;
import com.forgelink.repository.OrderRepository;
import com.forgelink.repository.OrderContractRepository;
import com.forgelink.repository.ProductionTrackingRepository;
import com.forgelink.repository.ProductionMilestoneRepository;
import com.forgelink.repository.ProductionMilestoneSubmissionRepository;
import com.forgelink.repository.ProductionStageHistoryRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ProductionTrackingService {

    private final BusinessRepository businessRepository;
    private final OrderRepository orderRepository;
    private final OrderContractRepository orderContractRepository;
    private final ProductionTrackingRepository productionTrackingRepository;
    private final ProductionMilestoneRepository productionMilestoneRepository;
    private final ProductionMilestoneSubmissionRepository submissionRepository;
    private final ProductionStageHistoryRepository stageHistoryRepository;

    public ProductionTrackingService(
            BusinessRepository businessRepository,
            OrderRepository orderRepository,
            ProductionTrackingRepository productionTrackingRepository,
            ProductionMilestoneRepository productionMilestoneRepository,
            ProductionMilestoneSubmissionRepository submissionRepository,
            ProductionStageHistoryRepository stageHistoryRepository,
            OrderContractRepository orderContractRepository) {

        this.businessRepository = businessRepository;
        this.orderRepository = orderRepository;
        this.orderContractRepository = orderContractRepository;
        this.productionTrackingRepository = productionTrackingRepository;
        this.productionMilestoneRepository = productionMilestoneRepository;
        this.submissionRepository = submissionRepository;
        this.stageHistoryRepository = stageHistoryRepository;
    }

    // GET AUTHENTICATED BUSINESS
    private Business getAuthenticatedBusiness(
            Authentication authentication) {

        if (authentication == null
                || authentication.getName() == null) {

            throw new AccessDeniedException(
                    "User is not authenticated");
        }

        return businessRepository
                .findByUser_Email(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Business profile not found"));
    }

    // FIND ORDER
    private Order getOrder(Long orderId) {

        return orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"));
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
                    "Order not found");
        }
    }

    // VERIFY MANUFACTURER
    private void verifyManufacturer(
            Order order,
            Business business) {

        if (!order.getManufacturer()
                .getBusinessId()
                .equals(business.getBusinessId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the manufacturer can perform this action");
        }
    }

    // VERIFY BUYER
    private void verifyBuyer(
            Order order,
            Business business) {

        if (!order.getBuyer()
                .getBusinessId()
                .equals(business.getBusinessId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the buyer can perform this action");
        }
    }

    // SUBMIT PRODUCTION MILESTONE
    @Transactional
    public ProductionMilestoneSubmission submitMilestone(
            Long orderId,
            Long milestoneId,
            ProductionMilestoneSubmissionRequest request,
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);

        if (request == null
                || request.getManufacturerNotes() == null
                || request.getManufacturerNotes().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Manufacturer notes are required");
        }

        String manufacturerNotes =
                request.getManufacturerNotes().trim();

        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));

        verifyOrderParty(order, business);
        verifyManufacturer(order, business);

        if (!"CONFIRMED".equals(order.getOrderStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Production updates are allowed only for confirmed orders");
        }

        OrderContract latestContract = orderContractRepository
                .findFirstByOrder_OrderIdOrderByContractVersionDesc(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Contract not found"));

        if (!"FULLY_ACCEPTED".equals(latestContract.getContractStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "The latest contract must be fully accepted before production updates");
        }

        ProductionTracking tracking = productionTrackingRepository
                .findByOrder_OrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Production tracking not found"));

        ProductionMilestone milestone = productionMilestoneRepository
                .findByMilestoneIdAndProductionTracking_ProductionId(
                        milestoneId,
                        tracking.getProductionId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Production milestone not found"));

        if ("APPROVED".equals(milestone.getMilestoneStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This milestone has already been approved");
        }

        List<String> milestoneSequence = List.of(
                "RAW_MATERIAL_PREPARATION",
                "PRODUCTION_STARTED",
                "QUALITY_INSPECTION",
                "READY_FOR_DISPATCH"
        );

        int currentIndex = milestoneSequence.indexOf(
                milestone.getMilestoneName());

        if (currentIndex == -1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid production milestone");
        }

        if (currentIndex > 0) {

            String previousName = milestoneSequence.get(currentIndex - 1);

            ProductionMilestone previousMilestone =
                    productionMilestoneRepository
                            .findByProductionTracking_ProductionIdOrderByMilestoneIdAsc(
                                    tracking.getProductionId())
                            .stream()
                            .filter(item -> item.getMilestoneName()
                                    .equals(previousName))
                            .findFirst()
                            .orElseThrow(() -> new ResponseStatusException(
                                    HttpStatus.CONFLICT,
                                    "Previous production milestone not found"));

            if (!"APPROVED".equals(previousMilestone.getMilestoneStatus())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "The previous milestone must be approved first");
            }
        }

        if (submissionRepository
                .existsByMilestone_MilestoneIdAndSubmissionStatus(
                        milestoneId, "SUBMITTED")) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This milestone is already awaiting buyer review");
        }

        ProductionMilestoneSubmission previousSubmission =
                submissionRepository
                        .findTopByMilestone_MilestoneIdOrderBySubmissionNumberDesc(
                                milestoneId)
                        .orElse(null);

        int submissionNumber = previousSubmission == null
                ? 1
                : previousSubmission.getSubmissionNumber() + 1;

        boolean disputeRequired =
                Boolean.TRUE.equals(tracking.getDisputeRequired());

        boolean finalAuthorized =
                Boolean.TRUE.equals(tracking.getFinalResubmissionAuthorized());

        boolean finalUsed =
                Boolean.TRUE.equals(tracking.getFinalResubmissionUsed());

        // NORMAL SUBMISSIONS: 1, 2 AND 3
        if (submissionNumber <= 3) {

            if (disputeRequired) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "This production requires admin review. Further submissions are blocked.");
            }
        }

        // ADMIN-AUTHORIZED FINAL SUBMISSION: 4
        else if (submissionNumber == 4) {

            if (!disputeRequired || !finalAuthorized || finalUsed) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "A final submission is not authorized or has already been used.");
            }

            // STEP 6C: Authorization must belong to this exact milestone.
            if (tracking.getFinalResubmissionMilestoneId() == null
                    || !milestoneId.equals(
                            tracking.getFinalResubmissionMilestoneId())) {

                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Admin authorization is for a different milestone");
            }

            if (previousSubmission == null
                    || previousSubmission.getSubmissionNumber() != 3
                    || !"REJECTED".equals(
                            previousSubmission.getSubmissionStatus())) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "The third submission must be rejected before final resubmission.");
            }

            // Consume the one-time authorization.
            tracking.setFinalResubmissionUsed(true);
        }

        // NO FIFTH SUBMISSION
        else {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "The maximum submission limit has been reached.");
        }

        ProductionMilestoneSubmission submission =
                new ProductionMilestoneSubmission();

        submission.setMilestone(milestone);
        submission.setSubmissionNumber(submissionNumber);
        submission.setManufacturerNotes(manufacturerNotes);
        submission.setSubmissionStatus("SUBMITTED");

        milestone.setManufacturerNotes(manufacturerNotes);
        milestone.setMilestoneStatus("SUBMITTED");
        milestone.setSubmittedAt(LocalDateTime.now());
        milestone.setBuyerRemarks(null);
        milestone.setReviewedAt(null);

        return submissionRepository.save(submission);
    }

    // BUYER REVIEWS A MILESTONE SUBMISSION
    @Transactional
    public ProductionMilestoneSubmission reviewMilestoneSubmission(
            Long submissionId,
            ProductionMilestoneReviewRequest request,
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);

        if (request == null || request.getRemarks() == null
                || request.getRemarks().isBlank()
                || request.getApproved() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Approval decision and review remarks are required");
        }

        String remarks = request.getRemarks().trim();

        ProductionMilestoneSubmission initialSubmission =
                submissionRepository.findById(submissionId)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Milestone submission not found"));

        Long orderId = initialSubmission
                .getMilestone()
                .getProductionTracking()
                .getOrder()
                .getOrderId();

        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));

        verifyOrderParty(order, business);
        verifyBuyer(order, business);

        if (!"CONFIRMED".equals(order.getOrderStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only confirmed orders can have production submissions reviewed");
        }

        ProductionMilestoneSubmission submission =
                submissionRepository.findById(submissionId)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Milestone submission not found"));

        ProductionMilestone milestone = submission.getMilestone();

        ProductionTracking tracking = milestone.getProductionTracking();

        if (!"SUBMITTED".equals(submission.getSubmissionStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This submission has already been reviewed");
        }

        boolean disputeRequired =
                Boolean.TRUE.equals(tracking.getDisputeRequired());

        boolean finalUsed =
                Boolean.TRUE.equals(tracking.getFinalResubmissionUsed());

        boolean isFinalSubmission =
                submission.getSubmissionNumber() == 4;

        // During admin review, only the authorized final submission
        // for the authorized milestone may be reviewed.
        if (disputeRequired) {

            if (!finalUsed
                    || !isFinalSubmission
                    || tracking.getFinalResubmissionMilestoneId() == null
                    || !milestone.getMilestoneId().equals(
                            tracking.getFinalResubmissionMilestoneId())) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "This production is awaiting admin intervention");
            }
        }

        boolean approved = Boolean.TRUE.equals(request.getApproved());

        LocalDateTime now = LocalDateTime.now();

        submission.setReviewedBy(business);
        submission.setBuyerRemarks(remarks);
        submission.setReviewedAt(now);

        milestone.setBuyerRemarks(remarks);
        milestone.setReviewedAt(now);

        if (approved) {

            submission.setSubmissionStatus("APPROVED");
            milestone.setMilestoneStatus("APPROVED");

            // Resolve the dispute only after buyer approval.
            if (isFinalSubmission && finalUsed) {
                tracking.setDisputeRequired(false);
                tracking.setDisputeReason(null);
                tracking.setDisputeRequiredAt(null);
            }

        } else {

            submission.setSubmissionStatus("REJECTED");
            milestone.setMilestoneStatus("REWORK_REQUIRED");

            // A rejected final submission permanently exhausts
            // the permitted submission attempts.
            if (isFinalSubmission && finalUsed) {

                tracking.setDisputeRequired(true);
                tracking.setDisputeReason(
                        "The final admin-authorized submission was rejected. "
                        + "No further submissions are permitted. Buyer remarks: "
                        + remarks);
                tracking.setDisputeRequiredAt(now);

            } else if (submission.getSubmissionNumber() >= 3) {

                tracking.setDisputeRequired(true);
                tracking.setDisputeReason(
                        "The milestone was rejected after three submissions. "
                        + "Admin intervention is required. Buyer remarks: "
                        + remarks);
                tracking.setDisputeRequiredAt(now);
            }
        }

        return submissionRepository.save(submission);
    }

    // GET PRODUCTION TRACKING
    @Transactional(readOnly = true)
    public ProductionTrackingResponse getProductionTracking(
            Long orderId,
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);

        Order order = getOrder(orderId);

        verifyOrderParty(order, business);

        ProductionTracking productionTracking =
                productionTrackingRepository
                        .findByOrder_OrderId(orderId)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Production tracking not found"));

        return new ProductionTrackingResponse(productionTracking);
    }

    // GET ALL PRODUCTION MILESTONES FOR AN ORDER
    @Transactional(readOnly = true)
    public List<ProductionMilestoneResponse> getProductionMilestones(
            Long orderId,
            Authentication authentication) {

        ProductionTrackingResponse tracking =
                getProductionTracking(orderId, authentication);

        return productionMilestoneRepository
                .findByProductionTracking_ProductionIdOrderByMilestoneIdAsc(
                        tracking.getProductionId())
                .stream()
                .map(ProductionMilestoneResponse::new)
                .collect(Collectors.toList());
    }

    // GET MILESTONE SUBMISSION HISTORY
    @Transactional(readOnly = true)
    public List<ProductionMilestoneSubmissionResponse>
    getMilestoneSubmissionHistory(
            Long orderId,
            Long milestoneId,
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);

        Order order = getOrder(orderId);

        verifyOrderParty(order, business);

        ProductionTracking productionTracking =
                productionTrackingRepository
                        .findByOrder_OrderId(orderId)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Production tracking not found"));

        ProductionMilestone milestone =
                productionMilestoneRepository
                        .findByMilestoneIdAndProductionTracking_ProductionId(
                                milestoneId,
                                productionTracking.getProductionId())
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Production milestone not found"));

        return submissionRepository
                .findByMilestone_MilestoneIdOrderBySubmissionNumberAsc(
                        milestone.getMilestoneId())
                .stream()
                .map(submission -> {

                    ProductionMilestoneSubmissionResponse response =
                            new ProductionMilestoneSubmissionResponse();

                    response.setSubmissionId(
                            submission.getSubmissionId());

                    response.setMilestoneId(
                            milestone.getMilestoneId());

                    response.setMilestoneName(
                            milestone.getMilestoneName());

                    response.setSubmissionNumber(
                            submission.getSubmissionNumber());

                    response.setManufacturerNotes(
                            submission.getManufacturerNotes());

                    response.setSubmissionStatus(
                            submission.getSubmissionStatus());

                    response.setBuyerRemarks(
                            submission.getBuyerRemarks());

                    response.setReviewedAt(
                            submission.getReviewedAt());

                    return response;
                })
                .toList();
    }

    // MANUFACTURER UPDATES PRODUCTION STAGE
    @Transactional
    public ProductionTracking updateProductionStage(
            Long orderId,
            ProductionStageUpdateRequest request,
            Authentication authentication) {

        Business manufacturer = getAuthenticatedBusiness(authentication);

        if (request == null || request.getNewStage() == null
                || request.getNewStage().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "New production stage is required");
        }

        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"));

        verifyOrderParty(order, manufacturer);
        verifyManufacturer(order, manufacturer);

        if (!"CONFIRMED".equals(order.getOrderStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Production updates are allowed only for confirmed orders");
        }

        OrderContract contract = orderContractRepository
                .findFirstByOrder_OrderIdOrderByContractVersionDesc(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order contract not found"));

        if (!"FULLY_ACCEPTED".equals(contract.getContractStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "The latest contract must be fully accepted");
        }

        ProductionTracking tracking = productionTrackingRepository
                .findByOrder_OrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Production tracking not found"));

        if (Boolean.TRUE.equals(tracking.getDisputeRequired())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Production updates are blocked pending admin intervention");
        }

        String newStage = request.getNewStage().trim();

        List<String> allowedStages = List.of(
                "NOT_STARTED",
                "RAW_MATERIAL_PREPARATION",
                "PRODUCTION_STARTED",
                "QUALITY_INSPECTION",
                "REWORK",
                "READY_FOR_DISPATCH"
        );

        if (!allowedStages.contains(newStage)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid production stage");
        }

        String previousStage = tracking.getCurrentStage();

        if (previousStage.equals(newStage)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Production is already at this stage");
        }

        Map<String, List<String>> allowedTransitions = Map.of(
                "NOT_STARTED",
                List.of("RAW_MATERIAL_PREPARATION"),

                "RAW_MATERIAL_PREPARATION",
                List.of("PRODUCTION_STARTED"),

                "PRODUCTION_STARTED",
                List.of("QUALITY_INSPECTION"),

                "QUALITY_INSPECTION",
                List.of("REWORK", "READY_FOR_DISPATCH"),

                "REWORK",
                List.of(
                        "RAW_MATERIAL_PREPARATION",
                        "PRODUCTION_STARTED",
                        "QUALITY_INSPECTION"),

                "READY_FOR_DISPATCH",
                List.of()
        );

        if (!allowedTransitions
                .getOrDefault(previousStage, List.of())
                .contains(newStage)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Invalid production stage transition from "
                            + previousStage + " to " + newStage);
        }

        List<ProductionMilestone> milestones =
                productionMilestoneRepository
                        .findByProductionTracking_ProductionIdOrderByMilestoneIdAsc(
                                tracking.getProductionId());

        String requiredApprovedMilestone;

        if ("REWORK".equals(previousStage)) {
            requiredApprovedMilestone = newStage;
        } else {
            requiredApprovedMilestone = switch (newStage) {
                case "PRODUCTION_STARTED" -> "RAW_MATERIAL_PREPARATION";
                case "QUALITY_INSPECTION" -> "PRODUCTION_STARTED";
                case "READY_FOR_DISPATCH" -> "QUALITY_INSPECTION";
                default -> null;
            };
        }

        if (requiredApprovedMilestone != null) {

            boolean previousMilestoneApproved = milestones.stream()
                    .anyMatch(milestone ->
                            requiredApprovedMilestone.equals(
                                    milestone.getMilestoneName())
                            && "APPROVED".equals(
                                    milestone.getMilestoneStatus()));

            if (!previousMilestoneApproved) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "The previous production milestone must be approved before changing this stage");
            }
        }

        if ("REWORK".equals(newStage)) {

            boolean reworkRequired = milestones.stream()
                    .anyMatch(milestone ->
                            "REWORK_REQUIRED".equals(
                                    milestone.getMilestoneStatus()));

            if (!reworkRequired) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Rework can only begin when a milestone has been rejected");
            }
        }

        if ("QUALITY_INSPECTION".equals(newStage)
                && "REWORK".equals(previousStage)) {

            boolean pendingRework = milestones.stream()
                    .anyMatch(milestone ->
                            "REWORK_REQUIRED".equals(
                                    milestone.getMilestoneStatus())
                            || "SUBMITTED".equals(
                                    milestone.getMilestoneStatus()));

            if (pendingRework) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "All rework submissions must be approved before returning to quality inspection");
            }
        }

        ProductionStageHistory history = new ProductionStageHistory();

        history.setProductionTracking(tracking);
        history.setChangedBy(manufacturer);
        history.setPreviousStage(previousStage);
        history.setNewStage(newStage);
        history.setNotes(request.getNotes());

        stageHistoryRepository.save(history);

        tracking.setCurrentStage(newStage);
        tracking.setProgressNotes(request.getNotes());

        return productionTrackingRepository.save(tracking);
    }

    // GET PRODUCTION STAGE HISTORY
    @Transactional(readOnly = true)
    public List<ProductionStageHistoryResponse> getProductionStageHistory(
            Long orderId,
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);

        Order order = getOrder(orderId);

        verifyOrderParty(order, business);

        ProductionTracking tracking = productionTrackingRepository
                .findByOrder_OrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Production tracking not found"));

        return stageHistoryRepository
                .findByProductionTracking_ProductionIdOrderByChangedAtAsc(
                        tracking.getProductionId())
                .stream()
                .map(ProductionStageHistoryResponse::new)
                .toList();
    }

    // ADMIN INITIALIZES PRODUCTION TRACKING
    @Transactional
    public ProductionTrackingResponse initializeProductionTracking(
            Long orderId) {

        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));

        if (!"CONFIRMED".equals(order.getOrderStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Order must be confirmed before production tracking initialization");
        }

        OrderContract latestContract = orderContractRepository
                .findFirstByOrder_OrderIdOrderByContractVersionDesc(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Order contract not found"));

        if (!"FULLY_ACCEPTED".equals(latestContract.getContractStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Latest contract must be fully accepted");
        }

        ProductionTracking tracking = productionTrackingRepository
                .findByOrder_OrderId(orderId)
                .orElse(null);

        if (tracking == null) {
            tracking = new ProductionTracking();
            tracking.setOrder(order);
            tracking.setCurrentStage("NOT_STARTED");

            tracking = productionTrackingRepository.save(tracking);
        }

        String[] milestoneNames = {
                "RAW_MATERIAL_PREPARATION",
                "PRODUCTION_STARTED",
                "QUALITY_INSPECTION",
                "READY_FOR_DISPATCH"
        };

        for (String milestoneName : milestoneNames) {

            boolean exists = productionMilestoneRepository
                    .existsByProductionTracking_ProductionIdAndMilestoneName(
                            tracking.getProductionId(),
                            milestoneName);

            if (!exists) {
                ProductionMilestone milestone = new ProductionMilestone();

                milestone.setProductionTracking(tracking);
                milestone.setMilestoneName(milestoneName);
                milestone.setMilestoneStatus("NOT_STARTED");

                productionMilestoneRepository.save(milestone);
            }
        }

        return new ProductionTrackingResponse(tracking);
    }

    // ADMIN AUTHORIZES ONE FINAL RESUBMISSION
    @Transactional
    public ProductionTrackingResponse authorizeFinalResubmission(
            Long orderId,
            Long milestoneId,
            AdminFinalResubmissionRequest request,
            Authentication authentication) {

        if (authentication == null
                || authentication.getName() == null) {

            throw new AccessDeniedException(
                    "Admin is not authenticated");
        }

        if (request == null
                || request.getRemarks() == null
                || request.getRemarks().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Admin decision remarks are required");
        }

        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));

        if (!"CONFIRMED".equals(order.getOrderStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only confirmed orders can receive final resubmission authorization");
        }

        ProductionTracking tracking = productionTrackingRepository
                .findByOrder_OrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Production tracking not found"));

        if (!Boolean.TRUE.equals(tracking.getDisputeRequired())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This order is not flagged for admin review");
        }

        if (Boolean.TRUE.equals(tracking.getFinalResubmissionAuthorized())
                || Boolean.TRUE.equals(tracking.getFinalResubmissionUsed())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Final resubmission has already been authorized or used");
        }

        ProductionMilestone milestone = productionMilestoneRepository
                .findByMilestoneIdAndProductionTracking_ProductionId(
                        milestoneId,
                        tracking.getProductionId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Production milestone not found for this order"));

        List<ProductionMilestoneSubmission> submissions =
                submissionRepository
                        .findByMilestone_MilestoneIdOrderBySubmissionNumberAsc(
                                milestoneId);

        if (submissions.size() != 3) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Exactly three submissions must exist before admin authorization");
        }

        for (int i = 0; i < submissions.size(); i++) {

            ProductionMilestoneSubmission submission = submissions.get(i);

            if (submission.getSubmissionNumber() != i + 1
                    || !"REJECTED".equals(
                            submission.getSubmissionStatus())) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "All three sequential submissions must be rejected");
            }
        }

        ProductionMilestoneSubmission latestSubmission =
                submissions.get(submissions.size() - 1);

        if (!"REWORK_REQUIRED".equals(milestone.getMilestoneStatus())
                || latestSubmission.getSubmissionNumber() != 3) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "The milestone is not eligible for final resubmission");
        }

        tracking.setFinalResubmissionAuthorized(true);
        tracking.setFinalResubmissionUsed(false);
        tracking.setFinalResubmissionMilestoneId(milestoneId);
        tracking.setAdminDecisionRemarks(request.getRemarks().trim());
        tracking.setAdminAuthorizedByEmail(authentication.getName());
        tracking.setAdminAuthorizedAt(LocalDateTime.now());

        productionTrackingRepository.save(tracking);

        return new ProductionTrackingResponse(tracking);
    }
}
