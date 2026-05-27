package ma.amanah.care.entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.UUID;

@Entity
@Table(name = "familles")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Famille {
    @Id
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "id")
    private User user;

    private String relation; // lien avec le bénéficiaire

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "beneficiaire_id")
    private Beneficiaire beneficiaire;
}
