import { getAccessToken } from '@/utils/auth'

const loginPage = "/pages/login"
const whiteList = [
	'/',
  '/pages/login', 
  '/pages/index', 
  '/pages/detail',
	'/pages/scan'
]

// 改进的白名单检查函数
function checkWhite(to) {
  // 获取可能的所有路径表示
  const paths = []
  
  if (to.url) {
    // 移除查询参数
    let path = to.url.split('?')[0]
    // 移除可能的协议和域名
    path = path.replace(/^(https?:\/\/[^\/]+)?/, '')
    paths.push(path)
  }
  
  if (to.path) {
    paths.push(to.path)
  }
  
  // 检查是否有任何一个路径在白名单中
  return paths.some(path => {
    // 确保路径格式一致（开头有斜杠）
    const normalizedPath = path.startsWith('/') ? path : '/' + path
    return whiteList.includes(normalizedPath)
  })
}

// 页面跳转验证拦截器
const list = ["navigateTo", "redirectTo", "reLaunch", "switchTab"]
list.forEach(item => {
  uni.addInterceptor(item, {
    invoke(to) {
      const hasToken = !!getAccessToken()
      
      console.log(`拦截器 ${item}:`, to)
      console.log('是否有token:', hasToken)
      console.log('目标页面:', to.url || to.path)
      
      if (hasToken) {
        // 已登录用户试图访问登录页
        const isLoginPage = to.path === loginPage || 
                          (to.url && to.url.includes(loginPage))
        if (isLoginPage) {
          uni.reLaunch({ url: "/pages/index" })
          return false
        }
        return true
      } else {
        // 未登录用户
        const isWhite = checkWhite(to)
        console.log('是否在白名单:', isWhite)
        
        if (isWhite) {
          return true
        }
        // 非白名单页面，跳转到登录
        uni.reLaunch({ 
          url: loginPage + '?redirect=' + encodeURIComponent(to.url || to.path)
        })
        return false
      }
    },
    fail(err) {
      console.error('路由跳转失败:', err)
    }
  })
})