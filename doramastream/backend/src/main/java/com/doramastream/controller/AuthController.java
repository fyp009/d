package com.doramastream.controller;

import com.doramastream.config.JwtService;
import com.doramastream.dto.Dtos;
import com.doramastream.dto.Dtos.*;
import com.doramastream.model.User;
import com.doramastream.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService users;
    private final JwtService jwt;

    @PostMapping("/register")
    public AuthResponse register(@Valid @RequestBody RegisterRequest r) {
        User u = users.register(r.username(), r.email(), r.password());
        return new AuthResponse(jwt.create(u), Dtos.user(u));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest r) {
        User u = users.login(r.username(), r.password());
        return new AuthResponse(jwt.create(u), Dtos.user(u));
    }

    @GetMapping("/me")
    public UserDto me(Principal principal) {
        return Dtos.user(users.byUsername(principal.getName()));
    }
}
