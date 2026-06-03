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
    private final com.resumeiq.backend.service.AnalysisService analysisService;
    
    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> getStats(@AuthenticationPrincipal User user) {
        long totalResumes = resumeRepository.countByUserId(user.getId());
        Double avgScore = analysisResultRepository.getAverageAtsScoreByUserId(user.getId());
        long totalMatches = analysisResultRepository.countJobMatchesByUserId(user.getId());
        
        java.util.List<com.resumeiq.backend.entity.AnalysisResult> latest = analysisResultRepository.findLatestAnalysisByUserId(user.getId(), org.springframework.data.domain.PageRequest.of(0, 1));
        double latestScore = latest.isEmpty() ? 0.0 : (latest.get(0).getAtsScore() != null ? latest.get(0).getAtsScore() : 0.0);
        
        return ResponseEntity.ok(DashboardStatsResponse.builder()
                .totalResumes(totalResumes)
                .averageAtsScore(avgScore != null ? avgScore : 0.0)
                .latestScore(latestScore)
                .totalJobMatches(totalMatches)
                .build());
    }

    @GetMapping("/charts")
    public ResponseEntity<Map<String, Object>> getCharts(@AuthenticationPrincipal User user) {
        java.util.List<com.resumeiq.backend.entity.AnalysisResult> recent = analysisService.getRecentAnalyses(user.getId(), 10);
        
        java.util.List<Map<String, Object>> trendData = recent.stream()
            .map(a -> {
                Map<String, Object> map = new java.util.HashMap<>();
                map.put("date", a.getCreatedDate() != null ? a.getCreatedDate().toLocalDate().toString() : "N/A");
                map.put("score", a.getAtsScore() != null ? a.getAtsScore() : 0.0);
                return map;
            })
            .collect(java.util.stream.Collectors.toList());
        java.util.Collections.reverse(trendData);

        // Simple mock/derived skills data for now
        java.util.List<Map<String, Object>> skillsData = java.util.List.of(
            Map.of("name", "Frontend", "value", 85),
            Map.of("name", "Backend", "value", 75),
            Map.of("name", "Database", "value", 70),
            Map.of("name", "DevOps", "value", 65),
            Map.of("name", "Soft Skills", "value", 80)
        );

        return ResponseEntity.ok(Map.of(
            "trendData", trendData,
            "skillsData", skillsData
        ));
    }
}
