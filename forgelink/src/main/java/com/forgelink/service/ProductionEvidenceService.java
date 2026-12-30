
package com.forgelink.service;

import com.forgelink.entity.Business;
import com.forgelink.entity.Order;
import com.forgelink.entity.ProductionEvidence;
import com.forgelink.entity.ProductionMilestoneSubmission;

import com.forgelink.repository.BusinessRepository;
import com.forgelink.repository.OrderRepository;
import com.forgelink.repository.ProductionEvidenceRepository;
import com.forgelink.repository.ProductionMilestoneSubmissionRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class ProductionEvidenceService {

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    private final BusinessRepository businessRepository;
    private final OrderRepository orderRepository;
    private final ProductionMilestoneSubmissionRepository submissionRepository;
    private final ProductionEvidenceRepository evidenceRepository;

    @Value("${forgelink.upload-dir}")
    private String uploadDirectory;

    public ProductionEvidenceService(
            BusinessRepository businessRepository,
            OrderRepository orderRepository,
            ProductionMilestoneSubmissionRepository submissionRepository,
            ProductionEvidenceRepository evidenceRepository) {

        this.businessRepository = businessRepository;
        this.orderRepository = orderRepository;
        this.submissionRepository = submissionRepository;
        this.evidenceRepository = evidenceRepository;
    }

    @Transactional
    public ProductionEvidence uploadEvidence(
            Long submissionId,
            MultipartFile file,
            Authentication authentication) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a photo.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "Photo size must not exceed 5 MB.");
        }

        Business business = businessRepository
                .findByUser_Email(authentication.getName())
                .orElseThrow(() -> new RuntimeException("Business not found."));

        ProductionMilestoneSubmission initialSubmission = submissionRepository
                .findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found."));

        Long orderId = initialSubmission.getMilestone()
                .getProductionTracking()
                .getOrder()
                .getOrderId();

        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found."));

        if (!order.getManufacturer().getBusinessId()
                .equals(business.getBusinessId())) {
            throw new RuntimeException(
                    "Only the manufacturer of this order can upload evidence.");
        }

        if (!"CONFIRMED".equals(order.getOrderStatus())) {
            throw new RuntimeException(
                    "Evidence can only be uploaded for confirmed orders.");
        }

        ProductionMilestoneSubmission submission = submissionRepository
                .findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found."));

        var tracking = submission.getMilestone()
                .getProductionTracking();

        if (Boolean.TRUE.equals(tracking.getDisputeRequired())) {

            boolean isAuthorizedFinalSubmission =
                    Boolean.TRUE.equals(tracking.getFinalResubmissionAuthorized())
                    && Boolean.TRUE.equals(tracking.getFinalResubmissionUsed())
                    && tracking.getFinalResubmissionMilestoneId() != null
                    && tracking.getFinalResubmissionMilestoneId()
                            .equals(submission.getMilestone().getMilestoneId())
                    && Integer.valueOf(4).equals(
                            submission.getSubmissionNumber());

            if (!isAuthorizedFinalSubmission) {
                throw new RuntimeException(
                        "Evidence uploads are blocked because this order requires admin review.");
            }
        }

        if (!"SUBMITTED".equals(submission.getSubmissionStatus())) {
            throw new RuntimeException(
                    "Evidence can only be uploaded before the buyer reviews the submission.");
        }

        String originalName = file.getOriginalFilename();

        if (originalName == null || originalName.isBlank()) {
            throw new IllegalArgumentException("Invalid file name.");
        }

        String safeOriginalName = Paths.get(originalName)
                .getFileName()
                .toString();

        String lowerName = safeOriginalName.toLowerCase(Locale.ROOT);

        String extension;

        if (lowerName.endsWith(".jpg") || lowerName.endsWith(".jpeg")) {
            extension = ".jpg";
        } else if (lowerName.endsWith(".png")) {
            extension = ".png";
        } else {
            throw new IllegalArgumentException(
                    "Only JPG, JPEG and PNG photos are allowed.");
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                (!contentType.equalsIgnoreCase("image/jpeg")
                && !contentType.equalsIgnoreCase("image/png"))) {
            throw new IllegalArgumentException("Invalid image content type.");
        }

        try {
            byte[] fileBytes = file.getBytes();

            boolean validJpeg = fileBytes.length >= 3
                    && (fileBytes[0] & 0xFF) == 0xFF
                    && (fileBytes[1] & 0xFF) == 0xD8
                    && (fileBytes[2] & 0xFF) == 0xFF;

            boolean validPng = fileBytes.length >= 8
                    && (fileBytes[0] & 0xFF) == 0x89
                    && fileBytes[1] == 0x50
                    && fileBytes[2] == 0x4E
                    && fileBytes[3] == 0x47
                    && fileBytes[4] == 0x0D
                    && fileBytes[5] == 0x0A
                    && fileBytes[6] == 0x1A
                    && fileBytes[7] == 0x0A;

            if ((!extension.equals(".png") && !validJpeg)
                    || (extension.equals(".png") && !validPng)) {
                throw new IllegalArgumentException(
                        "The uploaded file is not a valid JPG or PNG image.");
            }

            if (extension.equals(".png")
                    && !contentType.equalsIgnoreCase("image/png")) {
                throw new IllegalArgumentException(
                        "Image type does not match its extension.");
            }

            if (!extension.equals(".png")
                    && !contentType.equalsIgnoreCase("image/jpeg")) {
                throw new IllegalArgumentException(
                        "Image type does not match its extension.");
            }

            Path directory = Paths.get(uploadDirectory)
                    .toAbsolutePath()
                    .normalize();

            Files.createDirectories(directory);

            String storedFileName = UUID.randomUUID() + extension;

            Path destination = directory.resolve(storedFileName).normalize();

            if (!destination.getParent().equals(directory)) {
                throw new IllegalArgumentException("Invalid file path.");
            }

            Files.copy(file.getInputStream(), destination);

            try {
                ProductionEvidence evidence = new ProductionEvidence();

                evidence.setSubmission(submission);
                evidence.setUploadedBy(business);
                evidence.setOriginalFileName(safeOriginalName);
                evidence.setStoredFileName(storedFileName);
                evidence.setContentType(contentType);
                evidence.setFileSize(file.getSize());
                evidence.setStoragePath(destination.toString());

                return evidenceRepository.saveAndFlush(evidence);

            } catch (RuntimeException exception) {
                Files.deleteIfExists(destination);
                throw exception;
            }

        } catch (IOException exception) {
            throw new RuntimeException(
                    "Unable to store production evidence.", exception);
        }
    }

    // Existing buyer/manufacturer evidence access
    @Transactional(readOnly = true)
    public ProductionEvidence getEvidence(
            Long evidenceId,
            Authentication authentication) {

        Business business = businessRepository
                .findByUser_Email(authentication.getName())
                .orElseThrow(() -> new RuntimeException("Business not found."));

        ProductionEvidence evidence = evidenceRepository.findById(evidenceId)
                .orElseThrow(() -> new RuntimeException("Evidence not found."));

        Order order = evidence.getSubmission()
                .getMilestone()
                .getProductionTracking()
                .getOrder();

        Long businessId = business.getBusinessId();

        boolean isBuyer = order.getBuyer().getBusinessId().equals(businessId);

        boolean isManufacturer =
                order.getManufacturer().getBusinessId().equals(businessId);

        if (!isBuyer && !isManufacturer) {
            throw new RuntimeException(
                    "You are not authorized to access this evidence.");
        }

        return evidence;
    }

    // Admin-only service method.
    // The calling endpoint must be protected by /api/admin/** security.
    @Transactional(readOnly = true)
    public ProductionEvidence getEvidenceForAdmin(Long evidenceId) {

        ProductionEvidence evidence = evidenceRepository.findById(evidenceId)
                .orElseThrow(() -> new RuntimeException("Evidence not found."));

        var tracking = evidence.getSubmission()
                .getMilestone()
                .getProductionTracking();

        if (!Boolean.TRUE.equals(tracking.getDisputeRequired())) {
            throw new RuntimeException(
                    "This evidence does not belong to an active production dispute.");
        }

        return evidence;
    }

    @Transactional(readOnly = true)
    public Resource downloadEvidence(
            Long evidenceId,
            Authentication authentication) {

        ProductionEvidence evidence = getEvidence(evidenceId, authentication);

        return loadEvidenceFile(evidence);
    }

    // Admin download method
    @Transactional(readOnly = true)
    public Resource downloadEvidenceForAdmin(Long evidenceId) {

        ProductionEvidence evidence = getEvidenceForAdmin(evidenceId);

        return loadEvidenceFile(evidence);
    }

    // Shared secure file-loading logic
    private Resource loadEvidenceFile(ProductionEvidence evidence) {

        try {
            Path root = Paths.get(uploadDirectory)
                    .toAbsolutePath()
                    .normalize();

            Path filePath = Paths.get(evidence.getStoragePath())
                    .toAbsolutePath()
                    .normalize();

            if (!filePath.startsWith(root) || !Files.isRegularFile(filePath)) {
                throw new RuntimeException("Evidence file is unavailable.");
            }

            Resource resource = new UrlResource(filePath.toUri());

            if (!resource.exists() || !resource.isReadable()) {
                throw new RuntimeException("Evidence file cannot be read.");
            }

            return resource;

        } catch (MalformedURLException exception) {
            throw new RuntimeException(
                    "Unable to access evidence file.", exception);
        }
    }

    @Transactional(readOnly = true)
    public List<ProductionEvidence> getSubmissionEvidence(
            Long submissionId,
            Authentication authentication) {

        getSubmissionOrderParty(submissionId, authentication);

        return evidenceRepository
                .findBySubmission_SubmissionIdOrderByUploadedAtAsc(submissionId);
    }

    private Order getSubmissionOrderParty(
            Long submissionId,
            Authentication authentication) {

        Business business = businessRepository
                .findByUser_Email(authentication.getName())
                .orElseThrow(() -> new RuntimeException("Business not found."));

        ProductionMilestoneSubmission submission = submissionRepository
                .findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found."));

        Order order = submission.getMilestone()
                .getProductionTracking()
                .getOrder();

        Long businessId = business.getBusinessId();

        boolean isBuyer = order.getBuyer().getBusinessId().equals(businessId);

        boolean isManufacturer =
                order.getManufacturer().getBusinessId().equals(businessId);

        if (!isBuyer && !isManufacturer) {
            throw new RuntimeException(
                    "You are not authorized to access this evidence.");
        }

        return order;
    }
}
