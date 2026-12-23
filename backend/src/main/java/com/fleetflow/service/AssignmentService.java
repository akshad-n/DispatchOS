package com.fleetflow.service;

import com.fleetflow.dto.AssignmentRequest;
import com.fleetflow.dto.AssignmentResponse;
import com.fleetflow.dto.DriverResponse;
import com.fleetflow.dto.VehicleResponse;
import com.fleetflow.entity.Assignment;
import com.fleetflow.entity.AssignmentStatus;
import com.fleetflow.entity.Driver;
import com.fleetflow.entity.DriverAvailability;
import com.fleetflow.entity.Shipment;
import com.fleetflow.entity.ShipmentStatus;
import com.fleetflow.entity.TrackingHistory;
import com.fleetflow.entity.Vehicle;
import com.fleetflow.entity.VehicleStatus;
import com.fleetflow.exception.BadRequestException;
import com.fleetflow.exception.ResourceNotFoundException;
import com.fleetflow.repository.AssignmentRepository;
import com.fleetflow.repository.DriverRepository;
import com.fleetflow.repository.ShipmentRepository;
import com.fleetflow.repository.TrackingHistoryRepository;
import com.fleetflow.repository.VehicleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final ShipmentRepository shipmentRepository;
    private final DriverRepository driverRepository;
    private final VehicleRepository vehicleRepository;
    private final TrackingHistoryRepository trackingHistoryRepository;

    public AssignmentService(
            AssignmentRepository assignmentRepository,
            ShipmentRepository shipmentRepository,
            DriverRepository driverRepository,
            VehicleRepository vehicleRepository,
            TrackingHistoryRepository trackingHistoryRepository) {
        this.assignmentRepository = assignmentRepository;
        this.shipmentRepository = shipmentRepository;
        this.driverRepository = driverRepository;
        this.vehicleRepository = vehicleRepository;
        this.trackingHistoryRepository = trackingHistoryRepository;
    }

    @Transactional
    public AssignmentResponse assignShipment(Long shipmentId, AssignmentRequest request) {
        Shipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found with ID: " + shipmentId));

        if (shipment.getStatus() != ShipmentStatus.APPROVED && shipment.getStatus() != ShipmentStatus.ASSIGNED) {
            throw new BadRequestException("Shipment must be APPROVED or ASSIGNED before assigning resources. Current status: " + shipment.getStatus());
        }

        Driver driver = driverRepository.findById(request.driverId())
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with ID: " + request.driverId()));

        Vehicle vehicle = vehicleRepository.findById(request.vehicleId())
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with ID: " + request.vehicleId()));

        // 1. Business Rule: Driver Licence Expiry
        if (driver.getLicenceExpiry().isBefore(LocalDate.now())) {
            throw new BadRequestException("Cannot assign driver " + driver.getUser().getFullName() + ": driving licence has expired on " + driver.getLicenceExpiry());
        }

        // 2. Business Rule: Driver Availability
        if (driver.getAvailabilityStatus() != DriverAvailability.AVAILABLE) {
            throw new BadRequestException("Driver " + driver.getUser().getFullName() + " is currently " + driver.getAvailabilityStatus());
        }

        // 3. Business Rule: Vehicle Status (Must be AVAILABLE, not MAINTENANCE, INACTIVE or ON_TRIP)
        if (vehicle.getStatus() != VehicleStatus.AVAILABLE) {
            throw new BadRequestException("Vehicle " + vehicle.getRegistrationNumber() + " cannot be assigned because its status is " + vehicle.getStatus());
        }

        // 4. Business Rule: Vehicle Capacity must support shipment weight
        if (vehicle.getCapacity() < shipment.getWeight()) {
            throw new BadRequestException(String.format("Vehicle %s capacity (%.1f kg) is insufficient for shipment weight (%.1f kg)",
                    vehicle.getRegistrationNumber(), vehicle.getCapacity(), shipment.getWeight()));
        }

        // 5. Business Rule: Overlapping Active Assignments
        if (assignmentRepository.existsByDriverIdAndAssignmentStatus(driver.getId(), AssignmentStatus.ACTIVE)) {
            throw new BadRequestException("Driver " + driver.getUser().getFullName() + " already has an active delivery assignment");
        }
        if (assignmentRepository.existsByVehicleIdAndAssignmentStatus(vehicle.getId(), AssignmentStatus.ACTIVE)) {
            throw new BadRequestException("Vehicle " + vehicle.getRegistrationNumber() + " already has an active delivery assignment");
        }

        // 6. Handle Reassignment if previous assignment existed
        assignmentRepository.findByShipmentIdAndAssignmentStatus(shipmentId, AssignmentStatus.ACTIVE)
                .ifPresent(previousAssignment -> {
                    previousAssignment.setAssignmentStatus(AssignmentStatus.REASSIGNED);
                    // Release old resources
                    previousAssignment.getDriver().setAvailabilityStatus(DriverAvailability.AVAILABLE);
                    previousAssignment.getVehicle().setStatus(VehicleStatus.AVAILABLE);
                    driverRepository.save(previousAssignment.getDriver());
                    vehicleRepository.save(previousAssignment.getVehicle());
                    assignmentRepository.save(previousAssignment);
                });

        // 7. Create new active assignment
        Assignment assignment = new Assignment(shipment, driver, vehicle, request.remarks());
        Assignment saved = assignmentRepository.save(assignment);

        // 8. Update resource statuses & shipment state
        driver.setAvailabilityStatus(DriverAvailability.ON_DUTY);
        vehicle.setStatus(VehicleStatus.ON_TRIP);
        shipment.setStatus(ShipmentStatus.ASSIGNED);

        driverRepository.save(driver);
        vehicleRepository.save(vehicle);
        shipmentRepository.save(shipment);

        // Record tracking history
        String driverName = driver.getUser() != null ? driver.getUser().getFullName() : "Driver #" + driver.getId();
        trackingHistoryRepository.save(new TrackingHistory(
                shipment,
                ShipmentStatus.ASSIGNED,
                "Fleet Hub / Depot",
                null,
                null,
                "Assigned to driver " + driverName + " with vehicle " + vehicle.getRegistrationNumber()
                        + (request.remarks() != null && !request.remarks().isBlank() ? " (" + request.remarks().trim() + ")" : ""),
                "LOGISTICS_DISPATCHER"
        ));

        return AssignmentResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public AssignmentResponse getActiveAssignment(Long shipmentId) {
        Assignment assignment = assignmentRepository.findByShipmentIdAndAssignmentStatus(shipmentId, AssignmentStatus.ACTIVE)
                .orElse(null);
        return assignment != null ? AssignmentResponse.from(assignment) : null;
    }

    @Transactional(readOnly = true)
    public List<AssignmentResponse> getAssignmentHistory(Long shipmentId) {
        return assignmentRepository.findByShipmentIdOrderByAssignedAtDesc(shipmentId)
                .stream()
                .map(AssignmentResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<DriverResponse> getAvailableDrivers() {
        return driverRepository.findAll((root, query, cb) -> cb.and(
                cb.equal(root.get("availabilityStatus"), DriverAvailability.AVAILABLE),
                cb.greaterThanOrEqualTo(root.get("licenceExpiry"), LocalDate.now())
        )).stream().map(DriverResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<VehicleResponse> getAvailableVehicles(Double minCapacity) {
        return vehicleRepository.findAll((root, query, cb) -> {
            if (minCapacity != null && minCapacity > 0) {
                return cb.and(
                        cb.equal(root.get("status"), VehicleStatus.AVAILABLE),
                        cb.greaterThanOrEqualTo(root.get("capacity"), minCapacity)
                );
            }
            return cb.equal(root.get("status"), VehicleStatus.AVAILABLE);
        }).stream().map(VehicleResponse::from).toList();
    }
}
