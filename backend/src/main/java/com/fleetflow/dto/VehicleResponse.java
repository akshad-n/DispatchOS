package com.fleetflow.dto;

import com.fleetflow.entity.FuelType;
import com.fleetflow.entity.Vehicle;
import com.fleetflow.entity.VehicleStatus;
import com.fleetflow.entity.VehicleType;

import java.time.Instant;
import java.time.LocalDate;

public record VehicleResponse(
        Long id,
        String registrationNumber,
        VehicleType vehicleType,
        String model,
        Double capacity,
        FuelType fuelType,
        LocalDate insuranceExpiry,
        LocalDate registrationDate,
        Double odometerReading,
        VehicleStatus status,
        Instant createdAt,
        Instant updatedAt
) {
    public static VehicleResponse from(Vehicle v) {
        return new VehicleResponse(
                v.getId(),
                v.getRegistrationNumber(),
                v.getVehicleType(),
                v.getModel(),
                v.getCapacity(),
                v.getFuelType(),
                v.getInsuranceExpiry(),
                v.getRegistrationDate(),
                v.getOdometerReading(),
                v.getStatus(),
                v.getCreatedAt(),
                v.getUpdatedAt()
        );
    }
}
