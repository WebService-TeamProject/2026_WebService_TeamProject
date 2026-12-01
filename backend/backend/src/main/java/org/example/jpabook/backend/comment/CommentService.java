package org.example.jpabook.backend.comment;

import org.example.jpabook.backend.account.AccountRepository;
import org.example.jpabook.backend.post.PostRepository;

public class CommentService {
    private final CommentRepository commentRepository;
    private final PostRepository postRepository;
    private final AccountRepository accountRepository;

    public CommentService ( CommentRepository commentRepository, PostRepository postRepository, AccountRepository accountRepository){
        this.accountRepository = accountRepository;
        this.commentRepository = commentRepository;
        this.postRepository = postRepository;
    }
}
