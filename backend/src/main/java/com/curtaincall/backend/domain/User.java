package com.curtaincall.backend.domain;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "users")
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class User extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String username;

    @JsonIgnore
    @Column(nullable = false, length = 100)
    private String password;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(nullable = false, length = 20)
    private String phone;

    @Column(nullable = false, length = 100)
    private String email;

    @Column(nullable = false, length = 20)
    private String role = "USER";

    @Column(length = 10)
    private String birthDate;

    @Column(length = 10)
    private String gender;

    public void changePassword(String password) {
        this.password = password;
    }

    public void changeInfo(String phone, String email) {
        this.phone = phone;
        this.email = email;
    }

    public void changeRole(String role) {
        this.role = role;
    }
}