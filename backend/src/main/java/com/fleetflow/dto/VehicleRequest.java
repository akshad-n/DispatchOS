package com.fleetflow.dto;

import com.fleetflow.entity.FuelType;
import com.fleetflow.entity.VehicleStatus;
import com.fleetflow.entity.VehicleType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record VehicleRequest(
        @NotBlank(message = "Registration number is required")
        @Size(max = 30, message = "Registration number must not exceed 30 characters")
        String registrationNumber,

        @NotNull(message = "Vehicle type is required")
        VehicleType vehicleType,

        @NotBlank(message = "Vehicle model is required")
        @Size(max = 100, message = "Model must not exceed 100 characters")
        String model,

        @NotNull(message = "Capacity is required")
        @DecimalMin(value = "0.01", message = "Capacity must be greater than 0")
        Double capacity,

        @NotNull(message = "Fuel type is required")
        FuelType fuelType,

        @NotNull(message = "Insurance expiry date is required")
        LocalDate insuranceExpiry,

        @NotNull(message = "Registration date is required")
        LocalDate registrationDate,

        @DecimalMin(value = "0.0", message = "Odometer reading cannot be negative")
        Double odometerReading,

        VehicleStatus status
) {
}
