package org.example.jpabook.backend.chat;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ChatRoomRepository extends JpaRepository<ChatRoom, Long> {
    List<ChatRoom> findByUseridOrderByIdDesc(Long userid);
    Optional<ChatRoom> findByIdAndUserid(Long id, Long userid);
}
