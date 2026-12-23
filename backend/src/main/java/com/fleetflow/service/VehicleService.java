package com.fleetflow.service;

import com.fleetflow.dto.PageResponse;
import com.fleetflow.dto.VehicleRequest;
import com.fleetflow.dto.VehicleResponse;
import com.fleetflow.entity.Vehicle;
import com.fleetflow.entity.VehicleStatus;
import com.fleetflow.entity.VehicleType;
import com.fleetflow.exception.DuplicateResourceException;
import com.fleetflow.exception.ResourceNotFoundException;
import com.fleetflow.repository.VehicleRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

@Service
public class VehicleService {

    private final VehicleRepository vehicleRepository;

    public VehicleService(VehicleRepository vehicleRepository) {
        this.vehicleRepository = vehicleRepository;
    }

    @Transactional
    public VehicleResponse createVehicle(VehicleRequest request) {
        String regNum = request.registrationNumber().trim().toUpperCase();
        if (vehicleRepository.existsByRegistrationNumberIgnoreCase(regNum)) {
            throw new DuplicateResourceException("Vehicle with registration number " + regNum + " already exists");
        }

        Vehicle vehicle = new Vehicle(
                regNum,
                request.vehicleType(),
                request.model().trim(),
                request.capacity(),
                request.fuelType(),
                request.insuranceExpiry(),
                request.registrationDate(),
                request.odometerReading(),
                request.status() != null ? request.status() : VehicleStatus.AVAILABLE
        );

        Vehicle saved = vehicleRepository.save(vehicle);
        return VehicleResponse.from(saved);
    }

    @Transactional
    public VehicleResponse updateVehicle(Long id, VehicleRequest request) {
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with ID: " + id));

        String regNum = request.registrationNumber().trim().toUpperCase();
        if (vehicleRepository.existsByRegistrationNumberIgnoreCaseAndIdNot(regNum, id)) {
            throw new DuplicateResourceException("Another vehicle already has registration number: " + regNum);
        }

        vehicle.setRegistrationNumber(regNum);
        vehicle.setVehicleType(request.vehicleType());
        vehicle.setModel(request.model().trim());
        vehicle.setCapacity(request.capacity());
        vehicle.setFuelType(request.fuelType());
        vehicle.setInsuranceExpiry(request.insuranceExpiry());
        vehicle.setRegistrationDate(request.registrationDate());
        if (request.odometerReading() != null) {
            vehicle.setOdometerReading(request.odometerReading());
        }
        if (request.status() != null) {
            vehicle.setStatus(request.status());
        }

        Vehicle updated = vehicleRepository.save(vehicle);
        return VehicleResponse.from(updated);
    }

    @Transactional(readOnly = true)
    public VehicleResponse getVehicleById(Long id) {
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with ID: " + id));
        return VehicleResponse.from(vehicle);
    }

    @Transactional
    public VehicleResponse deactivateVehicle(Long id) {
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with ID: " + id));
        vehicle.setStatus(VehicleStatus.INACTIVE);
        return VehicleResponse.from(vehicleRepository.save(vehicle));
    }

    @Transactional
    public void deleteVehicle(Long id) {
        if (!vehicleRepository.existsById(id)) {
            throw new ResourceNotFoundException("Vehicle not found with ID: " + id);
        }
        vehicleRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public PageResponse<VehicleResponse> getVehicles(
            String search,
            VehicleType vehicleType,
            VehicleStatus status,
            Pageable pageable) {

        Specification<Vehicle> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (StringUtils.hasText(search)) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("registrationNumber")), pattern),
                        cb.like(cb.lower(root.get("model")), pattern)
                ));
            }

            if (vehicleType != null) {
                predicates.add(cb.equal(root.get("vehicleType"), vehicleType));
            }

            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<VehicleResponse> page = vehicleRepository.findAll(spec, pageable).map(VehicleResponse::from);
        return PageResponse.from(page);
    }
}
