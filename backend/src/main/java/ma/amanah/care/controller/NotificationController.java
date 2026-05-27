package ma.amanah.care.controller;

import ma.amanah.care.entity.Notification;
import ma.amanah.care.service.NotificationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/notifications")
public class NotificationController {

    private final NotificationService notifications;

    public NotificationController(NotificationService notifications) {
        this.notifications = notifications;
    }

    @GetMapping
    public List<Notification> mine() {
        return notifications.listForCurrentUser();
    }

    @PostMapping("/{id}/read")
    public void markRead(@PathVariable UUID id) {
        notifications.markRead(id);
    }
}
