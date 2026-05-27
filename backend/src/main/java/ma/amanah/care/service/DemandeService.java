package ma.amanah.care.service;

import ma.amanah.care.dto.DemandeDto;
import ma.amanah.care.entity.DemandeStatus;
import java.util.List;
import java.util.UUID;

public interface DemandeService {
    List<DemandeDto> listForCurrentUser();
    DemandeDto create(DemandeDto payload);
    DemandeDto transition(UUID id, DemandeStatus next);
}
