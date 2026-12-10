package org.example.jpabook.backend.chat;

import java.time.LocalDateTime;
import java.util.List;

public record ChatRoomResponse(Long id, String title, boolean ended, LocalDateTime createdAt, String sourceTitle, String sourceBody, List<ChatMessageResponse> messages){
    public static ChatRoomResponse from(ChatRoom room, List<ChatMessage> messages){
        return new ChatRoomResponse(room.getId(), room.getTitle(), room.isEnded(), room.getCreateat(),room.getSourcetitle(), room.getSourcebody(), messages.stream().map(ChatMessageResponse::from).toList());
    }
}

