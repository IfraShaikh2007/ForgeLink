
package com.forgelink.service;

import com.forgelink.dto.AdminOrderResponse;
import com.forgelink.entity.*;

import com.forgelink.repository.OrderRepository;
import com.forgelink.repository.ProductionTrackingRepository;
import com.forgelink.repository.ProductionMilestoneRepository;
import com.forgelink.repository.ProductionMilestoneSubmissionRepository;
import com.forgelink.repository.ProductionEvidenceRepository;
import com.forgelink.repository.ShipmentRepository;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AdminOrderService {

    private final OrderRepository orderRepository;
    private final ProductionTrackingRepository productionTrackingRepository;
    private final ProductionMilestoneRepository productionMilestoneRepository;
    private final ProductionMilestoneSubmissionRepository submissionRepository;
    private final ProductionEvidenceRepository evidenceRepository;
    private final ShipmentRepository shipmentRepository;

    public AdminOrderService(
            OrderRepository orderRepository,
            ProductionTrackingRepository productionTrackingRepository,
            ProductionMilestoneRepository productionMilestoneRepository,
            ProductionMilestoneSubmissionRepository submissionRepository,
            ProductionEvidenceRepository evidenceRepository,
            ShipmentRepository shipmentRepository
    ) {

        this.orderRepository = orderRepository;
        this.productionTrackingRepository = productionTrackingRepository;
        this.productionMilestoneRepository = productionMilestoneRepository;
        this.submissionRepository = submissionRepository;
        this.evidenceRepository = evidenceRepository;
        this.shipmentRepository = shipmentRepository;
    }

    @Transactional(readOnly = true)
    public List<AdminOrderResponse> getAllOrders() {

        List<Order> orders = orderRepository.findAll(
                Sort.by(Sort.Direction.DESC, "createdAt")
        );

        return orders.stream()
                .map(this::buildOrderResponse)
                .collect(Collectors.toList());
    }

    private AdminOrderResponse buildOrderResponse(Order order) {

        Long orderId = order.getOrderId();

        // PRODUCTION TRACKING

        ProductionTracking tracking =
                productionTrackingRepository
                        .findByOrder_OrderId(orderId)
                        .orElse(null);

        List<ProductionMilestone> milestones = List.of();

        Map<Long, List<ProductionMilestoneSubmission>>
                submissionsByMilestone = Map.of();

        Map<Long, List<ProductionEvidence>>
                evidenceBySubmission = Map.of();

        if (tracking != null) {

            milestones =
                    productionMilestoneRepository
                            .findByProductionTracking_ProductionIdOrderByMilestoneIdAsc(
                                    tracking.getProductionId()
                            );

            // FETCH ALL SUBMISSIONS FOR EACH MILESTONE

            submissionsByMilestone = milestones.stream()
                    .collect(Collectors.toMap(
                            ProductionMilestone::getMilestoneId,
                            milestone ->
                                    submissionRepository
                                            .findByMilestone_MilestoneIdOrderBySubmissionNumberAsc(
                                                    milestone.getMilestoneId()
                                            )
                    ));

            // FETCH EVIDENCE FOR EVERY SUBMISSION

            evidenceBySubmission = submissionsByMilestone.values()
                    .stream()
                    .flatMap(List::stream)
                    .collect(Collectors.toMap(
                            ProductionMilestoneSubmission::getSubmissionId,
                            submission ->
                                    evidenceRepository
                                            .findBySubmission_SubmissionIdOrderByUploadedAtAsc(
                                                    submission.getSubmissionId()
                                            )
                    ));
        }

        // SHIPMENT DETAILS

        Shipment shipment =
                shipmentRepository
                        .findByOrder_OrderId(orderId)
                        .orElse(null);

        // BUILD COMPLETE RESPONSE

        return new AdminOrderResponse(
                order,
                tracking,
                milestones,
                shipment,
                submissionsByMilestone,
                evidenceBySubmission
        );
    }

    @Transactional(readOnly = true)
    public long getTotalOrders() {
        return orderRepository.count();
    }
    @Transactional(readOnly = true)
public long getDeliveredOrders() {
    return shipmentRepository.countByShipmentStatus("DELIVERED");
}
}
