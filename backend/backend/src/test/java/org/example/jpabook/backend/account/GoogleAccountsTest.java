package org.example.jpabook.backend.account;

import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class GoogleAccountsTest {
    private final AccountRepository accounts = mock(AccountRepository.class);
    private final GoogleAccounts google = new GoogleAccounts(accounts);

    @Test
    void createsAccountWithoutPasswordOnFirstSignIn() {
        when(accounts.save(any(Account.class))).thenAnswer(invocation -> {
            Account registered = invocation.getArgument(0);
            assertEquals("new@example.com", registered.email());
            assertNull(registered.passwordHash());
            return registered;
        });

        assertEquals("new@example.com", google.signIn(user("New@example.com", true)).getName());
    }

    @Test
    void usesStoredAccountEmailWhenGoogleEmailChanges() {
        when(accounts.findByGoogleSubject("google-user"))
                .thenReturn(Optional.of(new Account("original@example.com", "google-user")));

        assertEquals("original@example.com", google.signIn(user("new@example.com", true)).getName());
    }

    @Test
    void doesNotLinkExistingAccountByEmail() {
        when(accounts.findByEmail("existing@example.com"))
                .thenReturn(Optional.of(new Account("existing@example.com", null)));

        var failure = assertThrows(OAuth2AuthenticationException.class,
                () -> google.signIn(user("existing@example.com", true)));
        assertEquals(GoogleAccounts.EMAIL_IN_USE, failure.getError().getErrorCode());
    }

    @Test
    void concurrentSignInUsesTheAccountThatWasJustCreated() {
        var registered = new Account("new@example.com", "google-user");
        when(accounts.findByGoogleSubject("google-user"))
                .thenReturn(Optional.empty())
                .thenReturn(Optional.of(registered));
        when(accounts.save(any(Account.class))).thenThrow(new DataIntegrityViolationException("duplicate subject"));

        assertEquals("new@example.com", google.signIn(user("new@example.com", true)).getName());
    }

    @Test
    void rejectsUnverifiedEmailBeforeAccessingAccounts() {
        assertThrows(OAuth2AuthenticationException.class, () -> google.signIn(user("new@example.com", false)));
        verifyNoInteractions(accounts);
    }

    private static DefaultOidcUser user(String email, boolean verified) {
        var now = Instant.now();
        var token = new OidcIdToken("test-token", now, now.plusSeconds(60),
                Map.of("sub", "google-user", "email", email, "email_verified", verified));
        return new DefaultOidcUser(List.of(new SimpleGrantedAuthority("OIDC_USER")), token);
    }
}
