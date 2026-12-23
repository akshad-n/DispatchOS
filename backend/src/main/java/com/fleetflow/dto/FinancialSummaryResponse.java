package com.fleetflow.dto;

import java.math.BigDecimal;
import java.util.Map;

public record FinancialSummaryResponse(
        BigDecimal totalRevenue,
        BigDecimal totalExpenses,
        BigDecimal netProfit,
        BigDecimal maintenanceCost,
        BigDecimal operatingExpenses,
        Map<String, BigDecimal> expensesByCategory,
        long totalInvoices,
        long paidInvoices,
        long pendingInvoices,
        long overdueInvoices
) {
}
