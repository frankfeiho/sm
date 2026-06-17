export function handleK3CloudResponse(result, successCallback, errorCallback) {
  console.log('金蝶API响应:', result)
  
  if (!result || !result.Result || !result.Result.ResponseStatus) {
    const error = new Error('响应格式错误')
    if (errorCallback) errorCallback(error)
    return { success: false, error }
  }
  
  const response = result.Result.ResponseStatus
  
  if (response.IsSuccess === 'true') {
    // 成功处理
    const successData = {
      successEntities: response.SuccessEntitys || [],
      successMessages: response.SuccessMessages || [],
      errorCode: response.ErrorCode || '',
      msgCode: response.MsgCode || ''
    }
    
    // 显示成功提示
    if (successData.successEntities.length > 0) {
      const count = successData.successEntities.length
      uni.showToast({
        title: `操作成功，影响 ${count} 条记录`,
        icon: 'success',
        duration: 2000
      })
    }
    
    // 调用成功回调
    if (successCallback) {
      successCallback(successData)
    }
    
    return { success: true, data: successData }
    
  } else {
    // 失败处理
    const errors = response.Errors || []
    let errorMessage = '操作失败'
    
    if (errors.length > 0) {
      errorMessage = errors.map(err => err.Message || '').join('; ')
    }
    
    // 显示错误提示
    uni.showModal({
      title: '操作失败',
      content: errorMessage,
      showCancel: false,
      confirmText: '确定'
    })
    
    // 调用错误回调
    if (errorCallback) {
      errorCallback(new Error(errorMessage))
    }
    
    return { 
      success: false, 
      error: new Error(errorMessage),
      errorDetails: errors
    }
  }
}

/**
 * 构建删除参数
 */
export function buildDeleteParams(options = {}) {
  const {
    numbers = [],     // 单据编码数组
    ids = '',         // 单据内码字符串
    createOrgId = 0,  // 创建组织
    networkCtrl = false // 是否启用网控
  } = options
  
  return {
    CreateOrgId: createOrgId,
    Numbers: numbers,
    Ids: ids,
    NetworkCtrl: networkCtrl
  }
}