package com.resumeiq.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AIReviewResult {
    private Double atsScore;
    private List<String> extractedSkills;
    private List<String> missingSkills;
    private List<String> suggestions;
    private List<String> projectRecommendations;
    private List<String> interviewQuestions;
}
