package com.leavemanagement.leaverequest;

import com.leavemanagement.feign.EmailRequest;
import com.leavemanagement.feign.EmailServiceClient;
import com.leavemanagement.leavebalance.LeaveBalanceService;
import com.leavemanagement.leaverequest.dto.LeaveActionRequest;
import com.leavemanagement.leaverequest.dto.LeaveRequestCreate;
import com.leavemanagement.leaverequest.dto.LeaveRequestResponse;
import com.leavemanagement.leavetype.LeaveType;
import com.leavemanagement.leavetype.LeaveTypeService;
import com.leavemanagement.notification.NotificationService;
import com.leavemanagement.user.User;
import com.leavemanagement.user.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class LeaveRequestService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveBalanceService leaveBalanceService;
    private final LeaveTypeService leaveTypeService;
    private final NotificationService notificationService;
    private final UserService userService;
    private final EmailServiceClient emailServiceClient;

    @Transactional
    public LeaveRequestResponse createLeaveRequest(LeaveRequestCreate request) {
        User employee = userService.getCurrentUserEntity();
        LeaveType leaveType = leaveTypeService.getLeaveTypeEntity(request.getLeaveTypeId());

        if (request.getStartDate().isAfter(request.getEndDate())) {
            throw new RuntimeException("Start date must be before or equal to end date");
        }

        int totalDays = calculateWorkingDays(request.getStartDate(), request.getEndDate());
        if (totalDays == 0) {
            throw new RuntimeException("No working days in the selected date range");
        }

        // Deduct from leave balance (set aside)
        leaveBalanceService.deductLeave(employee, leaveType, totalDays);

        LeaveRequest leaveRequest = LeaveRequest.builder()
                .employee(employee)
                .leaveType(leaveType)
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .totalDays(totalDays)
                .reason(request.getReason())
                .status(LeaveStatus.PENDING)
                .build();

        LeaveRequest saved = leaveRequestRepository.save(leaveRequest);

        // Notify manager
        if (employee.getManager() != null) {
            notificationService.createNotification(
                    employee.getManager(),
                    employee.getName() + " has submitted a leave request from " +
                            request.getStartDate() + " to " + request.getEndDate() + " (" + totalDays + " days)."
            );
            sendEmailSilently(employee.getManager().getEmail(),
                    "New Leave Request",
                    "Employee " + employee.getName() + " has submitted a leave request.");
        }

        return toResponse(saved);
    }

    public List<LeaveRequestResponse> getMyLeaveRequests() {
        User employee = userService.getCurrentUserEntity();
        return leaveRequestRepository.findByEmployeeOrderByCreatedAtDesc(employee)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<LeaveRequestResponse> getTeamLeaveRequests() {
        User manager = userService.getCurrentUserEntity();
        return leaveRequestRepository.findByEmployeeManager(manager)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<LeaveRequestResponse> getAllLeaveRequests() {
        return leaveRequestRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public LeaveRequestResponse approveLeaveRequest(Long id, LeaveActionRequest actionRequest) {
        User approver = userService.getCurrentUserEntity();
        LeaveRequest leaveRequest = getLeaveRequestEntity(id);

        if (leaveRequest.getStatus() != LeaveStatus.PENDING) {
            throw new RuntimeException("Leave request is not in PENDING state");
        }

        leaveRequest.setStatus(LeaveStatus.APPROVED);
        leaveRequest.setApprovedBy(approver);
        leaveRequest.setManagerComments(actionRequest.getComments());

        LeaveRequest saved = leaveRequestRepository.save(leaveRequest);

        // Notify employee
        notificationService.createNotification(
                leaveRequest.getEmployee(),
                "Your leave request from " + leaveRequest.getStartDate() + " to " +
                        leaveRequest.getEndDate() + " has been APPROVED."
        );
        sendEmailSilently(leaveRequest.getEmployee().getEmail(),
                "Leave Request Approved",
                "Your leave request has been approved by " + approver.getName() + ".");

        return toResponse(saved);
    }

    @Transactional
    public LeaveRequestResponse rejectLeaveRequest(Long id, LeaveActionRequest actionRequest) {
        User approver = userService.getCurrentUserEntity();
        LeaveRequest leaveRequest = getLeaveRequestEntity(id);

        if (leaveRequest.getStatus() != LeaveStatus.PENDING) {
            throw new RuntimeException("Leave request is not in PENDING state");
        }

        leaveRequest.setStatus(LeaveStatus.REJECTED);
        leaveRequest.setApprovedBy(approver);
        leaveRequest.setManagerComments(actionRequest.getComments());

        LeaveRequest saved = leaveRequestRepository.save(leaveRequest);

        // Restore leave balance
        leaveBalanceService.restoreLeave(
                leaveRequest.getEmployee(),
                leaveRequest.getLeaveType(),
                leaveRequest.getTotalDays()
        );

        // Notify employee
        notificationService.createNotification(
                leaveRequest.getEmployee(),
                "Your leave request from " + leaveRequest.getStartDate() + " to " +
                        leaveRequest.getEndDate() + " has been REJECTED."
        );
        sendEmailSilently(leaveRequest.getEmployee().getEmail(),
                "Leave Request Rejected",
                "Your leave request has been rejected by " + approver.getName() + ".");

        return toResponse(saved);
    }

    @Transactional
    public void deleteLeaveRequest(Long id) {
        User currentUser = userService.getCurrentUserEntity();
        LeaveRequest leaveRequest = getLeaveRequestEntity(id);

        if (!leaveRequest.getEmployee().getId().equals(currentUser.getId())) {
            throw new RuntimeException("You can only cancel your own leave requests");
        }

        if (leaveRequest.getStatus() != LeaveStatus.PENDING) {
            throw new RuntimeException("Only PENDING leave requests can be cancelled");
        }

        // Restore leave balance
        leaveBalanceService.restoreLeave(
                leaveRequest.getEmployee(),
                leaveRequest.getLeaveType(),
                leaveRequest.getTotalDays()
        );

        leaveRequest.setStatus(LeaveStatus.CANCELLED);
        leaveRequestRepository.save(leaveRequest);
    }

    private LeaveRequest getLeaveRequestEntity(Long id) {
        return leaveRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave request not found with id: " + id));
    }

    private int calculateWorkingDays(LocalDate startDate, LocalDate endDate) {
        int workingDays = 0;
        LocalDate current = startDate;
        while (!current.isAfter(endDate)) {
            DayOfWeek day = current.getDayOfWeek();
            if (day != DayOfWeek.SATURDAY && day != DayOfWeek.SUNDAY) {
                workingDays++;
            }
            current = current.plusDays(1);
        }
        return workingDays;
    }

    private void sendEmailSilently(String to, String subject, String body) {
        try {
            emailServiceClient.sendEmail(EmailRequest.builder()
                    .to(to)
                    .subject(subject)
                    .body(body)
                    .build());
        } catch (Exception e) {
            log.warn("Failed to send email to {}: {}", to, e.getMessage());
        }
    }

    private LeaveRequestResponse toResponse(LeaveRequest lr) {
        return LeaveRequestResponse.builder()
                .id(lr.getId())
                .employeeId(lr.getEmployee().getId())
                .employeeName(lr.getEmployee().getName())
                .leaveTypeId(lr.getLeaveType().getId())
                .leaveTypeName(lr.getLeaveType().getName())
                .startDate(lr.getStartDate())
                .endDate(lr.getEndDate())
                .totalDays(lr.getTotalDays())
                .reason(lr.getReason())
                .status(lr.getStatus())
                .approvedById(lr.getApprovedBy() != null ? lr.getApprovedBy().getId() : null)
                .approvedByName(lr.getApprovedBy() != null ? lr.getApprovedBy().getName() : null)
                .managerComments(lr.getManagerComments())
                .createdAt(lr.getCreatedAt())
                .updatedAt(lr.getUpdatedAt())
                .build();
    }
}
