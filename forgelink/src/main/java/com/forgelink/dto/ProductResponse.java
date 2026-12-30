
package com.forgelink.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ProductResponse {

    private Long productId;
    private String productName;
    private String description;
    private String material;
    private String dimensions;
    private String tolerances;
    private Integer minimumOrderQuantity;
    private Integer productionCapacity;
    private BigDecimal indicativePrice;
    private String leadTime;
    private String dispatchCity;
    private String dispatchState;
    private String dispatchCountry;
    private String technicalDrawingUrl;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public ProductResponse(
            Long productId,
            String productName,
            String description,
            String material,
            String dimensions,
            String tolerances,
            Integer minimumOrderQuantity,
            Integer productionCapacity,
            BigDecimal indicativePrice,
            String leadTime,
            String dispatchCity,
            String dispatchState,
            String dispatchCountry,
            String technicalDrawingUrl,
            LocalDateTime createdAt,
            LocalDateTime updatedAt) {

        this.productId = productId;
        this.productName = productName;
        this.description = description;
        this.material = material;
        this.dimensions = dimensions;
        this.tolerances = tolerances;
        this.minimumOrderQuantity = minimumOrderQuantity;
        this.productionCapacity = productionCapacity;
        this.indicativePrice = indicativePrice;
        this.leadTime = leadTime;
        this.dispatchCity = dispatchCity;
        this.dispatchState = dispatchState;
        this.dispatchCountry = dispatchCountry;
        this.technicalDrawingUrl = technicalDrawingUrl;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public String getDescription() {
        return description;
    }

    public String getMaterial() {
        return material;
    }

    public String getDimensions() {
        return dimensions;
    }

    public String getTolerances() {
        return tolerances;
    }

    public Integer getMinimumOrderQuantity() {
        return minimumOrderQuantity;
    }

    public Integer getProductionCapacity() {
        return productionCapacity;
    }

    public BigDecimal getIndicativePrice() {
        return indicativePrice;
    }

    public String getLeadTime() {
        return leadTime;
    }

    public String getDispatchCity() {
        return dispatchCity;
    }

    public String getDispatchState() {
        return dispatchState;
    }

    public String getDispatchCountry() {
        return dispatchCountry;
    }

    public String getTechnicalDrawingUrl() {
        return technicalDrawingUrl;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
