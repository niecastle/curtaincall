package com.curtaincall.backend.controller;

import com.curtaincall.backend.domain.User;
import com.curtaincall.backend.dto.KakaoCompleteRequestDTO;
import com.curtaincall.backend.dto.KakaoUserInfoDTO;
import com.curtaincall.backend.dto.LoginResponseDTO;
import com.curtaincall.backend.repository.UserRepository;
import com.curtaincall.backend.service.KakaoAuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth/kakao")
@RequiredArgsConstructor
public class KakaoAuthController {

    private final KakaoAuthService kakaoAuthService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @PostMapping
    public ResponseEntity<KakaoUserInfoDTO> login(@RequestBody Map<String, String> body) {
        KakaoUserInfoDTO info = kakaoAuthService.getUserInfo(body.get("code"));
        boolean registered = userRepository.existsByUsername("kakao_" + info.getKakaoId());
        KakaoUserInfoDTO res = KakaoUserInfoDTO.builder()
                .kakaoId(info.getKakaoId())
                .nickname(info.getNickname())
                .registered(registered)
                .build();
        return ResponseEntity.ok(res);
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponseDTO> loginExisting(@RequestBody Map<String, Long> body) {
        User user = userRepository.findByUsername("kakao_" + body.get("kakaoId"))
                .orElseThrow(() -> new IllegalArgumentException("가입되지 않은 카카오 계정입니다."));
        return ResponseEntity.ok(LoginResponseDTO.from(user));
    }

    @PostMapping("/complete")
    public ResponseEntity<LoginResponseDTO> complete(@Valid @RequestBody KakaoCompleteRequestDTO dto) {
        String username = "kakao_" + dto.getKakaoId();
        User user = userRepository.findByUsername(username).orElseGet(() -> {
            User newUser = User.builder()
                    .username(username)
                    .password(passwordEncoder.encode(UUID.randomUUID().toString()))                    .name(dto.getName())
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
