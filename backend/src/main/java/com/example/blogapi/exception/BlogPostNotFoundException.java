package com.example.blogapi.exception;

public class BlogPostNotFoundException extends RuntimeException {
    public BlogPostNotFoundException(Long id) {
        super("Blog post with id " + id + " was not found");
    }
}
