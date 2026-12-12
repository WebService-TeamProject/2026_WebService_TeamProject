package org.example.jpabook.backend.post;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;


import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/posts")
public class PostController {
    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    @GetMapping
    public List<PostResponse> listPosts(@RequestParam(name = "keyword", required = false) String keyword){
        return postService.listPosts(keyword);
    }

    @GetMapping("/mine")
    @SecurityRequirement(name = "basicAuth")
    public List<PostResponse> listMyPosts(Principal principal) {
        return postService.listMyPosts(principal.getName());
    }

    @GetMapping("/{id}")
    public PostResponse getPost(@PathVariable("id") Long id) {
        return postService.getPost(id);
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    @SecurityRequirement(name = "basicAuth")
    public PostResponse createPost(@Valid @RequestBody PostRequest request, Principal principal) {
        return postService.createPost(principal.getName(), request);
    }

    @PutMapping("/{id}")
    @SecurityRequirement(name = "basicAuth")
    public PostResponse updatePost(@PathVariable("id") Long id, @Valid @RequestBody PostRequest request,
                                   Principal principal) {
        return postService.updatePost(id, principal.getName(), request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @SecurityRequirement(name = "basicAuth")
    public void deletePost(@PathVariable("id") Long id, Principal principal) {
        postService.deletePost(id, principal.getName());
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    @SecurityRequirement(name = "basicAuth")
    public PostResponse createpostfile(@Valid @ModelAttribute PostRequest request, Principal principal) {
        return postService.createpostfile(principal.getName(), request, request.files());
    }
}
