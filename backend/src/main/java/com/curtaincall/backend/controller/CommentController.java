package com.curtaincall.backend.controller;

import com.curtaincall.backend.dto.CommentDTO;
import com.curtaincall.backend.service.CommentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @GetMapping("/api/posts/{postId}/comments")
    public List<CommentDTO> getList(@PathVariable("postId") Long postId) {
        return commentService.getListOfPost(postId);
    }

    @PostMapping(value = "/api/posts/{postId}/comments", consumes = MediaType.APPLICATION_JSON_VALUE)
    public Map<String, Long> register(@PathVariable("postId") Long postId,
                                      @Valid @RequestBody CommentDTO commentDTO) {
        return Map.of("id", commentService.register(postId, commentDTO));
    }

    @PutMapping(value = "/api/comments/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public Map<String, Long> modify(@PathVariable("id") Long id,
                                    @Valid @RequestBody CommentDTO commentDTO) {
        commentDTO.setId(id);
        commentService.modify(commentDTO);
        return Map.of("id", id);
    }

    @DeleteMapping("/api/comments/{id}")
    public ResponseEntity<Void> remove(@PathVariable("id") Long id) {
        commentService.remove(id);
        return ResponseEntity.noContent().build();
    }
}