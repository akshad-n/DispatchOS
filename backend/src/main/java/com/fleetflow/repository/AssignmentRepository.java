package com.fleetflow.repository;

import com.fleetflow.entity.Assignment;
import com.fleetflow.entity.AssignmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {

    Optional<Assignment> findByShipmentIdAndAssignmentStatus(Long shipmentId, AssignmentStatus assignmentStatus);

    List<Assignment> findByShipmentIdOrderByAssignedAtDesc(Long shipmentId);

    List<Assignment> findByDriverIdAndAssignmentStatus(Long driverId, AssignmentStatus assignmentStatus);

    List<Assignment> findByDriverId(Long driverId);

    boolean existsByDriverIdAndAssignmentStatus(Long driverId, AssignmentStatus assignmentStatus);

    boolean existsByVehicleIdAndAssignmentStatus(Long vehicleId, AssignmentStatus assignmentStatus);
}
