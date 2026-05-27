package ma.amanah.care.entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.UUID;

@Entity
@Table(name = "beneficiaires")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Beneficiaire {
    @Id
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "id")
    private User user;

    @Column(columnDefinition = "text")
    private String notesMedicales;

    private String profileType; // "elderly" | "handicap"
}
