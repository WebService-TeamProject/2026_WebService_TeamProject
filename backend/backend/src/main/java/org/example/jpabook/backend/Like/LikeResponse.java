package org.example.jpabook.backend.Like;

public record LikeResponse(Long postid, long count, boolean liked) {
}
