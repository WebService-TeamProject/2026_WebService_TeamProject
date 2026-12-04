package org.example.jpabook.backend.Like;

import org.example.jpabook.backend.account.Account;
import org.example.jpabook.backend.account.AccountRepository;
import org.example.jpabook.backend.post.PostRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LikeService {
    private final LikeRepository likeRepository;
    private final PostRepository postRepository;
    private final AccountRepository accountRepository;

    public LikeService(LikeRepository likeRepository, PostRepository postRepository, AccountRepository accountRepository){
        this.likeRepository = likeRepository;
        this.postRepository = postRepository;
        this.accountRepository = accountRepository;
    }

    @Transactional
    public LikeResponse like(Long postid, String email){
        if(email == null){
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "로그인이 필요합니다.");
        }
        Account account = accountRepository.findByEmail(email).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "회원을 찾을 수 없습니."));
        postRepository.findById(postid).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "게시글을 찾을 수 없습니다."));
        boolean exists = likeRepository.findByUseridAndPostid((account.getId()),postid).isPresent();

        if(!exists){
            Like like = new Like(postid, account.getId());
            likeRepository.save(like);
        }
        long count = likeRepository.countByPostid(postid);
        return new LikeResponse(postid, count, true);
    }
    @Transactional
    public LikeResponse unlike(Long postid, String email){
        if(email == null){
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "로그인이 필요합니다.");
        }
        Account account = accountRepository.findByEmail(email).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "회원을 찾을 수 없습니다."));
        postRepository.findById(postid).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "게시글을 찾을 수 없습니다."));
        Like like = likeRepository.findByUseridAndPostid(account.getId(), postid).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "공감 내역을 찾을 수 없습니다."));
        likeRepository.delete(like);
        long count = likeRepository.countByPostid(postid);
        return new LikeResponse(postid, count, false);
    }
    @Transactional(readOnly = true)
    public LikeResponse getLikes(Long postid, String email){
        postRepository.findById(postid).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "게시글을 찾을 수 없습니다."));
        boolean liked = false;
        if(email != null){
            Account account = accountRepository.findByEmail(email).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "회원을 찾을 수 없습니다."));
            liked = likeRepository.findByUseridAndPostid(account.getId(), postid).isPresent();
        }
        long count = likeRepository.countByPostid(postid);
        return new LikeResponse(postid, count, liked);
    }
}
