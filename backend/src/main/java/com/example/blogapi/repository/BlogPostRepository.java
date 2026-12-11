package com.example.blogapi.repository;

import com.example.blogapi.entity.BlogPost;
import org.springframework.data.jpa.repository.JpaRepository;

/** Spring Data creates the implementation at runtime; no SQL CRUD code is required here. */
public interface BlogPostRepository extends JpaRepository<BlogPost, Long> {
}
