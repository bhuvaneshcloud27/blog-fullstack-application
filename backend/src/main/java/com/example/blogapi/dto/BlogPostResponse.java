package com.example.blogapi.dto;

import java.time.LocalDateTime;

/** Output shape returned to API clients. The database entity is not exposed directly. */
public record BlogPostResponse(
        Long id,
        String title,
        String content,
        String author,
        boolean published,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
