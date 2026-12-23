package com.fleetflow.dto;

import com.fleetflow.entity.Assignment;
import com.fleetflow.entity.AssignmentStatus;

import java.time.Instant;

public record AssignmentResponse(
        Long id,
        Long shipmentId,
        String trackingNumber,
        Long driverId,
        String driverName,
        String driverLicence,
        String driverPhone,
        Long vehicleId,
        String vehicleRegistrationNumber,
        String vehicleModel,
        Double vehicleCapacity,
        Instant assignedAt,
        AssignmentStatus assignmentStatus,
        String remarks
) {
    public static AssignmentResponse from(Assignment a) {
        return new AssignmentResponse(
                a.getId(),
                a.getShipment() != null ? a.getShipment().getId() : null,
                a.getShipment() != null ? a.getShipment().getTrackingNumber() : null,
                a.getDriver() != null ? a.getDriver().getId() : null,
                a.getDriver() != null && a.getDriver().getUser() != null ? a.getDriver().getUser().getFullName() : null,
                a.getDriver() != null ? a.getDriver().getLicenceNumber() : null,
                a.getDriver() != null && a.getDriver().getUser() != null ? a.getDriver().getUser().getPhone() : null,
                a.getVehicle() != null ? a.getVehicle().getId() : null,
                a.getVehicle() != null ? a.getVehicle().getRegistrationNumber() : null,
                a.getVehicle() != null ? a.getVehicle().getModel() : null,
                a.getVehicle() != null ? a.getVehicle().getCapacity() : null,
                a.getAssignedAt(),
                a.getAssignmentStatus(),
                a.getRemarks()
        );
    }
}
