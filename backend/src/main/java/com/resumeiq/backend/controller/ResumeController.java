package com.resumeiq.backend.controller;

import com.resumeiq.backend.entity.Resume;
import com.resumeiq.backend.entity.User;
import com.resumeiq.backend.service.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api/resume")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"}, allowCredentials = "true")
public class ResumeController {
    
    private final ResumeService resumeService;
    
    @PostMapping("/upload")
    public ResponseEntity<Resume> uploadResume(@RequestParam("file") MultipartFile file, @AuthenticationPrincipal User user) throws Exception {
        return ResponseEntity.ok(resumeService.uploadResume(file, user));
    }
    
    @GetMapping("/history")
    public ResponseEntity<List<Resume>> getHistory(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(resumeService.getHistory(user.getId()));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Resume> getResume(@PathVariable Long id, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(resumeService.getResume(id, user.getId()));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteResume(@PathVariable Long id, @AuthenticationPrincipal User user) {
        resumeService.deleteResume(id, user.getId());
        return ResponseEntity.ok().build();
    }
}
