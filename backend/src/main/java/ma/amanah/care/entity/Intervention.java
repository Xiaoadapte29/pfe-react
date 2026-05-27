package ma.amanah.care.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.UUID;

/**
 * An Intervention is created when a Demande is accepted and an aidant starts
 * delivering the service. Tracks the execution timeline.
 */
@Entity
@Table(name = "interventions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Intervention {
    @Id
    @GeneratedValue
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "demande_id", unique = true)
    private Demande demande;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DemandeStatus status = DemandeStatus.EN_COURS;

    private Instant startedAt;
    private Instant endedAt;

    @Column(columnDefinition = "text")
    private String report; // compte-rendu de l'aidant
}
