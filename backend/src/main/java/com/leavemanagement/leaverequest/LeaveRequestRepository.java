package com.leavemanagement.leaverequest;

import com.leavemanagement.user.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {
    List<LeaveRequest> findByEmployeeOrderByCreatedAtDesc(User employee);

    @Query("SELECT lr FROM LeaveRequest lr WHERE lr.employee.manager = :manager ORDER BY lr.createdAt DESC")
    List<LeaveRequest> findByEmployeeManager(@Param("manager") User manager);

    List<LeaveRequest> findAllByOrderByCreatedAtDesc();
}
