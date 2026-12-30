
package com.forgelink.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ProductionMilestoneReviewRequest {

    @NotNull(message = "Approval decision is required")
    private Boolean approved;

    @NotBlank(message = "Review remarks are required")
    @Size(max = 1000, message = "Review remarks cannot exceed 1000 characters")
    private String remarks;

    public Boolean getApproved() {
        return approved;
    }

    public void setApproved(Boolean approved) {
        this.approved = approved;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}
