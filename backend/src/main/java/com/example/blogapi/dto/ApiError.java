package com.example.blogapi.dto;

import java.time.Instant;
import java.util.Map;

/** One predictable JSON shape for API errors. */
public record ApiError(
        Instant timestamp,
        int status,
        String error,
        String message,
        String path,
        Map<String, String> validationErrors
) {
}
