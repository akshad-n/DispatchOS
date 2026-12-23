package com.fleetflow.dto;

import com.fleetflow.entity.Assignment;
import com.fleetflow.entity.Shipment;
import com.fleetflow.entity.ShipmentStatus;
import com.fleetflow.entity.ShipmentType;

import java.time.Instant;
import java.time.LocalDate;

public record DriverDeliveryResponse(
        Long shipmentId,
        String trackingNumber,
        ShipmentStatus status,
        String customerName,
        String customerPhone,
        String pickupAddress,
        String destinationAddress,
        String packageDescription,
        Double weight,
        ShipmentType shipmentType,
        LocalDate expectedDeliveryDate,
        Long assignmentId,
        String vehicleRegistration,
        String vehicleModel,
        Instant assignedAt,
        String assignmentRemarks
) {
    public static DriverDeliveryResponse from(Assignment assignment) {
        Shipment shipment = assignment.getShipment();
        return new DriverDeliveryResponse(
                shipment.getId(),
                shipment.getTrackingNumber(),
                shipment.getStatus(),
                shipment.getCustomer().getCustomerName(),
                shipment.getCustomer().getPhone(),
                shipment.getPickupAddress(),
                shipment.getDestinationAddress(),
                shipment.getPackageDescription(),
                shipment.getWeight(),
                shipment.getShipmentType(),
                shipment.getExpectedDeliveryDate(),
                assignment.getId(),
                assignment.getVehicle() != null ? assignment.getVehicle().getRegistrationNumber() : "N/A",
                assignment.getVehicle() != null ? assignment.getVehicle().getModel() : "N/A",
                assignment.getAssignedAt(),
                assignment.getRemarks()
        );
    }
}
