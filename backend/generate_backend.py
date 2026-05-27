import os
import sys

base_dir = r"d:\College\Projects\ResumeIQ\backend\src\main\java\com\resumeiq\backend"

packages = ["entity", "repository", "dto", "security", "service", "controller", "config", "exception"]
for pkg in packages:
    os.makedirs(os.path.join(base_dir, pkg), exist_ok=True)

files = {}

# Entities
files["entity/Role.java"] = """package com.resumeiq.backend.entity;

public enum Role {
    USER, ADMIN
}
"""

files["entity/User.java"] = """package com.resumeiq.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import java.util.Collection;
import java.util.List;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User implements UserDetails {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    @Column(unique = true, nullable = false)
    private String email;
    private String password;
    @Enumerated(EnumType.STRING)
    private Role role;
    private String provider; // LOCAL or GOOGLE
    private String providerId;

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() { return true; }
    @Override
    public boolean isAccountNonLocked() { return true; }
    @Override
    public boolean isCredentialsNonExpired() { return true; }
    @Override
    public boolean isEnabled() { return true; }
}
"""

files["entity/Resume.java"] = """package com.resumeiq.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "resumes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Resume {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;
    
    private String filename;
    private LocalDateTime uploadDate;
    private String filePath;
    @Column(columnDefinition = "TEXT")
    private String extractedText;
}
"""

files["entity/Skill.java"] = """package com.resumeiq.backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "skills")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Skill {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id")
    private Resume resume;
    
    private String skillName;
}
"""

files["entity/JobDescription.java"] = """package com.resumeiq.backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "job_descriptions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobDescription {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String title;
    @Column(columnDefinition = "TEXT")
    private String content;
}
"""

files["entity/AnalysisResult.java"] = """package com.resumeiq.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "analysis_results")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnalysisResult {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id")
    private Resume resume;
    
    private Double atsScore;
    private Double matchScore;
    private LocalDateTime createdDate;
    
    @Column(columnDefinition = "TEXT")
    private String missingSkills;
    
    @Column(columnDefinition = "TEXT")
    private String suggestions;
}
"""

# Repositories
files["repository/UserRepository.java"] = """package com.resumeiq.backend.repository;
import com.resumeiq.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
}
"""

files["repository/ResumeRepository.java"] = """package com.resumeiq.backend.repository;
import com.resumeiq.backend.entity.Resume;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ResumeRepository extends JpaRepository<Resume, Long> {
    List<Resume> findByUserIdOrderByUploadDateDesc(Long userId);
    long countByUserId(Long userId);
}
"""

files["repository/AnalysisResultRepository.java"] = """package com.resumeiq.backend.repository;
import com.resumeiq.backend.entity.AnalysisResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface AnalysisResultRepository extends JpaRepository<AnalysisResult, Long> {
    @Query("SELECT AVG(a.atsScore) FROM AnalysisResult a WHERE a.resume.user.id = :userId")
    Double getAverageAtsScoreByUserId(Long userId);
}
"""

# DTOs
files["dto/AuthRequest.java"] = """package com.resumeiq.backend.dto;
import lombok.Data;
@Data
public class AuthRequest {
    private String email;
    private String password;
}
"""

files["dto/RegisterRequest.java"] = """package com.resumeiq.backend.dto;
import lombok.Data;
@Data
public class RegisterRequest {
    private String name;
    private String email;
    private String password;
}
"""

files["dto/AuthResponse.java"] = """package com.resumeiq.backend.dto;
import lombok.Builder;
import lombok.Data;
@Data
@Builder
public class AuthResponse {
    private String token;
    private String name;
    private String email;
}
"""

files["dto/JobMatchRequest.java"] = """package com.resumeiq.backend.dto;
import lombok.Data;
@Data
public class JobMatchRequest {
    private Long resumeId;
    private String jobTitle;
    private String jobDescription;
}
"""

files["dto/DashboardStatsResponse.java"] = """package com.resumeiq.backend.dto;
import lombok.Builder;
import lombok.Data;
@Data
@Builder
public class DashboardStatsResponse {
    private long totalResumes;
    private double averageAtsScore;
}
"""

