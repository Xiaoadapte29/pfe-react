package ma.amanah.care.dto;

import ma.amanah.care.entity.StatutValidation;
import java.util.UUID;

public record AidantDto(
    UUID id,
    String name,
    String city,
    String specialite,
    String zoneIntervention,
    String description,
    Integer experience,
    boolean disponibilite,
    StatutValidation statutValidation,
    String refusalReason,
    Double noteMoyenne,
    String cinUrl,
    String diplomeUrl,
    String phone
) {}
