package org.example.jpabook.backend.Like;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LikeRepository extends JpaRepository<Like, Long> {
    Optional<Like> findByUseridAndPostid(Long userid, Long postid);
    long countByPostid(Long postid);
    void deleteByPostid(Long postid);
}