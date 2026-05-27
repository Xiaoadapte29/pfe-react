package ma.amanah.care.controller;

import jakarta.validation.Valid;
import ma.amanah.care.dto.AuthResponse;
import ma.amanah.care.dto.LoginRequest;
import ma.amanah.care.dto.SignupRequest;
import ma.amanah.care.dto.UserDto;
import ma.amanah.care.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService auth;

    public AuthController(AuthService auth) {
        this.auth = auth;
    }

    @PostMapping("/signup")
    public AuthResponse signup(@Valid @RequestBody SignupRequest req) {
        return auth.signup(req);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return auth.login(req);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public UserDto me(@AuthenticationPrincipal(expression = "id") java.util.UUID userId) {
        return auth.me(userId);
    }
}
