package com.curtaincall.backend.controller;

import com.curtaincall.backend.dto.PageRequestDTO;
import com.curtaincall.backend.dto.PageResponseDTO;
import com.curtaincall.backend.dto.PostDTO;
import com.curtaincall.backend.dto.PostListDTO;
import com.curtaincall.backend.service.PostService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    @GetMapping
    public PageResponseDTO<PostListDTO> getList(@ParameterObject PageRequestDTO pageRequestDTO) {
        return postService.getList(pageRequestDTO);
    }

    @GetMapping("/{id}")
    public PostDTO read(@PathVariable("id") Long id) {
        return postService.read(id);
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public Map<String, Long> register(@Valid @RequestBody PostDTO postDTO) {
        return Map.of("id", postService.register(postDTO));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public Map<String, Long> modify(@PathVariable("id") Long id,
                                    @Valid @RequestBody PostDTO postDTO) {
        postDTO.setId(id);
        postService.modify(postDTO);
        return Map.of("id", id);
    }

    @DeleteMapping("/{id}")
    public Map<String, Long> remove(@PathVariable("id") Long id) {
        postService.remove(id);
        return Map.of("id", id);
    }
}