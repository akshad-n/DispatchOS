package com.fleetflow.service;

import com.fleetflow.dto.PageResponse;
import com.fleetflow.dto.PaymentResponse;
import com.fleetflow.dto.RecordPaymentRequest;
import com.fleetflow.entity.Invoice;
import com.fleetflow.entity.Payment;
import com.fleetflow.entity.PaymentMethod;
import com.fleetflow.entity.PaymentStatus;
import com.fleetflow.entity.PaymentTransactionStatus;
import com.fleetflow.entity.Shipment;
import com.fleetflow.exception.BadRequestException;
import com.fleetflow.exception.ResourceNotFoundException;
import com.fleetflow.repository.InvoiceRepository;
import com.fleetflow.repository.PaymentRepository;
import com.fleetflow.repository.ShipmentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final InvoiceRepository invoiceRepository;
    private final ShipmentRepository shipmentRepository;
    private final InvoiceService invoiceService;
    private static final SecureRandom RANDOM = new SecureRandom();

    public PaymentService(
            PaymentRepository paymentRepository,
            InvoiceRepository invoiceRepository,
            ShipmentRepository shipmentRepository,
            InvoiceService invoiceService) {
        this.paymentRepository = paymentRepository;
        this.invoiceRepository = invoiceRepository;
        this.shipmentRepository = shipmentRepository;
        this.invoiceService = invoiceService;
    }

    @Transactional
    public PaymentResponse recordPayment(RecordPaymentRequest request) {
        if (request.invoiceId() == null && request.shipmentId() == null) {
            throw new BadRequestException("Either invoiceId or shipmentId must be provided to record payment");
        }

        Invoice invoice = null;
        Shipment shipment = null;

        if (request.invoiceId() != null) {
            invoice = invoiceRepository.findById(request.invoiceId())
                    .orElseThrow(() -> new ResourceNotFoundException("Invoice not found with ID: " + request.invoiceId()));
            shipment = invoice.getShipment();
        } else {
            shipment = shipmentRepository.findById(request.shipmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with ID: " + request.shipmentId()));
            final Shipment targetShipment = shipment;
            invoice = invoiceRepository.findByShipmentId(targetShipment.getId())
                    .orElseGet(() -> invoiceService.generateInvoiceForShipment(targetShipment));
        }

        String transactionReference = generateTransactionReference();
        PaymentMethod method = request.paymentMethod() != null ? request.paymentMethod() : PaymentMethod.CREDIT_CARD;

        Payment payment = new Payment(
                invoice,
                shipment,
                request.amount(),
                method,
                PaymentTransactionStatus.SUCCESS,
                transactionReference,
                request.notes()
        );

        Payment savedPayment = paymentRepository.save(payment);

        // Update Invoice status to PAID
        if (invoice != null) {
            invoice.setPaymentStatus(PaymentStatus.PAID);
            invoiceRepository.save(invoice);
        }

        // Update Shipment paymentStatus to PAID
        if (shipment != null) {
            shipment.setPaymentStatus(PaymentStatus.PAID);
            shipmentRepository.save(shipment);
        }

        return PaymentResponse.from(savedPayment);
    }

    @Transactional(readOnly = true)
    public PaymentResponse getPaymentById(Long id) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with ID: " + id));
        return PaymentResponse.from(payment);
    }

    @Transactional(readOnly = true)
    public PageResponse<PaymentResponse> getPayments(Long invoiceId, Long shipmentId, Pageable pageable) {
        Specification<Payment> spec = (root, query, cb) -> {
            var predicate = cb.conjunction();
            if (invoiceId != null) {
                predicate = cb.and(predicate, cb.equal(root.get("invoice").get("id"), invoiceId));
            }
            if (shipmentId != null) {
                predicate = cb.and(predicate, cb.equal(root.get("shipment").get("id"), shipmentId));
            }
            return predicate;
        };

        Page<PaymentResponse> page = paymentRepository.findAll(spec, pageable).map(PaymentResponse::from);
        return PageResponse.from(page);
    }

    private String generateTransactionReference() {
        String datePrefix = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String ref;
        do {
            int randomNum = 100000 + RANDOM.nextInt(900000);
            ref = "TXN-" + datePrefix + "-" + randomNum;
        } while (paymentRepository.findByTransactionReference(ref).isPresent());
        return ref;
    }
}
