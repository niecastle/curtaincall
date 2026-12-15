package com.curtaincall.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.Base64;
import java.util.Map;

@Service
public class TossPaymentService {

    @Value("${toss.secret-key}")
    private String secretKey;

    private final RestClient restClient = RestClient.create();

    public void confirm(String paymentKey, String orderId, int amount) {
        String auth = Base64.getEncoder().encodeToString((secretKey + ":").getBytes());
        Map<String, Object> body = Map.of(
                "paymentKey", paymentKey,
                "orderId", orderId,
                "amount", amount
        );
        try {
            restClient.post()
                    .uri("https://api.tosspayments.com/v1/payments/confirm")
                    .header("Authorization", "Basic " + auth)
                    .header("Content-Type", "application/json")
                    .body(body)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception e) {
            throw new IllegalArgumentException("토스 결제 승인에 실패했습니다.");
        }
    }
}
