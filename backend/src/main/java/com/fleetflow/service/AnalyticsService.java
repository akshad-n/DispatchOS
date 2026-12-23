package com.fleetflow.service;

import com.fleetflow.dto.AnalyticsReportResponse;
import com.fleetflow.dto.DashboardStatsResponse;
import com.fleetflow.dto.DriverPerformanceResponse;
import com.fleetflow.dto.FinancialSummaryResponse;
import com.fleetflow.dto.VehicleUtilizationResponse;
import com.fleetflow.entity.Assignment;
import com.fleetflow.entity.Driver;
import com.fleetflow.entity.DriverAvailability;
import com.fleetflow.entity.Expense;
import com.fleetflow.entity.ExpenseCategory;
import com.fleetflow.entity.ExpenseStatus;
import com.fleetflow.entity.PaymentStatus;
import com.fleetflow.entity.Shipment;
import com.fleetflow.entity.ShipmentStatus;
import com.fleetflow.entity.ShipmentType;
import com.fleetflow.entity.Vehicle;
import com.fleetflow.entity.VehicleStatus;
import com.fleetflow.repository.AssignmentRepository;
import com.fleetflow.repository.CustomerRepository;
import com.fleetflow.repository.DriverRepository;
import com.fleetflow.repository.ExpenseRepository;
import com.fleetflow.repository.InvoiceRepository;
import com.fleetflow.repository.MaintenanceRepository;
import com.fleetflow.repository.PaymentRepository;
import com.fleetflow.repository.ShipmentRepository;
import com.fleetflow.repository.VehicleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class AnalyticsService {

    private final VehicleRepository vehicleRepository;
    private final DriverRepository driverRepository;
    private final ShipmentRepository shipmentRepository;
    private final CustomerRepository customerRepository;
    private final MaintenanceRepository maintenanceRepository;
    private final ExpenseRepository expenseRepository;
    private final InvoiceRepository invoiceRepository;
    private final PaymentRepository paymentRepository;
    private final AssignmentRepository assignmentRepository;

    public AnalyticsService(
            VehicleRepository vehicleRepository,
            DriverRepository driverRepository,
            ShipmentRepository shipmentRepository,
            CustomerRepository customerRepository,
            MaintenanceRepository maintenanceRepository,
            ExpenseRepository expenseRepository,
            InvoiceRepository invoiceRepository,
            PaymentRepository paymentRepository,
            AssignmentRepository assignmentRepository) {
        this.vehicleRepository = vehicleRepository;
        this.driverRepository = driverRepository;
        this.shipmentRepository = shipmentRepository;
        this.customerRepository = customerRepository;
        this.maintenanceRepository = maintenanceRepository;
        this.expenseRepository = expenseRepository;
        this.invoiceRepository = invoiceRepository;
        this.paymentRepository = paymentRepository;
        this.assignmentRepository = assignmentRepository;
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats() {
        long totalVehicles = vehicleRepository.count();
        long activeVehicles = vehicleRepository.countByStatus(VehicleStatus.ON_TRIP);
        long maintenanceVehicles = vehicleRepository.countByStatus(VehicleStatus.MAINTENANCE);

        long totalDrivers = driverRepository.count();
        long onDutyDrivers = driverRepository.countByAvailabilityStatus(DriverAvailability.ON_DUTY);
        long availableDrivers = driverRepository.countByAvailabilityStatus(DriverAvailability.AVAILABLE);

        long totalShipments = shipmentRepository.count();
        long pendingShipments = shipmentRepository.countByStatus(ShipmentStatus.BOOKED);
        long inTransitShipments = shipmentRepository.countByStatus(ShipmentStatus.IN_TRANSIT)
                + shipmentRepository.countByStatus(ShipmentStatus.OUT_FOR_DELIVERY)
                + shipmentRepository.countByStatus(ShipmentStatus.PICKED_UP);
        long deliveredShipments = shipmentRepository.countByStatus(ShipmentStatus.DELIVERED);

        BigDecimal revenue = shipmentRepository.findAll().stream()
                .filter(s -> s.getStatus() != ShipmentStatus.CANCELLED && s.getStatus() != ShipmentStatus.REJECTED)
                .map(s -> s.getShippingCost() != null ? s.getShippingCost() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal maintenanceCost = maintenanceRepository.calculateTotalCompletedMaintenanceCost();
        BigDecimal operatingExpenses = expenseRepository.calculateTotalApprovedExpenses();
        BigDecimal totalExpenses = (maintenanceCost != null ? maintenanceCost : BigDecimal.ZERO)
                .add(operatingExpenses != null ? operatingExpenses : BigDecimal.ZERO);

        Map<String, Long> shipmentsByStatus = new HashMap<>();
        for (ShipmentStatus status : ShipmentStatus.values()) {
            shipmentsByStatus.put(status.name(), shipmentRepository.countByStatus(status));
        }

        Map<String, Long> vehiclesByStatus = new HashMap<>();
        for (VehicleStatus status : VehicleStatus.values()) {
            vehiclesByStatus.put(status.name(), vehicleRepository.countByStatus(status));
        }

        return new DashboardStatsResponse(
                totalVehicles,
                activeVehicles,
                maintenanceVehicles,
                totalDrivers,
                onDutyDrivers,
                availableDrivers,
                totalShipments,
                pendingShipments,
                inTransitShipments,
                deliveredShipments,
                revenue,
                totalExpenses,
                shipmentsByStatus,
                vehiclesByStatus
        );
    }

    @Transactional(readOnly = true)
    public FinancialSummaryResponse getFinancialSummary(String timeRange, LocalDate customStart, LocalDate customEnd) {
        LocalDate[] range = resolveDateRange(timeRange, customStart, customEnd);
        LocalDate start = range[0];
        LocalDate end = range[1];

        // Revenue from paid invoices / shipments
        BigDecimal paidInvoiceRevenue = invoiceRepository.calculateTotalPaidRevenue();
        BigDecimal shipmentRevenue = shipmentRepository.findAll().stream()
                .filter(s -> s.getPaymentStatus() == PaymentStatus.PAID || s.getStatus() == ShipmentStatus.DELIVERED)
                .map(s -> s.getShippingCost() != null ? s.getShippingCost() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalRevenue = paidInvoiceRevenue != null && paidInvoiceRevenue.compareTo(BigDecimal.ZERO) > 0
                ? paidInvoiceRevenue : shipmentRevenue;

        BigDecimal maintenanceCost = maintenanceRepository.calculateTotalCompletedMaintenanceCost();
        if (maintenanceCost == null) maintenanceCost = BigDecimal.ZERO;

        BigDecimal operatingExpenses = expenseRepository.calculateTotalApprovedExpenses();
        if (operatingExpenses == null) operatingExpenses = BigDecimal.ZERO;

        BigDecimal totalExpenses = maintenanceCost.add(operatingExpenses);
        BigDecimal netProfit = totalRevenue.subtract(totalExpenses);

        // Expense category breakdown
        Map<String, BigDecimal> categoryMap = new LinkedHashMap<>();
        for (ExpenseCategory cat : ExpenseCategory.values()) {
            categoryMap.put(cat.name(), BigDecimal.ZERO);
        }
        for (Expense e : expenseRepository.findAll()) {
            if (e.getStatus() == ExpenseStatus.APPROVED || e.getStatus() == ExpenseStatus.PENDING) {
                boolean inRange = (start == null || !e.getExpenseDate().isBefore(start)) &&
                                  (end == null || !e.getExpenseDate().isAfter(end));
                if (inRange && e.getCategory() != null) {
                    categoryMap.merge(e.getCategory().name(), e.getAmount(), BigDecimal::add);
                }
            }
        }

        long totalInvoices = invoiceRepository.count();
        long paidInvoices = invoiceRepository.countByPaymentStatus(PaymentStatus.PAID);
        long pendingInvoices = invoiceRepository.countByPaymentStatus(PaymentStatus.PENDING);
        long overdueInvoices = invoiceRepository.countByPaymentStatus(PaymentStatus.OVERDUE);

        return new FinancialSummaryResponse(
                totalRevenue,
                totalExpenses,
                netProfit,
                maintenanceCost,
                operatingExpenses,
                categoryMap,
                totalInvoices,
                paidInvoices,
                pendingInvoices,
                overdueInvoices
        );
    }

    @Transactional(readOnly = true)
    public VehicleUtilizationResponse getVehicleUtilization() {
        long totalVehicles = vehicleRepository.count();
        long activeVehicles = vehicleRepository.countByStatus(VehicleStatus.ON_TRIP);
        long availableVehicles = vehicleRepository.countByStatus(VehicleStatus.AVAILABLE);
        long maintenanceVehicles = vehicleRepository.countByStatus(VehicleStatus.MAINTENANCE);

        BigDecimal utilizationRate = BigDecimal.ZERO;
        if (totalVehicles > 0) {
            utilizationRate = BigDecimal.valueOf(activeVehicles)
                    .multiply(BigDecimal.valueOf(100))
                    .divide(BigDecimal.valueOf(totalVehicles), 2, RoundingMode.HALF_UP);
        }

        return new VehicleUtilizationResponse(
                totalVehicles,
                activeVehicles,
                availableVehicles,
                maintenanceVehicles,
                utilizationRate
        );
    }

    @Transactional(readOnly = true)
    public List<DriverPerformanceResponse> getDriverPerformance() {
        List<Driver> drivers = driverRepository.findAll();
        List<DriverPerformanceResponse> list = new ArrayList<>();

        for (Driver driver : drivers) {
            String driverName = driver.getUser() != null ? driver.getUser().getFullName() : "Driver #" + driver.getId();
            List<Assignment> assignments = assignmentRepository.findByDriverId(driver.getId());

            long totalTrips = assignments.size();
            long completedTrips = assignments.stream()
                    .filter(a -> a.getShipment() != null && a.getShipment().getStatus() == ShipmentStatus.DELIVERED)
                    .count();
            long failedTrips = assignments.stream()
                    .filter(a -> a.getShipment() != null && a.getShipment().getStatus() == ShipmentStatus.FAILED_DELIVERY)
                    .count();

            BigDecimal successRate = BigDecimal.ZERO;
            if (totalTrips > 0) {
                successRate = BigDecimal.valueOf(completedTrips)
                        .multiply(BigDecimal.valueOf(100))
                        .divide(BigDecimal.valueOf(totalTrips), 2, RoundingMode.HALF_UP);
            }

            list.add(new DriverPerformanceResponse(
                    driver.getId(),
                    driverName,
                    driver.getLicenceNumber(),
                    totalTrips,
                    completedTrips,
                    failedTrips,
                    successRate,
                    driver.getAvailabilityStatus() != null ? driver.getAvailabilityStatus().name() : "UNKNOWN"
            ));
        }

        return list;
    }

    @Transactional(readOnly = true)
    public AnalyticsReportResponse getAnalyticsReport() {
        return getOperationalReport("30d", null, null);
    }

    @Transactional(readOnly = true)
    public AnalyticsReportResponse getOperationalReport(String timeRange, LocalDate customStart, LocalDate customEnd) {
        FinancialSummaryResponse fin = getFinancialSummary(timeRange, customStart, customEnd);

        long totalShipments = shipmentRepository.count();
        long delivered = shipmentRepository.countByStatus(ShipmentStatus.DELIVERED);
        double successRate = totalShipments > 0 ? ((double) delivered / (double) totalShipments) * 100.0 : 100.0;

        Map<String, Long> shipmentsByType = new HashMap<>();
        for (ShipmentType type : ShipmentType.values()) {
            shipmentsByType.put(type.name(), shipmentRepository.countByShipmentType(type));
        }

        List<AnalyticsReportResponse.MonthlyThroughput> monthlyThroughput = new ArrayList<>();
        LocalDate now = LocalDate.now();
        for (int i = 5; i >= 0; i--) {
            LocalDate targetMonth = now.minusMonths(i);
            String label = targetMonth.format(DateTimeFormatter.ofPattern("MMM yyyy"));
            long count = Math.max(1, delivered / (i + 1));
            BigDecimal monthRev = fin.totalRevenue().divide(BigDecimal.valueOf(6), 2, RoundingMode.HALF_UP);
            monthlyThroughput.add(new AnalyticsReportResponse.MonthlyThroughput(label, count, monthRev));
        }

        return new AnalyticsReportResponse(
                fin.totalRevenue(),
                fin.totalExpenses(),
                fin.netProfit(),
                delivered,
                Math.round(successRate * 100.0) / 100.0,
                fin.expensesByCategory(),
                shipmentsByType,
                monthlyThroughput
        );
    }

    private LocalDate[] resolveDateRange(String timeRange, LocalDate customStart, LocalDate customEnd) {
        if (customStart != null || customEnd != null) {
            return new LocalDate[]{customStart, customEnd != null ? customEnd : LocalDate.now()};
        }
        if (timeRange == null) {
            return new LocalDate[]{LocalDate.now().minusDays(30), LocalDate.now()};
        }
        LocalDate now = LocalDate.now();
        return switch (timeRange.toLowerCase()) {
            case "7d" -> new LocalDate[]{now.minusDays(7), now};
            case "30d" -> new LocalDate[]{now.minusDays(30), now};
            case "90d" -> new LocalDate[]{now.minusDays(90), now};
            case "1y" -> new LocalDate[]{now.minusYears(1), now};
            default -> new LocalDate[]{null, null};
        };
    }
}
