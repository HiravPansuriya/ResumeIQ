package com.resumeiq.backend.controller;

import com.resumeiq.backend.dto.JobMatchRequest;
import com.resumeiq.backend.entity.AnalysisResult;
import com.resumeiq.backend.entity.Resume;
import com.resumeiq.backend.entity.User;
import com.resumeiq.backend.service.AnalysisService;
import com.resumeiq.backend.service.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"}, allowCredentials = "true")
public class AnalysisController {
    
    private final AnalysisService analysisService;
    private final ResumeService resumeService;
    
    @PostMapping("/analyze/{resumeId}")
    public ResponseEntity<AnalysisResult> analyzeResume(@PathVariable Long resumeId, @AuthenticationPrincipal User user) {
        Resume resume = resumeService.getResume(resumeId, user.getId());
        return ResponseEntity.ok(analysisService.analyze(resume));
    }
    
    @GetMapping("/analysis/{resumeId}")
    public ResponseEntity<AnalysisResult> getAnalysis(@PathVariable Long resumeId, @AuthenticationPrincipal User user) {
        // Verify resume ownership
        resumeService.getResume(resumeId, user.getId());
        return analysisService.getAnalysisByResumeId(resumeId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping("/match-job")
    public ResponseEntity<AnalysisResult> matchJob(@RequestBody JobMatchRequest request, @AuthenticationPrincipal User user) {
        Resume resume = resumeService.getResume(request.getResumeId(), user.getId());
        return ResponseEntity.ok(analysisService.matchJob(resume, request.getJobDescription()));
    }
}
