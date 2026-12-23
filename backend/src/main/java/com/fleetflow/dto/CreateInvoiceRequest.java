package com.fleetflow.dto;

import com.fleetflow.entity.PaymentStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CreateInvoiceRequest(
        Long shipmentId,

        @NotNull(message = "Customer ID is required")
        Long customerId,

        LocalDate issueDate,

        @NotNull(message = "Due date is required")
        LocalDate dueDate,

        @PositiveOrZero(message = "Subtotal cannot be negative")
        BigDecimal subtotal,

        @PositiveOrZero(message = "Tax cannot be negative")
        BigDecimal tax,

        PaymentStatus paymentStatus,

        String notes
) {
}
