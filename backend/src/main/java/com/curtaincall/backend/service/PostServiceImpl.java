package com.curtaincall.backend.service;

import com.curtaincall.backend.domain.Post;
import com.curtaincall.backend.dto.*;
import com.curtaincall.backend.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Log4j2
@Transactional
public class PostServiceImpl implements PostService {

    private final PostRepository postRepository;
    private final ModelMapper modelMapper;

    @Override
    public PageResponseDTO<PostListDTO> getList(PageRequestDTO pageRequestDTO) {
        String keyword = pageRequestDTO.getKeyword() == null ? "" : pageRequestDTO.getKeyword();
        Pageable pageable = pageRequestDTO.getPageable("id");

        Page<PostListDTO> result = postRepository.searchList(keyword, pageable);

        return PageResponseDTO.<PostListDTO>withAll()
                .pageRequestDTO(pageRequestDTO)
                .dtoList(result.getContent())
                .total((int) result.getTotalElements())
                .build();
    }

    @Override
    public PostDTO read(Long id) {
        Post post = postRepository.findByIdWithComments(id).orElseThrow();

        List<CommentDTO> comments = post.getComments().stream()
                .map(c -> modelMapper.map(c, CommentDTO.class))
                .toList();

        return PostDTO.builder()
                .id(post.getId())
                .title(post.getTitle())
                .content(post.getContent())
                .category(post.getCategory())
                .authorUsername(post.getAuthorUsername())
                .imageUrls(post.getImageUrls())
                .comments(comments)
                .regDate(post.getRegDate())
                .build();
    }

    @Override
    public Long register(PostDTO postDTO) {
        Post post = Post.builder()
                .title(postDTO.getTitle())
                .content(postDTO.getContent())
                .category(postDTO.getCategory())
                .authorUsername(postDTO.getAuthorUsername())
                .imageUrls(postDTO.getImageUrls())
                .build();

        return postRepository.save(post).getId();
    }

    @Override
    public void modify(PostDTO postDTO) {
        Post post = postRepository.findById(postDTO.getId()).orElseThrow();
        post.change(postDTO.getTitle(), postDTO.getContent(), postDTO.getCategory(), postDTO.getImageUrls());
        postRepository.save(post);
    }

    @Override
    public void remove(Long id) {
        postRepository.findById(id).orElseThrow();
        postRepository.deleteById(id);
    }
}