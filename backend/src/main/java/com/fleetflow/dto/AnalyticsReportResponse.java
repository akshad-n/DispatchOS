package com.fleetflow.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record AnalyticsReportResponse(
        BigDecimal totalRevenue,
        BigDecimal totalExpenses,
        BigDecimal netProfit,
        long totalCompletedDeliveries,
        double deliverySuccessRate,
        Map<String, BigDecimal> expensesByCategory,
        Map<String, Long> shipmentsByType,
        List<MonthlyThroughput> monthlyThroughput
) {
    public record MonthlyThroughput(
            String month,
            long deliveries,
            BigDecimal revenue
    ) {
    }
}
