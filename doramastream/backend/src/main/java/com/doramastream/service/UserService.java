package com.doramastream.service;

import com.doramastream.config.ApiException;
import com.doramastream.model.Role;
import com.doramastream.model.User;
import com.doramastream.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository users;
    private final PasswordEncoder encoder;

    public User register(String username, String email, String rawPassword) {
        if (users.existsByUsernameIgnoreCase(username.trim()))
            throw new ApiException(HttpStatus.CONFLICT, "This username is already taken.", Map.of("username", "This username is already taken"));
        if (users.existsByEmailIgnoreCase(email.trim()))
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.", Map.of("email", "An account with this email already exists"));
        User u = new User();
        u.setUsername(username.trim());
        u.setEmail(email.trim());
        u.setPasswordHash(encoder.encode(rawPassword));
        u.setRole(Role.USER);
        return users.save(u);
    }

    /** Accepts a username or an email address. */
    public User login(String login, String rawPassword) {
        User u = users.findByUsernameIgnoreCase(login.trim())
                .or(() -> users.findByEmailIgnoreCase(login.trim()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Incorrect username or password."));
        if (!encoder.matches(rawPassword, u.getPasswordHash()))
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Incorrect username or password.");
        return u;
    }

    public User byUsername(String username) {
        return users.findByUsernameIgnoreCase(username).orElseThrow();
    }

    public long count() { return users.count(); }
}
