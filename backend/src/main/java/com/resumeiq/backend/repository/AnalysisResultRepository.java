package com.resumeiq.backend.repository;
import com.resumeiq.backend.entity.AnalysisResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface AnalysisResultRepository extends JpaRepository<AnalysisResult, Long> {
    @Query("SELECT AVG(a.atsScore) FROM AnalysisResult a WHERE a.resume.user.id = :userId")
    Double getAverageAtsScoreByUserId(Long userId);

    @Query("SELECT COUNT(a) FROM AnalysisResult a WHERE a.resume.user.id = :userId AND a.matchScore > 0")
    long countJobMatchesByUserId(Long userId);

    @Query("SELECT a FROM AnalysisResult a WHERE a.resume.user.id = :userId ORDER BY a.createdDate DESC")
    List<AnalysisResult> findLatestAnalysisByUserId(Long userId, org.springframework.data.domain.Pageable pageable);
    
    java.util.Optional<AnalysisResult> findByResumeId(Long resumeId);
    
    @Query("SELECT a FROM AnalysisResult a WHERE a.resume.user.id = :userId ORDER BY a.createdDate DESC")
    List<AnalysisResult> findRecentAnalysesByUserId(Long userId, org.springframework.data.domain.Pageable pageable);
}
