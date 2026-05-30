package com.leavemanagement.leaverequest;

import com.leavemanagement.leaverequest.dto.LeaveActionRequest;
import com.leavemanagement.leaverequest.dto.LeaveRequestCreate;
import com.leavemanagement.leaverequest.dto.LeaveRequestResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leave-requests")
@RequiredArgsConstructor
public class LeaveRequestController {

    private final LeaveRequestService leaveRequestService;

    @PostMapping
    @PreAuthorize("hasRole('EMPLOYEE') or hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<LeaveRequestResponse> createLeaveRequest(@Valid @RequestBody LeaveRequestCreate request) {
        return ResponseEntity.ok(leaveRequestService.createLeaveRequest(request));
    }

    @GetMapping("/me")
    public ResponseEntity<List<LeaveRequestResponse>> getMyLeaveRequests() {
        return ResponseEntity.ok(leaveRequestService.getMyLeaveRequests());
    }

    @GetMapping("/team")
    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<List<LeaveRequestResponse>> getTeamLeaveRequests() {
        return ResponseEntity.ok(leaveRequestService.getTeamLeaveRequests());
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<LeaveRequestResponse>> getAllLeaveRequests() {
        return ResponseEntity.ok(leaveRequestService.getAllLeaveRequests());
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<LeaveRequestResponse> approveLeaveRequest(@PathVariable Long id,
                                                                     @RequestBody(required = false) LeaveActionRequest actionRequest) {
        if (actionRequest == null) {
            actionRequest = new LeaveActionRequest();
        }
        return ResponseEntity.ok(leaveRequestService.approveLeaveRequest(id, actionRequest));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<LeaveRequestResponse> rejectLeaveRequest(@PathVariable Long id,
                                                                    @RequestBody(required = false) LeaveActionRequest actionRequest) {
        if (actionRequest == null) {
            actionRequest = new LeaveActionRequest();
        }
        return ResponseEntity.ok(leaveRequestService.rejectLeaveRequest(id, actionRequest));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('EMPLOYEE') or hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<Void> deleteLeaveRequest(@PathVariable Long id) {
        leaveRequestService.deleteLeaveRequest(id);
        return ResponseEntity.noContent().build();
    }
}
