package org.example.jpabook.backend.comment;

import jakarta.persistence.*;

import javax.annotation.processing.Generated;
import java.time.LocalDateTime;

@Entity
@Table(name = "maeum_comments")
public class Comment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "post_id", nullable = false)
    private Long postid;

    @Column(name = "user_id", nullable = false)
    private Long userid;

    @Column(nullable = false, length = 1000)
    private String body;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createat;

    protected Comment(){
    }

    public Comment(Long postid, Long userid, String body){
        this.postid = postid;
        this.userid = userid;
        this.body = body;
        this.createat = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Long getPostid() {
        return postid;
    }

    public Long getUserid() {
        return userid;
    }

    public String getBody() {
        return body;
    }

    public LocalDateTime getCreateat() {
        return createat;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setPostid(Long postid) {
        this.postid = postid;
    }

    public void setUserid(Long userid) {
        this.userid = userid;
    }

    public void setBody(String body) {
        this.body = body;
    }

    public void setCreateat(LocalDateTime createat) {
        this.createat = createat;
    }
}
