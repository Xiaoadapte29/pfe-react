package ma.amanah.care.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "demandes")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Demande {
    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "aidant_id")
    private Aidant aidant;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "beneficiaire_id")
    private Beneficiaire beneficiaire;

    @Column(nullable = false)
    private String service;

    private String profileType;
    private String beneficiaryName;

    @Column(nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private LocalTime time;

    @Column(nullable = false)
    private Integer durationHours;

    private String address;
    private String city;

    @Column(columnDefinition = "text")
    private String notes;

    @Column(nullable = false)
    private Double price = 0.0;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DemandeStatus status = DemandeStatus.EN_ATTENTE;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();
}
