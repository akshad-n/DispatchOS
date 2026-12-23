package com.fleetflow.controller;

import com.fleetflow.dto.ApiResponse;
import com.fleetflow.dto.PublicTrackingResponse;
import com.fleetflow.dto.StatusUpdateRequest;
import com.fleetflow.dto.TrackingHistoryResponse;
import com.fleetflow.security.UserPrincipal;
import com.fleetflow.service.TrackingService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/tracking")
public class TrackingController {

    private final TrackingService trackingService;

    public TrackingController(TrackingService trackingService) {
        this.trackingService = trackingService;
    }

    /**
     * Public tracking endpoint: returns sanitized tracking information and timeline
     * without exposing customer PII (phone, email, billing details).
     */
    @GetMapping("/{trackingNumber}")
    public ResponseEntity<ApiResponse<PublicTrackingResponse>> getPublicTracking(
            @PathVariable String trackingNumber) {
        PublicTrackingResponse response = trackingService.getPublicTracking(trackingNumber);
        return ResponseEntity.ok(ApiResponse.ok("Tracking information retrieved", response));
    }

    /**
     * Authenticated tracking history query for shipments.
     */
    @GetMapping("/shipments/{id}")
    public ResponseEntity<ApiResponse<List<TrackingHistoryResponse>>> getTrackingHistory(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        List<TrackingHistoryResponse> history = trackingService.getTrackingHistoryForShipment(
                id,
                principal.getId(),
                principal.getRole()
        );
        return ResponseEntity.ok(ApiResponse.ok("Tracking history retrieved", history));
    }

    /**
     * Update delivery status across permitted logistics workflow states.
     */
    @PutMapping("/shipments/{id}/status")
    public ResponseEntity<ApiResponse<TrackingHistoryResponse>> updateShipmentStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusUpdateRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        TrackingHistoryResponse response = trackingService.updateShipmentStatus(
                id,
                request,
                principal.getId(),
                principal.getUsername(),
                principal.getRole()
        );
        return ResponseEntity.ok(ApiResponse.ok("Shipment status updated to " + request.status(), response));
    }
}
