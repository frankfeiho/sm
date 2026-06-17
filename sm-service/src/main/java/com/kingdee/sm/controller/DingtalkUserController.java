package com.kingdee.sm.controller;

import com.kingdee.sm.dto.ApiResponse;
import com.kingdee.sm.service.DingtalkService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequestMapping("/sm/dingtalk")
public class DingtalkUserController {
    private final DingtalkService dingtalkService;

    public DingtalkUserController(DingtalkService dingtalkService) {
        this.dingtalkService = dingtalkService;
    }

    /**
     * 获取钉钉用户手机号，供钉钉小程序调用
     */
    @GetMapping("/user/mobile")
    public ApiResponse<String> getUserMobile(@RequestParam("code") String code) {
        log.info("Received request to get user mobile, code: {}", code);
        try {
            String mobile = dingtalkService.getUserMobile(code);
            return ApiResponse.success(mobile);
        } catch (Exception e) {
            log.error("Failed to get user mobile for code: {}", code, e);
            return ApiResponse.error(500, "获取用户手机号失败: " + e.getMessage());
        }
    }
}
