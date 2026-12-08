package org.example.jpabook.backend.account;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthController.class)
@Import(SecurityConfig.class)
class AuthControllerTest {
    @Autowired
    private MockMvc mvc;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @MockitoBean
    private UserDetailsService users;

    @Test
    void reportsGoogleUnavailableWithoutRegistration() throws Exception {
        mvc.perform(get("/api/auth/providers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.google").value(false));
    }

    @Test
    void restoresLoginFromSessionAndInvalidatesItOnLogout() throws Exception {
        var email = "session@example.com";
        var password = "test-password";
        given(users.loadUserByUsername(email)).willReturn(User.withUsername(email)
                .password(passwordEncoder.encode(password)).roles("USER").build());

        var anonymous = mvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized()).andReturn();
        assertNull(anonymous.getRequest().getSession(false));
        var token = anonymous.getResponse().getCookie("XSRF-TOKEN");

        mvc.perform(post("/api/auth/login").param("email", email).param("password", password))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/auth/login").param("email", email).param("password", "wrong")
                        .cookie(token).header("X-XSRF-TOKEN", token.getValue()))
                .andExpect(status().isUnauthorized());

        var login = mvc.perform(post("/api/auth/login").param("email", email).param("password", password)
                        .cookie(token).header("X-XSRF-TOKEN", token.getValue()))
                .andExpect(status().isNoContent()).andReturn();
        var session = (MockHttpSession) login.getRequest().getSession(false);
        var refreshedToken = mvc.perform(get("/api/auth/me").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.password").doesNotExist())
                .andReturn().getResponse().getCookie("XSRF-TOKEN");

        mvc.perform(post("/api/auth/logout").session(session))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/auth/logout").session(session)
                        .cookie(refreshedToken).header("X-XSRF-TOKEN", refreshedToken.getValue()))
                .andExpect(status().isNoContent())
                .andExpect(cookie().maxAge("JSESSIONID", 0))
                .andExpect(cookie().path("JSESSIONID", "/"));
        assertTrue(session.isInvalid());
        mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
    }
}
