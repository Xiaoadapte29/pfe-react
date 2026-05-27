package ma.amanah.care.dto;

import ma.amanah.care.entity.Role;
import java.util.UUID;

public record UserDto(
    UUID id,
    String name,
    String email,
    Role role,
    String city,
    String phone,
    String avatarUrl,
    boolean suspended
) {}
