package com.fleetflow.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fleetflow.dto.CustomerRequest;
import com.fleetflow.dto.DriverRequest;
import com.fleetflow.dto.VehicleRequest;
import com.fleetflow.entity.DriverAvailability;
import com.fleetflow.entity.FuelType;
import com.fleetflow.entity.Role;
import com.fleetflow.entity.User;
import com.fleetflow.entity.VehicleStatus;
import com.fleetflow.entity.VehicleType;
import com.fleetflow.repository.UserRepository;
import com.fleetflow.security.JwtService;
import com.fleetflow.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class VehicleDriverCustomerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    private String adminToken;
    private String managerToken;
    private String driverToken;

    @BeforeEach
    void setUp() {
        User admin = userRepository.findByEmailIgnoreCase("admin-test@fleetflow.local")
                .orElseGet(() -> userRepository.save(new User(
                        "Test Admin",
                        "admin-test@fleetflow.local",
                        passwordEncoder.encode("Pass@123"),
                        null,
                        Role.ADMIN,
                        true
                )));
        adminToken = jwtService.generateToken(new UserPrincipal(admin));

        User manager = userRepository.findByEmailIgnoreCase("manager-test@fleetflow.local")
                .orElseGet(() -> userRepository.save(new User(
                        "Test Manager",
                        "manager-test@fleetflow.local",
                        passwordEncoder.encode("Pass@123"),
                        null,
                        Role.MANAGER,
                        true
                )));
        managerToken = jwtService.generateToken(new UserPrincipal(manager));

        User driver = userRepository.findByEmailIgnoreCase("driver-test@fleetflow.local")
                .orElseGet(() -> userRepository.save(new User(
                        "Test Driver",
                        "driver-test@fleetflow.local",
                        passwordEncoder.encode("Pass@123"),
                        null,
                        Role.DRIVER,
                        true
                )));
        driverToken = jwtService.generateToken(new UserPrincipal(driver));
    }

    @Test
    void testVehicleManagementWorkflow() throws Exception {
        VehicleRequest vehicleReq = new VehicleRequest(
                "TRK-9001",
                VehicleType.TRUCK,
                "Volvo FH16",
                25000.0,
                FuelType.DIESEL,
                LocalDate.now().plusYears(1),
                LocalDate.now().minusMonths(6),
                15400.0,
                VehicleStatus.AVAILABLE
        );

        // 1. Create vehicle using Admin token
        mockMvc.perform(post("/api/vehicles")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(vehicleReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.registrationNumber").value("TRK-9001"));

        // 2. Query vehicles with search and filter using Driver token (Driver has read access)
        mockMvc.perform(get("/api/vehicles")
                        .header("Authorization", "Bearer " + driverToken)
                        .param("search", "TRK-9001")
                        .param("status", "AVAILABLE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].registrationNumber").value("TRK-9001"));

        // 3. Deactivate vehicle using Manager token
        mockMvc.perform(patch("/api/vehicles/1/deactivate")
                        .header("Authorization", "Bearer " + managerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("INACTIVE"));
    }

    @Test
    void testDriverManagementWorkflow() throws Exception {
        DriverRequest driverReq = new DriverRequest(
                null,
                "Alex Driver",
                "alex.driver@example.com",
                "Driver@Secure123",
                "+1-555-0777",
                "DL-882910-X",
                LocalDate.now().plusYears(3),
                5,
                "456 Logistic Blvd, NY",
                DriverAvailability.AVAILABLE
        );

        // 1. Register driver using Manager token
        mockMvc.perform(post("/api/drivers")
                        .header("Authorization", "Bearer " + managerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(driverReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.licenceNumber").value("DL-882910-X"));

        // 2. List drivers
        mockMvc.perform(get("/api/drivers")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("search", "Alex"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].fullName").value("Alex Driver"));
    }

    @Test
    void testCustomerManagementWorkflow() throws Exception {
        CustomerRequest customerReq = new CustomerRequest(
                null,
                "Global Freight Corp",
                "operations@globalfreight.com",
                "+1-555-4321",
                "789 Harbor Way, CA"
        );

        // 1. Create customer using Admin token
        mockMvc.perform(post("/api/customers")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(customerReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.customerName").value("Global Freight Corp"));

        // 2. Search customers using Manager token
        mockMvc.perform(get("/api/customers")
                        .header("Authorization", "Bearer " + managerToken)
                        .param("search", "globalfreight"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].email").value("operations@globalfreight.com"));
    }
}
