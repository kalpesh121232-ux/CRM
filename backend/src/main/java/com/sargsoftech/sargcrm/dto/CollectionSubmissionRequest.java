package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CollectionSubmissionRequest(
        @NotBlank @Size(max = 180) String customerName,
        @Email @Size(max = 254) String email,
        @Size(max = 40) String phone,
        @Size(max = 180) String place,
        @Size(max = 180) String company,
        @Size(max = 180) String purpose,
        @Size(max = 100) String budget,
        @Size(max = 100) String timeline,
        @NotBlank @Size(max = 3000) String details
) {
}
