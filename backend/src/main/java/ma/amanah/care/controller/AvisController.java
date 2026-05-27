package ma.amanah.care.controller;

import jakarta.validation.Valid;
import ma.amanah.care.dto.AvisRequest;
import ma.amanah.care.service.AvisService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/avis")
public class AvisController {

    private final AvisService avis;

    public AvisController(AvisService avis) {
        this.avis = avis;
    }

    @PostMapping
    public void rate(@Valid @RequestBody AvisRequest req) {
        avis.create(req);
    }

    @GetMapping("/aidant/{id}")
    public List<AvisRequest> forAidant(@PathVariable UUID id) {
        return avis.listForAidant(id);
    }
}
