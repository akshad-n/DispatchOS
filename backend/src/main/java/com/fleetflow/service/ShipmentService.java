package com.fleetflow.service;

import com.fleetflow.dto.ApprovalRequest;
import com.fleetflow.dto.PageResponse;
import com.fleetflow.dto.ShipmentBookingRequest;
import com.fleetflow.dto.ShipmentResponse;
import com.fleetflow.entity.Customer;
import com.fleetflow.entity.PaymentStatus;
import com.fleetflow.entity.Role;
import com.fleetflow.entity.Shipment;
import com.fleetflow.entity.ShipmentStatus;
import com.fleetflow.entity.ShipmentType;
import com.fleetflow.entity.TrackingHistory;
import com.fleetflow.entity.User;
import com.fleetflow.exception.BadRequestException;
import com.fleetflow.exception.ResourceNotFoundException;
import com.fleetflow.repository.CustomerRepository;
import com.fleetflow.repository.ShipmentRepository;
import com.fleetflow.repository.TrackingHistoryRepository;
import com.fleetflow.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import com.fleetflow.entity.Invoice;
import com.fleetflow.repository.InvoiceRepository;
import java.math.RoundingMode;

@Service
public class ShipmentService {

    private final ShipmentRepository shipmentRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final TrackingHistoryRepository trackingHistoryRepository;
    private final ShippingCostCalculator costCalculator;
    private final InvoiceRepository invoiceRepository;
    private final SecureRandom random = new SecureRandom();

    public ShipmentService(
            ShipmentRepository shipmentRepository,
            CustomerRepository customerRepository,
            UserRepository userRepository,
            TrackingHistoryRepository trackingHistoryRepository,
            ShippingCostCalculator costCalculator,
            InvoiceRepository invoiceRepository) {
        this.shipmentRepository = shipmentRepository;
        this.customerRepository = customerRepository;
        this.userRepository = userRepository;
        this.trackingHistoryRepository = trackingHistoryRepository;
        this.costCalculator = costCalculator;
        this.invoiceRepository = invoiceRepository;
    }

    @Transactional
    public ShipmentResponse createBooking(ShipmentBookingRequest request, Long authenticatedUserId, Role role) {
        Customer customer;

        if (role == Role.CUSTOMER) {
            customer = customerRepository.findByUserId(authenticatedUserId)
                    .orElseGet(() -> {
                        User user = userRepository.findById(authenticatedUserId)
                                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
                        return customerRepository.save(new Customer(
                                user,
                                user.getFullName(),
                                user.getEmail(),
                                user.getPhone(),
                                null
                        ));
                    });
        } else {
            if (request.customerId() == null) {
                throw new BadRequestException("Customer ID is required when booking as staff");
            }
            customer = customerRepository.findById(request.customerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + request.customerId()));
        }

        String trackingNumber = generateUniqueTrackingNumber();
        BigDecimal cost = costCalculator.calculateCost(request.shipmentType(), request.weight());

        Shipment shipment = new Shipment(
                trackingNumber,
                customer,
                request.pickupAddress().trim(),
                request.destinationAddress().trim(),
                request.packageDescription().trim(),
                request.weight(),
                request.shipmentType(),
                request.expectedDeliveryDate() != null ? request.expectedDeliveryDate() : LocalDate.now().plusDays(3),
                cost
        );

        Shipment saved = shipmentRepository.save(shipment);

        // Record initial tracking event
        trackingHistoryRepository.save(new TrackingHistory(
                saved,
                ShipmentStatus.BOOKED,
                saved.getPickupAddress(),
                null,
                null,
                "Shipment booking submitted by " + customer.getCustomerName(),
                customer.getEmail()
        ));

        // Auto-generate invoice for billing tracking
        String datePrefix = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        int randomNum = 100000 + random.nextInt(900000);
        String invoiceNumber = "INV-" + datePrefix + "-" + randomNum;
        BigDecimal subtotal = saved.getShippingCost() != null ? saved.getShippingCost() : BigDecimal.ZERO;
        BigDecimal tax = subtotal.multiply(new BigDecimal("0.05")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = subtotal.add(tax);
        LocalDate dueDate = saved.getExpectedDeliveryDate() != null ? saved.getExpectedDeliveryDate() : LocalDate.now().plusDays(7);
        invoiceRepository.save(new Invoice(
                invoiceNumber,
                saved,
                saved.getCustomer(),
                LocalDate.now(),
                dueDate,
                subtotal,
                tax,
                total,
                PaymentStatus.PENDING,
                "Shipment freight invoice for tracking #" + saved.getTrackingNumber()
        ));

        return ShipmentResponse.from(saved);
    }

