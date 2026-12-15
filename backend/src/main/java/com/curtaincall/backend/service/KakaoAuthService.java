package com.curtaincall.backend.service;

import com.curtaincall.backend.dto.KakaoUserInfoDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;

import java.util.Map;

@Service
public class KakaoAuthService {

    @Value("${kakao.rest-api-key}")
    private String restApiKey;

    @Value("${kakao.redirect-uri}")
    private String redirectUri;

    @Value("${kakao.client-secret}")
    private String clientSecret;

    private final RestClient restClient = RestClient.create();

    public KakaoUserInfoDTO getUserInfo(String code) {
        MultiValueMap<String, String> tokenBody = new LinkedMultiValueMap<>();
        tokenBody.add("grant_type", "authorization_code");
        tokenBody.add("client_id", restApiKey);
        tokenBody.add("client_secret", clientSecret);
        tokenBody.add("redirect_uri", redirectUri);
        tokenBody.add("code", code);

        Map<String, Object> token = restClient.post()
                .uri("https://kauth.kakao.com/oauth/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(tokenBody)
                .retrieve()
                .body(Map.class);
        String accessToken = (String) token.get("access_token");

        Map<String, Object> me = restClient.get()
                .uri("https://kapi.kakao.com/v2/user/me")
                .header("Authorization", "Bearer " + accessToken)
                .retrieve()
                .body(Map.class);
        Map<String, Object> properties = (Map<String, Object>) me.get("properties");
        return KakaoUserInfoDTO.builder()
                .kakaoId(((Number) me.get("id")).longValue())
                .nickname((String) properties.get("nickname"))
                .build();
    }
}