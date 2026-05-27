package ma.amanah.care.dto;

import ma.amanah.care.entity.DemandeStatus;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public record DemandeDto(
    UUID id,
    UUID createdById,
    UUID aidantId,
    String service,
    String profileType,
    String beneficiaryName,
    LocalDate date,
    LocalTime time,
    Integer durationHours,
    String address,
    String city,
    String notes,
    Double price,
    DemandeStatus status,
    Instant createdAt
) {}
