package com.curtaincall.backend.controller;

import com.curtaincall.backend.dto.InquiryAnswerDTO;
import com.curtaincall.backend.service.InquiryAnswerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class InquiryAnswerController {

    private final InquiryAnswerService answerService;

    @GetMapping("/api/inquiries/{inquiryId}/answers")
    public List<InquiryAnswerDTO> getList(@PathVariable("inquiryId") Long inquiryId) {
        return answerService.getListOfPost(inquiryId);
    }

    @PostMapping(value = "/api/inquiries/{inquiryId}/answers", consumes = MediaType.APPLICATION_JSON_VALUE)
    public Map<String, Long> register(@PathVariable("inquiryId") Long inquiryId,
                                      @Valid @RequestBody InquiryAnswerDTO answerDTO) {
        return Map.of("id", answerService.register(inquiryId, answerDTO));
    }

    @PutMapping(value = "/api/answers/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public Map<String, Long> modify(@PathVariable("id") Long id,
                                    @Valid @RequestBody InquiryAnswerDTO answerDTO) {
        answerDTO.setId(id);
        answerService.modify(answerDTO);
        return Map.of("id", id);
    }

    @DeleteMapping("/api/answers/{id}")
    public ResponseEntity<Void> remove(@PathVariable("id") Long id) {
        answerService.remove(id);
        return ResponseEntity.noContent().build();
    }
}