package com.fleetflow.dto;

import com.fleetflow.entity.ExpenseCategory;
import com.fleetflow.entity.ExpenseStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ExpenseRequest(
        Long vehicleId,

        Long driverId,

        @NotNull(message = "Category is required")
        ExpenseCategory category,

        @NotNull(message = "Amount is required")
        @DecimalMin(value = "0.01", message = "Amount must be greater than zero")
        BigDecimal amount,

        @NotNull(message = "Expense date is required")
        LocalDate expenseDate,

        String paymentMethod,

        String receiptNumber,

        ExpenseStatus status,

        String description,

        String expenseType,

        String notes
) {
    public ExpenseRequest(Long vehicleId, Long driverId, ExpenseCategory category,
                          BigDecimal amount, LocalDate expenseDate, String paymentMethod,
                          String receiptNumber, ExpenseStatus status, String notes) {
        this(vehicleId, driverId, category, amount, expenseDate, paymentMethod, receiptNumber, status, null, null, notes);
    }
}
