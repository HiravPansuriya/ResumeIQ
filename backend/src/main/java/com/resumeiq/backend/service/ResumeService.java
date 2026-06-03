package com.resumeiq.backend.service;

import com.resumeiq.backend.entity.Resume;
import com.resumeiq.backend.entity.User;
import com.resumeiq.backend.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ResumeService {
    private final ResumeRepository resumeRepository;
    private final ResumeTextExtractionService textExtractionService;
    private final Cloudinary cloudinary;

    public Resume uploadResume(MultipartFile file, User user) throws Exception {
        // Upload to Cloudinary
        Map<?, ?> uploadResult = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                "resource_type", "auto",
                "folder", "ResumeIQ"
        ));
        
        // Get the url from Cloudinary
        String cloudinaryUrl = uploadResult.get("secure_url").toString();

        // Parse text locally using PDFBox/POI
        String extractedText = textExtractionService.extractText(file);

        Resume resume = Resume.builder()
                .user(user)
                .filename(file.getOriginalFilename())
                .filePath(cloudinaryUrl) // Store Cloudinary URL instead of local path
                .uploadDate(LocalDateTime.now())
                .extractedText(extractedText)
                .build();
                
        return resumeRepository.save(resume);
    }

    public List<Resume> getHistory(Long userId) {
        return resumeRepository.findByUserIdOrderByUploadDateDesc(userId);
    }
    
    public Resume getResume(Long id, Long userId) {
        Resume resume = resumeRepository.findById(id).orElseThrow(() -> new RuntimeException("Resume not found"));
        if (!resume.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized access to resume");
        }
        return resume;
    }
    
    public void deleteResume(Long id, Long userId) {
        Resume resume = getResume(id, userId);
        resumeRepository.delete(resume);
    }
}
