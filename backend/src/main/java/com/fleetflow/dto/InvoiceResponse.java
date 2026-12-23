package com.fleetflow.dto;

import com.fleetflow.entity.Invoice;
import com.fleetflow.entity.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record InvoiceResponse(
        Long id,
        String invoiceNumber,
        Long shipmentId,
        String trackingNumber,
        Long customerId,
        String customerName,
        String customerEmail,
        String customerPhone,
        LocalDate issueDate,
        LocalDate dueDate,
        BigDecimal subtotal,
        BigDecimal tax,
        BigDecimal totalAmount,
        PaymentStatus paymentStatus,
        String notes,
        Instant createdAt
) {
    public static InvoiceResponse from(Invoice invoice) {
        return new InvoiceResponse(
                invoice.getId(),
                invoice.getInvoiceNumber(),
                invoice.getShipment() != null ? invoice.getShipment().getId() : null,
                invoice.getShipment() != null ? invoice.getShipment().getTrackingNumber() : null,
                invoice.getCustomer() != null ? invoice.getCustomer().getId() : null,
                invoice.getCustomer() != null ? invoice.getCustomer().getCustomerName() : "N/A",
                invoice.getCustomer() != null ? invoice.getCustomer().getEmail() : "N/A",
                invoice.getCustomer() != null ? invoice.getCustomer().getPhone() : "N/A",
                invoice.getIssueDate(),
                invoice.getDueDate(),
                invoice.getSubtotal(),
                invoice.getTax(),
                invoice.getTotalAmount(),
                invoice.getPaymentStatus(),
                invoice.getNotes(),
                invoice.getCreatedAt()
        );
    }
}
