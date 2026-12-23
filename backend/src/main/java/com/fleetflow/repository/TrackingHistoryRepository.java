package com.fleetflow.repository;

import com.fleetflow.entity.TrackingHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TrackingHistoryRepository extends JpaRepository<TrackingHistory, Long> {

    List<TrackingHistory> findByShipmentIdOrderByUpdatedAtAsc(Long shipmentId);

    List<TrackingHistory> findByShipmentIdOrderByUpdatedAtDesc(Long shipmentId);

    List<TrackingHistory> findByShipmentTrackingNumberIgnoreCaseOrderByUpdatedAtAsc(String trackingNumber);
}
