package com.fleetflow.repository;

import com.fleetflow.entity.Shipment;
import com.fleetflow.entity.ShipmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Optional;

public interface ShipmentRepository extends JpaRepository<Shipment, Long>, JpaSpecificationExecutor<Shipment> {

    Optional<Shipment> findByTrackingNumberIgnoreCase(String trackingNumber);

    boolean existsByTrackingNumberIgnoreCase(String trackingNumber);

    Page<Shipment> findByCustomerId(Long customerId, Pageable pageable);

    long countByStatus(ShipmentStatus status);

    long countByShipmentType(com.fleetflow.entity.ShipmentType shipmentType);
}
