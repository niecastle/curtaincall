package com.curtaincall.backend.service;

import com.curtaincall.backend.domain.User;
import com.curtaincall.backend.dto.ChangePasswordRequestDTO;
import com.curtaincall.backend.dto.LoginRequestDTO;
import com.curtaincall.backend.dto.SignupRequestDTO;
import com.curtaincall.backend.dto.UpdateMeRequestDTO;
import com.curtaincall.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void signup(SignupRequestDTO dto) {
        if (userRepository.existsByUsername(dto.getUsername())) {
            throw new IllegalArgumentException("이미 있는 아이디입니다.");
        }
        User user = User.builder()
                .username(dto.getUsername())
                .password(passwordEncoder.encode(dto.getPassword()))
                .name(dto.getName())
                .phone(dto.getPhone())
                .email(dto.getEmail())
                .birthDate(dto.getBirthDate())
                .gender(dto.getGender())
                .build();
        userRepository.save(user);
    }

    @Override
    @Transactional(readOnly = true)
    public User login(LoginRequestDTO dto) {
        User user = userRepository.findByUsername(dto.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("아이디나 비밀번호가 맞지 않습니다."));
        if (!passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("아이디나 비밀번호가 맞지 않습니다.");
        }
        return user;
    }

    @Override
    @Transactional
    public void changePassword(ChangePasswordRequestDTO dto) {
        User user = userRepository.findByUsername(dto.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));
        if (!passwordEncoder.matches(dto.getCurrentPassword(), user.getPassword())) {
            throw new IllegalArgumentException("현재 비밀번호가 맞지 않습니다.");
        }
        user.changePassword(passwordEncoder.encode(dto.getNewPassword()));
    }

    @Transactional
    public void updateMe(UpdateMeRequestDTO dto) {
        User user = userRepository.findByUsername(dto.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));
        user.changeInfo(dto.getPhone(), dto.getEmail());
    }

    @Transactional
    public void changeRole(Long id, String role) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "회원이 없어"));
        user.changeRole(role);
    }
}
