package com.leavemanagement.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "email-service", url = "${email.service.url:http://localhost:8081}")
public interface EmailServiceClient {

    @PostMapping("/api/emails/send")
    void sendEmail(@RequestBody EmailRequest request);
}
