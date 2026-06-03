package com.resumeiq.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.resumeiq.backend.dto.AIReviewResult;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AIResumeReviewService {

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    @Value("${gemini.api.url}")
    private String geminiApiUrl;

    private final ObjectMapper objectMapper;
    private final RestTemplate restTemplate = new RestTemplate();

    public AIReviewResult reviewResume(String resumeText) {
        return reviewResumeWithJobDescription(resumeText, "");
    }

    public AIReviewResult reviewResumeWithJobDescription(String resumeText, String jobDescription) {
        try {
            String prompt = buildPrompt(resumeText, jobDescription);
            
            Map<String, Object> requestBody = new HashMap<>();
            
            List<Map<String, Object>> contents = new ArrayList<>();
            Map<String, Object> parts = new HashMap<>();
            parts.put("text", prompt);
            
            Map<String, Object> contentMap = new HashMap<>();
            contentMap.put("parts", List.of(parts));
            contents.add(contentMap);
            
            requestBody.put("contents", contents);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(requestBody, headers);
            
            String url = geminiApiUrl + "?key=" + geminiApiKey;
            
            log.info("Calling Gemini API for Resume Analysis...");
            ResponseEntity<String> response = restTemplate.postForEntity(url, requestEntity, String.class);
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return parseGeminiResponse(response.getBody());
            } else {
                log.error("Gemini API call failed: {}", response.getStatusCode());
                return getDefaultResult();
            }
        } catch (Exception e) {
            log.error("Error calling Gemini API: {}", e.getMessage(), e);
            return getDefaultResult();
        }
    }

    private String buildPrompt(String resumeText, String jobDescription) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("You are an expert HR and ATS System. Analyze the following resume text. ");
        if (jobDescription != null && !jobDescription.isBlank()) {
            prompt.append("Also compare it against the following job description. ");
        }
        
        prompt.append("\n\nReturn a purely valid JSON object (without any markdown formatting like ```json) with exactly the following structure:\n")
              .append("{\n")
              .append("  \"atsScore\": <number between 0 and 100>,\n")
              .append("  \"extractedSkills\": [\"skill1\", \"skill2\"],\n")
              .append("  \"missingSkills\": [\"skill1\", \"skill2\"],\n")
              .append("  \"suggestions\": [\"suggestion1\", \"suggestion2\"],\n")
              .append("  \"projectRecommendations\": [\"project1\", \"project2\"],\n")
              .append("  \"interviewQuestions\": [\"question1\", \"question2\"]\n")
              .append("}\n\n")
              .append("Guidelines:\n")
              .append("- Skills should be simple strings (e.g., \"Java\", \"React\"), no numbering or bullet points.\n")
              .append("- Suggestions should be complete, concise sentences.\n")
              .append("- Do not include any text outside the JSON object.\n\n");
              
        prompt.append("Resume Text:\n").append(resumeText).append("\n\n");
        if (jobDescription != null && !jobDescription.isBlank()) {
            prompt.append("Job Description:\n").append(jobDescription).append("\n\n");
        }
        return prompt.toString();
    }

    private AIReviewResult parseGeminiResponse(String responseBody) throws Exception {
        JsonNode root = objectMapper.readTree(responseBody);
        JsonNode candidates = root.path("candidates");
        if (candidates.isArray() && candidates.size() > 0) {
            JsonNode textNode = candidates.get(0).path("content").path("parts").get(0).path("text");
            String rawText = textNode.asText().trim();
            
            // Robust JSON extraction: Find the first '{' and the last '}'
            int start = rawText.indexOf('{');
            int end = rawText.lastIndexOf('}');
            
            if (start != -1 && end != -1 && end > start) {
                String jsonContent = rawText.substring(start, end + 1);
                try {
                    return objectMapper.readValue(jsonContent, AIReviewResult.class);
                } catch (Exception e) {
                    log.error("Failed to parse extracted JSON: {}", e.getMessage());
                    throw e;
                }
            } else {
                log.error("No JSON object found in Gemini response: {}", rawText);
                throw new Exception("No valid JSON found in response");
            }
        }
        return getDefaultResult();
    }

    private AIReviewResult getDefaultResult() {
        return AIReviewResult.builder()
                .atsScore(40.0)
                .extractedSkills(List.of("Error extracting skills"))
                .missingSkills(List.of("Error identifying missing skills"))
                .suggestions(List.of("Please review your resume manually. API failed."))
                .projectRecommendations(List.of())
                .interviewQuestions(List.of())
                .build();
    }
}
