package com.fleetflow.service;

import com.fleetflow.dto.CreateInvoiceRequest;
import com.fleetflow.dto.InvoiceResponse;
import com.fleetflow.dto.PageResponse;
import com.fleetflow.entity.Customer;
import com.fleetflow.entity.Invoice;
import com.fleetflow.entity.PaymentStatus;
import com.fleetflow.entity.Role;
import com.fleetflow.entity.Shipment;
import com.fleetflow.exception.BadRequestException;
import com.fleetflow.exception.ResourceNotFoundException;
import com.fleetflow.repository.CustomerRepository;
import com.fleetflow.repository.InvoiceRepository;
import com.fleetflow.repository.ShipmentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

@Service
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final CustomerRepository customerRepository;
    private final ShipmentRepository shipmentRepository;
    private final PdfInvoiceGeneratorService pdfInvoiceGeneratorService;
    private static final SecureRandom RANDOM = new SecureRandom();

    public InvoiceService(
            InvoiceRepository invoiceRepository,
            CustomerRepository customerRepository,
            ShipmentRepository shipmentRepository,
            PdfInvoiceGeneratorService pdfInvoiceGeneratorService) {
        this.invoiceRepository = invoiceRepository;
        this.customerRepository = customerRepository;
        this.shipmentRepository = shipmentRepository;
        this.pdfInvoiceGeneratorService = pdfInvoiceGeneratorService;
    }

    @Transactional
    public Invoice generateInvoiceForShipment(Shipment shipment) {
        Optional<Invoice> existing = invoiceRepository.findByShipmentId(shipment.getId());
        if (existing.isPresent()) {
            return existing.get();
        }

        String invoiceNumber = generateUniqueInvoiceNumber();
        BigDecimal subtotal = shipment.getShippingCost() != null ? shipment.getShippingCost() : BigDecimal.ZERO;
        // 5% standard logistics service tax
        BigDecimal tax = subtotal.multiply(new BigDecimal("0.05")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = subtotal.add(tax);

        LocalDate issueDate = LocalDate.now();
        LocalDate dueDate = shipment.getExpectedDeliveryDate() != null ? shipment.getExpectedDeliveryDate() : issueDate.plusDays(7);

        PaymentStatus status = shipment.getPaymentStatus() == PaymentStatus.PAID ? PaymentStatus.PAID : PaymentStatus.PENDING;

        Invoice invoice = new Invoice(
                invoiceNumber,
                shipment,
                shipment.getCustomer(),
                issueDate,
                dueDate,
                subtotal,
                tax,
                total,
                status,
                "Shipment freight & handling invoice for tracking #" + shipment.getTrackingNumber()
        );

        return invoiceRepository.save(invoice);
    }

    @Transactional
    public InvoiceResponse createInvoice(CreateInvoiceRequest request) {
        Customer customer = customerRepository.findById(request.customerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + request.customerId()));

        Shipment shipment = null;
        if (request.shipmentId() != null) {
            shipment = shipmentRepository.findById(request.shipmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with ID: " + request.shipmentId()));
        }

        String invoiceNumber = generateUniqueInvoiceNumber();
        BigDecimal subtotal = request.subtotal() != null ? request.subtotal() : BigDecimal.ZERO;
        BigDecimal tax = request.tax() != null ? request.tax() : BigDecimal.ZERO;
        BigDecimal total = subtotal.add(tax);

        LocalDate issueDate = request.issueDate() != null ? request.issueDate() : LocalDate.now();
        PaymentStatus status = request.paymentStatus() != null ? request.paymentStatus() : PaymentStatus.PENDING;

        Invoice invoice = new Invoice(
                invoiceNumber,
                shipment,
                customer,
                issueDate,
                request.dueDate(),
                subtotal,
                tax,
                total,
                status,
                request.notes()
        );

        Invoice saved = invoiceRepository.save(invoice);
        return InvoiceResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public InvoiceResponse getInvoiceById(Long id) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found with ID: " + id));
        return InvoiceResponse.from(invoice);
    }

    @Transactional(readOnly = true)
    public InvoiceResponse getInvoiceByNumber(String invoiceNumber) {
        Invoice invoice = invoiceRepository.findByInvoiceNumber(invoiceNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found with number: " + invoiceNumber));
        return InvoiceResponse.from(invoice);
    }

    @Transactional(readOnly = true)
    public byte[] getInvoicePdf(Long id) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found with ID: " + id));
        return pdfInvoiceGeneratorService.generateInvoicePdf(invoice);
    }

    @Transactional(readOnly = true)
    public PageResponse<InvoiceResponse> getInvoices(
            Long customerId,
            PaymentStatus paymentStatus,
            LocalDate startDate,
            LocalDate endDate,
            Pageable pageable,
            Long authenticatedUserId,
            Role role) {

        Specification<Invoice> spec = (root, query, cb) -> {
            var predicate = cb.conjunction();

            if (role == Role.CUSTOMER) {
                predicate = cb.and(predicate, cb.equal(root.get("customer").get("user").get("id"), authenticatedUserId));
            } else if (customerId != null) {
                predicate = cb.and(predicate, cb.equal(root.get("customer").get("id"), customerId));
            }

            if (paymentStatus != null) {
                predicate = cb.and(predicate, cb.equal(root.get("paymentStatus"), paymentStatus));
            }

            if (startDate != null) {
                predicate = cb.and(predicate, cb.greaterThanOrEqualTo(root.get("issueDate"), startDate));
            }

            if (endDate != null) {
                predicate = cb.and(predicate, cb.lessThanOrEqualTo(root.get("issueDate"), endDate));
            }

            return predicate;
        };

        Page<InvoiceResponse> page = invoiceRepository.findAll(spec, pageable).map(InvoiceResponse::from);
        return PageResponse.from(page);
    }

    @Transactional
    public InvoiceResponse markInvoicePaid(Long id) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found with ID: " + id));

        invoice.setPaymentStatus(PaymentStatus.PAID);
        if (invoice.getShipment() != null) {
            invoice.getShipment().setPaymentStatus(PaymentStatus.PAID);
            shipmentRepository.save(invoice.getShipment());
        }

        Invoice updated = invoiceRepository.save(invoice);
        return InvoiceResponse.from(updated);
    }

    private String generateUniqueInvoiceNumber() {
        String datePrefix = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String invoiceNumber;
        do {
            int randomNum = 100000 + RANDOM.nextInt(900000);
            invoiceNumber = "INV-" + datePrefix + "-" + randomNum;
        } while (invoiceRepository.findByInvoiceNumber(invoiceNumber).isPresent());
        return invoiceNumber;
    }
}
