package com.fleetflow.controller;

import com.fleetflow.dto.AdminUserResponse;
import com.fleetflow.dto.ApiResponse;
import com.fleetflow.dto.CreateUserRequest;
import com.fleetflow.dto.PageResponse;
import com.fleetflow.entity.Role;
import com.fleetflow.service.AdminUserService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {

    private final AdminUserService adminUserService;

    public AdminUserController(AdminUserService adminUserService) {
        this.adminUserService = adminUserService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<AdminUserResponse>>> getUsers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Role role,
            @PageableDefault(sort = "createdAt", direction = Sort.Direction.DESC, size = 10) Pageable pageable) {
        PageResponse<AdminUserResponse> page = adminUserService.getUsers(search, role, pageable);
        return ResponseEntity.ok(ApiResponse.ok("Users retrieved", page));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<AdminUserResponse>> createUser(
            @Valid @RequestBody CreateUserRequest request) {
        AdminUserResponse response = adminUserService.createUser(request);
        return ResponseEntity.ok(ApiResponse.ok("User created successfully", response));
    }

    @PatchMapping("/{id}/toggle-status")
    public ResponseEntity<ApiResponse<AdminUserResponse>> toggleStatus(@PathVariable Long id) {
        AdminUserResponse response = adminUserService.toggleUserStatus(id);
        String msg = response.enabled() ? "User enabled" : "User disabled";
        return ResponseEntity.ok(ApiResponse.ok(msg, response));
    }
}
