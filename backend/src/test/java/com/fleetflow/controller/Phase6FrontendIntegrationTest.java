package com.fleetflow.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fleetflow.dto.CreateUserRequest;
import com.fleetflow.dto.ExpenseRequest;
import com.fleetflow.dto.MaintenanceRequest;
import com.fleetflow.entity.ExpenseCategory;
import com.fleetflow.entity.ExpenseStatus;
import com.fleetflow.entity.FuelType;
import com.fleetflow.entity.MaintenanceStatus;
import com.fleetflow.entity.Role;
import com.fleetflow.entity.User;
import com.fleetflow.entity.Vehicle;
import com.fleetflow.entity.VehicleStatus;
import com.fleetflow.entity.VehicleType;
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

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class Phase6FrontendIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    private String adminToken;
    private String customerToken;
    private Long vehicleId;

    @BeforeEach
    void setUp() {
        User admin = userRepository.findByEmailIgnoreCase("phase6-admin@fleetflow.local")
                .orElseGet(() -> userRepository.save(new User(
                        "Super Admin",
                        "phase6-admin@fleetflow.local",
                        passwordEncoder.encode("Pass@123"),
                        null,
                        Role.ADMIN,
                        true
                )));
        adminToken = jwtService.generateToken(new UserPrincipal(admin));

        User customer = userRepository.findByEmailIgnoreCase("phase6-cust@fleetflow.local")
                .orElseGet(() -> userRepository.save(new User(
                        "Alice Client",
                        "phase6-cust@fleetflow.local",
                        passwordEncoder.encode("Pass@123"),
                        null,
                        Role.CUSTOMER,
                        true
                )));
        customerToken = jwtService.generateToken(new UserPrincipal(customer));

        Vehicle vehicle = vehicleRepository.findByRegistrationNumberIgnoreCase("MAINT-V-01")
                .orElseGet(() -> vehicleRepository.save(new Vehicle(
                        "MAINT-V-01",
                        VehicleType.TRUCK,
                        "Volvo FH16",
                        8000.0,
                        FuelType.DIESEL,
                        LocalDate.now().plusYears(1),
                        LocalDate.now().minusMonths(6),
                        45000.0,
                        VehicleStatus.AVAILABLE
                )));
        vehicleId = vehicle.getId();
    }

    @Test
    @DisplayName("Admin User Management: List, Create and Toggle Status")
    void testAdminUserManagement() throws Exception {
        // 1. List users
        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content").isArray())
                .andExpect(jsonPath("$.data.totalElements", greaterThanOrEqualTo(1)));

        // 2. Create new user
        CreateUserRequest createReq = new CreateUserRequest(
                "Fleet Supervisor Mark",
                "supervisor.mark@fleetflow.local",
                "Pass@123",
                "+1-555-4422",
                Role.MANAGER,
                true
        );

        MvcResult result = mockMvc.perform(post("/api/admin/users")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.email", is("supervisor.mark@fleetflow.local")))
                .andExpect(jsonPath("$.data.role", is("MANAGER")))
                .andExpect(jsonPath("$.data.enabled", is(true)))
                .andReturn();

        Number newUserId = com.jayway.jsonpath.JsonPath.read(result.getResponse().getContentAsString(), "$.data.id");

        // 3. Toggle status to disabled
        mockMvc.perform(patch("/api/admin/users/" + newUserId.longValue() + "/toggle-status")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.enabled", is(false)));
    }

    @Test
    @DisplayName("Dashboard Telemetry & Analytics Reports")
    void testAnalyticsEndpoints() throws Exception {
        // 1. Dashboard statistics query
        mockMvc.perform(get("/api/analytics/dashboard")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalVehicles").isNumber())
                .andExpect(jsonPath("$.data.totalShipments").isNumber())
                .andExpect(jsonPath("$.data.shipmentsByStatus").isMap());

        // 2. Staff detailed analytics report
        mockMvc.perform(get("/api/analytics/reports")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalRevenue").isNumber())
                .andExpect(jsonPath("$.data.deliverySuccessRate").isNumber())
                .andExpect(jsonPath("$.data.monthlyThroughput").isArray());
    }

    @Test
    @DisplayName("Fleet Maintenance Scheduling and Status Progression")
    void testFleetMaintenanceWorkflow() throws Exception {
        MaintenanceRequest req = new MaintenanceRequest(
                vehicleId,
                "Oil & Brake Inspection",
                new BigDecimal("350.00"),
                LocalDate.now().plusDays(1),
                null,
                MaintenanceStatus.SCHEDULED,
                "Regular scheduled check",
                "Workshop Prime"
        );

        MvcResult result = mockMvc.perform(post("/api/maintenance")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.serviceType", is("Oil & Brake Inspection")))
                .andExpect(jsonPath("$.data.status", is("SCHEDULED")))
                .andReturn();

        Number maintId = com.jayway.jsonpath.JsonPath.read(result.getResponse().getContentAsString(), "$.data.id");

        // List maintenance
        mockMvc.perform(get("/api/maintenance")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content").isArray());
    }

    @Test
    @DisplayName("Operating Expenses: Logging and Manager Approval")
    void testExpensesWorkflow() throws Exception {
        ExpenseRequest req = new ExpenseRequest(
                vehicleId,
                null,
                ExpenseCategory.FUEL,
                new BigDecimal("125.50"),
                LocalDate.now(),
                "CORPORATE_CARD",
                "REC-9812",
                ExpenseStatus.PENDING,
                "50 gal diesel"
        );

        MvcResult result = mockMvc.perform(post("/api/expenses")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.category", is("FUEL")))
                .andExpect(jsonPath("$.data.status", is("PENDING")))
                .andReturn();

        Number expId = com.jayway.jsonpath.JsonPath.read(result.getResponse().getContentAsString(), "$.data.id");

        // Manager approves expense
        mockMvc.perform(patch("/api/expenses/" + expId.longValue() + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("status", "APPROVED"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status", is("APPROVED")));
    }
}
