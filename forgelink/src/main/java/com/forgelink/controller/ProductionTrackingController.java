
package com.forgelink.controller;

import com.forgelink.dto.ProductionMilestoneSubmissionRequest;
import com.forgelink.dto.ProductionMilestoneReviewRequest;
import com.forgelink.dto.ProductionMilestoneSubmissionResponse;
import com.forgelink.dto.ProductionTrackingResponse;
import com.forgelink.dto.ProductionMilestoneResponse;
import com.forgelink.dto.ProductionEvidenceResponse;
import com.forgelink.dto.ProductionStageUpdateRequest;
import com.forgelink.dto.ProductionStageHistoryResponse;

import com.forgelink.entity.ProductionMilestoneSubmission;
import com.forgelink.entity.ProductionTracking;
import com.forgelink.entity.ProductionEvidence;

import com.forgelink.service.ProductionTrackingService;
import com.forgelink.service.ProductionEvidenceService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ContentDisposition;

import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import org.springframework.core.io.Resource;
import com.forgelink.dto.ProductionMilestoneSubmissionResponse;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class ProductionTrackingController {

    private final ProductionTrackingService productionTrackingService;
    private final ProductionEvidenceService productionEvidenceService;

    public ProductionTrackingController(
            ProductionTrackingService productionTrackingService,
            ProductionEvidenceService productionEvidenceService) {

        this.productionTrackingService = productionTrackingService;
        this.productionEvidenceService = productionEvidenceService;
    }

    // MANUFACTURER SUBMITS A PRODUCTION MILESTONE
    @PostMapping(
            "/orders/{orderId}/production/milestones/{milestoneId}/submissions"
    )
    public ResponseEntity<Map<String, Object>> submitMilestone(
            @PathVariable Long orderId,
            @PathVariable Long milestoneId,
            @Valid @RequestBody ProductionMilestoneSubmissionRequest request,
            Authentication authentication) {

        ProductionMilestoneSubmission submission =
                productionTrackingService.submitMilestone(
                        orderId,
                        milestoneId,
                        request,
                        authentication
                );

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("message", "Production milestone submitted successfully");
        response.put("submissionId", submission.getSubmissionId());
        response.put(
                "milestoneId",
                submission.getMilestone().getMilestoneId()
        );
        response.put("submissionNumber", submission.getSubmissionNumber());
        response.put("manufacturerNotes", submission.getManufacturerNotes());
        response.put("submissionStatus", submission.getSubmissionStatus());

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // BUYER APPROVES OR REJECTS A PRODUCTION SUBMISSION
    @PostMapping("/production/submissions/{submissionId}/review")
    public ResponseEntity<Map<String, Object>> reviewMilestoneSubmission(
            @PathVariable Long submissionId,
            @Valid @RequestBody ProductionMilestoneReviewRequest request,
            Authentication authentication) {

        ProductionMilestoneSubmission submission =
                productionTrackingService.reviewMilestoneSubmission(
                        submissionId,
                        request,
                        authentication
                );

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("message", "Production submission reviewed successfully");
        response.put("submissionId", submission.getSubmissionId());
        response.put(
                "milestoneId",
                submission.getMilestone().getMilestoneId()
        );
        response.put("submissionNumber", submission.getSubmissionNumber());
        response.put("submissionStatus", submission.getSubmissionStatus());
        response.put("buyerRemarks", submission.getBuyerRemarks());
        response.put("reviewedAt", submission.getReviewedAt());

        return ResponseEntity.ok(response);
    }

    // GET PRODUCTION TRACKING
    @GetMapping("/orders/{orderId}/production")
    public ResponseEntity<ProductionTrackingResponse> getProductionTracking(
            @PathVariable Long orderId,
            Authentication authentication) {

        ProductionTrackingResponse response =
                productionTrackingService.getProductionTracking(
                        orderId,
                        authentication
                );

        return ResponseEntity.ok(response);
    }

    // GET ALL PRODUCTION MILESTONES FOR AN ORDER
    @GetMapping("/orders/{orderId}/production/milestones")
    public ResponseEntity<List<ProductionMilestoneResponse>> getProductionMilestones(
            @PathVariable Long orderId,
            Authentication authentication) {

        List<ProductionMilestoneResponse> milestones =
                productionTrackingService.getProductionMilestones(
                        orderId,
                        authentication
                );

        return ResponseEntity.ok(milestones);
    }

    // MANUFACTURER UPDATES PRODUCTION STAGE
    @PutMapping("/orders/{orderId}/production/stage")
    public ResponseEntity<ProductionTrackingResponse> updateProductionStage(
            @PathVariable Long orderId,
            @Valid @RequestBody ProductionStageUpdateRequest request,
            Authentication authentication) {

        ProductionTracking tracking =
                productionTrackingService.updateProductionStage(
                        orderId,
                        request,
                        authentication
                );

        return ResponseEntity.ok(
                new ProductionTrackingResponse(tracking)
        );
    }

    // GET PRODUCTION STAGE HISTORY
    @GetMapping("/orders/{orderId}/production/stage-history")
    public ResponseEntity<List<ProductionStageHistoryResponse>> getProductionStageHistory(
            @PathVariable Long orderId,
            Authentication authentication) {

        List<ProductionStageHistoryResponse> history =
                productionTrackingService.getProductionStageHistory(
                        orderId,
                        authentication
                );

        return ResponseEntity.ok(history);
    }

    // MANUFACTURER UPLOADS PRODUCTION EVIDENCE
    @PostMapping(
            value = "/production/submissions/{submissionId}/evidence",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> uploadEvidence(
            @PathVariable Long submissionId,
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {

        ProductionEvidence evidence =
                productionEvidenceService.uploadEvidence(
                        submissionId,
                        file,
                        authentication
                );

        return ResponseEntity.ok(Map.of(
                "message", "Production evidence uploaded successfully.",
                "evidenceId", evidence.getEvidenceId(),
                "originalFileName", evidence.getOriginalFileName(),
                "contentType", evidence.getContentType(),
                "fileSize", evidence.getFileSize()
        ));
    }

    // DOWNLOAD PRODUCTION EVIDENCE
    @GetMapping("/production/evidence/{evidenceId}/download")
    public ResponseEntity<Resource> downloadEvidence(
            @PathVariable Long evidenceId,
            Authentication authentication) {

        ProductionEvidence evidence =
                productionEvidenceService.getEvidence(
                        evidenceId,
                        authentication
                );

        Resource resource =
                productionEvidenceService.downloadEvidence(
                        evidenceId,
                        authentication
                );

        MediaType mediaType =
                MediaType.parseMediaType(evidence.getContentType());

        ContentDisposition contentDisposition =
                ContentDisposition.attachment()
                        .filename(evidence.getOriginalFileName())
                        .build();

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        contentDisposition.toString()
                )
                .body(resource);
    }


    // ADMIN DOWNLOADS DISPUTED PRODUCTION EVIDENCE
    @GetMapping("/admin/production/evidence/{evidenceId}/download")
    public ResponseEntity<Resource> downloadEvidenceForAdmin(
            @PathVariable Long evidenceId) {

        ProductionEvidence evidence =
                productionEvidenceService.getEvidenceForAdmin(evidenceId);

        Resource resource =
                productionEvidenceService.downloadEvidenceForAdmin(evidenceId);

        MediaType mediaType =
                MediaType.parseMediaType(evidence.getContentType());

        ContentDisposition contentDisposition =
                ContentDisposition.attachment()
                        .filename(evidence.getOriginalFileName())
                        .build();

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        contentDisposition.toString()
                )
                .body(resource);
    }

    // GET EVIDENCE ATTACHED TO A SUBMISSION
    @GetMapping("/production/submissions/{submissionId}/evidence")
    public ResponseEntity<List<ProductionEvidenceResponse>> getSubmissionEvidence(
            @PathVariable Long submissionId,
            Authentication authentication) {

        List<ProductionEvidenceResponse> evidence =
                productionEvidenceService.getSubmissionEvidence(
                        submissionId,
                        authentication
                )
                .stream()
                .map(ProductionEvidenceResponse::new)
                .collect(Collectors.toList());

        return ResponseEntity.ok(evidence);
    }
    @GetMapping("/orders/{orderId}/production/milestones/{milestoneId}/submissions")
public ResponseEntity<List<ProductionMilestoneSubmissionResponse>> getMilestoneSubmissionHistory(
        @PathVariable Long orderId,
        @PathVariable Long milestoneId,
        Authentication authentication) {

    return ResponseEntity.ok(
        productionTrackingService.getMilestoneSubmissionHistory(
            orderId,
            milestoneId,
            authentication
        )
    );
}
}
