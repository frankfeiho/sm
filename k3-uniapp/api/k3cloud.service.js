import { K3CLOUD_CONFIG } from '@/utils/config.js'

/**
 * 金蝶K3 Cloud API服务
 * 使用uniapp的uni.request进行请求
 */
class K3CloudService {
  constructor() {
    this.config = K3CLOUD_CONFIG
    this.sessionId = null
    this.isLoggedIn = false
    this.loginPromise = null  // 用于防止重复登录
  }

  /**
   * 统一请求方法
   */
  request(options) {
    return new Promise((resolve, reject) => {
      const requestOptions = {
        url: options.url,
        method: options.method || 'POST',
        header: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        data: options.data,
        dataType: 'json',
        success: (res) => {
          // HTTP状态码成功
          if (res.statusCode === 200) {
            resolve(res.data)
          } else {
            reject(new Error(`HTTP错误: ${res.statusCode}`))
          }
        },
        fail: (err) => {
          reject(err)
        },
        complete: () => {
          if (options.complete) options.complete()
        }
      }
      
      uni.request(requestOptions)
    })
  }

  /**
   * 登录到金蝶云
   */
  async login() {
    // 如果正在登录中，直接返回该Promise
    if (this.loginPromise) {
      return this.loginPromise
    }
    
    // 检查本地是否有有效会话
    try {
      const sessionInfo = uni.getStorageSync('k3cloud_session')
      if (sessionInfo && sessionInfo.expireTime > Date.now()) {
        this.sessionId = sessionInfo.sessionId
        this.isLoggedIn = true
        console.log('使用本地缓存会话')
        return true
      }
    } catch (error) {
      console.warn('读取会话缓存失败:', error)
    }
    
    // 执行登录
    this.loginPromise = this._doLogin()
    try {
      const result = await this.loginPromise
      return result
    } finally {
      this.loginPromise = null
    }
  }

  /**
   * 实际执行登录
   */
  async _doLogin() {
    try {
      console.log('开始登录金蝶云...')
      
      const loginData = {
        acctID: this.config.acctID,
        username: this.config.userName,
        password: this.config.userPassword,
        lcid: this.config.lcid
      }
      
      const url = `${this.config.baseURL}/Kingdee.BOS.WebApi.ServicesStub.AuthService.ValidateUser.common.kdsvc`
      
      uni.showLoading({
        title: '登录中...',
        mask: true
      })
      
      const result = await this.request({
        url: url,
        data: loginData
      })
      
      uni.hideLoading()
      
      if (result && result.LoginResultType === 1) {
        // 登录成功
        this.sessionId = result.SessionId
        this.isLoggedIn = true
        
        // 保存会话到本地存储
        try {
          uni.setStorageSync('k3cloud_session', {
            sessionId: this.sessionId,
            expireTime: Date.now() + this.config.sessionDuration
          })
        } catch (error) {
          console.warn('保存会话缓存失败:', error)
        }
        
        console.log('金蝶云登录成功')
        return true
      } else {
        // 登录失败
        const errorMsg = result?.Message || '未知错误'
        throw new Error(`登录失败: ${errorMsg}`)
      }
      
    } catch (error) {
      uni.hideLoading()
      console.error('金蝶云登录失败:', error)
      throw error
    }
  }

  /**
   * 删除单据
   * @param {string} formid - 业务对象表单Id
   * @param {Object} data - 删除参数
   */
  async delete(formid, data) {
    try {
      // 确保已登录
      if (!this.isLoggedIn) {
        const loggedIn = await this.login()
        if (!loggedIn) {
          throw new Error('金蝶云登录失败')
        }
      }
      
      const requestData = {
        formid: formid,
        data: JSON.stringify(data)
      }
      
      const url = `${this.config.baseURL}/Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.delete.common.kdsvc`
      
      return await this.request({
        url: url,
        data: requestData
      })
      
    } catch (error) {
      console.error('删除单据失败:', error)
      throw error
    }
  }

  /**
   * 登出
   */
  logout() {
    this.sessionId = null
    this.isLoggedIn = false
    this.loginPromise = null
    
    try {
      uni.removeStorageSync('k3cloud_session')
    } catch (error) {
      console.warn('清除会话缓存失败:', error)
    }
  }

  /**
   * 检查登录状态
   */
  checkLoginStatus() {
    if (!this.isLoggedIn) {
      return false
    }
    
    try {
      const sessionInfo = uni.getStorageSync('k3cloud_session')
      if (!sessionInfo || sessionInfo.expireTime <= Date.now()) {
        this.logout()
        return false
      }
      return true
    } catch (error) {
      return false
    }
  }
}

// 创建单例实例
export const k3cloudService = new K3CloudService()