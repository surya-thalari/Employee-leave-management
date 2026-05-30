package com.leavemanagement.auth;

import com.leavemanagement.auth.dto.AuthResponse;
import com.leavemanagement.auth.dto.LoginRequest;
import com.leavemanagement.auth.dto.RegisterRequest;
import com.leavemanagement.department.Department;
import com.leavemanagement.department.DepartmentRepository;
import com.leavemanagement.leavebalance.LeaveBalance;
import com.leavemanagement.leavebalance.LeaveBalanceRepository;
import com.leavemanagement.leavetype.LeaveType;
import com.leavemanagement.leavetype.LeaveTypeRepository;
import com.leavemanagement.user.User;
import com.leavemanagement.user.UserRepository;
import com.leavemanagement.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    // In-memory refresh token store
    private final Set<String> validRefreshTokens = new HashSet<>();

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already in use: " + request.getEmail());
        }

        User.UserBuilder userBuilder = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .active(true);

        if (request.getDepartmentId() != null) {
            Department dept = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new RuntimeException("Department not found"));
            userBuilder.department(dept);
        }

        if (request.getManagerId() != null) {
            User manager = userRepository.findById(request.getManagerId())
                    .orElseThrow(() -> new RuntimeException("Manager not found"));
            userBuilder.manager(manager);
        }

        User user = userRepository.save(userBuilder.build());

        // Create leave balances for all leave types
        createLeaveBalancesForUser(user);

        String accessToken = jwtUtil.generateAccessToken(user);
        String refreshToken = jwtUtil.generateRefreshToken(user);
        validRefreshTokens.add(refreshToken);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .email(user.getEmail())
                .name(user.getName())
                .role(user.getRole().name())
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        String accessToken = jwtUtil.generateAccessToken(user);
        String refreshToken = jwtUtil.generateRefreshToken(user);
        validRefreshTokens.add(refreshToken);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .email(user.getEmail())
                .name(user.getName())
                .role(user.getRole().name())
                .build();
    }

    public AuthResponse refresh(String refreshToken) {
        if (!validRefreshTokens.contains(refreshToken)) {
            throw new RuntimeException("Invalid or expired refresh token");
        }

        String email = jwtUtil.extractEmail(refreshToken);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (jwtUtil.isTokenExpired(refreshToken)) {
            validRefreshTokens.remove(refreshToken);
            throw new RuntimeException("Refresh token has expired");
        }

        String newAccessToken = jwtUtil.generateAccessToken(user);
        String newRefreshToken = jwtUtil.generateRefreshToken(user);
        validRefreshTokens.remove(refreshToken);
        validRefreshTokens.add(newRefreshToken);

        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(newRefreshToken)
                .tokenType("Bearer")
                .email(user.getEmail())
                .name(user.getName())
                .role(user.getRole().name())
                .build();
    }

    public void createLeaveBalancesForUser(User user) {
        int currentYear = LocalDate.now().getYear();
        List<LeaveType> leaveTypes = leaveTypeRepository.findAll();
        for (LeaveType lt : leaveTypes) {
            boolean exists = leaveBalanceRepository
                    .findByUserAndLeaveTypeAndYear(user, lt, currentYear)
                    .isPresent();
            if (!exists) {
                LeaveBalance balance = LeaveBalance.builder()
                        .user(user)
                        .leaveType(lt)
                        .totalDays(lt.getMaxDaysPerYear())
                        .usedDays(0)
                        .remainingDays(lt.getMaxDaysPerYear())
                        .year(currentYear)
                        .build();
                leaveBalanceRepository.save(balance);
            }
        }
    }
}
