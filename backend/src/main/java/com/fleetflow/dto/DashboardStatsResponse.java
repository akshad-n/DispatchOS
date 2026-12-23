package com.fleetflow.dto;

import java.math.BigDecimal;
import java.util.Map;

public record DashboardStatsResponse(
        long totalVehicles,
        long activeVehicles,
        long maintenanceVehicles,
        long totalDrivers,
        long onDutyDrivers,
        long availableDrivers,
        long totalShipments,
        long pendingApprovalShipments,
        long inTransitShipments,
        long deliveredShipments,
        BigDecimal totalRevenue,
        BigDecimal totalExpenses,
        Map<String, Long> shipmentsByStatus,
        Map<String, Long> vehiclesByStatus
) {
}
