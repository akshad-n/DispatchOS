package com.fleetflow.dto;

import com.fleetflow.entity.MaintenanceStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;
import java.time.LocalDate;

public record MaintenanceRequest(
        @NotNull(message = "Vehicle ID is required")
        Long vehicleId,

        @NotBlank(message = "Service type is required")
        String serviceType,

        @PositiveOrZero(message = "Cost cannot be negative")
        BigDecimal cost,

        @NotNull(message = "Scheduled date is required")
        LocalDate scheduledDate,

        LocalDate completedDate,

        LocalDate nextServiceDate,

        MaintenanceStatus status,

        String description,

        String notes,

        String performedBy
) {
    public MaintenanceRequest(Long vehicleId, String serviceType, BigDecimal cost,
                              LocalDate scheduledDate, LocalDate completedDate,
                              MaintenanceStatus status, String notes, String performedBy) {
        this(vehicleId, serviceType, cost, scheduledDate, completedDate, null, status, null, notes, performedBy);
    }
}
