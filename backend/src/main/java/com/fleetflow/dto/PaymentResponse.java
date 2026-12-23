package com.fleetflow.dto;

import com.fleetflow.entity.Payment;
import com.fleetflow.entity.PaymentMethod;
import com.fleetflow.entity.PaymentTransactionStatus;

import java.math.BigDecimal;
import java.time.Instant;

public record PaymentResponse(
        Long id,
        Long invoiceId,
        String invoiceNumber,
        Long shipmentId,
        String trackingNumber,
        BigDecimal amount,
        PaymentMethod paymentMethod,
        Instant paymentDate,
        PaymentTransactionStatus status,
        String transactionReference,
        String notes,
        Instant createdAt
) {
    public static PaymentResponse from(Payment payment) {
        return new PaymentResponse(
                payment.getId(),
                payment.getInvoice() != null ? payment.getInvoice().getId() : null,
                payment.getInvoice() != null ? payment.getInvoice().getInvoiceNumber() : null,
                payment.getShipment() != null ? payment.getShipment().getId() : null,
                payment.getShipment() != null ? payment.getShipment().getTrackingNumber() : null,
                payment.getAmount(),
                payment.getPaymentMethod(),
                payment.getPaymentDate(),
                payment.getStatus(),
                payment.getTransactionReference(),
                payment.getNotes(),
                payment.getCreatedAt()
        );
    }
}
