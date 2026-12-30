
package com.forgelink.dto;

import com.forgelink.entity.ProductionEvidence;

import java.time.LocalDateTime;

public class ProductionEvidenceResponse {

    private Long evidenceId;
    private Long submissionId;
    private String originalFileName;
    private String contentType;
    private Long fileSize;
    private LocalDateTime uploadedAt;

    public ProductionEvidenceResponse(ProductionEvidence evidence) {
        this.evidenceId = evidence.getEvidenceId();
        this.submissionId = evidence.getSubmission().getSubmissionId();
        this.originalFileName = evidence.getOriginalFileName();
        this.contentType = evidence.getContentType();
        this.fileSize = evidence.getFileSize();
        this.uploadedAt = evidence.getUploadedAt();
    }

    public Long getEvidenceId() {
        return evidenceId;
    }

    public Long getSubmissionId() {
        return submissionId;
    }

    public String getOriginalFileName() {
        return originalFileName;
    }

    public String getContentType() {
        return contentType;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }
}
