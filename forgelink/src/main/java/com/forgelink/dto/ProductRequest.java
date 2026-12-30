
package com.forgelink.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class ProductRequest {

    @NotBlank(message = "Product name is required")
    @Size(max = 150, message = "Product name cannot exceed 150 characters")
    private String productName;

    private String description;

    private String material;

    private String dimensions;

    private String tolerances;

    @NotNull(message = "Minimum order quantity is required")
    @Min(value = 1, message = "Minimum order quantity must be at least 1")
    private Integer minimumOrderQuantity;

    @Min(value = 1, message = "Production capacity must be at least 1")
    private Integer productionCapacity;

    @DecimalMin(value = "0.01", message = "Indicative price must be greater than 0")
    private BigDecimal indicativePrice;

    private String leadTime;

    @NotBlank(message = "Dispatch city is required")
    private String dispatchCity;

    @NotBlank(message = "Dispatch state is required")
    private String dispatchState;

    @NotBlank(message = "Dispatch country is required")
    private String dispatchCountry;

    private String technicalDrawingUrl;

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getMaterial() {
        return material;
    }

    public void setMaterial(String material) {
        this.material = material;
    }

    public String getDimensions() {
        return dimensions;
    }

    public void setDimensions(String dimensions) {
        this.dimensions = dimensions;
    }

    public String getTolerances() {
        return tolerances;
    }

    public void setTolerances(String tolerances) {
        this.tolerances = tolerances;
    }

    public Integer getMinimumOrderQuantity() {
        return minimumOrderQuantity;
    }

    public void setMinimumOrderQuantity(Integer minimumOrderQuantity) {
        this.minimumOrderQuantity = minimumOrderQuantity;
    }

    public Integer getProductionCapacity() {
        return productionCapacity;
    }

    public void setProductionCapacity(Integer productionCapacity) {
        this.productionCapacity = productionCapacity;
    }

    public BigDecimal getIndicativePrice() {
        return indicativePrice;
    }

    public void setIndicativePrice(BigDecimal indicativePrice) {
        this.indicativePrice = indicativePrice;
    }

    public String getLeadTime() {
        return leadTime;
    }

    public void setLeadTime(String leadTime) {
        this.leadTime = leadTime;
    }

    public String getDispatchCity() {
        return dispatchCity;
    }

    public void setDispatchCity(String dispatchCity) {
        this.dispatchCity = dispatchCity;
    }

    public String getDispatchState() {
        return dispatchState;
    }

    public void setDispatchState(String dispatchState) {
        this.dispatchState = dispatchState;
    }

    public String getDispatchCountry() {
        return dispatchCountry;
    }

    public void setDispatchCountry(String dispatchCountry) {
        this.dispatchCountry = dispatchCountry;
    }

    public String getTechnicalDrawingUrl() {
        return technicalDrawingUrl;
    }

    public void setTechnicalDrawingUrl(String technicalDrawingUrl) {
        this.technicalDrawingUrl = technicalDrawingUrl;
    }
}
