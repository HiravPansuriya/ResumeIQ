package com.resumeiq.backend.dto;
import lombok.Builder;
import lombok.Data;
@Data
@Builder
public class DashboardStatsResponse {
    private long totalResumes;
    private double averageAtsScore;
    private double latestScore;
    private long totalJobMatches;
}
