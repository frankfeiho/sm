import k3cloudApi from './k3cloud-api.js'

/**
 * 检验单API工具类（带自动登录检查）
 */
export class InspectionAPI {
  constructor() {
    // 检验单表单ID（根据实际系统配置）
    this.formId = 'QA_InspBill'
    
    // 基础字段（不包含明细）
    this.baseFields = [
      'FID',
      'FBillNo',
      'FDate',
      'FBillTypeID.FName',
      'FDeptID.FName',
      'FInspectorID.FName',
      'FDocStatus',
      'FNote',
      'FInspType',
      'FSourceBillNo',
      'FBillerID.FName',
      'FCreator.FName',
      'FCreateDate'
    ]
  }

  /**
   * 查询检验单列表（自动检查登录状态）
   */
  async getInspectionList(pageSize = 50, pageIndex = 1) {
    try {
      // 确保已登录
      console.log('检查登录状态...')
      const isLoggedIn = await k3cloudApi.ensureLogin()
      
      if (!isLoggedIn) {
        throw new Error('登录失败，请检查配置信息')
      }

      console.log('登录成功，开始查询检验单列表...')
      
      const queryParams = {
        FormId: this.formId,
        FieldKeys: this.baseFields.join(','),
        FilterString: [],
        OrderString: 'FDate desc, FBillNo desc',
        TopRowCount: 0,
        StartRow: (pageIndex - 1) * pageSize,
        Limit: Math.min(pageSize, 1000),
        SubSystemId: ''
      }
      
      console.log('检验单查询参数:', queryParams)
      
      const result = await k3cloudApi.executeBillQuery(queryParams)
      return this.formatInspectionData(result)
    } catch (error) {
      console.error('查询检验单失败:', error)
      throw error
    }
  }

  /**
   * 获取所有检验单
   */
  async getAllInspections() {
    await this.ensureLogin()
    
    const queryParams = {
      FormId: this.formId,
      FieldKeys: this.baseFields.join(','),
      FilterString: [],
      OrderString: 'FDate desc',
      TopRowCount: 0,
      StartRow: 0,
      Limit: 1000,
      SubSystemId: ''
    }
    
    const result = await k3cloudApi.executeBillQuery(queryParams)
    return this.formatInspectionData(result)
  }

  /**
   * 获取最新的检验单
   */
  async getLatestInspections(count = 20) {
    await this.ensureLogin()
    
    const queryParams = {
      FormId: this.formId,
      FieldKeys: this.baseFields.join(','),
      FilterString: [],
      OrderString: 'FDate desc, FBillNo desc',
      TopRowCount: 0,
      StartRow: 0,
      Limit: count,
      SubSystemId: ''
    }
    
    const result = await k3cloudApi.executeBillQuery(queryParams)
    return this.formatInspectionData(result)
  }

  /**
   * 确保已登录（内部方法）
   */
  async ensureLogin() {
    return await k3cloudApi.ensureLogin()
  }

  /**
   * 格式化检验单数据
   */
  formatInspectionData(data) {
    if (!Array.isArray(data) || data.length === 0) {
      return []
    }
    
    return data.map(row => ({
      id: row[0],
      billNo: row[1],
      date: row[2],
      billType: row[3],
      dept: row[4],
      inspector: row[5],
      status: this.formatStatus(row[6]),
      note: row[7],
      inspType: row[8],
      sourceBillNo: row[9],
      biller: row[10],
      creator: row[11],
      createDate: row[12]
    }))
  }

  /**
   * 格式化状态
   */
  formatStatus(statusCode) {
    const statusMap = {
      'A': { text: '暂存', color: 'warning' },
      'B': { text: '已审核', color: 'success' },
      'C': { text: '已审批', color: 'success' },
      'D': { text: '驳回', color: 'error' },
      'Z': { text: '作废', color: 'gray' }
    }
    
    return statusMap[statusCode] || { text: statusCode || '未知', color: 'default' }
  }
}

// 创建单例实例
const inspectionApi = new InspectionAPI()
export default inspectionApi