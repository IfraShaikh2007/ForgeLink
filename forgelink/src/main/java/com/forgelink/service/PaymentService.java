
package com.forgelink.service;

import com.forgelink.entity.Business;
import com.forgelink.entity.Order;
import com.forgelink.entity.OrderContract;
import com.forgelink.entity.Payment;
import com.forgelink.entity.PaymentMilestone;
import com.forgelink.entity.PaymentTransaction;
import com.forgelink.entity.ProductionTracking;
import com.forgelink.entity.Quotation;
import com.forgelink.entity.Shipment;

import com.forgelink.repository.BusinessRepository;
import com.forgelink.repository.OrderRepository;
import com.forgelink.repository.OrderContractRepository;
import com.forgelink.repository.PaymentRepository;
import com.forgelink.repository.PaymentMilestoneRepository;
import com.forgelink.repository.PaymentTransactionRepository;
import com.forgelink.repository.ProductionTrackingRepository;
import com.forgelink.repository.ProductionMilestoneRepository;
import com.forgelink.repository.ShipmentRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final PaymentMilestoneRepository paymentMilestoneRepository;
    private final PaymentTransactionRepository paymentTransactionRepository;

    private final OrderRepository orderRepository;
    private final OrderContractRepository orderContractRepository;
    private final BusinessRepository businessRepository;

    private final ProductionTrackingRepository productionTrackingRepository;
    private final ProductionMilestoneRepository productionMilestoneRepository;
    private final ShipmentRepository shipmentRepository;

    private static final String ADVANCE_PAYMENT = "ADVANCE";
    private static final String PRODUCTION_PAYMENT = "PRODUCTION";
    private static final String FINAL_PAYMENT = "FINAL";

    private static final Set<String> ALLOWED_PAYMENT_METHODS =
            Set.of("UPI", "CARD", "NET_BANKING");

    public PaymentService(
            PaymentRepository paymentRepository,
            PaymentMilestoneRepository paymentMilestoneRepository,
            PaymentTransactionRepository paymentTransactionRepository,
            OrderRepository orderRepository,
            OrderContractRepository orderContractRepository,
            BusinessRepository businessRepository,
            ProductionTrackingRepository productionTrackingRepository,
            ProductionMilestoneRepository productionMilestoneRepository,
            ShipmentRepository shipmentRepository
    ) {
        this.paymentRepository = paymentRepository;
        this.paymentMilestoneRepository = paymentMilestoneRepository;
        this.paymentTransactionRepository = paymentTransactionRepository;
        this.orderRepository = orderRepository;
        this.orderContractRepository = orderContractRepository;
        this.businessRepository = businessRepository;
        this.productionTrackingRepository = productionTrackingRepository;
        this.productionMilestoneRepository = productionMilestoneRepository;
        this.shipmentRepository = shipmentRepository;
    }

    // GET AUTHENTICATED BUSINESS
    private Business getAuthenticatedBusiness(
            Authentication authentication
    ) {
        return businessRepository
                .findByUser_Email(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Business profile not found"
                ));
    }

    // VERIFY BUYER OWNERSHIP
    private void verifyBuyer(
            Order order,
            Business business
    ) {
        if (!order.getBuyer().getBusinessId()
                .equals(business.getBusinessId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not authorized to access this payment"
            );
        }
    }


    // VERIFY MANUFACTURER OWNERSHIP
    private void verifyManufacturer(
            Order order,
            Business business
    ) {
        if (!order.getManufacturer().getBusinessId()
                .equals(business.getBusinessId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not authorized to access this payment"
            );
        }
    }

    // GET LATEST CONTRACT
    private OrderContract getLatestAcceptedContract(Long orderId) {

        OrderContract contract = orderContractRepository
                .findFirstByOrder_OrderIdOrderByContractVersionDesc(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Order contract not found"
                ));

        if (!"FULLY_ACCEPTED".equals(contract.getContractStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Latest contract must be fully accepted"
            );
        }

        return contract;
    }

    // INITIALIZE PAYMENT SCHEDULE
    @Transactional
    public Payment initializePayment(
            Long orderId,
            Authentication authentication
    ) {

        Business business = getAuthenticatedBusiness(authentication);

        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));

        verifyBuyer(order, business);

        if (paymentRepository.existsByOrder_OrderId(orderId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Payment schedule already exists for this order"
            );
        }

        // Verify latest contract
        getLatestAcceptedContract(orderId);

        // Verify mutually accepted quotation
        Quotation quotation = order.getQuotation();

        if (quotation == null
                || !"MUTUALLY_ACCEPTED".equals(quotation.getStatus())
                || quotation.getMutuallyAcceptedAt() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quotation must be mutually accepted"
            );
        }

        // Calculate total order amount on backend
        BigDecimal totalAmount = quotation.getUnitPrice()
                .multiply(BigDecimal.valueOf(
                        quotation.getRfq().getQuantity()
                ))
                .setScale(2, RoundingMode.HALF_UP);

        if (totalAmount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid order amount"
            );
        }

        // Create payment record
        Payment payment = new Payment();

        payment.setOrder(order);
        payment.setTotalAmount(totalAmount);
        payment.setCurrency("INR");
        payment.setPaymentStatus("PENDING");

        payment = paymentRepository.save(payment);

        // Calculate milestone amounts
        BigDecimal advanceAmount = totalAmount
                .multiply(new BigDecimal("0.30"))
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal productionAmount = totalAmount
                .multiply(new BigDecimal("0.50"))
                .setScale(2, RoundingMode.HALF_UP);

        // Remaining amount ensures exact total
        BigDecimal finalAmount = totalAmount
                .subtract(advanceAmount)
                .subtract(productionAmount);

        LocalDateTime now = LocalDateTime.now();

        // 30% ADVANCE
        createMilestone(
                payment,
                ADVANCE_PAYMENT,
                new BigDecimal("30.00"),
                advanceAmount,
                now
        );

        // 50% PRODUCTION
        createMilestone(
                payment,
                PRODUCTION_PAYMENT,
                new BigDecimal("50.00"),
                productionAmount,
                null
        );

        // 20% FINAL
        createMilestone(
                payment,
                FINAL_PAYMENT,
                new BigDecimal("20.00"),
                finalAmount,
                null
        );

        return payment;
    }

    // CREATE PAYMENT MILESTONE
    private void createMilestone(
            Payment payment,
            String milestoneType,
            BigDecimal percentage,
            BigDecimal amount,
            LocalDateTime eligibleAt
    ) {

        PaymentMilestone milestone = new PaymentMilestone();

        milestone.setPayment(payment);
        milestone.setMilestoneType(milestoneType);
        milestone.setPercentage(percentage);
        milestone.setAmount(amount);
        milestone.setMilestoneStatus("PENDING");
        milestone.setEligibleAt(eligibleAt);

        paymentMilestoneRepository.save(milestone);
    }

    // GET PAYMENT DETAILS
    @Transactional
    public Payment getPayment(
            Long orderId,
            Authentication authentication
    ) {

        Business business = getAuthenticatedBusiness(authentication);

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));

        verifyBuyer(order, business);

        Payment payment = paymentRepository
                .findByOrder_OrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Payment schedule not found"
                ));

        refreshMilestoneEligibility(payment);

        return payment;
    }

    // GET PAYMENT DETAILS FOR MANUFACTURER
    @Transactional(readOnly = true)
    public Payment getManufacturerPayment(
            Long orderId,
            Authentication authentication
    ) {

        Business business = getAuthenticatedBusiness(authentication);

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));

        verifyManufacturer(order, business);

        return paymentRepository
                .findByOrder_OrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Payment schedule not found"
                ));
    }


    // REFRESH PAYMENT MILESTONE ELIGIBILITY
    private void refreshMilestoneEligibility(Payment payment) {

        List<PaymentMilestone> milestones =
                paymentMilestoneRepository
                        .findByPayment_PaymentIdOrderByMilestoneIdAsc(
                                payment.getPaymentId()
                        );

        Long orderId = payment.getOrder().getOrderId();

        for (PaymentMilestone milestone : milestones) {

            // Do not change already paid milestones
            if ("PAID".equals(milestone.getMilestoneStatus())) {
                continue;
            }

            try {

                // Check previous payment milestones
                verifyPreviousMilestonesPaid(
                        payment,
                        milestone.getMilestoneType()
                );

                // Check actual business eligibility
                verifyMilestoneEligibility(
                        orderId,
                        milestone
                );

            } catch (RuntimeException exception) {

                // Milestone is currently not eligible
                milestone.setEligibleAt(null);

                paymentMilestoneRepository.save(milestone);
            }
        }
    }

    // PROCESS SIMULATED PAYMENT
    @Transactional
    public PaymentTransaction processPayment(
            Long orderId,
            String milestoneType,
            String paymentMethod,
            boolean simulateFailure,
            Authentication authentication
    ) {

        Business business = getAuthenticatedBusiness(authentication);

        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));

        verifyBuyer(order, business);

        // Verify latest contract
        getLatestAcceptedContract(orderId);

        if (!ALLOWED_PAYMENT_METHODS.contains(paymentMethod)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid payment method"
            );
        }

        if (!Set.of(
                ADVANCE_PAYMENT,
                PRODUCTION_PAYMENT,
                FINAL_PAYMENT
        ).contains(milestoneType)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid payment milestone"
            );
        }

        Payment payment = paymentRepository
                .findByOrder_OrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Payment schedule not found"
                ));

        PaymentMilestone milestone = paymentMilestoneRepository
                .findByPayment_PaymentIdAndMilestoneType(
                        payment.getPaymentId(),
                        milestoneType
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Payment milestone not found"
                ));

        if ("PAID".equals(milestone.getMilestoneStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This payment milestone is already paid"
            );
        }

        // Verify payment sequence
        verifyPreviousMilestonesPaid(payment, milestoneType);

        // Verify business eligibility
        verifyMilestoneEligibility(orderId, milestone);

        // Record transaction
        PaymentTransaction transaction = new PaymentTransaction();

        transaction.setMilestone(milestone);
        transaction.setAmount(milestone.getAmount());
        transaction.setPaymentMethod(paymentMethod);
        transaction.setTransactionReference(
                "FL-" + UUID.randomUUID()
        );

        if (simulateFailure) {

            transaction.setTransactionStatus("FAILED");
            transaction.setFailureReason(
                    "Simulated payment failure for demonstration"
            );

        } else {

            transaction.setTransactionStatus("SUCCESS");
            transaction.setFailureReason(null);

            milestone.setMilestoneStatus("PAID");
            milestone.setPaidAt(LocalDateTime.now());

            paymentMilestoneRepository.save(milestone);
        }

        PaymentTransaction savedTransaction =
                paymentTransactionRepository.save(transaction);

        // Update overall payment status
        updatePaymentStatus(payment);

        return savedTransaction;
    }

    // CHECK PAYMENT ELIGIBILITY
    private void verifyMilestoneEligibility(
            Long orderId,
            PaymentMilestone milestone
    ) {

        String milestoneType = milestone.getMilestoneType();

        if (ADVANCE_PAYMENT.equals(milestoneType)) {

            getLatestAcceptedContract(orderId);

        } else if (PRODUCTION_PAYMENT.equals(milestoneType)) {

            ProductionTracking tracking = productionTrackingRepository
                    .findByOrder_OrderId(orderId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Production tracking not found"
                    ));

            boolean approved = productionMilestoneRepository
                    .existsByProductionTracking_ProductionIdAndMilestoneNameAndMilestoneStatus(
                            tracking.getProductionId(),
                            "PRODUCTION_STARTED",
                            "APPROVED"
                    );

            if (!approved) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Production started milestone must be approved by buyer"
                );
            }

        } else if (FINAL_PAYMENT.equals(milestoneType)) {

            Shipment shipment = shipmentRepository
                    .findByOrder_OrderId(orderId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Shipment not found"
                    ));

            if (!"DELIVERED".equals(shipment.getShipmentStatus())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Final payment is available only after delivery"
                );
            }
        }

        if (milestone.getEligibleAt() == null) {
            milestone.setEligibleAt(LocalDateTime.now());
            paymentMilestoneRepository.save(milestone);
        }
    }

    // VERIFY PREVIOUS PAYMENT MILESTONES
    private void verifyPreviousMilestonesPaid(
            Payment payment,
            String milestoneType
    ) {

        if (PRODUCTION_PAYMENT.equals(milestoneType)) {
            requireMilestonePaid(payment, ADVANCE_PAYMENT);
        }

        if (FINAL_PAYMENT.equals(milestoneType)) {
            requireMilestonePaid(payment, ADVANCE_PAYMENT);
            requireMilestonePaid(payment, PRODUCTION_PAYMENT);
        }
    }

    // VERIFY REQUIRED MILESTONE IS PAID
    private void requireMilestonePaid(
            Payment payment,
            String requiredMilestoneType
    ) {

        PaymentMilestone previousMilestone =
                paymentMilestoneRepository
                        .findByPayment_PaymentIdAndMilestoneType(
                                payment.getPaymentId(),
                                requiredMilestoneType
                        )
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        requiredMilestoneType
                                                + " payment milestone not found"
                                ));

        if (!"PAID".equals(previousMilestone.getMilestoneStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Complete the "
                            + requiredMilestoneType
                            + " payment before proceeding."
            );
        }
    }

    // UPDATE OVERALL PAYMENT STATUS
    private void updatePaymentStatus(Payment payment) {

        List<PaymentMilestone> milestones =
                paymentMilestoneRepository
                        .findByPayment_PaymentIdOrderByMilestoneIdAsc(
                                payment.getPaymentId()
                        );

        boolean allPaid = milestones.stream()
                .allMatch(m ->
                        "PAID".equals(m.getMilestoneStatus())
                );

        boolean anyPaid = milestones.stream()
                .anyMatch(m ->
                        "PAID".equals(m.getMilestoneStatus())
                );

        if (allPaid) {
            payment.setPaymentStatus("PAID");

        } else if (anyPaid) {
            payment.setPaymentStatus("PARTIALLY_PAID");

        } else {
            payment.setPaymentStatus("PENDING");
        }

        paymentRepository.save(payment);
    }

    // GET PAYMENT MILESTONES
    @Transactional(readOnly = true)
    public List<PaymentMilestone> getPaymentMilestones(Long paymentId) {

        return paymentMilestoneRepository
                .findByPayment_PaymentIdOrderByMilestoneIdAsc(paymentId);
    }

    // GET PAYMENT TRANSACTION HISTORY
    @Transactional(readOnly = true)
    public List<PaymentTransaction> getTransactionHistory(
            Long orderId,
            Authentication authentication
    ) {

        Business business = getAuthenticatedBusiness(authentication);

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));

        verifyBuyer(order, business);

        Payment payment = paymentRepository
                .findByOrder_OrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Payment schedule not found"
                ));

        return paymentTransactionRepository
                .findByMilestone_Payment_PaymentIdOrderByTransactionDateDesc(
                        payment.getPaymentId()
                );
    }

    // GET PAYMENT TRANSACTION HISTORY FOR MANUFACTURER
    @Transactional(readOnly = true)
    public List<PaymentTransaction> getManufacturerTransactionHistory(
            Long orderId,
            Authentication authentication
    ) {

        Business business = getAuthenticatedBusiness(authentication);

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));

        verifyManufacturer(order, business);

        Payment payment = paymentRepository
                .findByOrder_OrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Payment schedule not found"
                ));

        return paymentTransactionRepository
                .findByMilestone_Payment_PaymentIdOrderByTransactionDateDesc(
                        payment.getPaymentId()
                );
    }

}
