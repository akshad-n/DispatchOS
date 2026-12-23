package com.fleetflow.dto;

import com.fleetflow.entity.Role;
import com.fleetflow.entity.User;

import java.time.Instant;

/**
 * Safe representation of a user profile without exposing sensitive credentials.
 */
public record UserProfileResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        Role role,
        boolean enabled,
        Instant createdAt,
        Instant updatedAt
) {
    public static UserProfileResponse from(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.isEnabled(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}
