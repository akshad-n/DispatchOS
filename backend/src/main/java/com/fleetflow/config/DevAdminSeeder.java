package com.fleetflow.config;

import com.fleetflow.entity.Customer;
import com.fleetflow.entity.Driver;
import com.fleetflow.entity.DriverAvailability;
import com.fleetflow.entity.FuelType;
import com.fleetflow.entity.Role;
import com.fleetflow.entity.User;
import com.fleetflow.entity.Vehicle;
import com.fleetflow.entity.VehicleStatus;
import com.fleetflow.entity.VehicleType;
import com.fleetflow.repository.CustomerRepository;
import com.fleetflow.repository.DriverRepository;
import com.fleetflow.repository.UserRepository;
import com.fleetflow.repository.VehicleRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.util.Locale;

/**
 * Seeds development data (Admin, Customers, Vehicles, Drivers) when explicitly enabled.
 */
@Component
public class DevAdminSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DevAdminSeeder.class);

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final VehicleRepository vehicleRepository;
    private final DriverRepository driverRepository;
    private final PasswordEncoder passwordEncoder;
    private final boolean enabled;
    private final String fullName;
    private final String email;
    private final String password;
    private final String phone;

    public DevAdminSeeder(
            UserRepository userRepository,
            CustomerRepository customerRepository,
            VehicleRepository vehicleRepository,
            DriverRepository driverRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed.admin.enabled:false}") boolean enabled,
            @Value("${app.seed.admin.full-name:FleetFlow Administrator}") String fullName,
            @Value("${app.seed.admin.email:admin@fleetflow.local}") String email,
            @Value("${app.seed.admin.password:}") String password,
            @Value("${app.seed.admin.phone:+1-555-0100}") String phone) {
        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
        this.vehicleRepository = vehicleRepository;
        this.driverRepository = driverRepository;
        this.passwordEncoder = passwordEncoder;
        this.enabled = enabled;
        this.fullName = fullName;
        this.email = email;
        this.password = password;
        this.phone = phone;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!enabled) {
            return;
        }

        seedAdmin();
        seedCustomers();
        seedVehicles();
        seedDrivers();
    }

    private void seedAdmin() {
        if (!StringUtils.hasText(password)) {
            log.warn("Admin seed is enabled, but SEED_ADMIN_PASSWORD is empty; skipping.");
            return;
        }

        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
        if (!userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            User admin = new User(
                    fullName.trim(),
                    normalizedEmail,
                    passwordEncoder.encode(password),
                    phone,
                    Role.ADMIN,
                    true
            );
            userRepository.save(admin);
            log.info("Seeded development ADMIN user: {}", normalizedEmail);
        }
    }

    private void seedCustomers() {
        if (customerRepository.count() == 0) {
            customerRepository.save(new Customer(
                    null,
                    "Apex Logistics Corp",
                    "logistics@apexcorp.com",
                    "+1-555-0191",
                    "742 Evergreen Terrace, Springfield, OR 97477"
            ));
            customerRepository.save(new Customer(
                    null,
                    "Global Retail Distributors",
                    "supply@globalretail.com",
                    "+1-555-0192",
                    "100 Market St, San Francisco, CA 94105"
            ));
            customerRepository.save(new Customer(
                    null,
                    "Nexus Industrial Supply",
                    "contact@nexusindustrial.com",
                    "+1-555-0193",
                    "500 Tech Parkway, Atlanta, GA 30332"
            ));
            log.info("Seeded 3 demo customers.");
        }
    }

    private void seedVehicles() {
        if (vehicleRepository.count() == 0) {
            vehicleRepository.save(new Vehicle(
                    "TRK-1001",
                    VehicleType.TRUCK,
                    "Freightliner Cascadia",
                    15000.0,
                    FuelType.DIESEL,
                    LocalDate.now().plusYears(2),
                    LocalDate.now().minusMonths(6),
                    45000.0,
                    VehicleStatus.AVAILABLE
            ));
            vehicleRepository.save(new Vehicle(
                    "VAN-2002",
                    VehicleType.VAN,
                    "Mercedes Sprinter",
                    2500.0,
                    FuelType.DIESEL,
                    LocalDate.now().plusYears(1),
                    LocalDate.now().minusMonths(3),
                    18000.0,
                    VehicleStatus.AVAILABLE
            ));
            log.info("Seeded 2 demo vehicles.");
        }
    }

    private void seedDrivers() {
        if (driverRepository.count() == 0) {
            String driverEmail1 = "marcus.driver@fleetflow.local";
            User driverUser1 = userRepository.findByEmailIgnoreCase(driverEmail1).orElseGet(() ->
                    userRepository.save(new User(
                            "Marcus Vance",
                            driverEmail1,
                            passwordEncoder.encode("Password@123"),
                            "+1-555-0301",
                            Role.DRIVER,
                            true
                    ))
            );
            driverRepository.save(new Driver(
                    driverUser1,
                    "DL-TX-987654",
                    LocalDate.now().plusYears(3),
                    8,
                    "Dallas, TX",
                    DriverAvailability.AVAILABLE
            ));

            String driverEmail2 = "elena.driver@fleetflow.local";
            User driverUser2 = userRepository.findByEmailIgnoreCase(driverEmail2).orElseGet(() ->
                    userRepository.save(new User(
                            "Elena Rostova",
                            driverEmail2,
                            passwordEncoder.encode("Password@123"),
                            "+1-555-0302",
                            Role.DRIVER,
                            true
                    ))
            );
            driverRepository.save(new Driver(
                    driverUser2,
                    "DL-CA-456789",
                    LocalDate.now().plusYears(2),
                    5,
                    "Los Angeles, CA",
                    DriverAvailability.AVAILABLE
            ));
            log.info("Seeded 2 demo drivers.");
        }
    }
}
