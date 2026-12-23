package com.fleetflow.service;

import com.fleetflow.dto.MaintenanceRequest;
import com.fleetflow.dto.MaintenanceResponse;
import com.fleetflow.dto.PageResponse;
import com.fleetflow.entity.Maintenance;
import com.fleetflow.entity.MaintenanceStatus;
import com.fleetflow.entity.Vehicle;
import com.fleetflow.entity.VehicleStatus;
import com.fleetflow.exception.ResourceNotFoundException;
import com.fleetflow.repository.MaintenanceRepository;
import com.fleetflow.repository.VehicleRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class MaintenanceService {

    private final MaintenanceRepository maintenanceRepository;
    private final VehicleRepository vehicleRepository;

    public MaintenanceService(MaintenanceRepository maintenanceRepository, VehicleRepository vehicleRepository) {
        this.maintenanceRepository = maintenanceRepository;
        this.vehicleRepository = vehicleRepository;
    }

    @Transactional
    public MaintenanceResponse scheduleMaintenance(MaintenanceRequest request) {
        Vehicle vehicle = vehicleRepository.findById(request.vehicleId())
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with ID: " + request.vehicleId()));

        Maintenance maintenance = new Maintenance(
                vehicle,
                request.serviceType().trim(),
                request.cost(),
                request.scheduledDate(),
                request.status() != null ? request.status() : MaintenanceStatus.SCHEDULED,
                request.notes(),
                request.performedBy()
        );

        if (request.nextServiceDate() != null) {
            maintenance.setNextServiceDate(request.nextServiceDate());
        } else {
            maintenance.setNextServiceDate(request.scheduledDate().plusMonths(3));
        }

        if (request.description() != null && !request.description().isBlank()) {
            maintenance.setDescription(request.description().trim());
        } else {
            maintenance.setDescription(request.serviceType().trim());
        }

        if (maintenance.getStatus() == MaintenanceStatus.IN_PROGRESS) {
            vehicle.setStatus(VehicleStatus.MAINTENANCE);
            vehicleRepository.save(vehicle);
        }

        Maintenance saved = maintenanceRepository.save(maintenance);
        return MaintenanceResponse.from(saved);
    }

    @Transactional
    public MaintenanceResponse updateMaintenance(Long id, MaintenanceRequest request) {
        Maintenance maintenance = maintenanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Maintenance record not found with ID: " + id));

        Vehicle vehicle = vehicleRepository.findById(request.vehicleId())
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with ID: " + request.vehicleId()));

        maintenance.setVehicle(vehicle);
        maintenance.setServiceType(request.serviceType().trim());
        if (request.cost() != null) maintenance.setCost(request.cost());
        maintenance.setScheduledDate(request.scheduledDate());
        if (request.completedDate() != null) maintenance.setCompletedDate(request.completedDate());
        if (request.nextServiceDate() != null) maintenance.setNextServiceDate(request.nextServiceDate());
        if (request.description() != null) maintenance.setDescription(request.description());
        if (request.status() != null) maintenance.setStatus(request.status());
        maintenance.setNotes(request.notes());
        maintenance.setPerformedBy(request.performedBy());

        // Update vehicle status based on maintenance progression
        if (maintenance.getStatus() == MaintenanceStatus.IN_PROGRESS) {
            vehicle.setStatus(VehicleStatus.MAINTENANCE);
            vehicleRepository.save(vehicle);
        } else if (maintenance.getStatus() == MaintenanceStatus.COMPLETED || maintenance.getStatus() == MaintenanceStatus.CANCELLED) {
            if (vehicle.getStatus() == VehicleStatus.MAINTENANCE) {
                vehicle.setStatus(VehicleStatus.AVAILABLE);
                vehicleRepository.save(vehicle);
            }
        }

        Maintenance updated = maintenanceRepository.save(maintenance);
        return MaintenanceResponse.from(updated);
    }

    @Transactional(readOnly = true)
    public MaintenanceResponse getMaintenanceById(Long id) {
        Maintenance maintenance = maintenanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Maintenance record not found with ID: " + id));
        return MaintenanceResponse.from(maintenance);
    }

    @Transactional(readOnly = true)
    public PageResponse<MaintenanceResponse> getMaintenanceRecords(Long vehicleId, MaintenanceStatus status, Pageable pageable) {
        Specification<Maintenance> spec = (root, query, cb) -> {
            var predicate = cb.conjunction();
            if (vehicleId != null) {
                predicate = cb.and(predicate, cb.equal(root.get("vehicle").get("id"), vehicleId));
            }
            if (status != null) {
                predicate = cb.and(predicate, cb.equal(root.get("status"), status));
            }
            return predicate;
        };

        Page<MaintenanceResponse> page = maintenanceRepository.findAll(spec, pageable).map(MaintenanceResponse::from);
        return PageResponse.from(page);
    }

    @Transactional(readOnly = true)
    public List<MaintenanceResponse> getUpcomingMaintenance(int daysAhead) {
        LocalDate today = LocalDate.now();
        LocalDate cutoff = today.plusDays(daysAhead > 0 ? daysAhead : 30);

        Specification<Maintenance> spec = (root, query, cb) -> cb.or(
                cb.and(
                        cb.equal(root.get("status"), MaintenanceStatus.SCHEDULED),
                        cb.lessThanOrEqualTo(root.get("scheduledDate"), cutoff)
                ),
                cb.and(
                        cb.isNotNull(root.get("nextServiceDate")),
                        cb.lessThanOrEqualTo(root.get("nextServiceDate"), cutoff),
                        cb.greaterThanOrEqualTo(root.get("nextServiceDate"), today)
                )
        );

        return maintenanceRepository.findAll(spec).stream().map(MaintenanceResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<MaintenanceResponse> getVehicleMaintenanceHistory(Long vehicleId) {
        return maintenanceRepository.findByVehicleIdOrderByScheduledDateDesc(vehicleId)
                .stream().map(MaintenanceResponse::from).toList();
    }

    @Transactional
    public void deleteMaintenance(Long id) {
        if (!maintenanceRepository.existsById(id)) {
            throw new ResourceNotFoundException("Maintenance record not found with ID: " + id);
        }
        maintenanceRepository.deleteById(id);
    }
}
