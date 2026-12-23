package com.fleetflow.dto;

import com.fleetflow.entity.ShipmentStatus;
import com.fleetflow.entity.TrackingHistory;

import java.time.Instant;

public record TrackingHistoryResponse(
        Long id,
        Long shipmentId,
        String trackingNumber,
        ShipmentStatus status,
        String location,
        Double latitude,
        Double longitude,
        String remarks,
        String updatedBy,
        Instant updatedAt
) {
    public static TrackingHistoryResponse from(TrackingHistory history) {
        return new TrackingHistoryResponse(
                history.getId(),
                history.getShipment() != null ? history.getShipment().getId() : null,
                history.getShipment() != null ? history.getShipment().getTrackingNumber() : null,
                history.getStatus(),
                history.getLocation(),
                history.getLatitude(),
                history.getLongitude(),
                history.getRemarks(),
                history.getUpdatedBy(),
                history.getUpdatedAt()
        );
    }
}
