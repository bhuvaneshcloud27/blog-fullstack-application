package com.example.blogapi.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Input shape accepted by POST and PUT. Validation runs before the controller method. */
public record BlogPostRequest(
        @NotBlank(message = "Title is required")
        @Size(max = 150, message = "Title must be 150 characters or fewer")
        String title,

        @NotBlank(message = "Content is required")
        @Size(max = 20000, message = "Content must be 20000 characters or fewer")
        String content,

        @NotBlank(message = "Author is required")
        @Size(max = 100, message = "Author must be 100 characters or fewer")
        String author,

        boolean published
) {
}
