package ma.amanah.care.dto;

public record AuthResponse(
    UserDto user,
    String accessToken,
    String tokenType,
    long expiresIn
) {}