# Security
files["security/JwtService.java"] = """package com.resumeiq.backend.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Service
public class JwtService {
    // 256-bit key for HMAC-SHA256
    private static final String SECRET_KEY = "404E635266556A586E3272357538782F413F4428472B4B6250655368566D5971";

    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    public String generateToken(UserDetails userDetails) {
        return generateToken(new HashMap<>(), userDetails);
    }

    public String generateToken(Map<String, Object> extraClaims, UserDetails userDetails) {
        return Jwts.builder()
                .setClaims(extraClaims)
                .setSubject(userDetails.getUsername())
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60 * 24)) // 24 hours
                .signWith(getSignInKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    public boolean isTokenValid(String token, UserDetails userDetails) {
        final String username = extractUsername(token);
        return (username.equals(userDetails.getUsername())) && !isTokenExpired(token);
    }

    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSignInKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    private Key getSignInKey() {
        byte[] keyBytes = io.jsonwebtoken.io.Decoders.BASE64.decode(SECRET_KEY);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}
"""

files["security/UserDetailsServiceImpl.java"] = """package com.resumeiq.backend.security;

import com.resumeiq.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return userRepository.findByEmail(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
    }
}
"""

files["security/JwtAuthenticationFilter.java"] = """package com.resumeiq.backend.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                    @NonNull HttpServletResponse response,
                                    @NonNull FilterChain filterChain) throws ServletException, IOException {
        final String authHeader = request.getHeader("Authorization");
        final String jwt;
        final String userEmail;

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        jwt = authHeader.substring(7);
        userEmail = jwtService.extractUsername(jwt);

        if (userEmail != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            UserDetails userDetails = this.userDetailsService.loadUserByUsername(userEmail);

            if (jwtService.isTokenValid(jwt, userDetails)) {
                UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                        userDetails, null, userDetails.getAuthorities()
                );
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        }
        filterChain.doFilter(request, response);
    }
}
"""

files["security/OAuth2LoginSuccessHandler.java"] = """package com.resumeiq.backend.security;

import com.resumeiq.backend.entity.Role;
import com.resumeiq.backend.entity.User;
import com.resumeiq.backend.repository.UserRepository;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class OAuth2LoginSuccessHandler implements AuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final JwtService jwtService;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication) throws IOException, ServletException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name");

        Optional<User> userOptional = userRepository.findByEmail(email);
        User user;
        if (userOptional.isPresent()) {
            user = userOptional.get();
        } else {
            user = User.builder()
                    .email(email)
                    .name(name)
                    .role(Role.USER)
                    .provider("GOOGLE")
                    .build();
            userRepository.save(user);
        }

        String jwt = jwtService.generateToken(user);
        response.sendRedirect(frontendUrl + "/oauth2/redirect?token=" + jwt + "&name=" + name + "&email=" + email);
    }
}
"""

files["security/SecurityConfig.java"] = """package com.resumeiq.backend.security;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;

import java.util.List;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final UserDetailsService userDetailsService;
    private final OAuth2LoginSuccessHandler oAuth2LoginSuccessHandler;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(request -> {
                CorsConfiguration config = new CorsConfiguration();
                config.setAllowedOrigins(List.of("http://localhost:5173", "http://localhost:3000"));
                config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
                config.setAllowedHeaders(List.of("*"));
                config.setAllowCredentials(true);
                return config;
            }))
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**", "/oauth2/**", "/v3/api-docs/**", "/swagger-ui/**").permitAll()
                .anyRequest().authenticated()
            )
            .oauth2Login(oauth2 -> oauth2
                .successHandler(oAuth2LoginSuccessHandler)
            )
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authenticationProvider(authenticationProvider())
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
"""

# Services
files["service/AuthService.java"] = """package com.resumeiq.backend.service;

import com.resumeiq.backend.dto.AuthRequest;
import com.resumeiq.backend.dto.AuthResponse;
import com.resumeiq.backend.dto.RegisterRequest;
import com.resumeiq.backend.entity.Role;
import com.resumeiq.backend.entity.User;
import com.resumeiq.backend.repository.UserRepository;
import com.resumeiq.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists");
        }
        var user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.USER)
                .provider("LOCAL")
                .build();
        userRepository.save(user);
        var jwtToken = jwtService.generateToken(user);
        return AuthResponse.builder()
                .token(jwtToken)
                .name(user.getName())
                .email(user.getEmail())
                .build();
    }

    public AuthResponse login(AuthRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        var user = userRepository.findByEmail(request.getEmail())
                .orElseThrow();
        var jwtToken = jwtService.generateToken(user);
        return AuthResponse.builder()
                .token(jwtToken)
                .name(user.getName())
                .email(user.getEmail())
                .build();
    }
}
"""

