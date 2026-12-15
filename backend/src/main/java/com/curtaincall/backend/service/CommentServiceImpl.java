package com.curtaincall.backend.service;

import com.curtaincall.backend.domain.Comment;
import com.curtaincall.backend.domain.Post;
import com.curtaincall.backend.dto.CommentDTO;
import com.curtaincall.backend.repository.CommentRepository;
import com.curtaincall.backend.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CommentServiceImpl implements CommentService {

    private final CommentRepository commentRepository;
    private final PostRepository postRepository;
    private final ModelMapper modelMapper;

    @Override
    public List<CommentDTO> getListOfPost(Long postId) {
        return commentRepository.findByPostIdOrderByIdAsc(postId).stream()
                .map(c -> modelMapper.map(c, CommentDTO.class))
                .toList();
    }

    @Override
    public Long register(Long postId, CommentDTO commentDTO) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "글이 없어"));
        Comment comment = Comment.builder()
                .post(post)
                .content(commentDTO.getContent())
                .build();
        return commentRepository.save(comment).getId();
    }

    @Override
    public void modify(CommentDTO commentDTO) {
        Comment comment = commentRepository.findById(commentDTO.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "댓글이 없어"));
        comment.change(commentDTO.getContent());
        commentRepository.save(comment);
    }

    @Override
    public void remove(Long id) {
        Comment comment = commentRepository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "댓글이 없어"));
        commentRepository.delete(comment);
    }
}
