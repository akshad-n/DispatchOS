package com.fleetflow.service;

import com.fleetflow.dto.AdminUserResponse;
import com.fleetflow.dto.CreateUserRequest;
import com.fleetflow.dto.PageResponse;
import com.fleetflow.entity.Role;
import com.fleetflow.entity.User;
import com.fleetflow.exception.BadRequestException;
import com.fleetflow.exception.ResourceNotFoundException;
import com.fleetflow.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.Locale;

@Service
public class AdminUserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminUserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public PageResponse<AdminUserResponse> getUsers(String search, Role role, Pageable pageable) {
        Specification<User> spec = (root, query, cb) -> {
            var predicate = cb.conjunction();
            if (StringUtils.hasText(search)) {
                String pattern = "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
                predicate = cb.and(predicate, cb.or(
                        cb.like(cb.lower(root.get("fullName")), pattern),
                        cb.like(cb.lower(root.get("email")), pattern)
                ));
            }
            if (role != null) {
                predicate = cb.and(predicate, cb.equal(root.get("role"), role));
            }
            return predicate;
        };

        Page<AdminUserResponse> page = userRepository.findAll(spec, pageable).map(AdminUserResponse::from);
        return PageResponse.from(page);
    }

    @Transactional
    public AdminUserResponse createUser(CreateUserRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email().trim())) {
            throw new BadRequestException("Email is already registered: " + request.email());
        }

        User user = new User(
                request.fullName().trim(),
                request.email().trim().toLowerCase(Locale.ROOT),
                passwordEncoder.encode(request.password()),
                request.phone(),
                request.role(),
                request.enabled() != null ? request.enabled() : true
        );

        User saved = userRepository.save(user);
        return AdminUserResponse.from(saved);
    }

    @Transactional
    public AdminUserResponse toggleUserStatus(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + id));

        user.setEnabled(!user.isEnabled());
        User updated = userRepository.save(user);
        return AdminUserResponse.from(updated);
    }
}
