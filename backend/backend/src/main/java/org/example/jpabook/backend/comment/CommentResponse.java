package org.example.jpabook.backend.comment;

import java.time.LocalDateTime;

public record CommentResponse(
        Long id, Long postid, String body, LocalDateTime createat, boolean mine
) {
}
