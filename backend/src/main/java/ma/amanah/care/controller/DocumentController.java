package ma.amanah.care.controller;

import ma.amanah.care.entity.Document;
import ma.amanah.care.service.DocumentService;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/documents")
public class DocumentController {

    private final DocumentService docs;

    public DocumentController(DocumentService docs) {
        this.docs = docs;
    }

    @PostMapping("/upload")
    public Document upload(
        @RequestParam("file") MultipartFile file,
        @RequestParam("type") Document.Type type
    ) {
        return docs.store(file, type);
    }

    @GetMapping("/user/{userId}")
    public List<Document> list(@PathVariable UUID userId) {
        return docs.listForUser(userId);
    }
}
