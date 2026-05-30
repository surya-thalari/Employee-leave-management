package com.leavemanagement.notification;

import com.leavemanagement.user.User;
import com.leavemanagement.user.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<List<Map<String, Object>>> getMyNotifications() {
        User currentUser = userService.getCurrentUserEntity();
        List<Notification> notifications = notificationService.getNotificationsForUser(currentUser);
        List<Map<String, Object>> response = notifications.stream()
                .map(this::toMap)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Map<String, Object>> markAsRead(@PathVariable Long id) {
        User currentUser = userService.getCurrentUserEntity();
        Notification notification = notificationService.markAsRead(id, currentUser);
        return ResponseEntity.ok(toMap(notification));
    }

    @PutMapping("/read-all")
    public ResponseEntity<Void> markAllAsRead() {
        User currentUser = userService.getCurrentUserEntity();
        notificationService.markAllAsRead(currentUser);
        return ResponseEntity.ok().build();
    }

    private Map<String, Object> toMap(Notification n) {
        return Map.of(
                "id", n.getId(),
                "message", n.getMessage(),
                "isRead", n.isRead(),
                "createdAt", n.getCreatedAt() != null ? n.getCreatedAt().toString() : LocalDateTime.now().toString()
        );
    }
}
