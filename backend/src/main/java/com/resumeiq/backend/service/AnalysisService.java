package com.resumeiq.backend.service;

import com.resumeiq.backend.dto.AIReviewResult;
import com.resumeiq.backend.entity.AnalysisResult;
import com.resumeiq.backend.entity.Resume;
import com.resumeiq.backend.repository.AnalysisResultRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AnalysisService {
    private final AnalysisResultRepository analysisResultRepository;
    private final AIResumeReviewService aiResumeReviewService;

    public AnalysisResult analyze(Resume resume) {
        String text = resume.getExtractedText();
        
        AIReviewResult aiResult = aiResumeReviewService.reviewResume(text);
        
        AnalysisResult result = analysisResultRepository.findByResumeId(resume.getId())
                .orElse(new AnalysisResult());
        
        result.setResume(resume);
        result.setAtsScore(aiResult.getAtsScore());
        result.setMatchScore(0.0); // Set during job match
        result.setCreatedDate(LocalDateTime.now());
        result.setMissingSkills(String.join(" | ", aiResult.getMissingSkills()));
        result.setSuggestions(String.join(" | ", aiResult.getSuggestions()));
        result.setProjectRecommendations(String.join(" | ", aiResult.getProjectRecommendations()));
        result.setInterviewQuestions(String.join(" | ", aiResult.getInterviewQuestions()));
                
        return analysisResultRepository.save(result);
    }
    
    public java.util.Optional<AnalysisResult> getAnalysisByResumeId(Long resumeId) {
        return analysisResultRepository.findByResumeId(resumeId);
    }
    
    public java.util.List<AnalysisResult> getRecentAnalyses(Long userId, int limit) {
        return analysisResultRepository.findRecentAnalysesByUserId(userId, org.springframework.data.domain.PageRequest.of(0, limit));
    }

    public AnalysisResult matchJob(Resume resume, String jobDescription) {
        String text = resume.getExtractedText();
        AIReviewResult aiResult = aiResumeReviewService.reviewResumeWithJobDescription(text, jobDescription);
        
        // Calculate a dummy match score or let AI provide it. We'll use ATS score as match score for now.
        double matchScore = Math.min(100, aiResult.getAtsScore() * 0.95); 
        
        AnalysisResult result = analysisResultRepository.findByResumeId(resume.getId())
                .orElse(new AnalysisResult());
        
        result.setResume(resume);
        result.setAtsScore(aiResult.getAtsScore());
        result.setMatchScore(matchScore);
        result.setCreatedDate(LocalDateTime.now());
        result.setMissingSkills(String.join(" | ", aiResult.getMissingSkills()));
        result.setSuggestions(String.join(" | ", aiResult.getSuggestions()));
        result.setProjectRecommendations(String.join(" | ", aiResult.getProjectRecommendations()));
        result.setInterviewQuestions(String.join(" | ", aiResult.getInterviewQuestions()));
                
        return analysisResultRepository.save(result);
    }
}
