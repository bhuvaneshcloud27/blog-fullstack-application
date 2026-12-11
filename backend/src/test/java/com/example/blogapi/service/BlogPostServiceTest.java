package com.example.blogapi.service;

import com.example.blogapi.dto.BlogPostRequest;
import com.example.blogapi.dto.BlogPostResponse;
import com.example.blogapi.entity.BlogPost;
import com.example.blogapi.exception.BlogPostNotFoundException;
import com.example.blogapi.repository.BlogPostRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BlogPostServiceTest {

    @Test
    void createSavesAndReturnsBlogPost() {
        BlogPostRepository repository = Mockito.mock(BlogPostRepository.class);
        BlogPostService service = new BlogPostService(repository);
        when(repository.save(any(BlogPost.class))).thenAnswer(invocation -> {
            BlogPost post = invocation.getArgument(0);
            return post;
        });

        BlogPostResponse response = service.create(
                new BlogPostRequest("Hello Spring", "My first post", "Ada", true));

        assertEquals("Hello Spring", response.title());
        assertEquals("Ada", response.author());
        verify(repository).save(any(BlogPost.class));
    }

    @Test
    void findByIdThrowsWhenPostDoesNotExist() {
        BlogPostRepository repository = Mockito.mock(BlogPostRepository.class);
        BlogPostService service = new BlogPostService(repository);
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(BlogPostNotFoundException.class, () -> service.findById(99L));
    }
}
