package com.leavemanagement.leavebalance;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/leave-balance")
@RequiredArgsConstructor
public class LeaveBalanceController {

    private final LeaveBalanceService leaveBalanceService;

    @GetMapping("/me")
    public ResponseEntity<List<Map<String, Object>>> getMyBalance() {
        return ResponseEntity.ok(leaveBalanceService.getMyBalance());
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('MANAGER')")
    public ResponseEntity<List<Map<String, Object>>> getUserBalance(@PathVariable Long userId) {
        return ResponseEntity.ok(leaveBalanceService.getUserBalance(userId));
    }
}
