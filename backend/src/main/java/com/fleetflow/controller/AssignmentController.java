package com.fleetflow.controller;

import com.fleetflow.dto.ApiResponse;
import com.fleetflow.dto.AssignmentRequest;
import com.fleetflow.dto.AssignmentResponse;
import com.fleetflow.dto.DriverResponse;
import com.fleetflow.dto.VehicleResponse;
import com.fleetflow.service.AssignmentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/assignments")
public class AssignmentController {

    private final AssignmentService assignmentService;

    public AssignmentController(AssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    @PostMapping("/{shipmentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse<AssignmentResponse>> assignShipment(
            @PathVariable Long shipmentId,
            @Valid @RequestBody AssignmentRequest request) {
        AssignmentResponse response = assignmentService.assignShipment(shipmentId, request);
        return ResponseEntity.ok(ApiResponse.ok("Driver and vehicle assigned successfully", response));
    }

    @GetMapping("/{shipmentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'DRIVER', 'CUSTOMER')")
    public ResponseEntity<ApiResponse<AssignmentResponse>> getActiveAssignment(@PathVariable Long shipmentId) {
        AssignmentResponse response = assignmentService.getActiveAssignment(shipmentId);
        return ResponseEntity.ok(ApiResponse.ok("Active assignment retrieved", response));
    }

    @GetMapping("/{shipmentId}/history")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse<List<AssignmentResponse>>> getAssignmentHistory(@PathVariable Long shipmentId) {
        List<AssignmentResponse> history = assignmentService.getAssignmentHistory(shipmentId);
        return ResponseEntity.ok(ApiResponse.ok("Assignment history retrieved", history));
    }

    @GetMapping("/available-drivers")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse<List<DriverResponse>>> getAvailableDrivers() {
        List<DriverResponse> drivers = assignmentService.getAvailableDrivers();
        return ResponseEntity.ok(ApiResponse.ok("Available drivers retrieved", drivers));
    }

    @GetMapping("/available-vehicles")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse<List<VehicleResponse>>> getAvailableVehicles(
            @RequestParam(required = false) Double minCapacity) {
        List<VehicleResponse> vehicles = assignmentService.getAvailableVehicles(minCapacity);
        return ResponseEntity.ok(ApiResponse.ok("Available vehicles retrieved", vehicles));
    }
}
