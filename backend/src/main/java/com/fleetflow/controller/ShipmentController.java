package com.fleetflow.controller;

import com.fleetflow.dto.ApiResponse;
import com.fleetflow.dto.ApprovalRequest;
import com.fleetflow.dto.PageResponse;
import com.fleetflow.dto.ShipmentBookingRequest;
import com.fleetflow.dto.ShipmentResponse;
import com.fleetflow.entity.ShipmentStatus;
import com.fleetflow.entity.ShipmentType;
import com.fleetflow.security.UserPrincipal;
import com.fleetflow.service.ShipmentService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/shipments")
public class ShipmentController {

    private final ShipmentService shipmentService;

    public ShipmentController(ShipmentService shipmentService) {
        this.shipmentService = shipmentService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse<ShipmentResponse>> bookShipment(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ShipmentBookingRequest request) {
        ShipmentResponse response = shipmentService.createBooking(request, principal.getId(), principal.getRole());
        return ResponseEntity.ok(ApiResponse.ok("Shipment booked successfully", response));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse<PageResponse<ShipmentResponse>>> getShipments(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) ShipmentStatus status,
            @RequestParam(required = false) ShipmentType type,
            @PageableDefault(sort = "bookingDate", direction = Sort.Direction.DESC, size = 10) Pageable pageable) {
        PageResponse<ShipmentResponse> page = shipmentService.getShipments(
                search, status, type, principal.getId(), principal.getRole(), pageable
        );
        return ResponseEntity.ok(ApiResponse.ok("Shipments retrieved successfully", page));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN', 'MANAGER', 'DRIVER')")
    public ResponseEntity<ApiResponse<ShipmentResponse>> getShipmentById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        ShipmentResponse response = shipmentService.getShipmentById(id, principal.getId(), principal.getRole());
        return ResponseEntity.ok(ApiResponse.ok("Shipment retrieved successfully", response));
    }

    @GetMapping("/tracking/{trackingNumber}")
    public ResponseEntity<ApiResponse<ShipmentResponse>> getShipmentByTrackingNumber(
            @PathVariable String trackingNumber) {
        ShipmentResponse response = shipmentService.getShipmentByTrackingNumber(trackingNumber);
        return ResponseEntity.ok(ApiResponse.ok("Shipment located", response));
    }

    @PatchMapping("/{id}/approval")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse<ShipmentResponse>> approveOrRejectShipment(
            @PathVariable Long id,
            @Valid @RequestBody ApprovalRequest request) {
        ShipmentResponse response = shipmentService.approveOrReject(id, request);
        String msg = Boolean.TRUE.equals(request.approved()) ? "Shipment booking approved" : "Shipment booking rejected";
        return ResponseEntity.ok(ApiResponse.ok(msg, response));
    }

    @GetMapping("/estimate-cost")
    public ResponseEntity<ApiResponse<Map<String, Object>>> estimateCost(
            @RequestParam ShipmentType type,
            @RequestParam Double weight) {
        BigDecimal cost = shipmentService.estimateCost(type, weight);
        return ResponseEntity.ok(ApiResponse.ok("Cost estimated", Map.of(
                "shipmentType", type,
                "weight", weight,
                "estimatedCost", cost
        )));
    }
}
