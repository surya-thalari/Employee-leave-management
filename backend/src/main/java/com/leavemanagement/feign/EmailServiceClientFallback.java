package com.leavemanagement.feign;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class EmailServiceClientFallback implements EmailServiceClient {

    @Override
    public void sendEmail(EmailRequest request) {
        log.warn("Email service is unavailable. Could not send email to: {}. Subject: {}",
                request.getTo(), request.getSubject());
    }
}
