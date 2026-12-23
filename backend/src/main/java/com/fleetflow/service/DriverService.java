package com.fleetflow.service;

import com.fleetflow.dto.DriverRequest;
import com.fleetflow.dto.DriverResponse;
import com.fleetflow.dto.PageResponse;
import com.fleetflow.entity.Driver;
import com.fleetflow.entity.DriverAvailability;
import com.fleetflow.entity.Role;
import com.fleetflow.entity.User;
import com.fleetflow.exception.BadRequestException;
import com.fleetflow.exception.DuplicateResourceException;
import com.fleetflow.exception.ResourceNotFoundException;
import com.fleetflow.repository.DriverRepository;
import com.fleetflow.repository.UserRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class DriverService {

    private final DriverRepository driverRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DriverService(DriverRepository driverRepository, UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.driverRepository = driverRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public DriverResponse registerDriver(DriverRequest request) {
        String licenceNum = request.licenceNumber().trim().toUpperCase(Locale.ROOT);
        if (driverRepository.existsByLicenceNumberIgnoreCase(licenceNum)) {
            throw new DuplicateResourceException("A driver with licence number " + licenceNum + " already exists");
        }

        User user;
        if (request.userId() != null) {
            user = userRepository.findById(request.userId())
                    .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + request.userId()));
            if (driverRepository.existsByUserId(user.getId())) {
                throw new DuplicateResourceException("A driver profile already exists for user ID: " + user.getId());
            }
            user.setRole(Role.DRIVER);
            userRepository.save(user);
        } else {
            if (!StringUtils.hasText(request.email()) || !StringUtils.hasText(request.fullName())) {
                throw new BadRequestException("Full name and email are required to create a new driver user");
            }
            String email = request.email().trim().toLowerCase(Locale.ROOT);
            if (userRepository.existsByEmailIgnoreCase(email)) {
                throw new DuplicateResourceException("A user with email " + email + " already exists");
            }

            String password = StringUtils.hasText(request.password()) ? request.password() : "Driver@FleetFlow2026";
            user = new User(
                    request.fullName().trim(),
                    email,
                    passwordEncoder.encode(password),
                    StringUtils.hasText(request.phone()) ? request.phone().trim() : null,
                    Role.DRIVER,
                    true
            );
            user = userRepository.save(user);
        }

        Driver driver = new Driver(
                user,
                licenceNum,
                request.licenceExpiry(),
                request.experienceYears(),
                StringUtils.hasText(request.address()) ? request.address().trim() : null,
                request.availabilityStatus() != null ? request.availabilityStatus() : DriverAvailability.AVAILABLE
        );

        Driver saved = driverRepository.save(driver);
        return DriverResponse.from(saved);
    }

    @Transactional
    public DriverResponse updateDriver(Long id, DriverRequest request) {
        Driver driver = driverRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with ID: " + id));

        String licenceNum = request.licenceNumber().trim().toUpperCase(Locale.ROOT);
        if (driverRepository.existsByLicenceNumberIgnoreCaseAndIdNot(licenceNum, id)) {
            throw new DuplicateResourceException("Another driver with licence number " + licenceNum + " already exists");
        }

        driver.setLicenceNumber(licenceNum);
        driver.setLicenceExpiry(request.licenceExpiry());
        driver.setExperienceYears(request.experienceYears());
        if (request.address() != null) {
            driver.setAddress(request.address().trim());
        }
        if (request.availabilityStatus() != null) {
            driver.setAvailabilityStatus(request.availabilityStatus());
        }

        // Also update linked user details if supplied
        User user = driver.getUser();
        if (user != null) {
            if (StringUtils.hasText(request.fullName())) {
                user.setFullName(request.fullName().trim());
            }
            if (request.phone() != null) {
                user.setPhone(request.phone().trim());
            }
            userRepository.save(user);
        }

        Driver updated = driverRepository.save(driver);
        return DriverResponse.from(updated);
    }

    @Transactional(readOnly = true)
    public DriverResponse getDriverById(Long id) {
        Driver driver = driverRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with ID: " + id));
        return DriverResponse.from(driver);
    }

    @Transactional(readOnly = true)
    public DriverResponse getDriverByUserId(Long userId) {
        Driver driver = driverRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Driver profile not found for user ID: " + userId));
        return DriverResponse.from(driver);
    }

    @Transactional(readOnly = true)
    public PageResponse<DriverResponse> getDrivers(
            String search,
            DriverAvailability availability,
            Pageable pageable) {

        Specification<Driver> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            Join<Driver, User> userJoin = root.join("user", JoinType.LEFT);

            if (StringUtils.hasText(search)) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("licenceNumber")), pattern),
                        cb.like(cb.lower(userJoin.get("fullName")), pattern),
                        cb.like(cb.lower(userJoin.get("email")), pattern),
                        cb.like(cb.lower(userJoin.get("phone")), pattern)
                ));
            }

            if (availability != null) {
                predicates.add(cb.equal(root.get("availabilityStatus"), availability));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<DriverResponse> page = driverRepository.findAll(spec, pageable).map(DriverResponse::from);
        return PageResponse.from(page);
    }
}
