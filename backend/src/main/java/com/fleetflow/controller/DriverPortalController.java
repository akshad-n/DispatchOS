package com.fleetflow.controller;

import com.fleetflow.dto.ApiResponse;
import com.fleetflow.dto.DriverDeliveryResponse;
import com.fleetflow.dto.StatusUpdateRequest;
import com.fleetflow.dto.TrackingHistoryResponse;
import com.fleetflow.security.UserPrincipal;
import com.fleetflow.service.TrackingService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/driver")
@PreAuthorize("hasAnyRole('DRIVER', 'ADMIN')")
public class DriverPortalController {

    private final TrackingService trackingService;

    public DriverPortalController(TrackingService trackingService) {
        this.trackingService = trackingService;
    }

    /**
     * Get active deliveries assigned to the currently authenticated driver.
     */
    @GetMapping("/deliveries")
    public ResponseEntity<ApiResponse<List<DriverDeliveryResponse>>> getAssignedDeliveries(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<DriverDeliveryResponse> deliveries = trackingService.getDeliveriesForDriver(
                principal.getId(),
                principal.getRole()
        );
        return ResponseEntity.ok(ApiResponse.ok("Active driver deliveries retrieved", deliveries));
    }

    /**
     * Driver status update (PICKED_UP, IN_TRANSIT, OUT_FOR_DELIVERY, DELIVERED, FAILED_DELIVERY, RETURNED).
     */
    @PutMapping("/deliveries/{shipmentId}/status")
    public ResponseEntity<ApiResponse<TrackingHistoryResponse>> updateDeliveryStatus(
            @PathVariable Long shipmentId,
            @Valid @RequestBody StatusUpdateRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        TrackingHistoryResponse response = trackingService.updateShipmentStatus(
                shipmentId,
                request,
                principal.getId(),
                principal.getUsername(),
                principal.getRole()
        );
        return ResponseEntity.ok(ApiResponse.ok("Delivery status updated to " + request.status(), response));
    }
}
