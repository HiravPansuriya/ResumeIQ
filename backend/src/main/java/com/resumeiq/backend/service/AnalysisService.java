package com.resumeiq.backend.service;

import com.resumeiq.backend.entity.AnalysisResult;
import com.resumeiq.backend.entity.Resume;
import com.resumeiq.backend.repository.AnalysisResultRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AnalysisService {
    private final AnalysisResultRepository analysisResultRepository;
    
    private final List<String> COMMON_SKILLS = Arrays.asList("Java", "Spring Boot", "MySQL", "React", "Docker", "AWS", "Git", "Python", "Kubernetes", "Angular", "Vue", "SQL", "MongoDB", "NoSQL", "Node.js", "Express");

    public AnalysisResult analyze(Resume resume) {
        // Simplified Logic for ATS simulation
        String text = resume.getExtractedText().toLowerCase();
        int skillCount = 0;
        StringBuilder foundSkills = new StringBuilder();
        
        for (String skill : COMMON_SKILLS) {
            if (text.contains(skill.toLowerCase())) {
                skillCount++;
                foundSkills.append(skill).append(",");
            }
        }
        
        double atsScore = Math.min(100, 40 + (skillCount * 5)); // Baseline 40 + 5 per skill
        
        AnalysisResult result = AnalysisResult.builder()
                .resume(resume)
                .atsScore(atsScore)
                .matchScore(0.0) // Set during job match
                .createdDate(LocalDateTime.now())
                .missingSkills("Docker, AWS, Kubernetes") // Simulated
                .suggestions("Add measurable achievements. Include project outcomes.")
                .build();
                
        return analysisResultRepository.save(result);
    }
    
    public AnalysisResult matchJob(Resume resume, String jobDescription) {
        // Simulated Job match logic
        AnalysisResult result = analyze(resume);
        double matchScore = Math.min(100, result.getAtsScore() * 0.85); // Dummy formula
        result.setMatchScore(matchScore);
        return analysisResultRepository.save(result);
    }
}