files["service/ParsingService.java"] = """package com.resumeiq.backend.service;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.tika.Tika;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.InputStream;

@Service
public class ParsingService {
    
    public String parseFile(MultipartFile file) throws Exception {
        String filename = file.getOriginalFilename();
        if (filename != null && filename.endsWith(".pdf")) {
            try (InputStream is = file.getInputStream();
                 PDDocument document = PDDocument.load(is)) {
                PDFTextStripper stripper = new PDFTextStripper();
                return stripper.getText(document);
            }
        } else {
            Tika tika = new Tika();
            return tika.parseToString(file.getInputStream());
        }
    }
}
"""

files["service/ResumeService.java"] = """package com.resumeiq.backend.service;

import com.resumeiq.backend.entity.Resume;
import com.resumeiq.backend.entity.User;
import com.resumeiq.backend.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ResumeService {
    private final ResumeRepository resumeRepository;
    private final ParsingService parsingService;
    
    private final String UPLOAD_DIR = "uploads/";

    public Resume uploadResume(MultipartFile file, User user) throws Exception {
        File directory = new File(UPLOAD_DIR);
        if (!directory.exists()) {
            directory.mkdirs();
        }

        String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path filepath = Paths.get(UPLOAD_DIR, filename);
        Files.write(filepath, file.getBytes());

        String extractedText = parsingService.parseFile(file);

        Resume resume = Resume.builder()
                .user(user)
                .filename(file.getOriginalFilename())
                .filePath(filepath.toString())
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
"""

files["service/AnalysisService.java"] = """package com.resumeiq.backend.service;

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
"""

# Controllers
files["controller/AuthController.java"] = """package com.resumeiq.backend.controller;

import com.resumeiq.backend.dto.AuthRequest;
import com.resumeiq.backend.dto.AuthResponse;
import com.resumeiq.backend.dto.RegisterRequest;
import com.resumeiq.backend.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody AuthRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }
}
"""

files["controller/ResumeController.java"] = """package com.resumeiq.backend.controller;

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
"""

files["controller/AnalysisController.java"] = """package com.resumeiq.backend.controller;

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
public class AnalysisController {
    
    private final AnalysisService analysisService;
    private final ResumeService resumeService;
    
    @PostMapping("/analyze/{resumeId}")
    public ResponseEntity<AnalysisResult> analyzeResume(@PathVariable Long resumeId, @AuthenticationPrincipal User user) {
        Resume resume = resumeService.getResume(resumeId, user.getId());
        return ResponseEntity.ok(analysisService.analyze(resume));
    }
    
    @PostMapping("/match-job")
    public ResponseEntity<AnalysisResult> matchJob(@RequestBody JobMatchRequest request, @AuthenticationPrincipal User user) {
        Resume resume = resumeService.getResume(request.getResumeId(), user.getId());
        return ResponseEntity.ok(analysisService.matchJob(resume, request.getJobDescription()));
    }
}
"""

files["controller/DashboardController.java"] = """package com.resumeiq.backend.controller;

import com.resumeiq.backend.dto.DashboardStatsResponse;
import com.resumeiq.backend.entity.User;
import com.resumeiq.backend.repository.AnalysisResultRepository;
import com.resumeiq.backend.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {
    
    private final ResumeRepository resumeRepository;
    private final AnalysisResultRepository analysisResultRepository;
    
    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> getStats(@AuthenticationPrincipal User user) {
        long totalResumes = resumeRepository.countByUserId(user.getId());
        Double avgScore = analysisResultRepository.getAverageAtsScoreByUserId(user.getId());
        
        return ResponseEntity.ok(DashboardStatsResponse.builder()
                .totalResumes(totalResumes)
                .averageAtsScore(avgScore != null ? avgScore : 0.0)
                .build());
    }
}
"""

for path, content in files.items():
    filepath = os.path.join(base_dir, path)
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
print("Files generated successfully.")
