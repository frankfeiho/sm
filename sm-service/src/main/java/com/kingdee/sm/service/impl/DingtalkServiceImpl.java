package com.kingdee.sm.service.impl;

import com.aliyun.dingtalkoauth2_1_0.models.GetAccessTokenResponse;
import com.aliyun.teaopenapi.models.Config;
import com.dingtalk.api.DefaultDingTalkClient;
import com.dingtalk.api.DingTalkClient;
import com.dingtalk.api.request.OapiV2UserGetRequest;
import com.dingtalk.api.request.OapiV2UserGetuserinfoRequest;
import com.dingtalk.api.response.OapiV2UserGetResponse;
import com.dingtalk.api.response.OapiV2UserGetuserinfoResponse;
import com.kingdee.sm.config.DingtalkConfig;
import com.kingdee.sm.service.DingtalkService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class DingtalkServiceImpl implements DingtalkService {
    @Autowired
    private DingtalkConfig dingtalkConfig;

    public static com.aliyun.dingtalkoauth2_1_0.Client createClient() throws Exception {
        Config config = new Config();
        config.protocol = "https";
        config.regionId = "central";
        return new com.aliyun.dingtalkoauth2_1_0.Client(config);
    }

    public static com.aliyun.dingtalkcontact_1_0.Client createClient2() throws Exception {
        Config config = new Config();
        config.protocol = "https";
        config.regionId = "central";
        return new com.aliyun.dingtalkcontact_1_0.Client(config);
    }

    public String getUserMobile(String code) throws Exception {
        String accessToken = getAccessToken();
        String userid = getUserid(accessToken, code);
//        com.aliyun.dingtalkcontact_1_0.Client client = createClient2();
//        GetUserHeaders getUserHeaders = new GetUserHeaders();
//        getUserHeaders.xAcsDingtalkAccessToken = accessToken;
//        GetUserResponse response = client.getUserWithOptions("me", getUserHeaders, new RuntimeOptions());
//        return response.getBody().getMobile();
        DingTalkClient client = new DefaultDingTalkClient("https://oapi.dingtalk.com/topapi/v2/user/get");
        OapiV2UserGetRequest req = new OapiV2UserGetRequest();
        req.setUserid(userid);
        req.setLanguage("zh_CN");
        OapiV2UserGetResponse rsp = client.execute(req, accessToken);
        return  rsp.getResult().getMobile();
    }

    private String getUserid( String accessToken ,String code) throws Exception {
        DingTalkClient client = new DefaultDingTalkClient("https://oapi.dingtalk.com/topapi/v2/user/getuserinfo");
        OapiV2UserGetuserinfoRequest req = new OapiV2UserGetuserinfoRequest();
        req.setCode(code);
        OapiV2UserGetuserinfoResponse rsp = client.execute(req, accessToken);
        return rsp.getResult().getUserid();
    }

    //    private String getAccessToken(String code) throws Exception {
//        com.aliyun.dingtalkoauth2_1_0.Client client = createClient();
//        GetUserTokenRequest getUserTokenRequest = new GetUserTokenRequest()
//                .setClientId(dingtalkConfig.getAppKey())
//                .setClientSecret(dingtalkConfig.getAppSecret())
//                .setCode(code)
//                .setGrantType("authorization_code");
//        GetUserTokenResponse response = client.getUserToken(getUserTokenRequest);
//        return response.getBody().getAccessToken();
//    }
    private String getAccessToken() throws Exception {
        com.aliyun.dingtalkoauth2_1_0.Client client = createClient();
        com.aliyun.dingtalkoauth2_1_0.models.GetAccessTokenRequest getAccessTokenRequest = new com.aliyun.dingtalkoauth2_1_0.models.GetAccessTokenRequest();
        getAccessTokenRequest.setAppKey(dingtalkConfig.getAppKey());
        getAccessTokenRequest.setAppSecret(dingtalkConfig.getAppSecret());
        GetAccessTokenResponse response = client.getAccessToken(getAccessTokenRequest);
        return response.getBody().getAccessToken();
    }
}
