package com.curtaincall.backend.controller;

import com.curtaincall.backend.dto.*;
import com.curtaincall.backend.repository.UserRepository;
import com.curtaincall.backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;

    @PostMapping("/signup")
    public ResponseEntity<Void> signup(@Valid @RequestBody SignupRequestDTO dto) {
        authService.signup(dto);
        return ResponseEntity.status(201).build();
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponseDTO> login(@Valid @RequestBody LoginRequestDTO dto) {
        return ResponseEntity.ok(LoginResponseDTO.from(authService.login(dto)));
    }

    @GetMapping("/users")
    public List<UserResponseDTO> getAllUsers() {
        return userRepository.findAll().stream()
                .map(UserResponseDTO::from)
                .toList();
    }

    @PostMapping("/change-password")
    public void changePassword(@RequestBody ChangePasswordRequestDTO dto) {
        authService.changePassword(dto);
    }

    @PutMapping("/me")
    public void updateMe(@RequestBody UpdateMeRequestDTO dto) {
        authService.updateMe(dto);
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<Void> changeRole(@PathVariable Long id, @RequestBody Map<String, String> body) {
        authService.changeRole(id, body.get("role"));
        return ResponseEntity.ok().build();
    }
}