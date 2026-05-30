package com.resumeiq.backend.dto;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class AuthResponse {
    private String token;
    private String name;
    private String email;
    private String provider;
    private LocalDateTime createdAt;
}
