package org.example.jpabook.backend.chat;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "maeum_chat_rooms")
public class ChatRoom{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userid;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(nullable = false)
    private boolean ended;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createat;

    @Column(name = "source_title", length = 80)
    private String sourcetitle;

    @Column(name = "source_body", length = 3000)
    private String sourcebody;
    protected ChatRoom(){

    }

    public ChatRoom(Long userid){
        this.userid = userid;
        this.title = "새로운 마음 이야기";
        this.ended = false;
        this.createat = LocalDateTime.now();
    }

    public void setSourcePost(String title, String body){
        this.sourcetitle = title;
        this.sourcebody = body;
        this.title = "고민: " + title;
    }

    public void updateTitle(String content){
        if ("새로운 마음 이야기".equals(this.title)){
            this.title = content.substring(0, Math.min(content.length(), 28));
        }
    }

    public void end(){
        this.ended = true;
    }

    public Long getId() {
        return id;
    }

    public Long getUserid() {
        return userid;
    }

    public String getTitle() {
        return title;
    }

    public boolean isEnded() {
        return ended;
    }

    public LocalDateTime getCreateat() {
        return createat;
    }

    public String getSourcetitle() {
        return sourcetitle;
    }

    public String getSourcebody() {
        return sourcebody;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setUserid(Long userid) {
        this.userid = userid;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setEnded(boolean ended) {
        this.ended = ended;
    }

    public void setCreateat(LocalDateTime createat) {
        this.createat = createat;
    }

    public void setSourcetitle(String sourcetitle) {
        this.sourcetitle = sourcetitle;
    }

    public void setSourcebody(String sourcebody) {
        this.sourcebody = sourcebody;
    }
}