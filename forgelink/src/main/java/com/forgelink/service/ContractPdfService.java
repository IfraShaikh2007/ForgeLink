
package com.forgelink.service;

import com.forgelink.entity.Business;
import com.forgelink.entity.ContractAmendment;
import com.forgelink.entity.Order;
import com.forgelink.entity.Quotation;
import com.forgelink.entity.RFQ;
import com.forgelink.entity.Product;

import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfWriter;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;

@Service
public class ContractPdfService {

    @Value("${app.contract.storage-directory:uploads/contracts}")
    private String storageDirectory;

    // ORIGINAL CONTRACT GENERATION
    public String generateContractPdf(
            Order order,
            Integer contractVersion) {

        return generatePdf(order, contractVersion, null);
    }

    // AMENDED CONTRACT GENERATION
    public String generateAmendedContractPdf(
            Order order,
            Integer contractVersion,
            ContractAmendment amendment) {

        if (amendment == null) {
            throw new IllegalArgumentException(
                    "Amendment is required"
            );
        }

        return generatePdf(
                order,
                contractVersion,
                amendment
        );
    }

    // COMMON PDF GENERATION METHOD
    private String generatePdf(
            Order order,
            Integer contractVersion,
            ContractAmendment amendment) {

        if (order == null || order.getOrderId() == null) {
            throw new IllegalArgumentException(
                    "A valid order is required"
            );
        }

        if (contractVersion == null || contractVersion < 1) {
            throw new IllegalArgumentException(
                    "Invalid contract version"
            );
        }

        String fileName =
                "contract-order-" + order.getOrderId()
                + "-v" + contractVersion + ".pdf";

        Path directory = Paths.get(storageDirectory)
                .toAbsolutePath()
                .normalize();

        Path filePath = directory.resolve(fileName).normalize();

        if (!filePath.startsWith(directory)) {
            throw new IllegalStateException(
                    "Invalid contract file path"
            );
        }

        try {
            Files.createDirectories(directory);

            if (Files.exists(filePath)) {
                throw new IllegalStateException(
                        "This contract PDF already exists"
                );
            }

            createPdf(
                    order,
                    contractVersion,
                    amendment,
                    filePath
            );

            return fileName;

        } catch (IOException | DocumentException e) {

            throw new IllegalStateException(
                    "Failed to generate contract PDF",
                    e
            );
        }
    }

    // DOWNLOAD CONTRACT PDF
    public byte[] downloadContractPdf(
            Long orderId,
            Integer contractVersion) {

        if (orderId == null || orderId < 1
                || contractVersion == null
                || contractVersion < 1) {

            throw new IllegalArgumentException(
                    "Invalid contract details"
            );
        }

        String fileName =
                "contract-order-" + orderId
                + "-v" + contractVersion + ".pdf";

        Path directory = Paths.get(storageDirectory)
                .toAbsolutePath()
                .normalize();

        Path filePath = directory.resolve(fileName).normalize();

        if (!filePath.startsWith(directory)) {
            throw new IllegalStateException(
                    "Invalid contract file path"
            );
        }

        try {
            if (!Files.isRegularFile(filePath)) {
                throw new IllegalStateException(
                        "Contract PDF was not found"
                );
            }

            return Files.readAllBytes(filePath);

        } catch (IOException e) {

            throw new IllegalStateException(
                    "Failed to read contract PDF",
                    e
            );
        }
    }

