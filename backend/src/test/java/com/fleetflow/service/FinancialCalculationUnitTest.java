package com.fleetflow.service;

import com.fleetflow.dto.VehicleUtilizationResponse;
import com.fleetflow.entity.ShipmentType;
import com.fleetflow.entity.VehicleStatus;
import com.fleetflow.repository.CustomerRepository;
import com.fleetflow.repository.DriverRepository;
import com.fleetflow.repository.ExpenseRepository;
import com.fleetflow.repository.InvoiceRepository;
import com.fleetflow.repository.MaintenanceRepository;
import com.fleetflow.repository.PaymentRepository;
import com.fleetflow.repository.ShipmentRepository;
import com.fleetflow.repository.VehicleRepository;
import com.fleetflow.repository.AssignmentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class FinancialCalculationUnitTest {

    private ShippingCostCalculator costCalculator;

    @Mock
    private VehicleRepository vehicleRepository;
    @Mock
    private DriverRepository driverRepository;
    @Mock
    private ShipmentRepository shipmentRepository;
    @Mock
    private CustomerRepository customerRepository;
    @Mock
    private MaintenanceRepository maintenanceRepository;
    @Mock
    private ExpenseRepository expenseRepository;
    @Mock
    private InvoiceRepository invoiceRepository;
    @Mock
    private PaymentRepository paymentRepository;
    @Mock
    private AssignmentRepository assignmentRepository;

    private AnalyticsService analyticsService;

    @BeforeEach
    void setUp() {
        costCalculator = new ShippingCostCalculator();
        analyticsService = new AnalyticsService(
                vehicleRepository,
                driverRepository,
                shipmentRepository,
                customerRepository,
                maintenanceRepository,
                expenseRepository,
                invoiceRepository,
                paymentRepository,
                assignmentRepository
        );
    }

    @Test
    @DisplayName("CALC-01: Standard freight tariff calculation produces correct non-zero cost")
    void testStandardShippingCost() {
        BigDecimal cost = costCalculator.calculateCost(ShipmentType.STANDARD, 100.0);
        assertThat(cost).isNotNull();
        assertThat(cost).isGreaterThan(BigDecimal.ZERO);
    }

    @Test
    @DisplayName("CALC-02: Express and Heavy Freight tariffs reflect premium rates over Standard")
    void testExpressAndHeavyCostSurcharges() {
        BigDecimal standardCost = costCalculator.calculateCost(ShipmentType.STANDARD, 250.0);
        BigDecimal expressCost = costCalculator.calculateCost(ShipmentType.EXPRESS, 250.0);
        BigDecimal freightCost = costCalculator.calculateCost(ShipmentType.HEAVY_FREIGHT, 250.0);

        assertThat(expressCost).isGreaterThan(standardCost);
        assertThat(freightCost).isGreaterThan(standardCost);
    }

    @Test
    @DisplayName("CALC-03: Zero or null cargo weight safely returns zero cost without exceptions")
    void testZeroWeightDefault() {
        BigDecimal costZero = costCalculator.calculateCost(ShipmentType.STANDARD, 0.0);
        BigDecimal costNull = costCalculator.calculateCost(ShipmentType.STANDARD, null);

        assertThat(costZero).isEqualByComparingTo(BigDecimal.ZERO);
        assertThat(costNull).isEqualByComparingTo(BigDecimal.ZERO);
    }

    @Test
    @DisplayName("CALC-04: Vehicle utilization rate returns 0.00% when no vehicles exist")
    void testUtilizationWithZeroVehicles() {
        when(vehicleRepository.count()).thenReturn(0L);
        when(vehicleRepository.countByStatus(VehicleStatus.ON_TRIP)).thenReturn(0L);
        when(vehicleRepository.countByStatus(VehicleStatus.AVAILABLE)).thenReturn(0L);
        when(vehicleRepository.countByStatus(VehicleStatus.MAINTENANCE)).thenReturn(0L);

        VehicleUtilizationResponse util = analyticsService.getVehicleUtilization();
        assertThat(util.totalVehicles()).isEqualTo(0);
        assertThat(util.utilizationRatePercent()).isEqualTo(BigDecimal.ZERO);
    }

    @Test
    @DisplayName("CALC-05: Vehicle utilization calculates exact percentage when active vehicles exist")
    void testUtilizationCalculation() {
        // 5 active out of 10 total = 50.00%
        when(vehicleRepository.count()).thenReturn(10L);
        when(vehicleRepository.countByStatus(VehicleStatus.ON_TRIP)).thenReturn(5L);
        when(vehicleRepository.countByStatus(VehicleStatus.AVAILABLE)).thenReturn(3L);
        when(vehicleRepository.countByStatus(VehicleStatus.MAINTENANCE)).thenReturn(2L);

        VehicleUtilizationResponse util = analyticsService.getVehicleUtilization();
        assertThat(util.totalVehicles()).isEqualTo(10);
        assertThat(util.activeVehicles()).isEqualTo(5);
        assertThat(util.utilizationRatePercent()).isEqualByComparingTo(new BigDecimal("50.00"));
    }
}