    @Transactional
    public ShipmentResponse approveOrReject(Long id, ApprovalRequest request) {
        Shipment shipment = shipmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with ID: " + id));

        if (shipment.getStatus() != ShipmentStatus.BOOKED) {
            throw new BadRequestException("Only shipments with BOOKED status can be approved or rejected (Current status: " + shipment.getStatus() + ")");
        }

        if (Boolean.TRUE.equals(request.approved())) {
            shipment.setStatus(ShipmentStatus.APPROVED);
            shipment.setRejectionReason(null);

            trackingHistoryRepository.save(new TrackingHistory(
                    shipment,
                    ShipmentStatus.APPROVED,
                    shipment.getPickupAddress(),
                    null,
                    null,
                    "Shipment booking approved by logistics manager. Ready for assignment.",
                    "LOGISTICS_MANAGER"
            ));
        } else {
            shipment.setStatus(ShipmentStatus.REJECTED);
            String reason = StringUtils.hasText(request.rejectionReason()) ? request.rejectionReason().trim() : "Booking request rejected by manager";
            shipment.setRejectionReason(reason);

            trackingHistoryRepository.save(new TrackingHistory(
                    shipment,
                    ShipmentStatus.REJECTED,
                    shipment.getPickupAddress(),
                    null,
                    null,
                    "Booking rejected: " + reason,
                    "LOGISTICS_MANAGER"
            ));
        }

        Shipment updated = shipmentRepository.save(shipment);
        return ShipmentResponse.from(updated);
    }

    @Transactional(readOnly = true)
    public ShipmentResponse getShipmentById(Long id, Long authenticatedUserId, Role role) {
        Shipment shipment = shipmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with ID: " + id));

        if (role == Role.CUSTOMER) {
            Customer customer = customerRepository.findByUserId(authenticatedUserId).orElse(null);
            if (customer == null || !shipment.getCustomer().getId().equals(customer.getId())) {
                throw new BadRequestException("You are not authorized to view this shipment");
            }
        }

        return ShipmentResponse.from(shipment);
    }

    @Transactional(readOnly = true)
    public ShipmentResponse getShipmentByTrackingNumber(String trackingNumber) {
        Shipment shipment = shipmentRepository.findByTrackingNumberIgnoreCase(trackingNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with tracking number: " + trackingNumber));
        return ShipmentResponse.from(shipment);
    }

    @Transactional(readOnly = true)
    public PageResponse<ShipmentResponse> getShipments(
            String search,
            ShipmentStatus status,
            ShipmentType type,
            Long authenticatedUserId,
            Role role,
            Pageable pageable) {

        Specification<Shipment> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // If Customer, restrict only to their own shipments
            if (role == Role.CUSTOMER) {
                Customer customer = customerRepository.findByUserId(authenticatedUserId).orElse(null);
                if (customer == null) {
                    return cb.disjunction(); // No customer record = empty result
                }
                predicates.add(cb.equal(root.get("customer").get("id"), customer.getId()));
            }

            if (StringUtils.hasText(search)) {
                String pattern = "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("trackingNumber")), pattern),
                        cb.like(cb.lower(root.get("customer").get("customerName")), pattern),
                        cb.like(cb.lower(root.get("destinationAddress")), pattern)
                ));
            }

            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }

            if (type != null) {
                predicates.add(cb.equal(root.get("shipmentType"), type));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<ShipmentResponse> page = shipmentRepository.findAll(spec, pageable).map(ShipmentResponse::from);
        return PageResponse.from(page);
    }

    public BigDecimal estimateCost(ShipmentType type, Double weight) {
        return costCalculator.calculateCost(type, weight);
    }

    private String generateUniqueTrackingNumber() {
        String datePart = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String tracking;
        do {
            int code = random.nextInt(900000) + 100000;
            tracking = "FF-" + datePart + "-" + code;
        } while (shipmentRepository.existsByTrackingNumberIgnoreCase(tracking));
        return tracking;
    }
}
