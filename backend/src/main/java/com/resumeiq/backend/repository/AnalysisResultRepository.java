package com.resumeiq.backend.repository;
import com.resumeiq.backend.entity.AnalysisResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface AnalysisResultRepository extends JpaRepository<AnalysisResult, Long> {
    @Query("SELECT AVG(a.atsScore) FROM AnalysisResult a WHERE a.resume.user.id = :userId")
    Double getAverageAtsScoreByUserId(Long userId);
}
