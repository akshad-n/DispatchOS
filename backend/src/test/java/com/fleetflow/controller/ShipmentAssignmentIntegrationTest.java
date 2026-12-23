package com.fleetflow.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fleetflow.dto.ApprovalRequest;
import com.fleetflow.dto.AssignmentRequest;
import com.fleetflow.dto.CustomerRequest;
import com.fleetflow.dto.DriverRequest;
import com.fleetflow.dto.ShipmentBookingRequest;
import com.fleetflow.dto.VehicleRequest;
import com.fleetflow.entity.DriverAvailability;
import com.fleetflow.entity.FuelType;
import com.fleetflow.entity.Role;
import com.fleetflow.entity.ShipmentType;
import com.fleetflow.entity.User;
import com.fleetflow.entity.VehicleStatus;
import com.fleetflow.entity.VehicleType;
import com.fleetflow.repository.CustomerRepository;
import com.fleetflow.repository.DriverRepository;
import com.fleetflow.repository.UserRepository;
import com.fleetflow.repository.VehicleRepository;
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
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ShipmentAssignmentIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    private String adminToken;
    private String customerToken;
    private Long customerId;
    private Long vehicleId;
    private Long driverId;

    @BeforeEach
    void setUp() throws Exception {
        User admin = userRepository.findByEmailIgnoreCase("dispatch-admin@fleetflow.local")
                .orElseGet(() -> userRepository.save(new User(
                        "Dispatch Admin",
                        "dispatch-admin@fleetflow.local",
                        passwordEncoder.encode("Pass@123"),
                        null,
                        Role.ADMIN,
                        true
                )));
        adminToken = jwtService.generateToken(new UserPrincipal(admin));

        User customerUser = userRepository.findByEmailIgnoreCase("client@fleetflow.local")
                .orElseGet(() -> userRepository.save(new User(
                        "Acme Client",
                        "client@fleetflow.local",
                        passwordEncoder.encode("Pass@123"),
                        "+1-555-1234",
                        Role.CUSTOMER,
                        true
                )));
        customerToken = jwtService.generateToken(new UserPrincipal(customerUser));

        var customer = customerRepository.findByUserId(customerUser.getId())
                .orElseGet(() -> customerRepository.save(new com.fleetflow.entity.Customer(
                        customerUser,
                        customerUser.getFullName(),
                        customerUser.getEmail(),
                        customerUser.getPhone(),
                        "100 Industrial Parkway, Chicago, IL"
                )));
        customerId = customer.getId();

        // Ensure a test vehicle with 5000kg capacity
        var vehicle = vehicleRepository.findByRegistrationNumberIgnoreCase("DISP-5001")
                .orElseGet(() -> vehicleRepository.save(new com.fleetflow.entity.Vehicle(
                        "DISP-5001",
                        VehicleType.TRUCK,
                        "Mack Anthem",
                        5000.0,
                        FuelType.DIESEL,
                        LocalDate.now().plusYears(1),
                        LocalDate.now().minusMonths(3),
                        5000.0,
                        VehicleStatus.AVAILABLE
                )));
        vehicleId = vehicle.getId();

        // Ensure a test driver with valid licence
        User driverUser = userRepository.findByEmailIgnoreCase("driver-mark@fleetflow.local")
                .orElseGet(() -> userRepository.save(new User(
                        "Mark Driver",
                        "driver-mark@fleetflow.local",
                        passwordEncoder.encode("Pass@123"),
                        "+1-555-8881",
                        Role.DRIVER,
                        true
                )));
        var driver = driverRepository.findByUserId(driverUser.getId())
                .orElseGet(() -> driverRepository.save(new com.fleetflow.entity.Driver(
                        driverUser,
                        "DL-MARK-001",
                        LocalDate.now().plusYears(2),
                        4,
                        "321 Freight St",
                        DriverAvailability.AVAILABLE
                )));
        driverId = driver.getId();
    }

    @Test
    void testShipmentBookingApprovalAndAssignmentWorkflow() throws Exception {
        // 1. Customer books a shipment
        ShipmentBookingRequest bookingReq = new ShipmentBookingRequest(
                customerId,
                "Warehouse 4, Chicago, IL",
                "Distribution Center 2, Dallas, TX",
                "2 Pallets of Electronics Parts",
                1200.0,
                ShipmentType.EXPRESS,
                LocalDate.now().plusDays(2)
        );

        MvcResult bookResult = mockMvc.perform(post("/api/shipments")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(bookingReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("BOOKED"))
                .andExpect(jsonPath("$.data.trackingNumber").isString())
                .andExpect(jsonPath("$.data.shippingCost").isNumber())
                .andReturn();

        Long shipmentId = objectMapper.readTree(bookResult.getResponse().getContentAsString())
                .path("data").path("id").asLong();
        String trackingNum = objectMapper.readTree(bookResult.getResponse().getContentAsString())
                .path("data").path("trackingNumber").asText();

        // 2. Public tracking endpoint can locate the shipment without login
        mockMvc.perform(get("/api/shipments/tracking/" + trackingNum))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.trackingNumber").value(trackingNum));

        // 3. Manager/Admin approves the booking
        mockMvc.perform(patch("/api/shipments/" + shipmentId + "/approval")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new ApprovalRequest(true, null))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("APPROVED"));

        // 4. Assign driver & vehicle to the approved shipment
        AssignmentRequest assignReq = new AssignmentRequest(
                driverId,
                vehicleId,
                "Fragile loading instructions"
        );

        mockMvc.perform(post("/api/assignments/" + shipmentId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(assignReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.assignmentStatus").value("ACTIVE"))
                .andExpect(jsonPath("$.data.driverName").value("Mark Driver"))
                .andExpect(jsonPath("$.data.vehicleRegistrationNumber").value("DISP-5001"));

        // 5. Verify double assignment is prevented (driver & vehicle are now busy)
        mockMvc.perform(post("/api/assignments/" + shipmentId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(assignReq)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }
}
