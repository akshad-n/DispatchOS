package com.fleetflow.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fleetflow.dto.ApprovalRequest;
import com.fleetflow.dto.AssignmentRequest;
import com.fleetflow.dto.ShipmentBookingRequest;
import com.fleetflow.dto.StatusUpdateRequest;
import com.fleetflow.entity.Customer;
import com.fleetflow.entity.Driver;
import com.fleetflow.entity.DriverAvailability;
import com.fleetflow.entity.FuelType;
import com.fleetflow.entity.Role;
import com.fleetflow.entity.ShipmentStatus;
import com.fleetflow.entity.ShipmentType;
import com.fleetflow.entity.User;
import com.fleetflow.entity.Vehicle;
import com.fleetflow.entity.VehicleStatus;
import com.fleetflow.entity.VehicleType;
import com.fleetflow.repository.CustomerRepository;
import com.fleetflow.repository.DriverRepository;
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

import java.time.LocalDate;

import static org.hamcrest.Matchers.emptyOrNullString;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TrackingDeliveryIntegrationTest {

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
    private String driverToken;
    private String unassignedDriverToken;
    private String customerToken;

    private Long customerId;
    private Long vehicleId;
    private Long driverId;

    @BeforeEach
    void setUp() {
        // Admin
        User admin = userRepository.findByEmailIgnoreCase("dispatch-chief@fleetflow.local")
                .orElseGet(() -> userRepository.save(new User(
                        "Chief Dispatcher",
                        "dispatch-chief@fleetflow.local",
                        passwordEncoder.encode("Pass@123"),
                        null,
                        Role.ADMIN,
                        true
                )));
        adminToken = jwtService.generateToken(new UserPrincipal(admin));

        // Assigned Driver
        User driverUser = userRepository.findByEmailIgnoreCase("assigned-driver@fleetflow.local")
                .orElseGet(() -> userRepository.save(new User(
                        "Assigned Driver John",
                        "assigned-driver@fleetflow.local",
                        passwordEncoder.encode("Pass@123"),
                        "+1-555-8888",
                        Role.DRIVER,
                        true
                )));
        driverToken = jwtService.generateToken(new UserPrincipal(driverUser));

        Driver driver = driverRepository.findByUserId(driverUser.getId())
                .orElseGet(() -> driverRepository.save(new Driver(
                        driverUser,
                        "DL-TRACK-9999",
                        LocalDate.now().plusYears(2),
                        6,
                        "742 Evergreen Terrace, Springfield",
                        DriverAvailability.AVAILABLE
                )));
        driver.setAvailabilityStatus(DriverAvailability.AVAILABLE);
        driverRepository.save(driver);
        driverId = driver.getId();

        // Unassigned Driver
        User unassignedDriverUser = userRepository.findByEmailIgnoreCase("other-driver@fleetflow.local")
                .orElseGet(() -> userRepository.save(new User(
                        "Other Driver Bob",
                        "other-driver@fleetflow.local",
                        passwordEncoder.encode("Pass@123"),
                        "+1-555-9999",
                        Role.DRIVER,
                        true
                )));
        unassignedDriverToken = jwtService.generateToken(new UserPrincipal(unassignedDriverUser));

        Driver otherDriver = driverRepository.findByUserId(unassignedDriverUser.getId())
                .orElseGet(() -> driverRepository.save(new Driver(
                        unassignedDriverUser,
                        "DL-OTHER-1111",
                        LocalDate.now().plusYears(1),
                        3,
                        "123 Fake Street",
                        DriverAvailability.AVAILABLE
                )));
        otherDriver.setAvailabilityStatus(DriverAvailability.AVAILABLE);
        driverRepository.save(otherDriver);

        // Customer
        User customerUser = userRepository.findByEmailIgnoreCase("track-customer@fleetflow.local")
                .orElseGet(() -> userRepository.save(new User(
                        "Alice Tracker",
                        "track-customer@fleetflow.local",
                        passwordEncoder.encode("Pass@123"),
                        "+1-555-4321",
                        Role.CUSTOMER,
                        true
                )));
        customerToken = jwtService.generateToken(new UserPrincipal(customerUser));

        Customer customer = customerRepository.findByUserId(customerUser.getId())
                .orElseGet(() -> customerRepository.save(new Customer(
                        customerUser,
                        "Alice Tracker",
                        "track-customer@fleetflow.local",
                        "+1-555-4321",
                        "100 Sunset Blvd, Los Angeles, CA"
                )));
        customerId = customer.getId();

        // Vehicle
        Vehicle vehicle = vehicleRepository.findByRegistrationNumberIgnoreCase("TRACK-VAN-01")
                .orElseGet(() -> vehicleRepository.save(new Vehicle(
                        "TRACK-VAN-01",
                        VehicleType.VAN,
                        "Mercedes Sprinter",
                        1200.0,
                        FuelType.DIESEL,
                        LocalDate.now().plusYears(1),
                        LocalDate.now().minusMonths(6),
                        15000.0,
                        VehicleStatus.AVAILABLE
                )));
        vehicle.setStatus(VehicleStatus.AVAILABLE);
        vehicleRepository.save(vehicle);
        vehicleId = vehicle.getId();
    }

    @Test
    @DisplayName("Complete end-to-end delivery lifecycle: BOOKED -> ASSIGNED -> PICKED_UP -> IN_TRANSIT -> OUT_FOR_DELIVERY -> DELIVERED")
    void testCompleteDeliveryLifecycleAndResourceRelease() throws Exception {
        // 1. Customer creates booking
        ShipmentBookingRequest bookingReq = new ShipmentBookingRequest(
                customerId,
                "100 Sunset Blvd, Los Angeles, CA",
                "200 Broadway, Seattle, WA",
                "High Precision Optics Components",
                120.0,
                ShipmentType.EXPRESS,
                LocalDate.now().plusDays(2)
        );

        MvcResult bookResult = mockMvc.perform(post("/api/shipments")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(bookingReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status", is("BOOKED")))
                .andReturn();

        Number shipmentIdNum = com.jayway.jsonpath.JsonPath.read(bookResult.getResponse().getContentAsString(), "$.data.id");
        Long shipmentId = shipmentIdNum.longValue();
        String trackingNumber = com.jayway.jsonpath.JsonPath.read(bookResult.getResponse().getContentAsString(), "$.data.trackingNumber");

        // 2. Admin approves booking
        mockMvc.perform(patch("/api/shipments/" + shipmentId + "/approval")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new ApprovalRequest(true, null))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status", is("APPROVED")));

        // 3. Admin assigns driver & vehicle
        AssignmentRequest assignReq = new AssignmentRequest(driverId, vehicleId, "Fragile high-priority express");
        mockMvc.perform(post("/api/assignments/" + shipmentId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(assignReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.driverName", is("Assigned Driver John")))
                .andExpect(jsonPath("$.data.vehicleRegistrationNumber", is("TRACK-VAN-01")));

        // 4. Assigned Driver queries Driver Portal active deliveries
        mockMvc.perform(get("/api/driver/deliveries")
                        .header("Authorization", "Bearer " + driverToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$.data[0].trackingNumber", is(trackingNumber)))
                .andExpect(jsonPath("$.data[0].customerName", is("Alice Tracker")))
                .andExpect(jsonPath("$.data[0].customerPhone", is("+1-555-4321")));

        // 5. Driver updates status: ASSIGNED -> PICKED_UP
        StatusUpdateRequest pickupReq = new StatusUpdateRequest(
                ShipmentStatus.PICKED_UP,
                "LAX Depot Dock 3",
                33.9425,
                -118.4081,
                "Cargo inspected and secured in cargo bay"
        );
        mockMvc.perform(put("/api/driver/deliveries/" + shipmentId + "/status")
                        .header("Authorization", "Bearer " + driverToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(pickupReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status", is("PICKED_UP")))
                .andExpect(jsonPath("$.data.location", is("LAX Depot Dock 3")));

        // 6. Driver updates status: PICKED_UP -> IN_TRANSIT
        StatusUpdateRequest transitReq = new StatusUpdateRequest(
                ShipmentStatus.IN_TRANSIT,
                "Interstate 5 North Mile 180",
                35.3733,
                -119.0187,
                "Cruising on highway towards regional distribution center"
        );
        mockMvc.perform(put("/api/driver/deliveries/" + shipmentId + "/status")
                        .header("Authorization", "Bearer " + driverToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(transitReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status", is("IN_TRANSIT")));

        // 7. Driver updates status: IN_TRANSIT -> OUT_FOR_DELIVERY
        StatusUpdateRequest outReq = new StatusUpdateRequest(
                ShipmentStatus.OUT_FOR_DELIVERY,
                "Seattle Downtown Local Route",
                47.6062,
                -122.3321,
                "On final delivery approach"
        );
        mockMvc.perform(put("/api/driver/deliveries/" + shipmentId + "/status")
                        .header("Authorization", "Bearer " + driverToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(outReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status", is("OUT_FOR_DELIVERY")));

        // 8. Driver confirms delivery: OUT_FOR_DELIVERY -> DELIVERED
        StatusUpdateRequest deliverReq = new StatusUpdateRequest(
                ShipmentStatus.DELIVERED,
                "200 Broadway, Seattle, WA",
                47.6189,
                -122.3214,
                "Delivered to recipient with digital signature confirmation"
        );
        mockMvc.perform(put("/api/driver/deliveries/" + shipmentId + "/status")
                        .header("Authorization", "Bearer " + driverToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(deliverReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status", is("DELIVERED")));

        // 9. Verify Driver and Vehicle resources are freed back to AVAILABLE
        Driver freedDriver = driverRepository.findById(driverId).orElseThrow();
        org.junit.jupiter.api.Assertions.assertEquals(DriverAvailability.AVAILABLE, freedDriver.getAvailabilityStatus());

        Vehicle freedVehicle = vehicleRepository.findById(vehicleId).orElseThrow();
        org.junit.jupiter.api.Assertions.assertEquals(VehicleStatus.AVAILABLE, freedVehicle.getStatus());

        // 10. Public tracking endpoint validation (no Authorization header!)
        mockMvc.perform(get("/api/tracking/" + trackingNumber))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.trackingNumber", is(trackingNumber)))
                .andExpect(jsonPath("$.data.status", is("DELIVERED")))
                .andExpect(jsonPath("$.data.pickupCity", is("CA")))
                .andExpect(jsonPath("$.data.destinationCity", is("WA")))
                .andExpect(jsonPath("$.data.history", hasSize(greaterThanOrEqualTo(5))))
                // Verify PII sanitization: no customer email, phone, or price exposed in public tracking!
                .andExpect(jsonPath("$.data.customerEmail").doesNotExist())
                .andExpect(jsonPath("$.data.customerPhone").doesNotExist())
                .andExpect(jsonPath("$.data.shippingCost").doesNotExist());
    }

    @Test
    @DisplayName("Strict enforcement: Delivered shipments cannot be transitioned back to in transit")
    void testDeliveredTerminalStateCannotBeReopened() throws Exception {
        // Create booking & approve
        ShipmentBookingRequest bookingReq = new ShipmentBookingRequest(
                customerId,
                "Depot A",
                "Depot B",
                "Industrial Valves",
                50.0,
                ShipmentType.STANDARD,
                LocalDate.now().plusDays(3)
        );

        MvcResult bookResult = mockMvc.perform(post("/api/shipments")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(bookingReq)))
                .andExpect(status().isOk())
                .andReturn();

        Number shipmentIdNum = com.jayway.jsonpath.JsonPath.read(bookResult.getResponse().getContentAsString(), "$.data.id");
        Long shipmentId = shipmentIdNum.longValue();

        mockMvc.perform(patch("/api/shipments/" + shipmentId + "/approval")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new ApprovalRequest(true, null))))
                .andExpect(status().isOk());

        // Assign
        mockMvc.perform(post("/api/assignments/" + shipmentId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new AssignmentRequest(driverId, vehicleId, null))))
                .andExpect(status().isOk());

        // Progress to DELIVERED
        mockMvc.perform(put("/api/driver/deliveries/" + shipmentId + "/status")
                        .header("Authorization", "Bearer " + driverToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new StatusUpdateRequest(ShipmentStatus.PICKED_UP, "Depot", null, null, null))))
                .andExpect(status().isOk());

        mockMvc.perform(put("/api/driver/deliveries/" + shipmentId + "/status")
                        .header("Authorization", "Bearer " + driverToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new StatusUpdateRequest(ShipmentStatus.IN_TRANSIT, "Route", null, null, null))))
                .andExpect(status().isOk());

        mockMvc.perform(put("/api/driver/deliveries/" + shipmentId + "/status")
                        .header("Authorization", "Bearer " + driverToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new StatusUpdateRequest(ShipmentStatus.OUT_FOR_DELIVERY, "Last Mile", null, null, null))))
                .andExpect(status().isOk());

        mockMvc.perform(put("/api/driver/deliveries/" + shipmentId + "/status")
                        .header("Authorization", "Bearer " + driverToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new StatusUpdateRequest(ShipmentStatus.DELIVERED, "Delivered", null, null, null))))
                .andExpect(status().isOk());

        // Attempt to reopen DELIVERED shipment back to IN_TRANSIT
        StatusUpdateRequest reopenReq = new StatusUpdateRequest(
                ShipmentStatus.IN_TRANSIT,
                "Road",
                null,
                null,
                "Attempting unauthorized status reversal"
        );
        mockMvc.perform(put("/api/tracking/shipments/" + shipmentId + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reopenReq)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", org.hamcrest.Matchers.containsString("terminal state")));
    }

    @Test
    @DisplayName("Unassigned driver cannot update delivery status")
    void testUnassignedDriverForbidden() throws Exception {
        // Create booking & approve & assign to John
        ShipmentBookingRequest bookingReq = new ShipmentBookingRequest(
                customerId,
                "Origin X",
                "Destination Y",
                "Electronics",
                20.0,
                ShipmentType.STANDARD,
                LocalDate.now().plusDays(2)
        );

        MvcResult bookResult = mockMvc.perform(post("/api/shipments")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(bookingReq)))
                .andExpect(status().isOk())
                .andReturn();

        Number shipmentIdNum = com.jayway.jsonpath.JsonPath.read(bookResult.getResponse().getContentAsString(), "$.data.id");
        Long shipmentId = shipmentIdNum.longValue();

        mockMvc.perform(patch("/api/shipments/" + shipmentId + "/approval")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new ApprovalRequest(true, null))))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/assignments/" + shipmentId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new AssignmentRequest(driverId, vehicleId, null))))
                .andExpect(status().isOk());

        // Other driver attempts to update status
        StatusUpdateRequest rogueUpdate = new StatusUpdateRequest(
                ShipmentStatus.PICKED_UP,
                "Unauthorized Depot",
                null,
                null,
                "Rogue driver pickup attempt"
        );
        mockMvc.perform(put("/api/driver/deliveries/" + shipmentId + "/status")
                        .header("Authorization", "Bearer " + unassignedDriverToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(rogueUpdate)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", org.hamcrest.Matchers.containsString("not assigned as the active driver")));
    }
}
