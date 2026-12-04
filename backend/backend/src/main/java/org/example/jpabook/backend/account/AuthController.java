package org.example.jpabook.backend.account;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

@RestController
public class AuthController {
    @GetMapping("/api/auth/me")
    public CurrentAccount me(Principal principal) {
        return new CurrentAccount(principal.getName());
    }

    public record CurrentAccount(String email) {
    }
}
