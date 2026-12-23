package com.fleetflow.dto;

import com.fleetflow.entity.DriverAvailability;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record DriverRequest(
        Long userId,

        // Required when registering a new user as driver directly
        String fullName,
        String email,
        String password,
        String phone,

        @NotBlank(message = "Licence number is required")
        @Size(max = 50, message = "Licence number must not exceed 50 characters")
        String licenceNumber,

        @NotNull(message = "Licence expiry date is required")
        LocalDate licenceExpiry,

        @NotNull(message = "Experience years is required")
        @DecimalMin(value = "0", message = "Experience years cannot be negative")
        Integer experienceYears,

        @Size(max = 255, message = "Address must not exceed 255 characters")
        String address,

        DriverAvailability availabilityStatus
) {
}
