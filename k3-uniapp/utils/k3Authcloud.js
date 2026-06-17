import axios from 'axios'
import { authUtil } from '@/utils/jdauth.js'
import { K3_CLOUD_CONFIG } from '@/config/k3cloud.js'

const k3CloudApi = axios.create({
  baseURL: K3_CLOUD_CONFIG.serverUrl,
  timeout: 30000
})

// 请求拦截器
k3CloudApi.interceptors.request.use(
  async (config) => {
    // 获取access token
    const token = await authUtil.getAccessToken()
    
    // 添加授权头
    config.headers.Authorization = `Bearer ${token}`
    config.headers['Content-Type'] = 'application/json'
    
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
k3CloudApi.interceptors.response.use(
  (response) => {
    return response.data
  },
  async (error) => {
    const { response } = error
    
    // token过期，清除缓存后重试
    if (response && response.status === 401) {
      authUtil.clearToken()
      // 可以在这里添加重新获取token的逻辑
    }
    
    return Promise.reject(error)
  }
)

/**
 * 查询列表数据
 * @param {string} formId - 表单ID（如：BD_MATERIAL 物料）
 * @param {object} params - 查询参数
 * @returns {Promise}
 */
export const queryListData = (formId, params = {}) => {
  return k3CloudApi.post(`/api/${K3_CLOUD_CONFIG.apiVersion}/query/list`, {
    formid: formId,
    data: {
      // 查询条件
      filter: params.filter || '',
      // 排序条件
      orderby: params.orderby || '',
      // 查询字段
      fieldKeys: params.fieldKeys || '*',
      // 分页
      startRow: params.startRow || 0,
      limit: params.limit || 20
    }
  })
}

/**
 * 执行操作
 * @param {string} formId - 表单ID
 * @param {string} opNumber - 操作编号
 * @param {object} data - 操作数据
 */
export const executeOperation = (formId, opNumber, data) => {
  return k3CloudApi.post(`/api/${K3_CLOUD_CONFIG.apiVersion}/execute`, {
    formid: formId,
    opNumber: opNumber,
    data: data
  })
}

export default k3CloudApi