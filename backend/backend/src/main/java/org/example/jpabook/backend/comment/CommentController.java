package org.example.jpabook.backend.comment;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

import java.security.Principal;

@RestController
@RequestMapping("/api")
public class CommentController {
    private final CommentService commentService;

    public CommentController (CommentService commentService){
        this.commentService = commentService;
    }
    @PostMapping("/posts/{postid}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    @SecurityRequirement(name = "basicAuth")
    public CommentResponse createComment(
            @PathVariable("postid") Long postid,
            @Valid
            @RequestBody CommentRequest request, Principal principal
    ){
        return commentService.createComment(postid, principal.getName(), request);
    }

    @GetMapping("/posts/{postid}/comments")
    @SecurityRequirement(name = "basicAuth")
    public List<CommentResponse> getComments(@PathVariable("postid") Long postid, Principal principal){
        String email = null;

        if(principal != null){
            email = principal.getName();
        }
        return commentService.getComments(postid, email);
    }
    @PutMapping("/comments/{commentid}")
    @SecurityRequirement(name = "basicAuth")
    public CommentResponse updateComment(@PathVariable("commentid") Long commentid, @Valid @RequestBody CommentRequest request, Principal principal){
        return commentService.updateComment(commentid, principal.getName(), request);
    }

    @DeleteMapping("/comments/{commentid}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @SecurityRequirement(name = "basicAuth")
    public void deleteComment(@PathVariable("commentid") Long commentid, Principal principal){
        commentService.deleteComment(commentid, principal.getName());
    }
}
