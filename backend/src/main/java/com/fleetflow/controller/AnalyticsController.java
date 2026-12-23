package com.fleetflow.controller;

import com.fleetflow.dto.AnalyticsReportResponse;
import com.fleetflow.dto.ApiResponse;
import com.fleetflow.dto.DashboardStatsResponse;
import com.fleetflow.dto.DriverPerformanceResponse;
import com.fleetflow.dto.FinancialSummaryResponse;
import com.fleetflow.dto.VehicleUtilizationResponse;
import com.fleetflow.service.AnalyticsService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/analytics")
@PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'DRIVER', 'CUSTOMER')")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getDashboardStats() {
        DashboardStatsResponse stats = analyticsService.getDashboardStats();
        return ResponseEntity.ok(ApiResponse.ok("Dashboard statistics retrieved", stats));
    }

    @GetMapping("/financial")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse<FinancialSummaryResponse>> getFinancialSummary(
            @RequestParam(defaultValue = "30d") String timeRange,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        FinancialSummaryResponse summary = analyticsService.getFinancialSummary(timeRange, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.ok("Financial summary retrieved", summary));
    }

    @GetMapping("/utilization")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse<VehicleUtilizationResponse>> getVehicleUtilization() {
        VehicleUtilizationResponse utilization = analyticsService.getVehicleUtilization();
        return ResponseEntity.ok(ApiResponse.ok("Vehicle utilization retrieved", utilization));
    }

    @GetMapping("/driver-performance")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse<List<DriverPerformanceResponse>>> getDriverPerformance() {
        List<DriverPerformanceResponse> performance = analyticsService.getDriverPerformance();
        return ResponseEntity.ok(ApiResponse.ok("Driver performance retrieved", performance));
    }

    @GetMapping("/reports")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse<AnalyticsReportResponse>> getAnalyticsReport(
            @RequestParam(defaultValue = "30d") String timeRange,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        AnalyticsReportResponse report = analyticsService.getOperationalReport(timeRange, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.ok("Analytics report generated", report));
    }
}
