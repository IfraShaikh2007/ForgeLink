
package com.forgelink.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ProductionStageUpdateRequest {

    @NotBlank(message = "Production stage is required")
    @Size(max = 50, message = "Production stage cannot exceed 50 characters")
    private String newStage;

    @Size(max = 2000, message = "Notes cannot exceed 2000 characters")
    private String notes;

    public String getNewStage() {
        return newStage;
    }

    public void setNewStage(String newStage) {
        this.newStage = newStage;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
