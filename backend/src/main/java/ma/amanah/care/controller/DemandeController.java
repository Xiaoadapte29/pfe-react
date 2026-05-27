package ma.amanah.care.controller;

import ma.amanah.care.dto.DemandeDto;
import ma.amanah.care.service.DemandeService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/demandes")
public class DemandeController {

    private final DemandeService demandes;

    public DemandeController(DemandeService demandes) {
        this.demandes = demandes;
    }

    @GetMapping
    public List<DemandeDto> mine() {
        return demandes.listForCurrentUser();
    }

    @PostMapping
    public DemandeDto create(@RequestBody DemandeDto payload) {
        return demandes.create(payload);
    }

    @PostMapping("/{id}/accept")
    public DemandeDto accept(@PathVariable UUID id) {
        return demandes.transition(id, ma.amanah.care.entity.DemandeStatus.ACCEPTEE);
    }

    @PostMapping("/{id}/refuse")
    public DemandeDto refuse(@PathVariable UUID id) {
        return demandes.transition(id, ma.amanah.care.entity.DemandeStatus.REFUSEE);
    }

    @PostMapping("/{id}/complete")
    public DemandeDto complete(@PathVariable UUID id) {
        return demandes.transition(id, ma.amanah.care.entity.DemandeStatus.TERMINEE);
    }

    @PostMapping("/{id}/cancel")
    public DemandeDto cancel(@PathVariable UUID id) {
        return demandes.transition(id, ma.amanah.care.entity.DemandeStatus.ANNULEE);
    }

    @PatchMapping("/{id}/status")
    public DemandeDto setStatus(@PathVariable UUID id, @RequestBody Map<String, String> body) {
        return demandes.transition(id, ma.amanah.care.entity.DemandeStatus.valueOf(body.get("status")));
    }
}
