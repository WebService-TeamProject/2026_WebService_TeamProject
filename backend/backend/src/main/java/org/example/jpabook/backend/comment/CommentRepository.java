package org.example.jpabook.backend.comment;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByPostidOrderByIdAsc (Long postid);
    void deleteByPostid(Long postid);
}