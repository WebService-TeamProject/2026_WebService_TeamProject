package org.example.jpabook.backend.account;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

@RestController
public class AuthController {
    private final ObjectProvider<ClientRegistrationRepository> clients;

    public AuthController(ObjectProvider<ClientRegistrationRepository> clients) {
        this.clients = clients;
    }

    @GetMapping("/api/auth/providers")
    public LoginProviders providers() {
        var registrations = clients.getIfAvailable();
        return new LoginProviders(registrations != null && registrations.findByRegistrationId("google") != null);
    }

    @GetMapping("/api/auth/me")
    public CurrentAccount me(Principal principal) {
        return new CurrentAccount(principal.getName());
    }

    public record CurrentAccount(String email) {
    }

    public record LoginProviders(boolean google) {
    }
}
