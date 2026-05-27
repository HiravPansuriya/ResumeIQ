package com.resumeiq.backend.controller;

import com.resumeiq.backend.dto.DashboardStatsResponse;
import com.resumeiq.backend.entity.User;
import com.resumeiq.backend.repository.AnalysisResultRepository;
import com.resumeiq.backend.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"}, allowCredentials = "true")
public class DashboardController {
    
    private final ResumeRepository resumeRepository;
    private final AnalysisResultRepository analysisResultRepository;
    
    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> getStats(@AuthenticationPrincipal User user) {
        long totalResumes = resumeRepository.countByUserId(user.getId());
        Double avgScore = analysisResultRepository.getAverageAtsScoreByUserId(user.getId());
        
        return ResponseEntity.ok(DashboardStatsResponse.builder()
                .totalResumes(totalResumes)
                .averageAtsScore(avgScore != null ? avgScore : 0.0)
                .build());
    }

    @GetMapping("/charts")
    public ResponseEntity<Map<String, Object>> getCharts(@AuthenticationPrincipal User user) {
        // Return an empty/dummy map for now to prevent 404/401 errors from breaking the frontend
        return ResponseEntity.ok(Map.of(
            "trendData", java.util.List.of(),
            "skillsData", java.util.List.of()
        ));
    }
}
