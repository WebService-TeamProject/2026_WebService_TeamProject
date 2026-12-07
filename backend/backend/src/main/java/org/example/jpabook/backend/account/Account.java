package org.example.jpabook.backend.account;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "maeum_users")
public class Account {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String email;
    private String passwordHash;
    private String googleSubject;

    protected Account() {
    }

    Account(String email, String googleSubject) {
        this.email = email;
        this.googleSubject = googleSubject;
    }

    public String email() {
        return email;
    }

    String passwordHash() {
        return passwordHash;
    }
    public Long getId() {
        return id;
    }
}
