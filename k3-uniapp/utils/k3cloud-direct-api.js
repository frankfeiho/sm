/**
 * 最简化K3 Cloud API - 直接认证并查询数据
 */

// 配置信息（直接修改这里）
const K3Config = {
  // 服务器地址
  baseURL: '/k3cloud/',
  
  // 认证方式1: 短链接认证（最简单）
  shortAuth: {
    dbid: '68d1629b32dad6',
    IdentifyID: '698460ed314d39'
  },
  
  // 认证方式2: 长链接认证（更可靠）
  longAuth: {
    dbid: '68d1629b32dad6',
    username: 'Administrator',
    appid: '336020_2ceNxckO7orf2fXo3f0rzw+G6I3+1BNK',
    signeddata: '99de56365e931406262f25a15b3d50fad3bbdeb9725999af752dbb6f8a907535',
    timestamp: '1770283245',
    lcid: '2052'
  },
  
  // 检验单配置
  inspection: {
    formId: 'QA_InspBill',
    fields: 'FID,FBillNo,FDate,FBillTypeID.FName,FDeptID.FName,FInspectorID.FName,FDocStatus,FNote,FInspType,FSourceBillNo,FBillerID.FName,FCreator.FName,FCreateDate'
  }
}

class K3CloudDirectAPI {
  constructor() {
    this.cookies = null
    this.isLoggedIn = false
    this.loginPromise = null
  }

