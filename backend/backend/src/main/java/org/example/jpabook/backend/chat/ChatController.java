package org.example.jpabook.backend.chat;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
public class ChatController {
    private final ChatService service;

    public ChatController(ChatService service) {
        this.service = service;
    }

    @GetMapping("/api/chat")
    ResponseEntity<Void> prepare() {
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/api/chat")
    ResponseEntity<Map<String, String>> reply(@Valid @RequestBody ChatRequest request) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(Map.of("reply", service.reply(request)));
    }

    record ChatRequest(
            @NotEmpty @Size(max = 13) List<@NotNull @Valid Message> messages,
            @Valid SourcePost sourcePost
    ) {}

    record Message(
            @NotBlank @Pattern(regexp = "user|assistant") String role,
            @NotBlank @Size(max = 3000) String content
    ) {}

    record SourcePost(
            @NotBlank @Size(max = 80) String title,
            @NotBlank @Size(max = 3000) String body
    ) {}
}
