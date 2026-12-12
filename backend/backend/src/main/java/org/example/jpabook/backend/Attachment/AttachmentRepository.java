package org.example.jpabook.backend.Attachment;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AttachmentRepository extends JpaRepository<Attachment, Long> {
    List<Attachment> findByPostidOrderByIdAsc(Long postid);
    void deleteByPostid(Long postid);
}