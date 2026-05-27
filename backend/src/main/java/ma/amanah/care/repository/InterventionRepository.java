package ma.amanah.care.repository;

import ma.amanah.care.entity.Intervention;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface InterventionRepository extends JpaRepository<Intervention, UUID> {
    Optional<Intervention> findByDemandeId(UUID demandeId);
}
