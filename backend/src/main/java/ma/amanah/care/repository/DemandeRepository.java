package ma.amanah.care.repository;

import ma.amanah.care.entity.Demande;
import ma.amanah.care.entity.DemandeStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface DemandeRepository extends JpaRepository<Demande, UUID> {
    List<Demande> findByCreatedById(UUID userId);
    List<Demande> findByAidantId(UUID aidantId);
    List<Demande> findByStatus(DemandeStatus status);
}