  /**
   * Base64编码
   */
  base64Encode(str) {
    // uni-app环境下的Base64编码
    try {
      if (typeof uni !== 'undefined' && uni.arrayBufferToBase64) {
        const encoder = new TextEncoder()
        const data = encoder.encode(str)
        return uni.arrayBufferToBase64(data)
      }
    } catch (e) {
      // 降级方案
    }
    
    // 浏览器环境
    return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (match, p1) => {
      return String.fromCharCode('0x' + p1)
    }))
  }

  /**
   * 直接登录认证（无界面）
   */
  async directLogin() {
    if (this.loginPromise) {
      return this.loginPromise
    }
    
    this.loginPromise = new Promise(async (resolve, reject) => {
      console.log('开始直接登录认证...')
      
      try {
        // 方法1: 尝试短链接方式
        console.log('尝试短链接认证...')
        const success = await this.tryShortLinkLogin()
        if (success) {
          console.log('短链接认证成功')
          this.isLoggedIn = true
          resolve(true)
          return
        }
        
        // 方法2: 尝试长链接方式
        console.log('尝试长链接认证...')
        const success2 = await this.tryLongLinkLogin()
        
        if (success2) {
          console.log('长链接认证成功')
          this.isLoggedIn = true
          resolve(true)
          return
        }
        
        // 所有方法都失败
        console.error('所有认证方式都失败了')
        reject(new Error('认证失败，请检查配置'))
        
      } catch (error) {
        console.error('认证过程异常:', error)
        reject(error)
      } finally {
        this.loginPromise = null
      }
    })
    
    return this.loginPromise
  }

  /**
   * 尝试短链接登录
   */
  async tryShortLinkLogin() {
    try {
      const params = {
        dbid: K3Config.shortAuth.dbid,
        IdentifyID: K3Config.shortAuth.IdentifyID,
        origintype: 'SimPas'
      }
      
      const jsonStr = JSON.stringify(params)
      const base64Str = this.base64Encode(jsonStr)
      const url = `${K3Config.baseURL}html5/index.aspx?ud=${base64Str}`
      
      console.log('短链接URL:', url)
      
      // 直接请求获取Cookie
      const response = await uni.request({
        url: url,
        method: 'GET',
        timeout: 10000,
        header: {
          'Content-Type': 'application/json',
					'Cache-Control': 'no-cache'
        }
      })
      debugger
      const res = response[1] || response
      
      if (res.statusCode === 200) {
        // 获取Cookie
        const cookies = res.cookies || this.extractCookies(res.header)
        if (cookies) {
          this.cookies = cookies
          console.log('获取到Cookie（短链接）')
          return true
        }
      }
      
      return false
      
    } catch (error) {
      console.error('短链接登录失败:', error)
      return false
    }
  }

  /**
   * 尝试长链接登录
   */
  async tryLongLinkLogin() {
    try {
      const params = {
        dbid: K3Config.longAuth.dbid,
        username: K3Config.longAuth.username,
        appid: K3Config.longAuth.appid,
        signeddata: K3Config.longAuth.signeddata,
        timestamp: K3Config.longAuth.timestamp,
        lcid: K3Config.longAuth.lcid,
        origintype: 'SimPas',
        entryrole: '',
        formid: '',
        formtype: '',
        pkid: '',
        otherargs: "|{'permitcount':'0'}",
        openmode: null,
        loginthen: null,
        loginAgain: ''
      }
      
      const jsonStr = JSON.stringify(params)
      const base64Str = this.base64Encode(jsonStr)
      const url = `${K3Config.baseURL}html5/index.aspx?ud=${base64Str}`
      
      console.log('长链接URL:', url)
      
      // 直接请求获取Cookie
      const response = await uni.request({
        url: url,
        method: 'GET',
        timeout: 10000,
        header: {
          'Content-Type': 'application/json',
					'Cache-Control': 'no-cache'
        }
      })
      
      const res = response[1] || response
      
      if (res.statusCode === 200) {
        // 获取Cookie
        const cookies = res.cookies || this.extractCookies(res.header)
        if (cookies) {
          this.cookies = cookies
          console.log('获取到Cookie（长链接）')
          return true
        }
      }
      
      return false
      
    } catch (error) {
      console.error('长链接登录失败:', error)
      return false
    }
  }

  /**
   * 从响应头提取Cookie
   */
  extractCookies(headers) {
    if (!headers) return null
    
    // 查找Set-Cookie
    const setCookie = headers['Set-Cookie'] || headers['set-cookie']
    if (setCookie) {
      if (Array.isArray(setCookie)) {
        return setCookie.join('; ')
      }
      return setCookie
    }
    
    // 查找其他可能的Cookie字段
    for (const key in headers) {
      if (key.toLowerCase().includes('cookie')) {
        return headers[key]
      }
    }
    
    return null
  }

  /**
   * 确保已登录
   */
  async ensureLogin() {
    if (!this.isLoggedIn || !this.cookies) {
      await this.directLogin()
    }
    return true
  }

  /**
   * 直接查询检验单列表（自动处理登录）
   */
  async getInspectionListDirect() {
    console.log('开始查询检验单列表...')
    
    try {
      // 1. 确保已登录
      await this.ensureLogin()
      
      // 2. 构建查询参数
      const queryParams = {
        FormId: K3Config.inspection.formId,
        FieldKeys: K3Config.inspection.fields,
        FilterString: [],
        OrderString: 'FDate desc, FBillNo desc',
        TopRowCount: 0,
        StartRow: 0,
        Limit: 100,
        SubSystemId: ''
      }
      
      // 3. 执行查询
      const result = await this.executeQuery(queryParams)
      
      // 4. 格式化数据
      return this.formatResult(result)
      
    } catch (error) {
      console.error('查询失败:', error)
      
      // 如果是认证错误，重试一次
      if (error.message.includes('认证') || error.message.includes('登录')) {
        console.log('认证失效，重新登录并重试...')
        this.isLoggedIn = false
        this.cookies = null
        return this.getInspectionListDirect()
      }
      
      throw error
    }
  }

  /**
   * 执行查询
   */
  async executeQuery(queryParams) {
    const url = `${K3Config.baseURL}Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.ExecuteBillQuery.common.kdsvc`
    
    console.log('执行查询:', {
      url,
      params: queryParams
    })
    
    const response = await uni.request({
      url: url,
      method: 'POST',
      header: {
        'Content-Type': 'application/json',
        'Cookie': this.cookies || ''
      },
      data: {
        data: JSON.stringify(queryParams)
      },
      timeout: 15000
    })
    
    const res = response[1] || response
    
    if (res.statusCode === 200) {
      const result = res.data
      
      // 检查认证是否过期
      if (result && result.LoginResultType === 0) {
        throw new Error('认证已过期')
      }
      
      if (result && result.ResponseStatus) {
        if (result.ResponseStatus.IsSuccess === true) {
          return result.Result || []
        } else {
          const errors = result.ResponseStatus.Errors || []
          const errorMsg = errors.map(e => e.Message).join(', ') || '查询失败'
          throw new Error(errorMsg)
        }
      }
      
      // 直接返回数组
      if (Array.isArray(result)) {
        return result
      }
      
      throw new Error('返回格式异常')
      
    } else if (res.statusCode === 401 || res.statusCode === 403) {
      throw new Error('认证失败')
    } else {
      throw new Error(`服务器错误: ${res.statusCode}`)
    }
  }

  /**
   * 格式化查询结果
   */
  formatResult(data) {
    if (!Array.isArray(data)) {
      return []
    }
    
    return data.map(item => ({
      id: item[0] || '',
      billNo: item[1] || '',
      date: item[2] || '',
      billType: item[3] || '',
      dept: item[4] || '',
      inspector: item[5] || '',
      status: this.getStatusText(item[6]),
      note: item[7] || '',
      inspType: item[8] || '',
      sourceBillNo: item[9] || '',
      biller: item[10] || '',
      creator: item[11] || '',
      createDate: item[12] || ''
    }))
  }

  /**
   * 获取状态文本
   */
  getStatusText(statusCode) {
    const statusMap = {
      'A': { text: '暂存', color: 'orange' },
      'B': { text: '已审核', color: 'green' },
      'C': { text: '已审批', color: 'green' },
      'D': { text: '驳回', color: 'red' },
      'Z': { text: '作废', color: 'gray' }
    }
    
    return statusMap[statusCode] || { text: statusCode || '未知', color: 'blue' }
  }

  /**
   * 获取最近N条检验单
   */
  async getRecentInspections(count = 20) {
    const queryParams = {
      FormId: K3Config.inspection.formId,
      FieldKeys: K3Config.inspection.fields,
      FilterString: [],
      OrderString: 'FDate desc',
      TopRowCount: 0,
      StartRow: 0,
      Limit: count,
      SubSystemId: ''
    }
    
    const result = await this.executeQuery(queryParams)
    return this.formatResult(result)
  }
}

// 创建全局实例
const k3DirectAPI = new K3CloudDirectAPI()

// 应用启动时预登录（可选）
setTimeout(() => {
  console.log('应用启动，预登录K3 Cloud...')
  k3DirectAPI.directLogin().then(() => {
    console.log('预登录成功')
  }).catch(() => {
    console.log('预登录失败，将在查询时重试')
  })
}, 500)

export default k3DirectAPI