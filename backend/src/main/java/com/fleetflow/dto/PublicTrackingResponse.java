package com.fleetflow.dto;

import com.fleetflow.entity.Shipment;
import com.fleetflow.entity.ShipmentStatus;
import com.fleetflow.entity.ShipmentType;
import com.fleetflow.entity.TrackingHistory;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record PublicTrackingResponse(
        String trackingNumber,
        ShipmentStatus status,
        ShipmentType shipmentType,
        Double weight,
        Instant bookingDate,
        LocalDate expectedDeliveryDate,
        String pickupCity,
        String destinationCity,
        String packageDescription,
        String currentLocation,
        List<PublicTrackingItem> history
) {
    public record PublicTrackingItem(
            ShipmentStatus status,
            String location,
            Double latitude,
            Double longitude,
            String remarks,
            Instant timestamp
    ) {
        public static PublicTrackingItem from(TrackingHistory history) {
            return new PublicTrackingItem(
                    history.getStatus(),
                    history.getLocation(),
                    history.getLatitude(),
                    history.getLongitude(),
                    history.getRemarks(),
                    history.getUpdatedAt()
            );
        }
    }

    public static PublicTrackingResponse from(Shipment shipment, List<TrackingHistory> histories) {
        String lastLocation = histories.isEmpty()
                ? "Warehouse Origin"
                : histories.get(histories.size() - 1).getLocation();

        List<PublicTrackingItem> items = histories.stream()
                .map(PublicTrackingItem::from)
                .toList();

        // City/sanitized extraction from address to protect PII
        String pickupCity = sanitizeAddressToCity(shipment.getPickupAddress());
        String destCity = sanitizeAddressToCity(shipment.getDestinationAddress());

        return new PublicTrackingResponse(
                shipment.getTrackingNumber(),
                shipment.getStatus(),
                shipment.getShipmentType(),
                shipment.getWeight(),
                shipment.getBookingDate(),
                shipment.getExpectedDeliveryDate(),
                pickupCity,
                destCity,
                shipment.getPackageDescription(),
                lastLocation,
                items
        );
    }

    private static String sanitizeAddressToCity(String address) {
        if (address == null || address.isBlank()) {
            return "General Location";
        }
        String[] parts = address.split(",");
        if (parts.length > 1) {
            return parts[parts.length - 1].trim();
        }
        return address.trim();
    }
}
