package org.example.jpabook.backend.chat;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "maeum_chat_messages")
public class ChatMessage{

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "room_id", nullable = false)
    private Long roomid;

    @Column(nullable = false, length = 10)
    private String role;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createat;

    protected ChatMessage(){

    }

    public ChatMessage(Long roomid, String role, String content){
        this.roomid = roomid;
        this.role = role;
        this.content = content;
        this.createat = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Long getRoomid() {
        return roomid;
    }

    public String getRole() {
        return role;
    }

    public String getContent() {
        return content;
    }

    public LocalDateTime getCreateat() {
        return createat;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setRoomid(Long roomid) {
        this.roomid = roomid;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public void setCreateat(LocalDateTime createat) {
        this.createat = createat;
    }
}