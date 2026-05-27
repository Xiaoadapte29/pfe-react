package ma.amanah.care.repository;

import ma.amanah.care.entity.Aidant;
import ma.amanah.care.entity.StatutValidation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface AidantRepository extends JpaRepository<Aidant, UUID> {
    List<Aidant> findByStatutValidation(StatutValidation statut);
}
