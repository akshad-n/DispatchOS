package com.fleetflow.dto;

import java.time.Instant;

/**
 * Response payload for the backend health-check endpoint.
 */
public record HealthResponse(
        String status,
        String application,
        String version,
        String databaseStatus,
        String databaseProduct,
        Instant timestamp
) {
}
