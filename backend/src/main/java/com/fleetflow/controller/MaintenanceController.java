package com.fleetflow.controller;

import com.fleetflow.dto.ApiResponse;
import com.fleetflow.dto.MaintenanceRequest;
import com.fleetflow.dto.MaintenanceResponse;
import com.fleetflow.dto.PageResponse;
import com.fleetflow.entity.MaintenanceStatus;
import com.fleetflow.service.MaintenanceService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/maintenance")
@PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
public class MaintenanceController {

    private final MaintenanceService maintenanceService;

    public MaintenanceController(MaintenanceService maintenanceService) {
        this.maintenanceService = maintenanceService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<MaintenanceResponse>> scheduleMaintenance(
            @Valid @RequestBody MaintenanceRequest request) {
        MaintenanceResponse response = maintenanceService.scheduleMaintenance(request);
        return ResponseEntity.ok(ApiResponse.ok("Maintenance scheduled successfully", response));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<MaintenanceResponse>> updateMaintenance(
            @PathVariable Long id,
            @Valid @RequestBody MaintenanceRequest request) {
        MaintenanceResponse response = maintenanceService.updateMaintenance(id, request);
        return ResponseEntity.ok(ApiResponse.ok("Maintenance updated successfully", response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MaintenanceResponse>> getMaintenanceById(@PathVariable Long id) {
        MaintenanceResponse response = maintenanceService.getMaintenanceById(id);
        return ResponseEntity.ok(ApiResponse.ok("Maintenance details retrieved", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<MaintenanceResponse>>> getMaintenanceRecords(
            @RequestParam(required = false) Long vehicleId,
            @RequestParam(required = false) MaintenanceStatus status,
            @PageableDefault(sort = "scheduledDate", direction = Sort.Direction.DESC, size = 10) Pageable pageable) {
        PageResponse<MaintenanceResponse> page = maintenanceService.getMaintenanceRecords(vehicleId, status, pageable);
        return ResponseEntity.ok(ApiResponse.ok("Maintenance records retrieved", page));
    }

    @GetMapping("/upcoming")
    public ResponseEntity<ApiResponse<List<MaintenanceResponse>>> getUpcomingMaintenance(
            @RequestParam(defaultValue = "30") int daysAhead) {
        List<MaintenanceResponse> upcoming = maintenanceService.getUpcomingMaintenance(daysAhead);
        return ResponseEntity.ok(ApiResponse.ok("Upcoming maintenance alerts retrieved", upcoming));
    }

    @GetMapping("/vehicles/{vehicleId}")
    public ResponseEntity<ApiResponse<List<MaintenanceResponse>>> getVehicleMaintenance(
            @PathVariable Long vehicleId) {
        List<MaintenanceResponse> history = maintenanceService.getVehicleMaintenanceHistory(vehicleId);
        return ResponseEntity.ok(ApiResponse.ok("Vehicle maintenance history retrieved", history));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteMaintenance(@PathVariable Long id) {
        maintenanceService.deleteMaintenance(id);
        return ResponseEntity.ok(ApiResponse.ok("Maintenance record deleted", null));
    }
}
