package com.fleetflow.dto;

import com.fleetflow.entity.ShipmentType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record ShipmentBookingRequest(
        Long customerId, // Optional if customer is booking for themselves

        @NotBlank(message = "Pickup address is required")
        @Size(max = 255, message = "Pickup address must not exceed 255 characters")
        String pickupAddress,

        @NotBlank(message = "Destination address is required")
        @Size(max = 255, message = "Destination address must not exceed 255 characters")
        String destinationAddress,

        @NotBlank(message = "Package description is required")
        String packageDescription,

        @NotNull(message = "Weight is required")
        @DecimalMin(value = "0.1", message = "Weight must be at least 0.1 kg")
        Double weight,

        @NotNull(message = "Shipment type is required")
        ShipmentType shipmentType,

        LocalDate expectedDeliveryDate
) {
}
