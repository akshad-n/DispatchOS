package com.fleetflow.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ApprovalRequest(
        @NotNull(message = "Approval decision is required")
        Boolean approved,

        @Size(max = 255, message = "Rejection reason must not exceed 255 characters")
        String rejectionReason
) {
}
