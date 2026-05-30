package com.leavemanagement.leavebalance;

import com.leavemanagement.leavetype.LeaveType;
import com.leavemanagement.user.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LeaveBalanceRepository extends JpaRepository<LeaveBalance, Long> {
    List<LeaveBalance> findByUserAndYear(User user, int year);
    Optional<LeaveBalance> findByUserAndLeaveTypeAndYear(User user, LeaveType leaveType, int year);
    List<LeaveBalance> findByUserId(Long userId);
}
