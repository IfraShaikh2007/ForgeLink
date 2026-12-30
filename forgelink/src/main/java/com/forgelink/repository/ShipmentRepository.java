
package com.forgelink.repository;

import com.forgelink.entity.Shipment;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ShipmentRepository
        extends JpaRepository<Shipment, Long> {

    Optional<Shipment> findByOrder_OrderId(Long orderId);

    List<Shipment> findByOrder_Buyer_BusinessId(Long businessId);

    List<Shipment> findByOrder_Manufacturer_BusinessId(Long businessId);

    boolean existsByOrder_OrderId(Long orderId);
    long countByShipmentStatus(String shipmentStatus);
}
