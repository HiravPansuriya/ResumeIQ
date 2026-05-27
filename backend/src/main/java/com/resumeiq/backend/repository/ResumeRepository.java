package com.resumeiq.backend.repository;
import com.resumeiq.backend.entity.Resume;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ResumeRepository extends JpaRepository<Resume, Long> {
    List<Resume> findByUserIdOrderByUploadDateDesc(Long userId);
    long countByUserId(Long userId);
}
