package com.curtaincall.backend.controller;

import com.curtaincall.backend.domain.User;
import com.curtaincall.backend.dto.GoogleCompleteRequestDTO;
import com.curtaincall.backend.dto.GoogleUserInfoDTO;
import com.curtaincall.backend.dto.LoginResponseDTO;
import com.curtaincall.backend.repository.UserRepository;
import com.curtaincall.backend.service.GoogleAuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth/google")
@RequiredArgsConstructor
public class GoogleAuthController {

    private final GoogleAuthService googleAuthService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @PostMapping
    public ResponseEntity<GoogleUserInfoDTO> login(@RequestBody Map<String, String> body) {
        GoogleUserInfoDTO info = googleAuthService.getUserInfo(body.get("code"));
        boolean registered = userRepository.existsByUsername("google_" + info.getGoogleId());
        GoogleUserInfoDTO res = GoogleUserInfoDTO.builder()
                .googleId(info.getGoogleId())
                .name(info.getName())
                .email(info.getEmail())
                .registered(registered)
                .build();
        return ResponseEntity.ok(res);
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponseDTO> loginExisting(@RequestBody Map<String, String> body) {
        User user = userRepository.findByUsername("google_" + body.get("googleId"))
                .orElseThrow(() -> new IllegalArgumentException("가입되지 않은 구글 계정입니다."));
        return ResponseEntity.ok(LoginResponseDTO.from(user));
    }

    @PostMapping("/complete")
    public ResponseEntity<LoginResponseDTO> complete(@Valid @RequestBody GoogleCompleteRequestDTO dto) {
        String username = "google_" + dto.getGoogleId();
        User user = userRepository.findByUsername(username).orElseGet(() -> {
            User newUser = User.builder()
                    .username(username)
                    .password(passwordEncoder.encode(UUID.randomUUID().toString()))
                    .name(dto.getName())
                    .phone(dto.getPhone())
                    .email(dto.getEmail())
                    .birthDate(dto.getBirthDate())
                    .gender(dto.getGender())
                    .build();
            return userRepository.save(newUser);
        });
        return ResponseEntity.ok(LoginResponseDTO.from(user));
    }
}
