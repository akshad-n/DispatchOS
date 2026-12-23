package com.fleetflow.controller;

import com.fleetflow.dto.ApiResponse;
import com.fleetflow.security.UserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Endpoints verifying role-based access control for ADMIN, MANAGER, DRIVER, and CUSTOMER.
 */
@RestController
@RequestMapping("/api")
public class RoleVerificationController {

    @GetMapping("/admin/ping")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> adminPing(@AuthenticationPrincipal UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.ok("Admin access verified", Map.of(
                "role", user.getRole().name(),
                "email", user.getUsername()
        )));
    }

    @GetMapping("/manager/ping")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> managerPing(@AuthenticationPrincipal UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.ok("Manager access verified", Map.of(
                "role", user.getRole().name(),
                "email", user.getUsername()
        )));
    }

    @GetMapping("/driver/ping")
    @PreAuthorize("hasAnyRole('ADMIN', 'DRIVER')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> driverPing(@AuthenticationPrincipal UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.ok("Driver access verified", Map.of(
                "role", user.getRole().name(),
                "email", user.getUsername()
        )));
    }

    @GetMapping("/customer/ping")
    @PreAuthorize("hasAnyRole('ADMIN', 'CUSTOMER')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> customerPing(@AuthenticationPrincipal UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.ok("Customer access verified", Map.of(
                "role", user.getRole().name(),
                "email", user.getUsername()
        )));
    }
}
