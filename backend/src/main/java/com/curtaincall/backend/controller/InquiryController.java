package com.curtaincall.backend.controller;

import com.curtaincall.backend.dto.PageRequestDTO;
import com.curtaincall.backend.dto.PageResponseDTO;
import com.curtaincall.backend.dto.InquiryDTO;
import com.curtaincall.backend.dto.InquiryListDTO;
import com.curtaincall.backend.service.InquiryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/inquiries")
@RequiredArgsConstructor
public class InquiryController {

    private final InquiryService inquiryService;

    @GetMapping
    public PageResponseDTO<InquiryListDTO> getList(@ParameterObject PageRequestDTO pageRequestDTO) {
        return inquiryService.getList(pageRequestDTO);
    }

    @GetMapping("/{id}")
    public InquiryDTO read(@PathVariable("id") Long id) {
        return inquiryService.read(id);
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public Map<String, Long> register(@Valid @RequestBody InquiryDTO inquiryDTO) {
        return Map.of("id", inquiryService.register(inquiryDTO));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public Map<String, Long> modify(@PathVariable("id") Long id,
                                    @Valid @RequestBody InquiryDTO inquiryDTO) {
        inquiryDTO.setId(id);
        inquiryService.modify(inquiryDTO);
        return Map.of("id", id);
    }

    @DeleteMapping("/{id}")
    public Map<String, Long> remove(@PathVariable("id") Long id) {
        inquiryService.remove(id);
        return Map.of("id", id);
    }
}