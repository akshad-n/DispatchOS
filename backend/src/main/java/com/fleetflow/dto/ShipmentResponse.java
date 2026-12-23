package com.fleetflow.dto;

import com.fleetflow.entity.PaymentStatus;
import com.fleetflow.entity.Shipment;
import com.fleetflow.entity.ShipmentStatus;
import com.fleetflow.entity.ShipmentType;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record ShipmentResponse(
        Long id,
        String trackingNumber,
        Long customerId,
        String customerName,
        String customerEmail,
        String customerPhone,
        String pickupAddress,
        String destinationAddress,
        String packageDescription,
        Double weight,
        ShipmentType shipmentType,
        Instant bookingDate,
        LocalDate expectedDeliveryDate,
        BigDecimal shippingCost,
        PaymentStatus paymentStatus,
        ShipmentStatus status,
        String rejectionReason,
        Instant createdAt,
        Instant updatedAt
) {
    public static ShipmentResponse from(Shipment s) {
        return new ShipmentResponse(
                s.getId(),
                s.getTrackingNumber(),
                s.getCustomer() != null ? s.getCustomer().getId() : null,
                s.getCustomer() != null ? s.getCustomer().getCustomerName() : "Unknown",
                s.getCustomer() != null ? s.getCustomer().getEmail() : null,
                s.getCustomer() != null ? s.getCustomer().getPhone() : null,
                s.getPickupAddress(),
                s.getDestinationAddress(),
                s.getPackageDescription(),
                s.getWeight(),
                s.getShipmentType(),
                s.getBookingDate(),
                s.getExpectedDeliveryDate(),
                s.getShippingCost(),
                s.getPaymentStatus(),
                s.getStatus(),
                s.getRejectionReason(),
                s.getCreatedAt(),
                s.getUpdatedAt()
        );
    }
}
