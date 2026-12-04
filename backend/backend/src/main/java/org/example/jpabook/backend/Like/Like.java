package org.example.jpabook.backend.Like;

import jakarta.persistence.*;
import org.example.jpabook.backend.account.Account;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

@Entity
@Table(name = "maeum_likes")
public class Like {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "post_id", nullable = false)
    private Long postid;

    @Column(name = "user_id", nullable = false)
    private Long userid;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createat;

    protected Like(){

    }
    public Like(Long postid, Long userid){
        this.postid = postid;
        this.userid = userid;
        this.createat = LocalDateTime.now();
    }
    public Long getId(){
        return id;
    }
    public Long getPostid(){
        return postid;
    }
    public Long getUserid(){
        return userid;
    }
    public LocalDateTime getCreateat(){
        return createat;
    }
}
