package org.example.jpabook.backend.Attachment;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "maeum_attachments")
public class Attachment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "post_id", nullable = false)
    private Long postid;

    @Column(name = "original_name", nullable = false)
    private String originalname;

    @Column(name = "stored_name", nullable = false, unique = true, length = 36)
    private String storedname;

    @Column(name = "content_type", nullable = false)
    private String contenttype;

    @Column(name = "file_size", nullable = false)
    private Long size;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createat;

    protected Attachment(){

    }
    public Attachment(Long postid, String originalname, String storedname, String contenttype, Long size){
        this.postid = postid;
        this.originalname = originalname;
        this.storedname = storedname;
        this.contenttype = contenttype;
        this.size = size;
        this.createat = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Long getPostid() {
        return postid;
    }

    public String getOriginalname() {
        return originalname;
    }

    public String getStoredname() {
        return storedname;
    }

    public String getContenttype() {
        return contenttype;
    }

    public Long getSize() {
        return size;
    }

    public LocalDateTime getCreateat() {
        return createat;
    }
}
