package com.kingdee.sm.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "dingtalk")
public class DingtalkConfig {

    private String appKey;

    private String appSecret;

    private String baseUrl = "https://api.dingtalk.com";
}
