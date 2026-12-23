package com.fleetflow.dto;

import java.math.BigDecimal;

public record VehicleUtilizationResponse(
        long totalVehicles,
        long activeVehicles,
        long availableVehicles,
        long maintenanceVehicles,
        BigDecimal utilizationRatePercent
) {
}
