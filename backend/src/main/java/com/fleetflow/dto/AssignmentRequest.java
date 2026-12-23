package com.fleetflow.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AssignmentRequest(
        @NotNull(message = "Driver ID is required")
        Long driverId,

        @NotNull(message = "Vehicle ID is required")
        Long vehicleId,

        @Size(max = 255, message = "Remarks must not exceed 255 characters")
        String remarks
) {
}
