export function getSateAreaTop() {
  const system_info = uni.getSystemInfoSync()
  const statusBarHeight = system_info.statusBarHeight
  return statusBarHeight
}

export default {
  getSateAreaTop
}