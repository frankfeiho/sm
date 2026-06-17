import { K3CloudConfig } from '@/config/k3cloud-config.js'

/**
 * K3 Cloud API工具类（带自动登录）
 */
class K3CloudAPI {
  constructor() {
    this.session = null
    this.isLoggingIn = false
    this.loginPromise = null
    this.initialized = false
    
    // 从配置文件初始化
    this.config = {
      baseURL: K3CloudConfig.baseURL,
      auth: K3CloudConfig.auth
    }
  }

  /**
   * 初始化（自动登录）
   */
  async init() {
    if (this.initialized && this.session) {
      return true
    }
    
    if (this.isLoggingIn) {
      // 如果正在登录，等待登录完成
      return this.loginPromise
    }
    
    console.log('开始初始化K3 Cloud API...')
    this.isLoggingIn = true
    
    try {
      this.loginPromise = this.login()
      const success = await this.loginPromise
      
      if (success) {
        this.initialized = true
        console.log('K3 Cloud API初始化成功')
      } else {
        console.error('K3 Cloud API初始化失败')
      }
      
      return success
    } catch (error) {
      console.error('初始化失败:', error)
      return false
    } finally {
      this.isLoggingIn = false
    }
  }

  /**
   * 登录K3 Cloud
   */
  async login() {
    console.log('正在登录K3 Cloud...')
    
    try {
      const requestData = {
        acctid: this.config.auth.acctID,
        username: this.config.auth.userName,
        password: this.config.auth.appSec,
        lcid: this.config.auth.lcid
      }

      console.log('登录配置:', {
        url: `${this.config.baseURL}Kingdee.BOS.WebApi.ServicesStub.AuthService.ValidateUser.common.kdsvc`,
        data: {
          ...requestData,
          password: '***' // 隐藏密码
        }
      })

      const response = await uni.request({
        url: `${this.config.baseURL}Kingdee.BOS.WebApi.ServicesStub.AuthService.ValidateUser.common.kdsvc`,
        method: 'POST',
        header: {
          'Content-Type': 'application/json'
        },
        data: requestData,
        timeout: 15000
      })

      // uni.request返回的是数组 [error, res]
      const res = response[1] || response
      
      console.log('登录响应状态:', res.statusCode)
      
      if (res.statusCode === 200) {
        const data = res.data
        
        if (data && data.LoginResultType === 1) {
          // 登录成功，保存会话信息
          this.session = data
          uni.setStorageSync('k3cloud_session', JSON.stringify(data))
          console.log('K3 Cloud登录成功')
          
          // 触发登录成功事件
          uni.$emit('k3cloud:loginSuccess')
          
          return true
        } else {
          const errorMsg = data?.Message || '登录失败，请检查配置'
          console.error('登录失败:', errorMsg)
          
          // 触发登录失败事件
          uni.$emit('k3cloud:loginError', errorMsg)
          
          return false
        }
      } else {
        console.error('HTTP登录失败:', res.statusCode)
        uni.$emit('k3cloud:loginError', `HTTP错误: ${res.statusCode}`)
        return false
      }
    } catch (error) {
      console.error('K3 Cloud登录异常:', error.message)
      uni.$emit('k3cloud:loginError', error.message)
      return false
    }
  }

  /**
   * 确保已登录
   */
  async ensureLogin() {
    // 检查是否有会话
    let sessionStr = uni.getStorageSync('k3cloud_session')
    if (sessionStr) {
      try {
        this.session = JSON.parse(sessionStr)
        this.initialized = true
        return true
      } catch (e) {
        console.warn('会话数据解析失败，重新登录...')
      }
    }
    
    // 如果没有会话，尝试登录
    if (!this.initialized) {
      console.log('会话不存在，尝试重新登录...')
      return await this.init()
    }
    
    return true
  }

  /**
   * 执行单据查询（带自动登录）
   */
  async executeBillQuery(queryParams) {
    try {
      // 确保已登录
      const isLoggedIn = await this.ensureLogin()
      if (!isLoggedIn) {
        throw new Error('登录失败，无法执行查询')
      }

      // 构建完整的API URL
      const url = `${this.config.baseURL}Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.ExecuteBillQuery.common.kdsvc`
      
      // 准备请求数据
      const requestData = {
        data: JSON.stringify(queryParams)
      }

      console.log('执行查询:', {
        url,
        params: queryParams
      })

      const response = await uni.request({
        url: url,
        method: 'POST',
        header: {
          'Content-Type': 'application/json',
        },
        data: requestData,
        timeout: 30000
      })

      const res = response[1] ? response[1] : response
      
      if (res.statusCode === 200) {
        const result = res.data
        
        // 检查是否登录过期
        if (result && result.LoginResultType === 0) {
          console.log('会话过期，重新登录...')
          uni.removeStorageSync('k3cloud_session')
          this.session = null
          this.initialized = false
          
          // 重新登录并重试
          const loginSuccess = await this.login()
          if (loginSuccess) {
            return await this.executeBillQuery(queryParams)
          } else {
            throw new Error('会话过期且重新登录失败')
          }
        }
        
        if (result && result.ResponseStatus) {
          if (result.ResponseStatus.IsSuccess === true) {
            return result.Result || []
          } else {
            const errorMsg = result.ResponseStatus.Errors?.map(e => e.Message).join(', ') || '查询失败'
            throw new Error(errorMsg)
          }
        }
        
        // 如果是直接的数组结果
        if (Array.isArray(result)) {
          return result
        }
        
        throw new Error('返回格式异常')
      } else {
        throw new Error(`HTTP错误: ${res.statusCode}`)
      }
    } catch (error) {
      console.error('查询执行失败:', error)
      
      // 如果是网络错误或登录相关错误，重置状态
      if (error.message.includes('登录') || error.message.includes('网络')) {
        this.session = null
        this.initialized = false
        uni.removeStorageSync('k3cloud_session')
      }
      
      throw error
    }
  }

  /**
   * 构建过滤条件
   */
  buildFilterString(filters) {
    if (!filters || !Array.isArray(filters)) {
      return []
    }
    
    return filters.map(filter => ({
      Left: filter.Left || '(',
      FieldName: filter.FieldName,
      Compare: filter.Compare || '67',
      Value: filter.Value,
      Right: filter.Right || ')',
      Logic: filter.Logic || '0'
    }))
  }

  /**
   * 登出
   */
  logout() {
    this.session = null
    this.initialized = false
    uni.removeStorageSync('k3cloud_session')
    console.log('已登出K3 Cloud')
  }

  /**
   * 获取登录状态
   */
  getLoginStatus() {
    return {
      isLoggedIn: !!this.session && this.initialized,
      userName: this.session?.UserName,
      session: this.session ? '已登录' : '未登录'
    }
  }
}

// 创建单例实例
const k3cloudApi = new K3CloudAPI()

// 在应用启动时自动初始化
setTimeout(() => {
  console.log('应用启动，开始自动登录K3 Cloud...')
  k3cloudApi.init().then(success => {
    if (success) {
      console.log('K3 Cloud自动登录成功')
    } else {
      console.warn('K3 Cloud自动登录失败，将在第一次查询时重试')
    }
  })
}, 1000)

export default k3cloudApi