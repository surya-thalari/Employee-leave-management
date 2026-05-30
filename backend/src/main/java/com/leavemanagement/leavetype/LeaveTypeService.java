package com.leavemanagement.leavetype;

import com.leavemanagement.leavetype.dto.LeaveTypeRequest;
import com.leavemanagement.leavetype.dto.LeaveTypeResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LeaveTypeService {

    private final LeaveTypeRepository leaveTypeRepository;

    public List<LeaveTypeResponse> getAllLeaveTypes() {
        return leaveTypeRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public LeaveTypeResponse createLeaveType(LeaveTypeRequest request) {
        if (leaveTypeRepository.existsByName(request.getName())) {
            throw new RuntimeException("Leave type already exists: " + request.getName());
        }

        LeaveType leaveType = LeaveType.builder()
                .name(request.getName())
                .maxDaysPerYear(request.getMaxDaysPerYear())
                .carryForward(request.isCarryForward())
                .description(request.getDescription())
                .build();

        return toResponse(leaveTypeRepository.save(leaveType));
    }

    @Transactional
    public LeaveTypeResponse updateLeaveType(Long id, LeaveTypeRequest request) {
        LeaveType leaveType = leaveTypeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave type not found"));

        leaveType.setName(request.getName());
        leaveType.setMaxDaysPerYear(request.getMaxDaysPerYear());
        leaveType.setCarryForward(request.isCarryForward());
        leaveType.setDescription(request.getDescription());

        return toResponse(leaveTypeRepository.save(leaveType));
    }

    public LeaveType getLeaveTypeEntity(Long id) {
        return leaveTypeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave type not found with id: " + id));
    }

    private LeaveTypeResponse toResponse(LeaveType lt) {
        return LeaveTypeResponse.builder()
                .id(lt.getId())
                .name(lt.getName())
                .maxDaysPerYear(lt.getMaxDaysPerYear())
                .carryForward(lt.isCarryForward())
                .description(lt.getDescription())
                .build();
    }
}
