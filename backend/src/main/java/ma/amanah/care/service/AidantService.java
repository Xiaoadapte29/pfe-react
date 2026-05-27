package ma.amanah.care.service;

import ma.amanah.care.dto.AidantDto;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public interface AidantService {
    List<AidantDto> listAll();
    List<AidantDto> listPublic();
    AidantDto get(UUID id);
    AidantDto update(UUID id, Map<String, Object> patch);
    AidantDto validate(UUID id);
    AidantDto reject(UUID id, String reason);
    AidantDto suspend(UUID id);

    /** Recompute average rating across all reviews. Called by AvisService. */
    void recomputeNoteMoyenne(UUID aidantId);
}
