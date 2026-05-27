package ma.amanah.care.service;

import ma.amanah.care.entity.Document;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.UUID;

public interface DocumentService {
    Document store(MultipartFile file, Document.Type type);
    List<Document> listForUser(UUID userId);
}
