class K3CloudAppOnlyClient {
  constructor(config) {
    this.config = {
      auth_type: 2,  // 第三方授权
      host_url: "http://124.71.101.213",
      acct_id: "your_acct_id",
      appid: "your_app_id",      // 应用ID
      appsecret: "your_app_secret", // 应用密钥
      lcid: 2052,
      ...config
    };
    
    this.session = {
      cookie: null,
      loginTime: null,
      isValid: false
    };
    
    console.log("初始化纯应用凭证客户端");
  }

  /**
   * 方法1：使用空字符串作为用户名密码
   * 这是最常用的方式
   */
  async loginWithEmptyCredentials() {
    console.log("🔐 方法1：使用空凭证登录...");
    
    const validateUrl = `${this.config.host_url}/k3cloud/Kingdee.BOS.WebApi.ServicesStub.AuthService.ValidateUser.common.kdsvc`;
    
    const loginData = {
      acctid: this.config.acct_id,
      lcid: this.config.lcid,
      username: "",        // 关键：空字符串
      password: "",        // 关键：空字符串
      appid: this.config.appid,
      appsecret: this.config.appsecret,
      authtype: 2          // 明确指定第三方授权
    };
    
    return this._sendLoginRequest(validateUrl, loginData, "空凭证");
  }

  /**
   * 方法2：使用特殊占位符
   * 有些版本需要非空的占位值
   */
  async loginWithPlaceholders() {
    console.log("🔐 方法2：使用占位符登录...");
    
    const validateUrl = `${this.config.host_url}/k3cloud/Kingdee.BOS.WebApi.ServicesStub.AuthService.ValidateUser.common.kdsvc`;
    
    const loginData = {
      acctid: this.config.acct_id,
      lcid: this.config.lcid,
      username: "Administrator",          // 占位用户名
      password: "app_password",      // 占位密码
      appid: this.config.appid,
      appsecret: this.config.appsecret,
      authtype: 2
    };
    
    return this._sendLoginRequest(validateUrl, loginData, "占位符");
  }

  /**
   * 方法3：使用应用ID作为用户名
   */
  async loginWithAppIdAsUser() {
    console.log("🔐 方法3：应用ID作为用户名登录...");
    
    const validateUrl = `${this.config.host_url}/k3cloud/Kingdee.BOS.WebApi.ServicesStub.AuthService.ValidateUser.common.kdsvc`;
    
    const loginData = {
      acctid: this.config.acct_id,
      lcid: this.config.lcid,
      username: this.config.appid,    // 使用appid作为用户名
      password: "",                   // 空密码
      appid: this.config.appid,
      appsecret: this.config.appsecret,
      authtype: 2
    };
    
    return this._sendLoginRequest(validateUrl, loginData, "应用ID作为用户");
  }

  /**
   * 方法4：尝试签名授权 (auth_type=3)
   * 有些第三方授权实际上是签名方式
   */
  async loginWithSignatureAuth() {
    console.log("🔐 方法4：尝试签名授权...");
    
    const validateUrl = `${this.config.host_url}/k3cloud/Kingdee.BOS.WebApi.ServicesStub.AuthService.ValidateUser.common.kdsvc`;
    
    const loginData = {
      acctid: this.config.acct_id,
      lcid: this.config.lcid,
      username: "",        // 空用户名
      password: "",        // 空密码
      appid: this.config.appid,
      appsecret: this.config.appsecret,
      authtype: 3          // 关键：使用签名授权
    };
    
    return this._sendLoginRequest(validateUrl, loginData, "签名授权");
  }

  /**
   * 通用登录请求方法
   */
  async _sendLoginRequest(url, data, methodName) {
    console.log(`${methodName}参数:`, {
      acctid: data.acctid,
      username: data.username || "(空)",
      password: data.password ? "***" : "(空)",
      appid: data.appid,
      appsecret: "***",
      authtype: data.authtype
    });
    
    try {
      const res = await uni.request({
        url,
        method: 'POST',
        data: JSON.stringify(data),
        header: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000
      });
      
      console.log(`${methodName}响应:`, {
        status: res.statusCode,
        success: res.data?.LoginResultType === 1,
        message: res.data?.Message || '无消息'
      });
      
      if (res.data?.LoginResultType === 1) {
        // 保存会话信息
        if (res.cookies && res.cookies.length > 0) {
          this.session.cookie = res.cookies.join('; ');
        }
        if (res.header && res.header['Set-Cookie']) {
          this.session.cookie = res.header['Set-Cookie'];
        }
        
        this.session.loginTime = new Date();
        this.session.isValid = true;
        
        return {
          success: true,
          method: methodName,
          data: res.data,
          cookie: this.session.cookie?.substring(0, 50) + '...'
        };
      }
      
      return {
        success: false,
        method: methodName,
        error: res.data?.Message || `登录失败 (Code: ${res.data?.LoginResultType})`,
        code: res.data?.LoginResultType
      };
    } catch (error) {
      return {
        success: false,
        method: methodName,
        error: error.message
      };
    }
  }

