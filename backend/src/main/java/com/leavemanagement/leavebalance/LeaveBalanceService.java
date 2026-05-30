package com.leavemanagement.leavebalance;

import com.leavemanagement.leavetype.LeaveType;
import com.leavemanagement.user.User;
import com.leavemanagement.user.UserRepository;
import com.leavemanagement.user.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LeaveBalanceService {

    private final LeaveBalanceRepository leaveBalanceRepository;
    private final UserRepository userRepository;
    private final UserService userService;

    public List<Map<String, Object>> getMyBalance() {
        User currentUser = userService.getCurrentUserEntity();
        int currentYear = LocalDate.now().getYear();
        List<LeaveBalance> balances = leaveBalanceRepository.findByUserAndYear(currentUser, currentYear);
        return balances.stream().map(this::toMap).collect(Collectors.toList());
    }

    public List<Map<String, Object>> getUserBalance(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        int currentYear = LocalDate.now().getYear();
        List<LeaveBalance> balances = leaveBalanceRepository.findByUserAndYear(user, currentYear);
        return balances.stream().map(this::toMap).collect(Collectors.toList());
    }

    @Transactional
    public void deductLeave(User user, LeaveType leaveType, int days) {
        int currentYear = LocalDate.now().getYear();
        LeaveBalance balance = leaveBalanceRepository
                .findByUserAndLeaveTypeAndYear(user, leaveType, currentYear)
                .orElseThrow(() -> new RuntimeException("Leave balance not found"));

        if (balance.getRemainingDays() < days) {
            throw new RuntimeException("Insufficient leave balance. Available: " + balance.getRemainingDays() + " days");
        }

        balance.setUsedDays(balance.getUsedDays() + days);
        balance.setRemainingDays(balance.getRemainingDays() - days);
        leaveBalanceRepository.save(balance);
    }

    @Transactional
    public void restoreLeave(User user, LeaveType leaveType, int days) {
        int currentYear = LocalDate.now().getYear();
        LeaveBalance balance = leaveBalanceRepository
                .findByUserAndLeaveTypeAndYear(user, leaveType, currentYear)
                .orElseThrow(() -> new RuntimeException("Leave balance not found"));

        balance.setUsedDays(Math.max(0, balance.getUsedDays() - days));
        balance.setRemainingDays(Math.min(balance.getTotalDays(), balance.getRemainingDays() + days));
        leaveBalanceRepository.save(balance);
    }

    private Map<String, Object> toMap(LeaveBalance lb) {
        return Map.of(
                "id", lb.getId(),
                "leaveTypeId", lb.getLeaveType().getId(),
                "leaveTypeName", lb.getLeaveType().getName(),
                "totalDays", lb.getTotalDays(),
                "usedDays", lb.getUsedDays(),
                "remainingDays", lb.getRemainingDays(),
                "year", lb.getYear()
        );
    }
}
