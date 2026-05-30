package com.leavemanagement.leavetype.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LeaveTypeRequest {
    @NotBlank
    private String name;

    @Min(1)
    private int maxDaysPerYear;

    private boolean carryForward;
    private String description;
}
