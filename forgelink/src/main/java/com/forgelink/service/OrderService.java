
package com.forgelink.service;

import com.forgelink.dto.OrderResponse;
import com.forgelink.dto.OrderCancellationRequest;
import com.forgelink.dto.OrderCancellationResponse;
import com.forgelink.dto.OrderCancellationResponseRequest;

import com.forgelink.entity.Business;
import com.forgelink.entity.BusinessRole;
import com.forgelink.entity.Order;
import com.forgelink.entity.OrderCancellation;

import com.forgelink.repository.BusinessRepository;
import com.forgelink.repository.BusinessRoleRepository;
import com.forgelink.repository.OrderRepository;
import com.forgelink.repository.OrderCancellationRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final BusinessRepository businessRepository;
    private final BusinessRoleRepository businessRoleRepository;
    private final OrderCancellationRepository cancellationRepository;

    public OrderService(
            OrderRepository orderRepository,
            BusinessRepository businessRepository,
            BusinessRoleRepository businessRoleRepository,
            OrderCancellationRepository cancellationRepository) {

        this.orderRepository = orderRepository;
        this.businessRepository = businessRepository;
        this.businessRoleRepository = businessRoleRepository;
        this.cancellationRepository = cancellationRepository;
    }

    // GET BUYER'S ORDERS
    @Transactional(readOnly = true)
    public List<OrderResponse> getBuyerOrders(
            Authentication authentication) {

        Business buyer = getAuthenticatedBusinessWithRole(
                authentication,
                BusinessRole.Role.BUYER
        );

        return orderRepository
                .findByBuyer_BusinessId(buyer.getBusinessId())
                .stream()
                .map(OrderResponse::new)
                .toList();
    }

    // GET MANUFACTURER'S ORDERS
    @Transactional(readOnly = true)
    public List<OrderResponse> getManufacturerOrders(
            Authentication authentication) {

        Business manufacturer = getAuthenticatedBusinessWithRole(
                authentication,
                BusinessRole.Role.MANUFACTURER
        );

        return orderRepository
                .findByManufacturer_BusinessId(
                        manufacturer.getBusinessId())
                .stream()
                .map(OrderResponse::new)
                .toList();
    }

    // REQUEST ORDER CANCELLATION
    @Transactional
    public OrderCancellationResponse requestCancellation(
            Long orderId,
            OrderCancellationRequest request,
            Authentication authentication) {

        Business requester = getAuthenticatedBusiness(authentication);

        Order order = getOrderForUpdate(orderId);

        validateOrderParty(order, requester);

        if (!"CONFIRMED".equals(order.getOrderStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cancellation cannot be requested for this order status"
            );
        }

        boolean pendingRequest =
                cancellationRepository
                        .existsByOrder_OrderIdAndCancellationStatus(
                                orderId,
                                "PENDING"
                        );

        if (pendingRequest) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A cancellation request is already pending"
            );
        }

        OrderCancellation cancellation = new OrderCancellation();

        cancellation.setOrder(order);
        cancellation.setRequestedBy(requester);
        cancellation.setRequestReason(request.getReason().trim());
        cancellation.setCancellationStatus("PENDING");

        OrderCancellation savedCancellation =
                cancellationRepository.save(cancellation);

        order.setOrderStatus("CANCELLATION_REQUESTED");

        orderRepository.save(order);

        return new OrderCancellationResponse(
                savedCancellation,
                requester.getBusinessId()
        );
    }

    // APPROVE OR REJECT CANCELLATION
    @Transactional
    public OrderCancellationResponse respondToCancellation(
            Long orderId,
            Long cancellationId,
            OrderCancellationResponseRequest request,
            Authentication authentication) {

        Business responder = getAuthenticatedBusiness(authentication);

        Order order = getOrderForUpdate(orderId);

        validateOrderParty(order, responder);

        OrderCancellation cancellation =
                cancellationRepository
                        .findByCancellationIdAndOrder_OrderId(
                                cancellationId,
                                orderId
                        )
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Cancellation request not found"
                        ));

        if (!"PENDING".equals(
                cancellation.getCancellationStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This cancellation request has already been processed"
            );
        }

        if (cancellation.getRequestedBy()
                .getBusinessId()
                .equals(responder.getBusinessId())) {

            throw new AccessDeniedException(
                    "You cannot respond to your own cancellation request"
            );
        }

        if (!"CANCELLATION_REQUESTED".equals(
                order.getOrderStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Order does not have a pending cancellation"
            );
        }

        cancellation.setRespondedBy(responder);
        cancellation.setResponseReason(request.getReason().trim());
        cancellation.setRespondedAt(LocalDateTime.now());

        if (Boolean.TRUE.equals(request.getApproved())) {

            cancellation.setCancellationStatus("APPROVED");
            order.setOrderStatus("CANCELLED");

        } else {

            cancellation.setCancellationStatus("REJECTED");
            order.setOrderStatus("CONFIRMED");
        }

        cancellationRepository.save(cancellation);
        orderRepository.save(order);

        return new OrderCancellationResponse(
                cancellation,
                responder.getBusinessId()
        );
    }

    // GET CANCELLATION HISTORY
    @Transactional(readOnly = true)
    public List<OrderCancellationResponse> getCancellationHistory(
            Long orderId,
            Authentication authentication) {

        Business business = getAuthenticatedBusiness(authentication);

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));

        validateOrderParty(order, business);

        return cancellationRepository
                .findByOrder_OrderIdOrderByRequestedAtDesc(orderId)
                .stream()
                .map(cancellation ->
                        new OrderCancellationResponse(
                                cancellation,
                                business.getBusinessId()
                        )
                )
                .toList();
    }

    // VERIFY REQUIRED ROLE
    private Business getAuthenticatedBusinessWithRole(
            Authentication authentication,
            BusinessRole.Role requiredRole) {

        Business business = getAuthenticatedBusiness(authentication);

        boolean hasRequiredRole =
                businessRoleRepository
                        .findByBusiness_User_Email(authentication.getName())
                        .stream()
                        .anyMatch(role ->
                                role.getRole() == requiredRole
                        );

        if (!hasRequiredRole) {
            throw new AccessDeniedException(
                    "You do not have the required business role: "
                            + requiredRole
            );
        }

        return business;
    }

    // LOAD ORDER WITH DATABASE LOCK
    private Order getOrderForUpdate(Long orderId) {

        return orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));
    }

    // VERIFY THAT BUSINESS BELONGS TO THE ORDER
    private void validateOrderParty(
            Order order,
            Business business) {

        Long businessId = business.getBusinessId();

        boolean isBuyer = order.getBuyer()
                .getBusinessId()
                .equals(businessId);

        boolean isManufacturer = order.getManufacturer()
                .getBusinessId()
                .equals(businessId);

        if (!isBuyer && !isManufacturer) {
            throw new AccessDeniedException(
                    "You are not authorized to access this order"
            );
        }
    }

    // GET AUTHENTICATED BUSINESS
    private Business getAuthenticatedBusiness(
            Authentication authentication) {

        if (authentication == null
                || authentication.getName() == null) {

            throw new AccessDeniedException(
                    "User is not authenticated");
        }

        return businessRepository
                .findByUser_Email(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Business profile not found"
                ));
    }
}
