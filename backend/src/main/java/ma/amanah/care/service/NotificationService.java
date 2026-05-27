package ma.amanah.care.service;

import ma.amanah.care.entity.Notification;
import java.util.List;
import java.util.UUID;

public interface NotificationService {
    List<Notification> listForCurrentUser();
    void markRead(UUID id);
    void push(UUID userId, Notification.Type type, String title, String message, String link);
}
