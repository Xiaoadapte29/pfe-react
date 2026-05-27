package ma.amanah.care.entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.UUID;

@Entity
@Table(name = "aidants")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Aidant {
    @Id
    private UUID id; // shares PK with users.id

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "id")
    private User user;

    private String specialite;
    private String zoneIntervention;

    @Column(columnDefinition = "text")
    private String description;

    private Integer experience;

    @Column(nullable = false)
    private boolean disponibilite = true;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutValidation statutValidation = StatutValidation.EN_ATTENTE;

    private String refusalReason;

    @Column(nullable = false)
    private Double noteMoyenne = 0.0;

    private String cinUrl;
    private String diplomeUrl;
}
