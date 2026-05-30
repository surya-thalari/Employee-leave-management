package com.leavemanagement.init;

import com.leavemanagement.department.Department;
import com.leavemanagement.department.DepartmentRepository;
import com.leavemanagement.leavebalance.LeaveBalance;
import com.leavemanagement.leavebalance.LeaveBalanceRepository;
import com.leavemanagement.leavetype.LeaveType;
import com.leavemanagement.leavetype.LeaveTypeRepository;
import com.leavemanagement.user.Role;
import com.leavemanagement.user.User;
import com.leavemanagement.user.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (userRepository.existsByEmail("admin@company.com")) {
            log.info("Data already seeded. Skipping initialization.");
            return;
        }

        log.info("Seeding initial data...");

        // Create Admin user
        User admin = User.builder()
                .name("Admin User")
                .email("admin@company.com")
                .password(passwordEncoder.encode("Admin@123"))
                .role(Role.ADMIN)
                .active(true)
                .build();
        admin = userRepository.save(admin);

        // Create Manager user
        User manager = User.builder()
                .name("Manager User")
                .email("manager@company.com")
                .password(passwordEncoder.encode("Manager@123"))
                .role(Role.MANAGER)
                .active(true)
                .build();
        manager = userRepository.save(manager);

        // Create Employee user
        User employee = User.builder()
                .name("Employee User")
                .email("employee@company.com")
                .password(passwordEncoder.encode("Employee@123"))
                .role(Role.EMPLOYEE)
                .manager(manager)
                .active(true)
                .build();
        employee = userRepository.save(employee);

        // Create Department
        Department engineering = Department.builder()
                .name("Engineering")
                .manager(manager)
                .build();
        engineering = departmentRepository.save(engineering);

        // Assign department to users
        admin.setDepartment(engineering);
        manager.setDepartment(engineering);
        employee.setDepartment(engineering);
        userRepository.save(admin);
        userRepository.save(manager);
        userRepository.save(employee);

        // Create Leave Types
        LeaveType annualLeave = LeaveType.builder()
                .name("Annual Leave")
                .maxDaysPerYear(20)
                .carryForward(true)
                .description("Annual paid leave entitlement")
                .build();
        annualLeave = leaveTypeRepository.save(annualLeave);

        LeaveType sickLeave = LeaveType.builder()
                .name("Sick Leave")
                .maxDaysPerYear(10)
                .carryForward(false)
                .description("Leave for medical reasons")
                .build();
        sickLeave = leaveTypeRepository.save(sickLeave);

        LeaveType casualLeave = LeaveType.builder()
                .name("Casual Leave")
                .maxDaysPerYear(7)
                .carryForward(false)
                .description("Short-term unplanned leave")
                .build();
        casualLeave = leaveTypeRepository.save(casualLeave);

        List<LeaveType> leaveTypes = List.of(annualLeave, sickLeave, casualLeave);
        List<User> users = List.of(admin, manager, employee);
        int currentYear = LocalDate.now().getYear();

        // Create leave balances for all users and leave types
        for (User u : users) {
            for (LeaveType lt : leaveTypes) {
                LeaveBalance balance = LeaveBalance.builder()
                        .user(u)
                        .leaveType(lt)
                        .totalDays(lt.getMaxDaysPerYear())
                        .usedDays(0)
                        .remainingDays(lt.getMaxDaysPerYear())
                        .year(currentYear)
                        .build();
                leaveBalanceRepository.save(balance);
            }
        }

        log.info("Data seeding completed successfully.");
        log.info("Admin: admin@company.com / Admin@123");
        log.info("Manager: manager@company.com / Manager@123");
        log.info("Employee: employee@company.com / Employee@123");
    }
}
