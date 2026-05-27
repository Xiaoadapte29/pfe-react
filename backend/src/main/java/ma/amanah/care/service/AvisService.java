package ma.amanah.care.service;

import ma.amanah.care.dto.AvisRequest;
import java.util.List;
import java.util.UUID;

public interface AvisService {
    void create(AvisRequest req);
    List<AvisRequest> listForAidant(UUID aidantId);
}
