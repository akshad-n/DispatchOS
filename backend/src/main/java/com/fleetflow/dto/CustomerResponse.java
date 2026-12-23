package com.fleetflow.dto;

import com.fleetflow.entity.Customer;

import java.time.Instant;

public record CustomerResponse(
        Long id,
        Long userId,
        String customerName,
        String email,
        String phone,
        String address,
        Instant createdAt,
        Instant updatedAt,
        long totalShipments
) {
    public static CustomerResponse from(Customer c) {
        return new CustomerResponse(
                c.getId(),
                c.getUser() != null ? c.getUser().getId() : null,
                c.getCustomerName(),
                c.getEmail(),
                c.getPhone(),
                c.getAddress(),
                c.getCreatedAt(),
                c.getUpdatedAt(),
                0L // Ready to be counted from Shipment entity in Phase 4
        );
    }
}
