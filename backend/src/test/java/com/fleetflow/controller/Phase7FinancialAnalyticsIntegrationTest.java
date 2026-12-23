package com.fleetflow.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fleetflow.dto.CreateInvoiceRequest;
import com.fleetflow.dto.ExpenseRequest;
import com.fleetflow.dto.MaintenanceRequest;
import com.fleetflow.dto.RecordPaymentRequest;
import com.fleetflow.entity.Customer;
import com.fleetflow.entity.ExpenseCategory;
import com.fleetflow.entity.FuelType;
import com.fleetflow.entity.MaintenanceStatus;
import com.fleetflow.entity.PaymentMethod;
import com.fleetflow.entity.PaymentStatus;
import com.fleetflow.entity.Role;
import com.fleetflow.entity.User;
import com.fleetflow.entity.Vehicle;
import com.fleetflow.entity.VehicleStatus;
import com.fleetflow.entity.VehicleType;
import com.fleetflow.repository.CustomerRepository;
import com.fleetflow.repository.UserRepository;
import com.fleetflow.repository.VehicleRepository;
import com.fleetflow.security.JwtService;
import com.fleetflow.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.notNullValue;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class Phase7FinancialAnalyticsIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    private String adminToken;
    private Long customerId;
    private Long vehicleId;

    @BeforeEach
    void setUp() {
        User admin = userRepository.findByEmailIgnoreCase("phase7-admin@fleetflow.local")
                .orElseGet(() -> userRepository.save(new User(
                        "Financial Admin",
                        "phase7-admin@fleetflow.local",
                        passwordEncoder.encode("SecurePass@123"),
                        null,
                        Role.ADMIN,
                        true
                )));
        adminToken = jwtService.generateToken(new UserPrincipal(admin));

        User customerUser = userRepository.findByEmailIgnoreCase("phase7-cust@fleetflow.local")
                .orElseGet(() -> userRepository.save(new User(
                        "Enterprise Client",
                        "phase7-cust@fleetflow.local",
                        passwordEncoder.encode("SecurePass@123"),
                        "+1-555-9000",
                        Role.CUSTOMER,
                        true
                )));

        Customer customer = customerRepository.findByUserId(customerUser.getId())
                .orElseGet(() -> customerRepository.save(new Customer(
                        customerUser,
                        "Acme Logistics Corp",
                        "billing@acme.local",
                        "+1-555-8888",
                        "450 Commerce Pkwy, Chicago, IL"
                )));
        customerId = customer.getId();

        Vehicle vehicle = vehicleRepository.findByRegistrationNumberIgnoreCase("P7-VEH-999")
                .orElseGet(() -> vehicleRepository.save(new Vehicle(
                        "P7-VEH-999",
                        VehicleType.TRAILER,
                        "Volvo FH16",
                        18000.0,
                        FuelType.DIESEL,
                        LocalDate.now().plusYears(2),
                        LocalDate.now().minusMonths(6),
                        45000.0,
                        VehicleStatus.AVAILABLE
                )));
        vehicleId = vehicle.getId();
    }

    @Test
    @DisplayName("P7-01: Create and retrieve official invoice with itemized charges")
    void testCreateAndGetInvoice() throws Exception {
        CreateInvoiceRequest req = new CreateInvoiceRequest(
                null,
                customerId,
                LocalDate.now(),
                LocalDate.now().plusDays(15),
                new BigDecimal("1200.00"),
                new BigDecimal("60.00"),
                PaymentStatus.PENDING,
                "Dedicated regional transport invoice"
        );

        MvcResult result = mockMvc.perform(post("/api/invoices")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.invoiceNumber", startsWith("INV-")))
                .andExpect(jsonPath("$.data.totalAmount", is(1260.00)))
                .andExpect(jsonPath("$.data.paymentStatus", is("PENDING")))
                .andReturn();

        Number invoiceId = com.jayway.jsonpath.JsonPath.read(result.getResponse().getContentAsString(), "$.data.id");

        mockMvc.perform(get("/api/invoices/" + invoiceId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id", is(invoiceId.intValue())))
                .andExpect(jsonPath("$.data.customerName", is("Acme Logistics Corp")));
    }

    @Test
    @DisplayName("P7-02: Generate and download binary PDF invoice stream")
    void testDownloadInvoicePdf() throws Exception {
        CreateInvoiceRequest req = new CreateInvoiceRequest(
                null,
                customerId,
                LocalDate.now(),
                LocalDate.now().plusDays(10),
                new BigDecimal("850.00"),
                new BigDecimal("42.50"),
                PaymentStatus.PENDING,
                "Express freight delivery invoice"
        );

        MvcResult result = mockMvc.perform(post("/api/invoices")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andReturn();

        Number invoiceId = com.jayway.jsonpath.JsonPath.read(result.getResponse().getContentAsString(), "$.data.id");

        MvcResult pdfResult = mockMvc.perform(get("/api/invoices/" + invoiceId + "/pdf")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_PDF))
                .andReturn();

        byte[] pdfBytes = pdfResult.getResponse().getContentAsByteArray();
        assertThat(pdfBytes).isNotEmpty();
        assertThat(pdfBytes.length).isGreaterThan(500);

        // Verify PDF Magic Bytes "%PDF-"
        String header = new String(pdfBytes, 0, 5);
        assertThat(header).isEqualTo("%PDF-");
    }

    @Test
    @DisplayName("P7-03: Record payment and verify invoice status transition to PAID")
    void testRecordPayment() throws Exception {
        CreateInvoiceRequest invReq = new CreateInvoiceRequest(
                null,
                customerId,
                LocalDate.now(),
                LocalDate.now().plusDays(7),
                new BigDecimal("500.00"),
                new BigDecimal("25.00"),
                PaymentStatus.PENDING,
                "Standard pallet courier"
        );

        MvcResult invResult = mockMvc.perform(post("/api/invoices")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invReq)))
                .andExpect(status().isOk())
                .andReturn();

        Number invoiceId = com.jayway.jsonpath.JsonPath.read(invResult.getResponse().getContentAsString(), "$.data.id");

        RecordPaymentRequest payReq = new RecordPaymentRequest(
                invoiceId.longValue(),
                null,
                new BigDecimal("525.00"),
                PaymentMethod.CREDIT_CARD,
                "Corporate card settlement via gateway"
        );

        mockMvc.perform(post("/api/payments")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.transactionReference", startsWith("TXN-")))
                .andExpect(jsonPath("$.data.status", is("SUCCESS")));

        // Verify invoice is now PAID
        mockMvc.perform(get("/api/invoices/" + invoiceId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.paymentStatus", is("PAID")));
    }

    @Test
    @DisplayName("P7-04: Maintenance with next_service_date and upcoming alert tracking")
    void testUpcomingMaintenanceAlerts() throws Exception {
        MaintenanceRequest req = new MaintenanceRequest(
                vehicleId,
                "Annual Safety & Brake Inspection",
                new BigDecimal("450.00"),
                LocalDate.now().plusDays(5),
                null,
                LocalDate.now().plusDays(20),
                MaintenanceStatus.SCHEDULED,
                "Scheduled safety check",
                "Full brake pad and hydraulic line check",
                "Metro Fleet Central"
        );

        mockMvc.perform(post("/api/maintenance")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.nextServiceDate", notNullValue()));

        mockMvc.perform(get("/api/maintenance/upcoming?daysAhead=30")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.length()", greaterThanOrEqualTo(1)));
    }

    @Test
    @DisplayName("P7-05: Expense management with category-wise breakdown")
    void testOperatingExpensesCategoryBreakdown() throws Exception {
        ExpenseRequest req = new ExpenseRequest(
                vehicleId,
                null,
                ExpenseCategory.FUEL,
                new BigDecimal("185.50"),
                LocalDate.now(),
                "CORPORATE_CARD",
                "REC-778899",
                null,
                "Highway Diesel Fill-up",
                "FUEL",
                "Midwest terminal fuel purchase"
        );

        mockMvc.perform(post("/api/expenses")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.category", is("FUEL")));

        mockMvc.perform(get("/api/expenses/by-category")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.FUEL", notNullValue()));
    }

    @Test
    @DisplayName("P7-06: Financial analytics, vehicle utilization, and driver metrics")
    void testFinancialAndFleetAnalytics() throws Exception {
        mockMvc.perform(get("/api/analytics/financial?timeRange=30d")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.totalRevenue", notNullValue()))
                .andExpect(jsonPath("$.data.totalExpenses", notNullValue()))
                .andExpect(jsonPath("$.data.netProfit", notNullValue()));

        mockMvc.perform(get("/api/analytics/utilization")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.totalVehicles", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.data.utilizationRatePercent", notNullValue()));

        mockMvc.perform(get("/api/analytics/driver-performance")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)));

        mockMvc.perform(get("/api/analytics/dashboard")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.totalVehicles", greaterThanOrEqualTo(1)));
    }
}
