package com.kingdee.sm.service;

public interface DingtalkService {

    /**
     * 获取钉钉用户手机号
     *
     * @param code
     * @return 用户手机号信息
     */
    String getUserMobile (String code) throws Exception;
}
