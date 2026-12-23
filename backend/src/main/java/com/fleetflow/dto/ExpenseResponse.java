package com.fleetflow.dto;

import com.fleetflow.entity.Expense;
import com.fleetflow.entity.ExpenseCategory;
import com.fleetflow.entity.ExpenseStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record ExpenseResponse(
        Long id,
        Long vehicleId,
        String vehicleRegistrationNumber,
        Long driverId,
        String driverName,
        ExpenseCategory category,
        BigDecimal amount,
        LocalDate expenseDate,
        String paymentMethod,
        String receiptNumber,
        ExpenseStatus status,
        String description,
        String expenseType,
        String notes,
        Instant createdAt
) {
    public static ExpenseResponse from(Expense e) {
        return new ExpenseResponse(
                e.getId(),
                e.getVehicle() != null ? e.getVehicle().getId() : null,
                e.getVehicle() != null ? e.getVehicle().getRegistrationNumber() : null,
                e.getDriver() != null ? e.getDriver().getId() : null,
                e.getDriver() != null && e.getDriver().getUser() != null ? e.getDriver().getUser().getFullName() : null,
                e.getCategory(),
                e.getAmount(),
                e.getExpenseDate(),
                e.getPaymentMethod(),
                e.getReceiptNumber(),
                e.getStatus(),
                e.getDescription(),
                e.getExpenseType(),
                e.getNotes(),
                e.getCreatedAt()
        );
    }
}
