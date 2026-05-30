package com.leavemanagement.user.dto;

import com.leavemanagement.user.Role;
import lombok.Data;

@Data
public class UpdateUserRequest {
    private String name;
    private Role role;
    private Long departmentId;
    private Long managerId;
    private Boolean active;
}