  /**
   * 智能登录：自动尝试所有方法
   */
  async smartLogin() {
    console.log("🤖 开始智能登录（纯应用凭证）...");
    
    const methods = [
      { name: "空凭证", func: () => this.loginWithEmptyCredentials() },
      { name: "占位符", func: () => this.loginWithPlaceholders() },
      { name: "应用ID用户", func: () => this.loginWithAppIdAsUser() },
      { name: "签名授权", func: () => this.loginWithSignatureAuth() }
    ];
    
    const results = [];
    
    for (const method of methods) {
      console.log(`\n尝试方法: ${method.name}`);
      const result = await method.func();
      results.push(result);
      
      if (result.success) {
        console.log(`✅ ${method.name} 登录成功!`);
        return result;
      }
      
      console.log(`❌ ${method.name} 失败: ${result.error}`);
    }
    
    console.log("\n=== 所有方法都失败 ===");
    results.forEach(r => console.log(`${r.method}: ${r.success ? '✅' : '❌'} ${r.error || ''}`));
    
    return {
      success: false,
      message: "所有登录方法都失败",
      details: results
    };
  }

  /**
   * 一键测试所有可能
   */
  async exhaustiveTest() {
    console.log("🧪 开始穷举测试所有可能的组合...");
    
    const baseUrl = `${this.config.host_url}/k3cloud/Kingdee.BOS.WebApi.ServicesStub.AuthService.ValidateUser.common.kdsvc`;
    const baseParams = {
      acctid: this.config.acct_id,
      lcid: this.config.lcid,
      appid: this.config.appid,
      appsecret: this.config.appsecret
    };
    
    // 定义所有可能的参数组合
    const testCases = [];
    
    // 用户名密码组合
    const usernameOptions = ["", "Administrator", this.config.appid, "Administrator", "system"];
    const passwordOptions = ["", "app_password", this.config.appsecret.substring(0, 8)];
    const authTypeOptions = [2, 3, 1];  // 测试不同的授权类型
    
    // 生成所有组合
    for (const username of usernameOptions) {
      for (const password of passwordOptions) {
        for (const authtype of authTypeOptions) {
          // 跳过明显不合理的组合
          if (authtype === 1 && (!username || !password)) continue;
          
          testCases.push({
            username,
            password,
            authtype,
            name: `用户="${username||'空'}", 密码="${password?'***':'空'}", 类型=${authtype}`
          });
        }
      }
    }
    
    console.log(`生成 ${testCases.length} 个测试用例`);
    
    const successfulCases = [];
    
    // 分批测试，避免请求过多
    for (let i = 0; i < testCases.length; i += 3) {
      const batch = testCases.slice(i, i + 3);
      
      await Promise.all(batch.map(async (testCase) => {
        try {
          const params = {
            ...baseParams,
            username: testCase.username,
            password: testCase.password,
            authtype: testCase.authtype
          };
          
          const res = await uni.request({
            url: baseUrl,
            method: 'POST',
            data: JSON.stringify(params),
            header: { 'Content-Type': 'application/json' },
            timeout: 10000
          });
          
          if (res.data?.LoginResultType === 1) {
            successfulCases.push({
              ...testCase,
              success: true,
              message: res.data.Message
            });
            console.log(`✅ 发现有效组合: ${testCase.name}`);
          }
        } catch (error) {
          // 忽略单个请求错误
        }
      }));
      
      // 如果有成功结果，提前结束
      if (successfulCases.length > 0) {
        break;
      }
    }
    
    if (successfulCases.length > 0) {
      console.log("\n🎉 找到有效组合!");
      successfulCases.forEach(c => console.log(c));
      
      // 使用第一个成功组合创建配置
      const bestCase = successfulCases[0];
      this.config.auth_type = bestCase.authtype;
      this.config.username = bestCase.username;
      this.config.password = bestCase.password;
      
      return {
        success: true,
        found: successfulCases,
        config: {
          auth_type: bestCase.authtype,
          username: bestCase.username,
          password: bestCase.password
        }
      };
    }
    
    return {
      success: false,
      message: "没有找到有效的参数组合",
      tested: testCases.length
    };
  }

  /**
   * API请求方法
   */
  async executeBillQuery(params) {
    // 确保已登录
    if (!this.session.isValid) {
      const loginResult = await this.smartLogin();
      if (!loginResult.success) {
        // 如果智能登录失败，尝试穷举测试
        const testResult = await this.exhaustiveTest();
        if (!testResult.success) {
          throw new Error(`无法登录: ${loginResult.message}`);
        }
      }
    }
    
    const apiUrl = `${this.config.host_url}/k3cloud/Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.ExecuteBillQuery.common.kdsvc`;
    
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
    
    // 非H5环境添加Cookie
    const systemInfo = uni.getSystemInfoSync();
    if (systemInfo.platform !== 'web' && this.session.cookie) {
      headers.Cookie = this.session.cookie;
    }
    
    try {
      const res = await uni.request({
        url: apiUrl,
        method: 'POST',
        data: JSON.stringify(params),
        header: headers,
        timeout: 20000
      });
      
      return res.data;
    } catch (error) {
      console.error("API调用失败:", error);
      throw error;
    }
  }
}
export function createThirdPartyClient() {
  const config = {
    auth_type: 2,
    host_url: "",
    acct_id: "68d1629b32dad6",           // 你的账套ID
    appid: "336020_2ceNxckO7orf2fXo3f0rzw+G6I3+1BNK",        // 从金蝶开放平台获取
    appsecret: "5a6f4a37a9384a409331ab169a383995", // 应用密钥
    lcid: 2052
  };
  
  return new K3CloudAppOnlyClient(config);
}