
package com.forgelink.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ContractAmendmentDecisionRequest {

    @NotNull(message = "Please provide an approval decision")
    private Boolean approved;

    @NotBlank(message = "Response reason is required")
    @Size(max = 1000, message = "Response reason cannot exceed 1000 characters")
    private String responseReason;

    public Boolean getApproved() {
        return approved;
    }

    public void setApproved(Boolean approved) {
        this.approved = approved;
    }

    public String getResponseReason() {
        return responseReason;
    }

    public void setResponseReason(String responseReason) {
        this.responseReason = responseReason;
    }
}
