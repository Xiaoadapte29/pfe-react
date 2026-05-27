package ma.amanah.care.repository;

import ma.amanah.care.entity.Avis;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface AvisRepository extends JpaRepository<Avis, UUID> {
    List<Avis> findByAidantId(UUID aidantId);
}
