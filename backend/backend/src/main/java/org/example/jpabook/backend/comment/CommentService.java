package org.example.jpabook.backend.comment;

import org.example.jpabook.backend.account.Account;
import org.example.jpabook.backend.account.AccountRepository;
import org.example.jpabook.backend.post.PostRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.ArrayList;
import java.util.List;

@Service
public class CommentService {
    private final CommentRepository commentRepository;
    private final PostRepository postRepository;
    private final AccountRepository accountRepository;

    public CommentService(CommentRepository commentRepository, PostRepository postRepository, AccountRepository accountRepository) {
        this.accountRepository = accountRepository;
        this.commentRepository = commentRepository;
        this.postRepository = postRepository;
    }

    @Transactional
    public CommentResponse createComment(Long postid, String email, CommentRequest request) {
        if (email == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "로그인이 필요합니다.");
        }

        postRepository.findById(postid).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "게시글을 찾을 수 없습니다."));
        Account account = accountRepository.findByEmail(email).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "회원을 찾을 수 없습니다."));

        Comment comment = new Comment(postid, account.getId(), request.body());
        Comment saved = commentRepository.save(comment);

        return new CommentResponse(saved.getId(), saved.getPostid(), saved.getBody(), saved.getCreateat(), true);
    }

    public List<CommentResponse> getComments(Long postid, String email) {
        postRepository.findById(postid).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "게시글을 찾을 수 없습니다."));
        Long userid = null;

        if (email != null) {
            Account account = accountRepository.findByEmail(email).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "회원 정보를 찾을 수 없습니다."));
            userid = account.getId();
        }

        List<Comment> comments = commentRepository.findByPostidOrderByIdAsc(postid);
        List<CommentResponse> responses = new ArrayList<>();

        for (Comment comment : comments) {
            boolean mine = userid != null && userid.equals(comment.getUserid());
            responses.add(new CommentResponse(comment.getId(), comment.getPostid(), comment.getBody(), comment.getCreateat(), mine));
        }

        return responses;
    }

    @Transactional
    public CommentResponse updateComment(Long commentid, String email, CommentRequest request) {
        if (email == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "로그인이 필요합니다.");
        }

        Account account = accountRepository.findByEmail(email).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "회원을 찾을 수 없습니다."));
        Comment comment = commentRepository.findById(commentid).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "댓글을 찾을 수 없습니다."));

        if (!comment.getUserid().equals(account.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "본인 댓글만 수정 가능합니다.");
        }

        comment.setBody(request.body());
        Comment saved = commentRepository.save(comment);

        return new CommentResponse(saved.getId(), saved.getPostid(), saved.getBody(), saved.getCreateat(), true);
    }
    @Transactional
    public void deleteComment(Long commentid, String email){
        if(email == null){
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "로그인이 필요합니다.");
        }
        Account account = accountRepository.findByEmail(email).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "회원님 정보를 찾을 수 없습니다."));
        Comment comment = commentRepository.findById(commentid).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "댓글을 찾을 수 없습니다."));

        if (!comment.getUserid().equals(account.getId())){
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "본인 댓글만 삭제가 가능합니다.");
        }
        commentRepository.delete(comment);
    }
}