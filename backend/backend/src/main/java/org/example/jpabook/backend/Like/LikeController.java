package org.example.jpabook.backend.Like;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/posts/{postid}/likes")
public class LikeController {
    private final LikeService likeService;
    public LikeController(LikeService likeService){
        this.likeService = likeService;
    }

    @PostMapping
    @SecurityRequirement(name = "basicAuth")
    public LikeResponse like(@PathVariable("postid") Long postid, Principal principal){
        String email = principal == null ? null : principal.getName();
        return likeService.like(postid,email);
    }

    @DeleteMapping
    @SecurityRequirement(name = "basicAuth")
    public LikeResponse unlikes(@PathVariable("postid") Long postid, Principal principal){
        String email = principal == null ? null : principal.getName();
        return likeService.unlike(postid, email);
    }

    @GetMapping
    @SecurityRequirement(name = "basicAuth")
    public LikeResponse getlikes(@PathVariable("postid") Long postid, Principal principal){
        String email = principal == null ? null : principal.getName();
        return likeService.getLikes(postid, email);
    }
}
