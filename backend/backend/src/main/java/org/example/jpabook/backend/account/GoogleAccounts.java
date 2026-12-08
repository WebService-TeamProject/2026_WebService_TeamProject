package org.example.jpabook.backend.account;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.oidc.OidcUserInfo;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
class GoogleAccounts {
    static final String EMAIL_IN_USE = "email_in_use";
    private static final String LOCAL_EMAIL = "maeum_account_email";
    private final AccountRepository accounts;

    GoogleAccounts(AccountRepository accounts) {
        this.accounts = accounts;
    }

    OidcUser signIn(OidcUser googleUser) {
        String subject = googleUser.getIdToken().getSubject();
        String email = googleUser.getIdToken().getEmail();
        if (subject == null || subject.isBlank() || subject.length() > 255
                || email == null || email.isBlank() || email.length() > 100
                || !Boolean.TRUE.equals(googleUser.getIdToken().getEmailVerified())) {
            throw new OAuth2AuthenticationException("invalid_google_account");
        }

        String verifiedEmail = email.toLowerCase(Locale.ROOT);
        Account account = accounts.findByGoogleSubject(subject)
                .orElseGet(() -> register(verifiedEmail, subject));
        return new DefaultOidcUser(List.of(new SimpleGrantedAuthority("ROLE_USER")), googleUser.getIdToken(),
                new OidcUserInfo(Map.of(LOCAL_EMAIL, account.email())), LOCAL_EMAIL);
    }

    private Account register(String email, String subject) {
        if (accounts.findByEmail(email).isPresent()) {
            throw new OAuth2AuthenticationException(EMAIL_IN_USE);
        }
        try {
            return accounts.save(new Account(email, subject));
        } catch (DataIntegrityViolationException conflict) {
            // A concurrent first sign-in can create this subject before our insert.
            return accounts.findByGoogleSubject(subject).orElseThrow(() -> {
                if (accounts.findByEmail(email).isPresent()) {
                    return new OAuth2AuthenticationException(EMAIL_IN_USE);
                }
                return conflict;
            });
        }
    }
}
