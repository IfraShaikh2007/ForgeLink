
package com.forgelink.service;

import com.forgelink.dto.ShipmentCreateRequest;
import com.forgelink.entity.Business;
import com.forgelink.entity.Order;
import com.forgelink.entity.OrderContract;
import com.forgelink.entity.ProductionTracking;
import com.forgelink.entity.Shipment;

import com.forgelink.repository.BusinessRepository;
import com.forgelink.repository.OrderContractRepository;
import com.forgelink.repository.OrderRepository;
import com.forgelink.repository.ProductionMilestoneRepository;
import com.forgelink.repository.ProductionTrackingRepository;
import com.forgelink.repository.ShipmentRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ShipmentService {

    private final ShipmentRepository shipmentRepository;
    private final OrderRepository orderRepository;
    private final BusinessRepository businessRepository;
    private final OrderContractRepository contractRepository;
    private final ProductionTrackingRepository productionTrackingRepository;
    private final ProductionMilestoneRepository milestoneRepository;

    public ShipmentService(
            ShipmentRepository shipmentRepository,
            OrderRepository orderRepository,
            BusinessRepository businessRepository,
            OrderContractRepository contractRepository,
            ProductionTrackingRepository productionTrackingRepository,
            ProductionMilestoneRepository milestoneRepository) {

        this.shipmentRepository = shipmentRepository;
        this.orderRepository = orderRepository;
        this.businessRepository = businessRepository;
        this.contractRepository = contractRepository;
        this.productionTrackingRepository = productionTrackingRepository;
        this.milestoneRepository = milestoneRepository;
    }

    // GET AUTHENTICATED BUSINESS

    private Business getAuthenticatedBusiness(
            Authentication authentication) {

        return businessRepository.findByUser_Email(
                authentication.getName()
        ).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Business profile not found"
        ));
    }

    // VERIFY MANUFACTURER

    private void verifyManufacturer(
            Order order,
            Business business) {

        if (!order.getManufacturer().getBusinessId()
                .equals(business.getBusinessId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the manufacturer can perform this action"
            );
        }
    }

    // VERIFY BUYER

    private void verifyBuyer(
            Order order,
            Business business) {

        if (!order.getBuyer().getBusinessId()
                .equals(business.getBusinessId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the buyer can perform this action"
            );
        }
    }

    // CREATE SHIPMENT

    @Transactional
    public Shipment createShipment(
            Long orderId,
            ShipmentCreateRequest request,
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);

        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));

        verifyManufacturer(order, business);

        if (!"CONFIRMED".equals(order.getOrderStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only confirmed orders can be shipped"
            );
        }

        if (shipmentRepository.existsByOrder_OrderId(orderId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Shipment already exists for this order"
            );
        }

        // VERIFY LATEST CONTRACT

        OrderContract contract = contractRepository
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

        // VERIFY PRODUCTION TRACKING

        ProductionTracking production = productionTrackingRepository
                .findByOrder_OrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Production tracking not found"
                ));

        if (Boolean.TRUE.equals(production.getDisputeRequired())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Shipment blocked because production dispute requires admin review"
            );
        }

        if (!"READY_FOR_DISPATCH".equals(production.getCurrentStage())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Production must reach READY_FOR_DISPATCH"
            );
        }

        // VERIFY BUYER APPROVAL

        boolean approved = milestoneRepository
                .existsByProductionTracking_ProductionIdAndMilestoneNameAndMilestoneStatus(
                        production.getProductionId(),
                        "READY_FOR_DISPATCH",
                        "APPROVED"
                );

        if (!approved) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Buyer must approve the READY_FOR_DISPATCH milestone"
            );
        }

        // VERIFY DATES

        if (request.getExpectedDeliveryDate()
                .isBefore(request.getDispatchDate())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Expected delivery date cannot be before dispatch date"
            );
        }

        // CREATE SHIPMENT

        Shipment shipment = new Shipment();

        shipment.setOrder(order);
        shipment.setCarrierName(request.getCarrierName().trim());
        shipment.setTrackingNumber(request.getTrackingNumber().trim());
        shipment.setDispatchDate(request.getDispatchDate());
        shipment.setExpectedDeliveryDate(
                request.getExpectedDeliveryDate()
        );
        shipment.setDispatchRemarks(request.getDispatchRemarks());
        shipment.setShipmentStatus("NOT_DISPATCHED");

        return shipmentRepository.save(shipment);
    }

    // MANUFACTURER UPDATES SHIPMENT STATUS

    @Transactional
    public Shipment updateShipmentStatus(
            Long orderId,
            String newStatus,
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);

        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));

        verifyManufacturer(order, business);

        Shipment shipment = shipmentRepository
                .findByOrder_OrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Shipment not found"
                ));

        String currentStatus = shipment.getShipmentStatus();

        boolean validTransition =
                ("NOT_DISPATCHED".equals(currentStatus)
                        && "DISPATCHED".equals(newStatus))
                ||
                ("DISPATCHED".equals(currentStatus)
                        && "IN_TRANSIT".equals(newStatus))
                ||
                ("IN_TRANSIT".equals(currentStatus)
                        && "OUT_FOR_DELIVERY".equals(newStatus));

        if (!validTransition) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid shipment status transition"
            );
        }

        if ("DISPATCHED".equals(newStatus)
                && shipment.getDispatchDate().isAfter(LocalDate.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot dispatch before the scheduled dispatch date"
            );
        }

        shipment.setShipmentStatus(newStatus);

        return shipmentRepository.save(shipment);
    }

    // BUYER CONFIRMS DELIVERY

    @Transactional
    public Shipment confirmDelivery(
            Long orderId,
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);

        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));

        verifyBuyer(order, business);

        Shipment shipment = shipmentRepository
                .findByOrder_OrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Shipment not found"
                ));

        if (!"OUT_FOR_DELIVERY".equals(shipment.getShipmentStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Shipment must be out for delivery before confirmation"
            );
        }

        // UPDATE SHIPMENT STATUS

        shipment.setShipmentStatus("DELIVERED");
        shipment.setDeliveredAt(LocalDateTime.now());

        // UPDATE ORDER STATUS

        order.setOrderStatus("DELIVERED");

        // SAVE BOTH RECORDS

        shipmentRepository.save(shipment);
        orderRepository.save(order);

        return shipment;
    }

    // GET SHIPMENT FOR ONE ORDER

    @Transactional(readOnly = true)
    public Shipment getShipment(
            Long orderId,
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));

        boolean isBuyer = order.getBuyer().getBusinessId()
                .equals(business.getBusinessId());

        boolean isManufacturer = order.getManufacturer().getBusinessId()
                .equals(business.getBusinessId());

        if (!isBuyer && !isManufacturer) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not authorized to view this shipment"
            );
        }

        return shipmentRepository.findByOrder_OrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Shipment not found"
                ));
    }

    // GET ALL SHIPMENTS FOR MANUFACTURER

    @Transactional(readOnly = true)
    public List<Shipment> getManufacturerShipments(
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);

        return shipmentRepository.findByOrder_Manufacturer_BusinessId(
                business.getBusinessId()
        );
    }

    // GET ALL SHIPMENTS FOR BUYER

    @Transactional(readOnly = true)
    public List<Shipment> getBuyerShipments(
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);

        return shipmentRepository.findByOrder_Buyer_BusinessId(
                business.getBusinessId()
        );
    }
}
