
package com.forgelink.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ProductionMilestoneSubmissionRequest {

    @NotBlank(message = "Milestone name is required")
    @Size(max = 100, message = "Milestone name cannot exceed 100 characters")
    private String milestoneName;

    @NotBlank(message = "Manufacturer notes are required")
    @Size(max = 2000, message = "Notes cannot exceed 2000 characters")
    private String manufacturerNotes;

    public String getMilestoneName() {
        return milestoneName;
    }

    public void setMilestoneName(String milestoneName) {
        this.milestoneName = milestoneName;
    }

    public String getManufacturerNotes() {
        return manufacturerNotes;
    }

    public void setManufacturerNotes(String manufacturerNotes) {
        this.manufacturerNotes = manufacturerNotes;
    }
}
