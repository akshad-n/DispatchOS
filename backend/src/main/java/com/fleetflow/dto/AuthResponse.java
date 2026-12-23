package com.fleetflow.dto;

/**
 * Authentication response returned on login and registration.
 */
public record AuthResponse(
        String accessToken,
        String tokenType,
        long expiresInMs,
        UserProfileResponse user
) {
}
