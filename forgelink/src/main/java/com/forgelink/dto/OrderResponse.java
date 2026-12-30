
package com.forgelink.dto;

import com.forgelink.entity.Order;
import com.forgelink.entity.Business;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class OrderResponse {

    private Long orderId;
    private Long quotationId;
    private Long rfqId;
    private String componentName;
    private BigDecimal unitPrice;
    private Integer batchLeadTimeDays;
    private String orderStatus;
    private LocalDateTime createdAt;

    private String buyerCompanyName;
    private String buyerContactPerson;
    private String buyerEmail;
    private String buyerPhone;
    private String buyerGstin;
    private String buyerAddress;
    private String buyerIndustryCategory;

    private String manufacturerCompanyName;
    private String manufacturerContactPerson;
    private String manufacturerEmail;
    private String manufacturerPhone;
    private String manufacturerGstin;
    private String manufacturerAddress;
    private String manufacturerIndustryCategory;

    public OrderResponse(Order order) {

        this.orderId = order.getOrderId();
        this.quotationId = order.getQuotation().getQuotationId();
        this.rfqId = order.getQuotation().getRfq().getRfqId();

        this.componentName = order.getQuotation()
                .getRfq().getComponentName();

        this.unitPrice = order.getQuotation().getUnitPrice();

        this.batchLeadTimeDays =
                order.getQuotation().getBatchLeadTimeDays();

        this.orderStatus = order.getOrderStatus();
        this.createdAt = order.getCreatedAt();

        // Reveal identities only after mutual acceptance
        if ("MUTUALLY_ACCEPTED".equals(
                order.getQuotation().getStatus())) {

            setBuyerDetails(order.getBuyer());
            setManufacturerDetails(order.getManufacturer());
        }
    }

    private void setBuyerDetails(Business buyer) {

        this.buyerCompanyName = buyer.getBusinessName();
        this.buyerContactPerson = buyer.getContactPerson();
        this.buyerEmail = buyer.getUser().getEmail();
        this.buyerPhone = buyer.getPhoneNumber();
        this.buyerGstin = buyer.getGstin();
        this.buyerAddress = buyer.getAddress();
        this.buyerIndustryCategory = buyer.getIndustryCategory();
    }

    private void setManufacturerDetails(Business manufacturer) {

        this.manufacturerCompanyName = manufacturer.getBusinessName();
        this.manufacturerContactPerson = manufacturer.getContactPerson();
        this.manufacturerEmail = manufacturer.getUser().getEmail();
        this.manufacturerPhone = manufacturer.getPhoneNumber();
        this.manufacturerGstin = manufacturer.getGstin();
        this.manufacturerAddress = manufacturer.getAddress();
        this.manufacturerIndustryCategory =
                manufacturer.getIndustryCategory();
    }

    public Long getOrderId() { return orderId; }
    public Long getQuotationId() { return quotationId; }
    public Long getRfqId() { return rfqId; }
    public String getComponentName() { return componentName; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public Integer getBatchLeadTimeDays() { return batchLeadTimeDays; }
    public String getOrderStatus() { return orderStatus; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public String getBuyerCompanyName() { return buyerCompanyName; }
    public String getBuyerContactPerson() { return buyerContactPerson; }
    public String getBuyerEmail() { return buyerEmail; }
    public String getBuyerPhone() { return buyerPhone; }
    public String getBuyerGstin() { return buyerGstin; }
    public String getBuyerAddress() { return buyerAddress; }
    public String getBuyerIndustryCategory() {
        return buyerIndustryCategory;
    }

    public String getManufacturerCompanyName() {
        return manufacturerCompanyName;
    }

    public String getManufacturerContactPerson() {
        return manufacturerContactPerson;
    }

    public String getManufacturerEmail() { return manufacturerEmail; }
    public String getManufacturerPhone() { return manufacturerPhone; }
    public String getManufacturerGstin() { return manufacturerGstin; }
    public String getManufacturerAddress() {
        return manufacturerAddress;
    }
    public String getManufacturerIndustryCategory() {
        return manufacturerIndustryCategory;
    }
}
