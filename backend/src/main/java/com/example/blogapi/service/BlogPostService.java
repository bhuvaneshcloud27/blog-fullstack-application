package com.example.blogapi.service;

import com.example.blogapi.dto.BlogPostRequest;
import com.example.blogapi.dto.BlogPostResponse;
import com.example.blogapi.entity.BlogPost;
import com.example.blogapi.exception.BlogPostNotFoundException;
import com.example.blogapi.repository.BlogPostRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Business rules live here, not in the HTTP controller. */
@Service
@Transactional(readOnly = true)
public class BlogPostService {

    private final BlogPostRepository repository;

    // Constructor injection: Spring supplies the repository bean automatically.
    public BlogPostService(BlogPostRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public BlogPostResponse create(BlogPostRequest request) {
        BlogPost post = new BlogPost(
                request.title(), request.content(), request.author(), request.published());
        return toResponse(repository.save(post));
    }

    public Page<BlogPostResponse> findAll(Pageable pageable) {
        return repository.findAll(pageable).map(this::toResponse);
    }

    public BlogPostResponse findById(Long id) {
        return toResponse(findEntity(id));
    }

    @Transactional
    public BlogPostResponse update(Long id, BlogPostRequest request) {
        BlogPost post = findEntity(id);
        post.update(request.title(), request.content(), request.author(), request.published());
        return toResponse(repository.saveAndFlush(post));
    }

    @Transactional
    public void delete(Long id) {
        BlogPost post = findEntity(id);
        repository.delete(post);
    }

    private BlogPost findEntity(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new BlogPostNotFoundException(id));
    }

    private BlogPostResponse toResponse(BlogPost post) {
        return new BlogPostResponse(
                post.getId(), post.getTitle(), post.getContent(), post.getAuthor(),
                post.isPublished(), post.getCreatedAt(), post.getUpdatedAt());
    }
}