    // CREATE PDF CONTENT
    private void createPdf(
            Order order,
            Integer contractVersion,
            ContractAmendment amendment,
            Path filePath)
            throws IOException, DocumentException {

        Document document = new Document();

        try (var outputStream = Files.newOutputStream(filePath)) {

            try {
                PdfWriter.getInstance(document, outputStream);

                document.open();

                Font titleFont = FontFactory.getFont(
                        FontFactory.HELVETICA_BOLD,
                        18
                );

                Font headingFont = FontFactory.getFont(
                        FontFactory.HELVETICA_BOLD,
                        12
                );

                Quotation quotation = order.getQuotation();
                RFQ rfq = quotation.getRfq();

                document.add(
                        new Paragraph(
                                "FORGELINK ORDER AGREEMENT",
                                titleFont
                        )
                );

                document.add(new Paragraph(" "));

                addField(
                        document,
                        "Contract ID",
                        "FL-ORD-" + order.getOrderId()
                                + "-V" + contractVersion
                );

                addField(
                        document,
                        "Order ID",
                        String.valueOf(order.getOrderId())
                );

                addField(
                        document,
                        "Contract Version",
                        String.valueOf(contractVersion)
                );

                addField(
                        document,
                        "Generated At",
                        LocalDateTime.now().toString()
                );

                if (amendment != null) {
                    addField(
                            document,
                            "Amendment Reason",
                            amendment.getAmendmentReason()
                    );
                }

                // BUYER DETAILS
                document.add(new Paragraph(" "));
                document.add(
                        new Paragraph(
                                "1. BUYER DETAILS",
                                headingFont
                        )
                );

                addBusinessDetails(document, order.getBuyer());

                // MANUFACTURER DETAILS
                document.add(new Paragraph(" "));
                document.add(
                        new Paragraph(
                                "2. MANUFACTURER DETAILS",
                                headingFont
                        )
                );

                addBusinessDetails(
                        document,
                        order.getManufacturer()
                );

                // TECHNICAL SPECIFICATIONS
                document.add(new Paragraph(" "));
                document.add(
                        new Paragraph(
                                "3. PRODUCT AND TECHNICAL SPECIFICATIONS",
                                headingFont
                        )
                );

                addField(
                        document,
                        "Component Name",
                        amendment != null
                                && amendment.getComponentName() != null
                                ? amendment.getComponentName()
                                : rfq.getComponentName()
                );

                addField(
                        document,
                        "Description",
                        amendment != null
                                && amendment.getDescription() != null
                                ? amendment.getDescription()
                                : rfq.getDescription()
                );

                addField(
                        document,
                        "Material",
                        amendment != null
                                && amendment.getMaterial() != null
                                ? amendment.getMaterial()
                                : rfq.getMaterial()
                );

                addField(
                        document,
                        "Dimensions",
                        amendment != null
                                && amendment.getDimensions() != null
                                ? amendment.getDimensions()
                                : rfq.getDimensions()
                );

                addField(
                        document,
                        "Tolerances",
                        amendment != null
                                && amendment.getTolerances() != null
                                ? amendment.getTolerances()
                                : rfq.getTolerances()
                );

                Long quantity =
                        amendment != null
                                && amendment.getQuantity() != null
                                ? amendment.getQuantity()
                                : rfq.getQuantity();

                addField(
                        document,
                        "Quantity",
                        String.valueOf(quantity)
                );

                Product product = rfq.getProduct();

                if (product != null) {
                    addField(
                            document,
                            "Selected Product",
                            product.getProductName()
                    );

                    addField(
                            document,
                            "Technical Drawing Reference",
                            product.getTechnicalDrawingUrl()
                    );
                } else {
                    addField(
                            document,
                            "Technical Drawing Reference",
                            "Not provided"
                    );
                }

                // COMMERCIAL TERMS
                document.add(new Paragraph(" "));
                document.add(
                        new Paragraph(
                                "4. COMMERCIAL TERMS",
                                headingFont
                        )
                );

                BigDecimal unitPrice =
                        amendment != null
                                && amendment.getUnitPrice() != null
                                ? amendment.getUnitPrice()
                                : quotation.getUnitPrice();

                BigDecimal totalAmount = unitPrice.multiply(
                        BigDecimal.valueOf(quantity)
                ).setScale(2, RoundingMode.HALF_UP);

                addField(
                        document,
                        "Unit Price",
                        "INR " + unitPrice
                );

                addField(
                        document,
                        "Total Order Value",
                        "INR " + totalAmount
                );

                addField(
                        document,
                        "Currency",
                        "Indian Rupees (INR)"
                );

                // PRODUCTION AND DELIVERY
                document.add(new Paragraph(" "));
                document.add(
                        new Paragraph(
                                "5. PRODUCTION AND DELIVERY",
                                headingFont
                        )
                );

                Integer leadTime =
                        amendment != null
                                && amendment.getBatchLeadTimeDays() != null
                                ? amendment.getBatchLeadTimeDays()
                                : quotation.getBatchLeadTimeDays();

                addField(
                        document,
                        "Production Lead Time",
                        leadTime + " days"
                );

                addField(
                        document,
                        "Buyer Required Delivery Date",
                        String.valueOf(
                                amendment != null
                                        && amendment.getRequiredDeliveryDate() != null
                                        ? amendment.getRequiredDeliveryDate()
                                        : rfq.getRequiredDeliveryDate()
                        )
                );

                String city =
                        amendment != null
                                && amendment.getDeliveryCity() != null
                                ? amendment.getDeliveryCity()
                                : rfq.getDeliveryCity();

                String state =
                        amendment != null
                                && amendment.getDeliveryState() != null
                                ? amendment.getDeliveryState()
                                : rfq.getDeliveryState();

                String country =
                        amendment != null
                                && amendment.getDeliveryCountry() != null
                                ? amendment.getDeliveryCountry()
                                : rfq.getDeliveryCountry();

                addField(
                        document,
                        "Delivery Location",
                        city + ", " + state + ", " + country
                );

                addField(
                        document,
                        "Production Notes",
                        amendment != null
                                && amendment.getProductionNotes() != null
                                ? amendment.getProductionNotes()
                                : quotation.getProductionNotes()
                );

                addField(
                        document,
                        "Technical Comments",
                        amendment != null
                                && amendment.getTechnicalComments() != null
                                ? amendment.getTechnicalComments()
                                : quotation.getTechnicalComments()
                );

                // QUALITY AND INSPECTION
                document.add(new Paragraph(" "));
                document.add(
                        new Paragraph(
                                "6. QUALITY AND INSPECTION",
                                headingFont
                        )
                );

                addField(
                        document,
                        "Inspection Requirements",
                        amendment != null
                                && amendment.getInspectionRequirements() != null
                                ? amendment.getInspectionRequirements()
                                : rfq.getInspectionRequirements()
                );

                // PAYMENT MILESTONES
                document.add(new Paragraph(" "));
                document.add(
                        new Paragraph(
                                "7. PAYMENT MILESTONES",
                                headingFont
                        )
                );

                BigDecimal advance = totalAmount
                        .multiply(new BigDecimal("0.30"))
                        .setScale(2, RoundingMode.HALF_UP);

                BigDecimal midProduction = totalAmount
                        .multiply(new BigDecimal("0.50"))
                        .setScale(2, RoundingMode.HALF_UP);

                BigDecimal finalPayment = totalAmount
                        .subtract(advance)
                        .subtract(midProduction);

                addField(
                        document,
                        "Advance Payment (30%)",
                        "INR " + advance
                );

                addField(
                        document,
                        "Mid-Production / Pre-Shipment QC (50%)",
                        "INR " + midProduction
                );

                addField(
                        document,
                        "Final Delivery Acceptance (20%)",
                        "INR " + finalPayment
                );

                // AGREEMENT
                document.add(new Paragraph(" "));
                document.add(
                        new Paragraph(
                                "8. AGREEMENT AND DIGITAL ACCEPTANCE",
                                headingFont
                        )
                );

                document.add(
                        new Paragraph(
                                "The buyer and manufacturer agree to "
                                + "the specifications, quantity, pricing "
                                + "and delivery requirements recorded "
                                + "in this contract version."
                        )
                );

                document.add(
                        new Paragraph(
                                "Any modification to these agreed terms "
                                + "must be proposed and approved by both "
                                + "parties through the ForgeLink contract "
                                + "amendment process."
                        )
                );

                document.add(new Paragraph(" "));

                addField(
                        document,
                        "Buyer Acceptance",
                        "Pending"
                );

                addField(
                        document,
                        "Manufacturer Acceptance",
                        "Pending"
                );

                document.add(new Paragraph(" "));

                document.add(
                        new Paragraph(
                                "This document is generated electronically "
                                + "by the ForgeLink platform. Digital "
                                + "acceptance records will be maintained "
                                + "separately by the application."
                        )
                );

            } finally {
                if (document.isOpen()) {
                    document.close();
                }
            }
        }
    }

    // BUSINESS DETAILS
    private void addBusinessDetails(
            Document document,
            Business business)
            throws DocumentException {

        addField(
                document,
                "Business Name",
                business.getBusinessName()
        );

        addField(
                document,
                "GSTIN",
                business.getGstin()
        );

        addField(
                document,
                "Contact Person",
                business.getContactPerson()
        );

        addField(
                document,
                "Phone",
                business.getPhoneNumber()
        );

        addField(
                document,
                "Email",
                business.getUser() != null
                        ? business.getUser().getEmail()
                        : null
        );

        addField(
                document,
                "Registered Address",
                business.getAddress()
        );
    }

    // ADD FIELD TO PDF
    private void addField(
            Document document,
            String label,
            String value)
            throws DocumentException {

        String safeValue =
                value == null || value.isBlank()
                        ? "Not specified"
                        : value;

        document.add(
                new Paragraph(
                        new Phrase(label + ": " + safeValue)
                )
        );
    }
}
