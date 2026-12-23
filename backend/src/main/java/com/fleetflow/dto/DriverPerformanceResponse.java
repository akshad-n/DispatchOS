package com.fleetflow.dto;

import java.math.BigDecimal;

public record DriverPerformanceResponse(
        Long driverId,
        String driverName,
        String licenceNumber,
        long totalTrips,
        long completedTrips,
        long failedTrips,
        BigDecimal successRatePercent,
        String status
) {
}
