
package com.forgelink.dto;

import com.forgelink.entity.Business;

public class MutualIdentityResponse {

    private Long buyerBusinessId;
    private String buyerBusinessName;
    private String buyerContactPerson;
    private String buyerEmail;
    private String buyerPhoneNumber;
    private String buyerGstin;
    private String buyerAddress;
    private String buyerIndustryCategory;

    private Long manufacturerBusinessId;
    private String manufacturerBusinessName;
    private String manufacturerContactPerson;
    private String manufacturerEmail;
    private String manufacturerPhoneNumber;
    private String manufacturerGstin;
    private String manufacturerAddress;
    private String manufacturerIndustryCategory;

    public MutualIdentityResponse(
            Business buyer,
            Business manufacturer) {

        this.buyerBusinessId = buyer.getBusinessId();
        this.buyerBusinessName = buyer.getBusinessName();
        this.buyerContactPerson = buyer.getContactPerson();
        this.buyerEmail = buyer.getUser().getEmail();
        this.buyerPhoneNumber = buyer.getPhoneNumber();
        this.buyerGstin = buyer.getGstin();
        this.buyerAddress = buyer.getAddress();
        this.buyerIndustryCategory = buyer.getIndustryCategory();

        this.manufacturerBusinessId = manufacturer.getBusinessId();
        this.manufacturerBusinessName = manufacturer.getBusinessName();
        this.manufacturerContactPerson = manufacturer.getContactPerson();
        this.manufacturerEmail = manufacturer.getUser().getEmail();
        this.manufacturerPhoneNumber = manufacturer.getPhoneNumber();
        this.manufacturerGstin = manufacturer.getGstin();
        this.manufacturerAddress = manufacturer.getAddress();
        this.manufacturerIndustryCategory =
                manufacturer.getIndustryCategory();
    }

    public Long getBuyerBusinessId() {
        return buyerBusinessId;
    }

    public String getBuyerBusinessName() {
        return buyerBusinessName;
    }

    public String getBuyerContactPerson() {
        return buyerContactPerson;
    }

    public String getBuyerEmail() {
        return buyerEmail;
    }

    public String getBuyerPhoneNumber() {
        return buyerPhoneNumber;
    }

    public String getBuyerGstin() {
        return buyerGstin;
    }

    public String getBuyerAddress() {
        return buyerAddress;
    }

    public String getBuyerIndustryCategory() {
        return buyerIndustryCategory;
    }

    public Long getManufacturerBusinessId() {
        return manufacturerBusinessId;
    }

    public String getManufacturerBusinessName() {
        return manufacturerBusinessName;
    }

    public String getManufacturerContactPerson() {
        return manufacturerContactPerson;
    }

    public String getManufacturerEmail() {
        return manufacturerEmail;
    }

    public String getManufacturerPhoneNumber() {
        return manufacturerPhoneNumber;
    }

    public String getManufacturerGstin() {
        return manufacturerGstin;
    }

    public String getManufacturerAddress() {
        return manufacturerAddress;
    }

    public String getManufacturerIndustryCategory() {
        return manufacturerIndustryCategory;
    }
}
