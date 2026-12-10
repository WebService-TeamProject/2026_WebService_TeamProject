package org.example.jpabook.backend.chat;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/chat/rooms")
@SecurityRequirement(name = "basicAuth")
public class ChatHistoryController {
    private final ChatHistoryService history;
    private final ChatService chatService;

    public ChatHistoryController(ChatHistoryService history, ChatService chatService){
        this.history = history;
        this.chatService = chatService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ChatRoomResponse createRoom(@RequestBody(required = false) CreateRoomRequest request, Principal principal){
        Long postid = request == null ? null : request.postid();

        return history.createRoom(principal.getName(), postid);
    }

    @GetMapping
    public List<ChatRoomResponse> listRooms(Principal principal){
        return history.listRooms(principal.getName());
    }

    @GetMapping("/{id}")
    public ChatRoomResponse getRoom(@PathVariable("id") Long id, Principal principal){
        return history.getRoom(id, principal.getName());
    }

    @PostMapping("/{id}/messages")
    public ChatRoomResponse sendMessage(@PathVariable("id") Long id, @Valid @RequestBody ChatController.ChatRequest request, Principal principal){
        String email = principal.getName();
        ChatRoomResponse room = history.getRoom(id, email);

        if (room.ended()){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "종료된 상담이에요.");
        }
        ChatController.SourcePost sourcePost = null;

        if (room.sourceTitle() != null){
            sourcePost = new ChatController.SourcePost(room.sourceTitle(), room.sourceBody());
        }

        String answer = chatService.reply(new ChatController.ChatRequest(request.messages(), sourcePost));
        String question = request.messages()
                .get(request.messages().size() - 1)
                .content();

        return history.saveTurn(id, email, question, answer);
    }

    @PostMapping("/{id}/end")
    public ChatRoomResponse endRoom(
            @PathVariable("id") Long id,
            Principal principal){
        return history.endRoom(id, principal.getName());
    }

    public record CreateRoomRequest(Long postid){
    }
}