package org.example.jpabook.backend.post;

import org.example.jpabook.backend.Attachment.AttachmentService;
import org.example.jpabook.backend.Like.LikeRepository;
import org.example.jpabook.backend.account.AccountRepository;
import org.example.jpabook.backend.comment.CommentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class PostService {
    private final PostRepository postRepository;
    private final AccountRepository accounts;
    private final AttachmentService attachmentService;
    private final CommentRepository commentRepository;
    private final LikeRepository likeRepository;

    public PostService(PostRepository postRepository, AccountRepository accounts, AttachmentService attachmentService,
                       CommentRepository commentRepository, LikeRepository likeRepository) {
        this.postRepository = postRepository;
        this.accounts = accounts;
        this.attachmentService = attachmentService;
        this.commentRepository = commentRepository;
        this.likeRepository = likeRepository;
    }

    public List<PostResponse> listPosts(String keyword) {
        if((keyword == null) || keyword.isBlank()){
            return postRepository.findAllByOrderByCreatedAtDescIdDesc();
        }
        return postRepository.findByTitleContainingOrBodyContainingOrderByCreatedAtDescIdDesc(keyword, keyword);
    }

    public List<PostResponse> listMyPosts(String email) {
        return postRepository.findByAuthorEmailOrderByCreatedAtDescIdDesc(email);
    }

    public PostResponse getPost(Long id) {
        return postRepository.findProjectedById(id)
                .orElseThrow(PostService::postNotFound);
    }

    @Transactional
    public PostResponse createPost(String email, PostRequest request) {
        var author = accounts.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "계정을 찾을 수 없어요."));
        return postRepository.save(new Post(author, request)).toResponse();
    }

    @Transactional
    public PostResponse updatePost(Long id, String email, PostRequest request) {
        var post = getOwnedPost(id, email);
        post.update(request);
        return post.toResponse();
    }

    @Transactional
    public void deletePost(Long id, String email) {
        var post = getOwnedPost(id, email);
        attachmentService.delete(id);
        commentRepository.deleteByPostid(id);
        likeRepository.deleteByPostid(id);
        postRepository.delete(post);
    }

    private Post getOwnedPost(Long id, String email) {
        var post = postRepository.findForUpdateById(id).orElseThrow(PostService::postNotFound);
        if (!post.isOwnedBy(email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "본인이 작성한 글만 변경할 수 있어요.");
        }
        return post;
    }

    private static ResponseStatusException postNotFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "게시글을 찾을 수 없어요.");
    }

    @Transactional
    public PostResponse createpostfile(String email, PostRequest request, List<MultipartFile> files){
        PostResponse post = createPost(email, request);
        attachmentService.save(post.id(), files);
        return post;
    }
}