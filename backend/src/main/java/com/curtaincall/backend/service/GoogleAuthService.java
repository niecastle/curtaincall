package com.curtaincall.backend.service;

import com.curtaincall.backend.dto.GoogleUserInfoDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;

import java.util.Map;

@Service
public class GoogleAuthService {

    @Value("${google.client-id}")
    private String clientId;

    @Value("${google.client-secret}")
    private String clientSecret;

    @Value("${google.redirect-uri}")
    private String redirectUri;

    private final RestClient restClient = RestClient.create();

    public GoogleUserInfoDTO getUserInfo(String code) {
        MultiValueMap<String, String> tokenBody = new LinkedMultiValueMap<>();
        tokenBody.add("code", code);
        tokenBody.add("client_id", clientId);
        tokenBody.add("client_secret", clientSecret);
        tokenBody.add("redirect_uri", redirectUri);
        tokenBody.add("grant_type", "authorization_code");

        Map<String, Object> token = restClient.post()
                .uri("https://oauth2.googleapis.com/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(tokenBody)
                .retrieve()
                .body(Map.class);
        String accessToken = (String) token.get("access_token");

        Map<String, Object> me = restClient.get()
                .uri("https://www.googleapis.com/oauth2/v3/userinfo")
                .header("Authorization", "Bearer " + accessToken)
                .retrieve()
                .body(Map.class);
        return GoogleUserInfoDTO.builder()
                .googleId((String) me.get("sub"))
                .name((String) me.get("name"))
                .email((String) me.get("email"))
                .build();
    }
}