package com.curtaincall.backend.service;

import com.curtaincall.backend.domain.User;
import com.curtaincall.backend.dto.ChangePasswordRequestDTO;
import com.curtaincall.backend.dto.LoginRequestDTO;
import com.curtaincall.backend.dto.SignupRequestDTO;
import com.curtaincall.backend.dto.UpdateMeRequestDTO;

public interface AuthService {

    void signup(SignupRequestDTO dto);

    User login(LoginRequestDTO dto);

    void changePassword(ChangePasswordRequestDTO dto);

    void updateMe(UpdateMeRequestDTO dto);

    void changeRole(Long id, String role);
}