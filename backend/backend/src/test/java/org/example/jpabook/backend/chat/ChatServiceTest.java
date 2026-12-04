package org.example.jpabook.backend.chat;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class ChatServiceTest {
    private final RestClient.Builder groqClient = RestClient.builder().baseUrl("https://groq.example");
    private final RestClient.Builder geminiClient = RestClient.builder().baseUrl("https://gemini.example");
    private final MockRestServiceServer groq = MockRestServiceServer.bindTo(groqClient).build();
    private final MockRestServiceServer gemini = MockRestServiceServer.bindTo(geminiClient).build();
    private final ChatController.ChatRequest request = new ChatController.ChatRequest(
            List.of(new ChatController.Message("user", "발표가 걱정돼요.")),
            new ChatController.SourcePost("발표", "가상 게시글"));

    @Test
    void returnsGroqReplyWithoutCallingGemini() {
        groq.expect(requestTo("https://groq.example/chat/completions"))
                .andExpect(header("Authorization", "Bearer groq-test-key"))
                .andExpect(content().string(containsString("가상 게시글")))
                .andRespond(withSuccess("""
                        {"choices":[{"message":{"content":"Groq 답변"}}]}
                        """, MediaType.APPLICATION_JSON));

        assertEquals("Groq 답변", service("groq-test-key").reply(request));
        groq.verify();
        gemini.verify();
    }

    @Test
    void fallsBackToGeminiOnGroqRateLimit() {
        groq.expect(requestTo("https://groq.example/chat/completions"))
                .andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS));
        expectGeminiReply();

        assertEquals("Gemini 답변", service("groq-test-key").reply(request));
        groq.verify();
        gemini.verify();
    }

    @Test
    void usesGeminiWhenGroqKeyIsMissing() {
        expectGeminiReply();

        assertEquals("Gemini 답변", service("").reply(request));
        groq.verify();
        gemini.verify();
    }

    @Test
    void doesNotFallBackWhenGroqFiltersContent() {
        groq.expect(requestTo("https://groq.example/chat/completions"))
                .andRespond(withSuccess("""
                        {"choices":[{"finish_reason":"content_filter","message":{"content":null}}]}
                        """, MediaType.APPLICATION_JSON));

        var error = assertThrows(ResponseStatusException.class, () -> service("groq-test-key").reply(request));
        assertEquals(422, error.getStatusCode().value());
        groq.verify();
        gemini.verify();
    }

    private ChatService service(String groqKey) {
        return new ChatService(groqKey, "groq-model", "gemini-test-key", "gemini-model",
                groqClient.build(), geminiClient.build());
    }

    private void expectGeminiReply() {
        gemini.expect(requestTo("https://gemini.example/models/gemini-model:generateContent"))
                .andExpect(header("x-goog-api-key", "gemini-test-key"))
                .andExpect(content().string(containsString("가상 게시글")))
                .andRespond(withSuccess("""
                        {"candidates":[{"content":{"parts":[{"text":"Gemini 답변"}]}}]}
                        """, MediaType.APPLICATION_JSON));
    }
}
