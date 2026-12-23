package com.fleetflow.service;

import com.fleetflow.dto.DriverDeliveryResponse;
import com.fleetflow.dto.PublicTrackingResponse;
import com.fleetflow.dto.StatusUpdateRequest;
import com.fleetflow.dto.TrackingHistoryResponse;
import com.fleetflow.entity.Assignment;
import com.fleetflow.entity.AssignmentStatus;
import com.fleetflow.entity.Customer;
import com.fleetflow.entity.Driver;
import com.fleetflow.entity.DriverAvailability;
import com.fleetflow.entity.Role;
import com.fleetflow.entity.Shipment;
import com.fleetflow.entity.ShipmentStatus;
import com.fleetflow.entity.TrackingHistory;
import com.fleetflow.entity.VehicleStatus;
import com.fleetflow.exception.BadRequestException;
import com.fleetflow.exception.ResourceNotFoundException;
import com.fleetflow.repository.AssignmentRepository;
import com.fleetflow.repository.CustomerRepository;
import com.fleetflow.repository.DriverRepository;
import com.fleetflow.repository.ShipmentRepository;
import com.fleetflow.repository.TrackingHistoryRepository;
import com.fleetflow.repository.VehicleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.Instant;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class TrackingService {

    /**
     * Permitted state transitions in the FleetFlow logistics workflow:
     * BOOKED -> APPROVED -> ASSIGNED -> PICKED_UP -> IN_TRANSIT -> OUT_FOR_DELIVERY -> DELIVERED
     * with exception handling branches for FAILED_DELIVERY, RETURNED, and CANCELLED.
     */
    private static final Map<ShipmentStatus, Set<ShipmentStatus>> ALLOWED_TRANSITIONS = Map.ofEntries(
            Map.entry(ShipmentStatus.BOOKED, Set.of(ShipmentStatus.APPROVED, ShipmentStatus.REJECTED, ShipmentStatus.CANCELLED)),
            Map.entry(ShipmentStatus.APPROVED, Set.of(ShipmentStatus.ASSIGNED, ShipmentStatus.CANCELLED)),
            Map.entry(ShipmentStatus.ASSIGNED, Set.of(ShipmentStatus.PICKED_UP, ShipmentStatus.CANCELLED)),
            Map.entry(ShipmentStatus.PICKED_UP, Set.of(ShipmentStatus.IN_TRANSIT, ShipmentStatus.CANCELLED)),
            Map.entry(ShipmentStatus.IN_TRANSIT, Set.of(ShipmentStatus.OUT_FOR_DELIVERY, ShipmentStatus.FAILED_DELIVERY, ShipmentStatus.CANCELLED)),
            Map.entry(ShipmentStatus.OUT_FOR_DELIVERY, Set.of(ShipmentStatus.DELIVERED, ShipmentStatus.FAILED_DELIVERY, ShipmentStatus.RETURNED)),
            Map.entry(ShipmentStatus.FAILED_DELIVERY, Set.of(ShipmentStatus.OUT_FOR_DELIVERY, ShipmentStatus.RETURNED, ShipmentStatus.IN_TRANSIT)),
            Map.entry(ShipmentStatus.RETURNED, Collections.<ShipmentStatus>emptySet()),
            Map.entry(ShipmentStatus.DELIVERED, Collections.<ShipmentStatus>emptySet()),
            Map.entry(ShipmentStatus.REJECTED, Collections.<ShipmentStatus>emptySet()),
            Map.entry(ShipmentStatus.CANCELLED, Collections.<ShipmentStatus>emptySet())
    );

    private static final Set<ShipmentStatus> DRIVER_PERMITTED_STATUSES = Set.of(
            ShipmentStatus.PICKED_UP,
            ShipmentStatus.IN_TRANSIT,
            ShipmentStatus.OUT_FOR_DELIVERY,
            ShipmentStatus.DELIVERED,
            ShipmentStatus.FAILED_DELIVERY,
            ShipmentStatus.RETURNED
    );

    private final TrackingHistoryRepository trackingHistoryRepository;
    private final ShipmentRepository shipmentRepository;
    private final AssignmentRepository assignmentRepository;
    private final DriverRepository driverRepository;
    private final VehicleRepository vehicleRepository;
    private final CustomerRepository customerRepository;

    public TrackingService(
            TrackingHistoryRepository trackingHistoryRepository,
            ShipmentRepository shipmentRepository,
            AssignmentRepository assignmentRepository,
            DriverRepository driverRepository,
            VehicleRepository vehicleRepository,
            CustomerRepository customerRepository) {
        this.trackingHistoryRepository = trackingHistoryRepository;
        this.shipmentRepository = shipmentRepository;
        this.assignmentRepository = assignmentRepository;
        this.driverRepository = driverRepository;
        this.vehicleRepository = vehicleRepository;
        this.customerRepository = customerRepository;
    }

    @Transactional
    public TrackingHistoryResponse updateShipmentStatus(
            Long shipmentId,
            StatusUpdateRequest request,
            Long authenticatedUserId,
            String username,
            Role role) {

        Shipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with ID: " + shipmentId));

        ShipmentStatus currentStatus = shipment.getStatus();
        ShipmentStatus targetStatus = request.status();

        if (currentStatus == targetStatus) {
            throw new BadRequestException("Shipment is already in status: " + currentStatus);
        }

        if (isTerminalState(currentStatus)) {
            throw new BadRequestException(String.format("Shipment has reached terminal state %s and cannot transition to %s",
                    currentStatus, targetStatus));
        }

        Set<ShipmentStatus> allowed = ALLOWED_TRANSITIONS.getOrDefault(currentStatus, Collections.emptySet());
        if (!allowed.contains(targetStatus)) {
            throw new BadRequestException(String.format("Transition from %s to %s is not permitted by logistics workflow rules",
                    currentStatus, targetStatus));
        }

        // Validate actor authorization
        Assignment activeAssignment = assignmentRepository
                .findByShipmentIdAndAssignmentStatus(shipmentId, AssignmentStatus.ACTIVE)
                .orElse(null);

        if (role == Role.DRIVER) {
            if (!DRIVER_PERMITTED_STATUSES.contains(targetStatus)) {
                throw new BadRequestException("Drivers are not authorized to set status to " + targetStatus);
            }

            Driver driver = driverRepository.findByUserId(authenticatedUserId)
                    .orElseThrow(() -> new BadRequestException("No registered driver profile found for current user"));

            if (activeAssignment == null || !activeAssignment.getDriver().getId().equals(driver.getId())) {
                throw new BadRequestException("You are not assigned as the active driver for shipment #" + shipment.getTrackingNumber());
            }
        } else if (role == Role.CUSTOMER) {
            Customer customer = customerRepository.findByUserId(authenticatedUserId).orElse(null);
            if (customer == null || !shipment.getCustomer().getId().equals(customer.getId())) {
                throw new BadRequestException("You are not authorized to update this shipment");
            }
            if (targetStatus != ShipmentStatus.CANCELLED) {
                throw new BadRequestException("Customers can only cancel bookings before dispatch");
            }
        }

        // Process side effects on resources (Driver & Vehicle)
        if (targetStatus == ShipmentStatus.DELIVERED || targetStatus == ShipmentStatus.RETURNED) {
            if (activeAssignment != null) {
                activeAssignment.setAssignmentStatus(AssignmentStatus.COMPLETED);
                activeAssignment.getDriver().setAvailabilityStatus(DriverAvailability.AVAILABLE);
                activeAssignment.getVehicle().setStatus(VehicleStatus.AVAILABLE);

                driverRepository.save(activeAssignment.getDriver());
                vehicleRepository.save(activeAssignment.getVehicle());
                assignmentRepository.save(activeAssignment);
            }
        } else if (targetStatus == ShipmentStatus.CANCELLED) {
            if (activeAssignment != null) {
                activeAssignment.setAssignmentStatus(AssignmentStatus.CANCELLED);
                activeAssignment.getDriver().setAvailabilityStatus(DriverAvailability.AVAILABLE);
                activeAssignment.getVehicle().setStatus(VehicleStatus.AVAILABLE);

                driverRepository.save(activeAssignment.getDriver());
                vehicleRepository.save(activeAssignment.getVehicle());
                assignmentRepository.save(activeAssignment);
            }
        }

        // Apply default location and remarks if not provided
        String location = StringUtils.hasText(request.location())
                ? request.location().trim()
                : resolveDefaultLocation(targetStatus, shipment);

        String remarks = StringUtils.hasText(request.remarks())
                ? request.remarks().trim()
                : "Status transitioned from " + currentStatus + " to " + targetStatus;

        // Persist tracking history entry
        TrackingHistory history = new TrackingHistory(
                shipment,
                targetStatus,
                location,
                request.latitude(),
                request.longitude(),
                remarks,
                username
        );
        TrackingHistory savedHistory = trackingHistoryRepository.save(history);

        // Update shipment status
        shipment.setStatus(targetStatus);
        shipmentRepository.save(shipment);

        return TrackingHistoryResponse.from(savedHistory);
    }

    @Transactional
    public void recordHistory(Shipment shipment, ShipmentStatus status, String location,
                              Double lat, Double lng, String remarks, String updatedBy) {
        TrackingHistory history = new TrackingHistory(
                shipment,
                status,
                location != null ? location : "System Origin",
                lat,
                lng,
                remarks != null ? remarks : "Recorded " + status,
                updatedBy != null ? updatedBy : "SYSTEM"
        );
        trackingHistoryRepository.save(history);
    }

    @Transactional(readOnly = true)
    public List<TrackingHistoryResponse> getTrackingHistoryForShipment(
            Long shipmentId,
            Long authenticatedUserId,
            Role role) {

        Shipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with ID: " + shipmentId));

        if (role == Role.CUSTOMER) {
            Customer customer = customerRepository.findByUserId(authenticatedUserId).orElse(null);
            if (customer == null || !shipment.getCustomer().getId().equals(customer.getId())) {
                throw new BadRequestException("You are not authorized to view tracking for this shipment");
            }
        } else if (role == Role.DRIVER) {
            Driver driver = driverRepository.findByUserId(authenticatedUserId).orElse(null);
            boolean isAssigned = assignmentRepository.findByShipmentIdAndAssignmentStatus(shipmentId, AssignmentStatus.ACTIVE)
                    .map(a -> driver != null && a.getDriver().getId().equals(driver.getId()))
                    .orElse(false);
            if (!isAssigned && role != Role.ADMIN) {
                throw new BadRequestException("You are not assigned to this shipment");
            }
        }

        List<TrackingHistory> historyList = trackingHistoryRepository.findByShipmentIdOrderByUpdatedAtAsc(shipmentId);
        return historyList.stream().map(TrackingHistoryResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public PublicTrackingResponse getPublicTracking(String trackingNumber) {
        Shipment shipment = shipmentRepository.findByTrackingNumberIgnoreCase(trackingNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Shipment tracking number not found: " + trackingNumber));

        List<TrackingHistory> histories = trackingHistoryRepository
                .findByShipmentTrackingNumberIgnoreCaseOrderByUpdatedAtAsc(shipment.getTrackingNumber());

        return PublicTrackingResponse.from(shipment, histories);
    }

    @Transactional(readOnly = true)
    public List<DriverDeliveryResponse> getDeliveriesForDriver(Long authenticatedUserId, Role role) {
        Driver driver = driverRepository.findByUserId(authenticatedUserId)
                .orElseThrow(() -> new BadRequestException("No driver profile linked to current user account"));

        List<Assignment> activeAssignments = assignmentRepository
                .findByDriverIdAndAssignmentStatus(driver.getId(), AssignmentStatus.ACTIVE);

        return activeAssignments.stream()
                .map(DriverDeliveryResponse::from)
                .toList();
    }

    public boolean isTerminalState(ShipmentStatus status) {
        return status == ShipmentStatus.DELIVERED ||
                status == ShipmentStatus.RETURNED ||
                status == ShipmentStatus.CANCELLED ||
                status == ShipmentStatus.REJECTED;
    }

    private String resolveDefaultLocation(ShipmentStatus status, Shipment shipment) {
        return switch (status) {
            case PICKED_UP -> "Picked up from " + shipment.getPickupAddress();
            case IN_TRANSIT -> "In Transit along route to " + shipment.getDestinationAddress();
            case OUT_FOR_DELIVERY -> "Out for delivery in destination zone";
            case DELIVERED -> "Delivered at " + shipment.getDestinationAddress();
            case FAILED_DELIVERY -> "Failed attempt near " + shipment.getDestinationAddress();
            case RETURNED -> "Returned to hub / sender";
            case CANCELLED -> "Cancelled at depot";
            default -> "Dispatch Hub";
        };
    }
}
