package com.fleetflow.dto;

import com.fleetflow.entity.Maintenance;
import com.fleetflow.entity.MaintenanceStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record MaintenanceResponse(
        Long id,
        Long vehicleId,
        String vehicleRegistrationNumber,
        String vehicleModel,
        String serviceType,
        BigDecimal cost,
        LocalDate scheduledDate,
        LocalDate completedDate,
        LocalDate nextServiceDate,
        MaintenanceStatus status,
        String description,
        String notes,
        String performedBy,
        Instant createdAt
) {
    public static MaintenanceResponse from(Maintenance m) {
        return new MaintenanceResponse(
                m.getId(),
                m.getVehicle() != null ? m.getVehicle().getId() : null,
                m.getVehicle() != null ? m.getVehicle().getRegistrationNumber() : "N/A",
                m.getVehicle() != null ? m.getVehicle().getModel() : "N/A",
                m.getServiceType(),
                m.getCost(),
                m.getScheduledDate(),
                m.getCompletedDate(),
                m.getNextServiceDate(),
                m.getStatus(),
                m.getDescription(),
                m.getNotes(),
                m.getPerformedBy(),
                m.getCreatedAt()
        );
    }
}
