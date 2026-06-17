import axios from 'axios'

let accessToken = ''
let tokenExpireTime = 0

export const authUtil = {
  /**
   * 获取访问令牌
   */
  async getAccessToken() {
    const now = Date.now()
    
    // 如果token未过期，直接返回缓存的token
    if (accessToken && tokenExpireTime > now) {
      return accessToken
    }
    
    try {
      const response = await axios({
        method: 'POST',
        url: `/K3Cloud/api/v1/oauth2/token`,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        data: {
          grant_type: 'client_credentials',
          app_id: '336020_2ceNxckO7orf2fXo3f0rzw+G6I3+1BNK',
          app_secret: '5a6f4a37a9384a409331ab169a383995'
        }
      })
      
      if (response.data && response.data.access_token) {
        accessToken = response.data.access_token
        // 提前5分钟过期，避免边缘情况
        tokenExpireTime = now + (response.data.expires_in - 300) * 1000
        return accessToken
      } else {
        throw new Error('获取access_token失败')
      }
    } catch (error) {
      console.error('获取token失败:', error)
      throw error
    }
  },
  
  /**
   * 清除token缓存
   */
  clearToken() {
    accessToken = ''
    tokenExpireTime = 0
  }
}