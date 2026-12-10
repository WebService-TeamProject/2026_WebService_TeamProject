package org.example.jpabook.backend.chat;

import org.example.jpabook.backend.account.AccountRepository;
import org.example.jpabook.backend.post.PostResponse;
import org.example.jpabook.backend.post.PostService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ChatHistoryService{
    private final ChatRoomRepository rooms;
    private final ChatMessageRepository messages;
    private final AccountRepository accounts;
    private final PostService postService;

    public ChatHistoryService(ChatRoomRepository rooms, ChatMessageRepository messages, AccountRepository accounts, PostService postService){
        this.rooms = rooms;
        this.messages = messages;
        this.accounts = accounts;
        this.postService = postService;
    }

    @Transactional
    public ChatRoomResponse createRoom(String email, Long postid){
        ChatRoom room = new ChatRoom(userid(email));

        if (postid != null){
            PostResponse post = postService.getPost(postid);
            room.setSourcePost(post.title(), post.body());
        }
        rooms.save(room);

        String greeting = postid == null ? "안녕하세요. 오늘은 어떤 마음으로 찾아오셨나요? 잘 정리된 이야기가 아니어도 괜찮아요." : "이 고민에 대해 어떤 마음이 드는지 편하게 이야기해주세요. 선택한 게시글을 참고해 대화를 시작할 수 있어요.";
        messages.save(new ChatMessage(room.getId(), "assistant", greeting));

        return response(room);
    }

    @Transactional(readOnly = true)
    public List<ChatRoomResponse> listRooms(String email){
        return rooms.findByUseridOrderByIdDesc(userid(email))
                .stream()
                .map(this::response)
                .toList();
    }

    @Transactional(readOnly = true)
    public ChatRoomResponse getRoom(Long id, String email){
        return response(ownedRoom(id, email));
    }

    @Transactional
    public ChatRoomResponse saveTurn(Long id, String email, String question, String answer){
        ChatRoom room = ownedRoom(id, email);

        if (room.isEnded()){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "종료된 상담이에요.");
        }

        if (question == null || question.isBlank() || question.length() > 3000){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "질문은 1~3000자로 입력해주세요.");
        }

        if (answer == null || answer.isBlank()){
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI 답변이 비어 있어요.");
        }
        String content = question.strip();
        messages.save(new ChatMessage(id, "user", content));
        messages.save(new ChatMessage(id, "assistant", answer));
        room.updateTitle(content);

        return response(room);
    }

    @Transactional
    public ChatRoomResponse endRoom(Long id, String email){
        ChatRoom room = ownedRoom(id, email);
        room.end();

        return response(room);
    }

    private Long userid(String email){
        return accounts.findByEmail(email).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "계정을 찾을 수 없어요.")).getId();
    }

    private ChatRoom ownedRoom(Long id, String email){
        return rooms.findByIdAndUserid(id, userid(email)).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "본인의 상담 기록을 찾을 수 없어요."));
    }

    private ChatRoomResponse response(ChatRoom room){
        return ChatRoomResponse.from(room, messages.findByRoomidOrderByIdAsc(room.getId()));
    }
}