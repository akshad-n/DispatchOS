package com.fleetflow.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fleetflow.entity.Role;
import com.fleetflow.entity.User;
import com.fleetflow.repository.UserRepository;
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

import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SecurityAuthorizationExceptionIntegrationTest {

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

    private String customerToken;
    private String driverToken;
    private String adminToken;

    @BeforeEach
    void setUp() {
        User customer = userRepository.findByEmailIgnoreCase("sec-test-cust@fleetflow.local")
                .orElseGet(() -> userRepository.save(new User(
                        "Test Customer",
                        "sec-test-cust@fleetflow.local",
                        passwordEncoder.encode("SecurePass@123"),
                        null,
                        Role.CUSTOMER,
                        true
                )));
        customerToken = jwtService.generateToken(new UserPrincipal(customer));

        User driver = userRepository.findByEmailIgnoreCase("sec-test-driver@fleetflow.local")
                .orElseGet(() -> userRepository.save(new User(
                        "Test Driver",
                        "sec-test-driver@fleetflow.local",
                        passwordEncoder.encode("SecurePass@123"),
                        null,
                        Role.DRIVER,
                        true
                )));
        driverToken = jwtService.generateToken(new UserPrincipal(driver));

        User admin = userRepository.findByEmailIgnoreCase("sec-test-admin@fleetflow.local")
                .orElseGet(() -> userRepository.save(new User(
                        "Test Admin",
                        "sec-test-admin@fleetflow.local",
                        passwordEncoder.encode("SecurePass@123"),
                        null,
                        Role.ADMIN,
                        true
                )));
        adminToken = jwtService.generateToken(new UserPrincipal(admin));
    }

    @Test
    @DisplayName("SEC-01: Unauthenticated request to protected endpoint returns 401 Unauthorized")
    void testUnauthenticatedAccessReturns401() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success", is(false)));
    }

    @Test
    @DisplayName("SEC-02: Customer accessing Admin-only endpoint returns 403 Forbidden")
    void testCustomerAccessingAdminEndpointReturns403() throws Exception {
        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success", is(false)));
    }

    @Test
    @DisplayName("SEC-03: Driver attempting to schedule maintenance returns 403 Forbidden")
    void testDriverSchedulingMaintenanceReturns403() throws Exception {
        String validBody = "{\"vehicleId\":1,\"serviceType\":\"Brake Inspection\",\"cost\":120.00,\"scheduledDate\":\"2026-12-01\"}";
        mockMvc.perform(post("/api/maintenance")
                        .header("Authorization", "Bearer " + driverToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validBody))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success", is(false)));
    }

    @Test
    @DisplayName("SEC-04: Request with malformed JSON body returns 400 Bad Request")
    void testMalformedJsonReturns400() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{invalid-json-body}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success", is(false)))
                .andExpect(jsonPath("$.message", notNullValue()));
    }

    @Test
    @DisplayName("SEC-05: Request violating DTO validation returns 400 with field errors")
    void testInputValidationViolationReturns400() throws Exception {
        // Missing required email and password fields
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"\",\"password\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success", is(false)))
                .andExpect(jsonPath("$.message", is("Validation failed")))
                .andExpect(jsonPath("$.data.email", notNullValue()))
                .andExpect(jsonPath("$.data.password", notNullValue()));
    }

    @Test
    @DisplayName("SEC-06: Request for nonexistent resource returns 404 Not Found")
    void testResourceNotFoundReturns404() throws Exception {
        mockMvc.perform(get("/api/vehicles/9999999")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success", is(false)));
    }
}
