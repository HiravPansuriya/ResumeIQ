package com.resumeiq.backend.dto;
import lombok.Data;
@Data
public class JobMatchRequest {
    private Long resumeId;
    private String jobTitle;
    private String jobDescription;
}
