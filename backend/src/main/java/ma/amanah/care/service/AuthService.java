package ma.amanah.care.service;

import ma.amanah.care.dto.AuthResponse;
import ma.amanah.care.dto.LoginRequest;
import ma.amanah.care.dto.SignupRequest;
import ma.amanah.care.dto.UserDto;
import java.util.UUID;

public interface AuthService {
    AuthResponse signup(SignupRequest req);
    AuthResponse login(LoginRequest req);
    UserDto me(UUID userId);
}
