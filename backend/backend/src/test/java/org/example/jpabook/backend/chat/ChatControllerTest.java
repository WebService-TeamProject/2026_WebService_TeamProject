package org.example.jpabook.backend.chat;

import org.example.jpabook.backend.account.AccountRepository;
import org.example.jpabook.backend.account.SecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = ChatController.class, properties = {"GROQ_API_KEY=", "GEMINI_API="})
@Import({ChatService.class, SecurityConfig.class})
class ChatControllerTest {
    @Autowired
    private MockMvc mvc;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @MockitoBean
    private AccountRepository accounts;

    @MockitoBean
    private UserDetailsService users;

    @Test
    void requiresAuthenticationAndCsrf() throws Exception {
        var token = mvc.perform(get("/api/chat")).andExpect(status().isNoContent()).andReturn().getResponse().getCookie("XSRF-TOKEN");
        mvc.perform(post("/api/chat")).andExpect(status().isForbidden());
        mvc.perform(post("/api/chat").cookie(token).header("X-XSRF-TOKEN", token.getValue()))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void validatesMessagesAndRequiresAProvider() throws Exception {
        var passwordHash = passwordEncoder.encode("password");
        given(users.loadUserByUsername("tester")).willAnswer(invocation -> User.withUsername("tester")
                .password(passwordHash).roles("USER").build());
        var token = mvc.perform(get("/api/chat")).andExpect(status().isNoContent()).andReturn().getResponse().getCookie("XSRF-TOKEN");
        var authorization = "Basic " + Base64.getEncoder().encodeToString(
                "tester:password".getBytes(StandardCharsets.UTF_8));

        for (String role : new String[]{"system", "assistant", "user"}) {
            var request = post("/api/chat").cookie(token)
                    .header("X-XSRF-TOKEN", token.getValue())
                    .header(HttpHeaders.AUTHORIZATION, authorization)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("""
                            {"messages":[{"role":"%s","content":"발표가 걱정돼요."}]}
                            """.formatted(role));
            mvc.perform(request).andExpect(role.equals("user")
                    ? status().isServiceUnavailable() : status().isBadRequest());
        }
    }
}
