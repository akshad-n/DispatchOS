package com.fleetflow.dto;

import com.fleetflow.entity.ShipmentStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record StatusUpdateRequest(
        @NotNull(message = "Shipment status is required")
        ShipmentStatus status,

        @Size(max = 255, message = "Location must not exceed 255 characters")
        String location,

        Double latitude,

        Double longitude,

        @Size(max = 500, message = "Remarks must not exceed 500 characters")
        String remarks
) {
}
