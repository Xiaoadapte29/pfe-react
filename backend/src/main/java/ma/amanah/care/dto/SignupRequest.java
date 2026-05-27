package ma.amanah.care.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import ma.amanah.care.entity.Role;

public record SignupRequest(
    @NotBlank String name,
    @Email @NotBlank String email,
    @NotBlank String password,
    Role role,
    String city,
    String phone,
    String specialite,
    String zoneIntervention,
    Boolean disponibilite,
    String description,
    String notesMedicales,
    String relation,
    String cinUrl,
    String diplomeUrl
) {}
