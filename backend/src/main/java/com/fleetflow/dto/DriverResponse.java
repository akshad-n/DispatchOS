package com.fleetflow.dto;

import com.fleetflow.entity.Driver;
import com.fleetflow.entity.DriverAvailability;

import java.time.Instant;
import java.time.LocalDate;

public record DriverResponse(
        Long id,
        Long userId,
        String fullName,
        String email,
        String phone,
        String licenceNumber,
        LocalDate licenceExpiry,
        Integer experienceYears,
        String address,
        DriverAvailability availabilityStatus,
        Instant createdAt,
        Instant updatedAt
) {
    public static DriverResponse from(Driver d) {
        return new DriverResponse(
                d.getId(),
                d.getUser() != null ? d.getUser().getId() : null,
                d.getUser() != null ? d.getUser().getFullName() : null,
                d.getUser() != null ? d.getUser().getEmail() : null,
                d.getUser() != null ? d.getUser().getPhone() : null,
                d.getLicenceNumber(),
                d.getLicenceExpiry(),
                d.getExperienceYears(),
                d.getAddress(),
                d.getAvailabilityStatus(),
                d.getCreatedAt(),
                d.getUpdatedAt()
        );
    }
}
