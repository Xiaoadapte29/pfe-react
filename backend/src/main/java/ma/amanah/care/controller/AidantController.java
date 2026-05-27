package ma.amanah.care.controller;

import ma.amanah.care.dto.AidantDto;
import ma.amanah.care.service.AidantService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/aidants")
public class AidantController {

    private final AidantService aidants;

    public AidantController(AidantService aidants) {
        this.aidants = aidants;
    }

    @GetMapping
    public List<AidantDto> list(@RequestParam(name = "all", defaultValue = "false") boolean all) {
        return all ? aidants.listAll() : aidants.listPublic();
    }

    @GetMapping("/{id}")
    public AidantDto get(@PathVariable UUID id) {
        return aidants.get(id);
    }

    @PatchMapping("/{id}")
    public AidantDto update(@PathVariable UUID id, @RequestBody Map<String, Object> patch) {
        return aidants.update(id, patch);
    }

    @PostMapping("/{id}/validate")
    @PreAuthorize("hasRole('ADMIN')")
    public AidantDto validate(@PathVariable UUID id) {
        return aidants.validate(id);
    }

    @PostMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public AidantDto reject(@PathVariable UUID id, @RequestBody(required = false) Map<String, String> body) {
        return aidants.reject(id, body == null ? null : body.get("reason"));
    }

    @PostMapping("/{id}/suspend")
    @PreAuthorize("hasRole('ADMIN')")
    public AidantDto suspend(@PathVariable UUID id) {
        return aidants.suspend(id);
    }
}
