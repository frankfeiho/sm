<template>
	<view class="page-container">
		<view :class="isPad ? 'company-container company-pad-container' : 'company-container'">
			<view class="search-content" id="comHeader">
				<view class="tags"  v-if="searchType === '1'">
					<view class="tag" :class="{active: activeTab === 0}" @click="switchTab(0)">全部</view>
					<view class="tag" :class="{active: activeTab === 1}" @click="switchTab(1)">未质检完成<text v-if="tabCounts.unfinished" class="text">{{tabCounts.unfinished}}</text></view>
					<view class="tag" :class="{active: activeTab === 2}" @click="switchTab(2)">今日新到<text v-if="tabCounts.today" class="text">{{tabCounts.today}}</text></view>
					<!-- <view class="tag" :class="{active: activeTab === 3}" @click="switchTab(3)">已质检完成<text v-if="tabCounts.finished" class="text green">{{tabCounts.finished}}</text></view> -->
				</view>
				<view class="inputs" v-else>
					<uni-easyinput suffixIcon="search" v-model="searchText" placeholder="请输入物料编码或者物料名称或者供应商" @confirm="searchClick" @iconClick="searchClick"></uni-easyinput>
				</view>
				<view>
					<button type="primary" @click="searchTypeChange">
						<uni-icons v-if="searchType === '1'" type="search" size="30" color="white"></uni-icons>
						<uni-icons v-else type="bars" size="30" color="white"></uni-icons>
					</button>
				</view>
			</view>
			<view class="company-box">
				<scroll-view 
					:style="{height: `calc(100vh - ${topHeight}px)`}" 
					scroll-y 
					class="scroll-view"
					:refresher-enabled="true"
					:refresher-triggered="isRefreshing"
					@refresherrefresh="onRefresh"
					@scrolltolower="onLoadMore"
					refresher-background="#f5f5f5"
					:scroll-with-animation="true">
					<!-- 下拉刷新提示 -->
					<view class="refresh-tip" v-if="isRefreshing">
						<uni-load-more status="loading"></uni-load-more>
					</view>
					<view class="scroll-view-item" v-for="(item, index) in dataList" :key="index">
						<view class="header">
							<navigator :url="`/pages/detail?billNo=${encodeURIComponent(item.billNo)}&formId=QM_InspectBill`">
								<h2>{{item.materialID}}</h2>
							</navigator>
						</view>
						<view class="content">
							<navigator :url="`/pages/detail?billNo=${encodeURIComponent(item.billNo)}&formId=QM_InspectBill`">
								<ul>
									<li>
										<view class="label">物料名称：</view>
										<view class="value">{{item.materialName}}</view>
									</li>
									<li>
										<view class="label">供应商：</view>
										<view class="value">{{item.supplier}}</view>
									</li>
									<li>
										<view class="label">wms仓位：</view>
										<view class="value">{{item.stockLocId}}</view>
									</li>
									<li>
										<view class="label">单据编号：</view>
										<view class="value">{{item.billNo}}</view>
									</li>
									<li>
										<view class="label">单据类型：</view>
										<view class="value">{{item.billTypeName}}</view>
									</li>
									<li>
										<view class="label">单据日期：</view>
										<view class="value">{{timeFormate(item.date)}}</view>
									</li>
									<li>
										<view class="label">单据状态：</view>
										<view class="value">{{item.documentStatus}}</view>
									</li>
									<li>
										<view class="label">质检状态：</view>
										<view class="value">
											<view v-if="item.qcStatusCode === '1'" class="tag blue">{{item.qcStatus}}</view>
											<view v-else class="tag">{{item.qcStatus}}</view>
										</view>
									</li>
									<li class="result" v-if="activeTab === 3 || (activeTab === 0 && item.qcStatusCode === '3')">
										<image v-if="item.inspectResult === '1'" src="/static/images/pass.png" mode="widthFix"></image>
										<image v-if="item.inspectResult === '2'" src="/static/images/unpass.png" mode="widthFix"></image>
										<image v-if="item.inspectResult === '3'" src="/static/images/save.png" mode="widthFix"></image>
									</li>
									<li class="result" v-else>
										<image v-if="item.ifUrgent === true" src="/static/images/urgent.png" mode="widthFix"></image>
									</li>
									<li>
										<view class="label">单位：</view>
										<view class="value">{{item.unit}}</view>
									</li>
									<li>
										<view class="label">检验数量：</view>
										<view class="value">{{item.inspectQty}}</view>
									</li>
								</ul>
							</navigator>
						</view>
					</view>
					<uni-load-more 
						:status="loadStatus" 
						:content-text="{
						  contentdown: '上拉显示更多',
						  contentrefresh: '正在加载...',
						  contentnomore: '没有更多数据了'
						}"
					></uni-load-more>
				</scroll-view>
			</view>
		</view>
	</view>
</template>

<script>
import config from '@/config.js'
export default {
	data() {
		return {
			searchType: '1',
			searchText: '',
			isPad: false,
			topBarHeight: 0,
			noMore: false,
			pageNo: 1,
			pageSize: 5,
			total: 0,
			topHeight: 95,
			isRefreshing: false,
			loadStatus: 'more', 
			currentItem: null,
			headerHeight: 0,
			status: 'loading', // loading | success | error
			dataList: [],
			allData: [],
			errorMsg: '',
			refreshing: false,
			refreshCount: 0,
			activeTab: 0,
			todayDate: this.getTodayDateString(),
			tabList: [
				{ name: '全部', key: 'all', filter: '' },
				{ name: '未质检完成', key: 'unfinished', filter: "FQCStatus != '3'" },
				{ name: '今日新到', key: 'today', filter: "" },
				{ name: '已质检完成', key: 'finished', filter: "FQCStatus = '3'" }
			],
			tabCounts: {
				all: 0,
				unfinished: 0,
				today: 0,
				finished: 0
			},
			currentFilter: "",
			// 用户相关数据
			userInfo: null,
			userId: '',
			isAuthLoading: false,
			// K3客户端实例
			client: null,
		}
	},
	onLoad() {
		this.checkDeviceType()
		this.initUserAndData()
		this.$nextTick(() => {
			this.getHeight()
		})
	},
	onShow() {
		this.$nextTick(() => {
			this.getHeight()
		})
		if (this.status === 'success' && this.userId) {
			this.refreshData()
		}
	},
	mounted() {
		this.$nextTick(() => {
			this.getHeight()
		})
	},
	methods: {
		searchTypeChange() {
			this.searchText = ''
			this.currentFilter = ''
			if (this.searchType === '1') {
				this.searchType = '2'
			} else {
				this.searchType = '1'
				this.activeTab = 0
				this.initPage()
			}
			this.$nextTick(() => {
				this.getHeight()
			})
		},
		async searchClick() {
			this.dataList = []
			this.activeTab = 0
			this.pageNo = 1
			this.loadStatus = 'more'
			this.currentFilter = [
				{"FieldName":"FSupplierId.FName","Compare":"17","Value":this.searchText,"Left":"(","Right":"","Logic":"1"},
				{"FieldName":"FMaterialName","Compare":"17","Value":this.searchText,"Left":"","Right":"","Logic":"1"},
				{"FieldName":"FMaterialId.FNumber","Compare":"17","Value":this.searchText,"Left":"","Right":")","Logic":"0"}
			]
			await this.loadData(true)
		},
		checkDeviceType() {
			const systemInfo = uni.getSystemInfoSync()
			this.windowWidth = systemInfo.windowWidth
			this.windowHeight = systemInfo.windowHeight		
			// 判断是否为Pad（根据屏幕宽度和像素比）
			// 通常Pad宽度大于768px
			this.isPad = this.windowWidth >= this.windowHeight	
			// 根据设备类型调整每页数量
			this.pageSize = this.isPad ? 10 : 5
		},
		getTodayDateString() {
			const today = new Date()
			const year = today.getFullYear()
			const month = String(today.getMonth() + 1).padStart(2, '0')
			const day = String(today.getDate()).padStart(2, '0')
			return `${year}-${month}-${day}`
		},
		getK3DateFilter() {
			const today = new Date()
			const year = today.getFullYear()
			const month = String(today.getMonth() + 1).padStart(2, '0')
			const day = String(today.getDate()).padStart(2, '0')	
			// 金蝶日期格式通常为 'YYYY-MM-DD'
			const dateStr = `${year}-${month}-${day}`
			return `FDate >= '${dateStr}' AND FDate <= '${dateStr}'`
		},
		
		// 初始化用户信息和数据
		async initUserAndData() {
			uni.showLoading({ title: '授权中...' })
			this.client = this.createK3Client()
			try {
				// 1. 获取钉钉授权码
				const authCode = await this.getAuthCode()
				
				// 2. 根据授权码获取手机号
				const phoneNumber = await this.getPhoneNumber(authCode)
				
				if(!phoneNumber) {
					uni.showToast({
						title: '未找到对应手机号的用户',
						icon: 'error',
						duration: '3000'
					})
					return
				}
				
				// // 3. 根据手机号获取用户ID
				const userId = await this.getUserIdByPhone(phoneNumber)
				
				if (userId) {
					this.userId = userId
					this.userInfo = {
						mobile: phoneNumber,
						id: userId
					}
					await this.initPage()
				} else {
					uni.showToast({
						title: '未找到对应手机号的用户',
						icon: 'error',
						duration: '3000'
					})
				}
			} catch (error) {
				console.error('用户授权失败:', error)
				uni.showToast({
					title: '用户授权失败',
					icon: 'error',
					duration: '3000'
				})
			}
			uni.hideLoading()
		},
		
		// 获取钉钉授权码
		getAuthCode() {
			return new Promise((resolve, reject) => {
				// 钉钉小程序获取授权码
				dd.getAuthCode({
					success: (res) => {
						if (res && res.authCode) {
							resolve(res.authCode)
						} else {
							reject(new Error('获取授权码失败'))
						}
					},
					fail: (err) => {
						reject(err)
					}
				})
			})
		},
		
		// 根据授权码获取手机号
		getPhoneNumber(authCode) {
			return new Promise((resolve, reject) => {
				// 调用后端接口获取手机号
				// 这里需要您配置后端接口地址
				uni.request({
					url: `https://smartdeviel-ims.com/sm-service/sm/dingtalk/user/mobile?code=${authCode}`, // 替换为您的后端接口
					method: 'GET',
					success: (res) => {
						if (res.data) {
							resolve(res.data.data)
						} else {
							reject(new Error(res.data.message || '获取手机号失败'))
						}
					},
					fail: (err) => {
						reject(err)
					}
				})
			})
		},
		
		// 根据手机号获取用户ID（调用金蝶接口）
		async getUserIdByPhone(phoneNumber) {
			try {
				
				const postData = {
					FormId: "BD_Empinfo", // 员工信息表
					FieldKeys: "FNumber, FName, FMobile",
					FilterString: [{"Left":"(","FieldName":"FMobile","Compare":"67","Value":phoneNumber,"Right":")","Logic":"0"}],
					OrderString: "",
					TopRowCount: 1,
					SubSystemId: "",
				}
				const response = await this.client.executeBillQuery(postData)
				if (response && Array.isArray(response) && response.length > 0) {
					// 假设返回的数据格式为 [FUSERID, FMOBILE]
					const userId = response[0][0] // 获取用户ID
					return userId
				} else {
					console.warn('未找到对应手机号的用户:', phoneNumber)
					return ''
				}
			} catch (error) {
				console.error('获取用户ID失败:', error)
				throw error
			}
		},
		
		// 判断是否为今天的数据（前端显示用）
		isTodayItem(dateStr) {
			if (!dateStr) return false
			try {
				const itemDate = new Date(dateStr)
				const today = new Date()
				
				return itemDate.getFullYear() === today.getFullYear() &&
						 itemDate.getMonth() === today.getMonth() &&
						 itemDate.getDate() === today.getDate()
			} catch (e) {
				return false
			}
		},
		async initPage() {
			if (this.userId) {
				uni.showLoading({ title: '加载中...' })
				const systemInfo = uni.getSystemInfoSync();
				this.topBarHeight = systemInfo.windowTop
				uni.hideNavigationBarLoading()
				await this.loadAllTabCounts()
				await this.loadData(true)
			} else {
				uni.showToast({
					title: '用户信息获取失败',
					icon: 'error',
					duration: '5000'
				});
			}
		},
		getHeight() {
			if (this.isPad) {
				this.topHeight = 10 + this.topBarHeight + 10
			} else {
				uni.createSelectorQuery().in(this).select('#comHeader').boundingClientRect(rect => {
					if (rect) {
						this.headerHeight = rect.height
						this.$nextTick(() => {
							this.topHeight = this.headerHeight + this.topBarHeight + 10
						})
					}
				}).exec()
			}
		},
		async switchTab(index) {
			this.dataList = []
			if (this.activeTab === index || this.isLoading) return
			this.activeTab = index
			this.pageNo = 1
			this.loadStatus = 'more'
			if (index === 2) { // 今日新到
				// 动态生成今日日期的过滤器
				this.currentFilter = this.getK3DateFilter()
			} else {
				this.currentFilter = this.tabList[index].filter || ""
			}
			// 加载新tab的数据
			await this.loadData(true)
		},
		
		// 构建带用户过滤的查询条件
		buildUserFilter(baseFilter) {
			let filterString = baseFilter || ''	
			if (this.userId) {
				const userFilter = `FInspectorId.FNumber = '${this.userId}'`
				const inspectFilter = {"FieldName":"F_HEAD_ISINSPECT","Compare":"74","Value":true,"Left":"","Right":")","Logic":0}
				if (this.searchType === '1') {
					if (filterString) {
						filterString = `(${filterString}) AND (${userFilter})`
					} else {
						filterString = userFilter
					}
				} else {
					if (!Array.isArray(filterString)) {
						filterString = []
					}
					const obj = {"FieldName":"FInspectorId.FNumber","Compare":"67","Value":this.userId,"Left":"(","Right":"","Logic":"0"}
					const hasFInspectorId = filterString.some(item => item.FieldName === 'FInspectorId.FNumber')
					if (!hasFInspectorId) {
						filterString.unshift(obj)
					}
					const hasInspect = filterString.some(item => item.FieldName === 'F_HEAD_ISINSPECT')
					if (!hasInspect) {
						filterString.push(inspectFilter)
					}
				}
			}
			if (this.searchType === '1') {
				if (filterString) {
					filterString = `(${filterString}) AND (F_HEAD_ISINSPECT = 1)`
				} else {
					filterString = `(F_HEAD_ISINSPECT = 1)`
				}
			}
			return filterString
		},
		
		async loadAllTabCounts() {
			try {
				
				// 并行获取各tab的数量
				const promises = this.tabList.map(async (tab, index) => {
					let filterString = tab.filter			
					// 如果是今日新到，动态生成过滤器
					if (index === 2) {
						filterString = this.getK3DateFilter()
					}
					
					// 添加用户过滤
					filterString = this.buildUserFilter(filterString)
					
					const postData = {
						FormId: "QM_InspectBill",
						FieldKeys: "FBillNo",
						FilterString: filterString || "",
						OrderString: "",
						TopRowCount: 0,
						SubSystemId: "",
					};
					
					try {
						let count = 0
						const response = await this.client.executeBillQuery(postData)
						console.log(response)
						count = response && Array.isArray(response) ? response.length : 0
						return { index, count }
					} catch (error) {
						console.error(`加载${tab.name}数量失败:`, error)
						return { index, count: 0 }
					}
				})
				
				const results = await Promise.all(promises)
				
				// 更新数量统计
				results.forEach(result => {
					const tabKey = this.tabList[result.index].key
					this.tabCounts[tabKey] = result.count
				})
				
			} catch (error) {
				console.error('加载tab数量统计失败:', error)
			}
		},
		
		// 创建K3客户端
		createK3Client() {
			const K3CloudApiSdk = require("@kingdee-nodejs/k3cloud");
			return new K3CloudApiSdk({
				auth_type: 2,
				host_url: config.baseUrl,
				acct_id: config.acct_id,
				username: config.username,
				appid: config.appid,
				appsecret: config.appsecret,
				lcid: 2052,
			});
		},
		async loadData(isRefresh = false) {
			if (this.isLoading) return;	
			if (!this.userId) return;	
			this.isLoading = true;
			uni.showLoading({ title: '加载中...' })
			if (isRefresh) {
				this.pageNo = 1;
				this.loadStatus = 'more';
			}
			try {
				const startRow = (this.pageNo - 1) * this.pageSize;
				
				// 构建带用户过滤的查询条件
				const filterString = this.buildUserFilter(this.currentFilter);
				
				// 构建查询参数
				const postData = {
					FormId: "QM_InspectBill",
					FieldKeys: "FBillNo,FBillTypeID.FName,FDate,FDocumentStatus,FMaterialId.FNumber,FMaterialId.FName,FMaterialID.FSPECIFICATION,FQCStatus,FInspectResult,FInspectQty,FUnitID.FNAME,F_W_StockLocId,F_TCOU_CheckBox_mz5,FSupplierId.FName",
					FilterString: filterString,
					OrderString: "F_TCOU_CheckBox_mz5 desc,FDate desc",
					TopRowCount: 0,
					StartRow: startRow,
					Limit: this.pageSize,
					SubSystemId: "",
				};
				// 获取数据
				const response = await this.client.executeBillQuery(postData);
				// 获取总数（单独查询，因为带分页的查询可能不返回总数）
				const countData = {
					FormId: "QM_InspectBill",
					FieldKeys: "FBillNo",
					FilterString: filterString,
					OrderString: "",
					TopRowCount: 0,
					SubSystemId: "",
				};
				const countResponse = await this.client.executeBillQuery(countData);
				this.total = countResponse && Array.isArray(countResponse) ? countResponse.length : 0;
				// 更新当前tab的数量
				const tabKey = this.tabList[this.activeTab].key;
				this.tabCounts[tabKey] = this.total;
				console.log(response[0])
				if (response && Array.isArray(response) && response.length && response[0].length===14) {
					const newData = this.formatListData(response);
					
					if (isRefresh) {
						this.dataList = newData;
					} else {
						this.dataList = [...this.dataList, ...newData];
					}
					
					// 更新加载状态
					if (newData.length < this.pageSize || this.dataList.length >= this.total) {
						this.loadStatus = 'noMore';
					} else {
						this.loadStatus = 'more';
					}
					
					this.status = 'success';
				} else {
					if (isRefresh) {
						this.dataList = [];
					}
					this.loadStatus = 'noMore';
					this.status = 'success';
				}
			} catch (error) {
				console.error('加载数据失败:', error);
				this.errorMsg = error.message;
				this.status = 'error';
				
				uni.showToast({
					title: error,
					icon: 'error',
					duration: '3000'
				});
				
				if (!isRefresh) {
					this.pageNo--;
					this.loadStatus = 'more';
				}
			} finally {
				this.isLoading = false;
				uni.hideLoading()
			}
		},
		
		// 下拉刷新
		async onRefresh() {
			if (this.isRefreshing || this.isLoading) return;
			
			this.isRefreshing = true;
			
			try {
				// 刷新当前tab的数据
				await this.loadData(true);
				
				// 同时更新所有tab的数量统计
				await this.loadAllTabCounts();
			} catch (error) {
				console.error('刷新失败:', error);
				uni.showToast({
					title: '刷新失败',
					icon: 'error',
					duration: '3000'
				});
			} finally {
				setTimeout(() => {
					this.isRefreshing = false;
				}, 500);
			}
		},
		
		// 上拉加载更多
		async onLoadMore() {
			if (this.isLoading || this.loadStatus === 'loading' || this.loadStatus === 'noMore') {
				return;
			}
			this.pageNo++;
			this.loadStatus = 'loading';
			await this.loadData(false);
		},
		
		formatListData(data) {
			if (!Array.isArray(data)) return [];
			const documentStatusName = {'A': '创建', 'B': '审核中', 'C': '已审核', 'D': '重新审核', 'Z': '暂存'};
			const qcStatusName = {'1': '计划', '2': '质检中', '3': '质检完成'};
			const inspectResultName = {'1': '合格', '2': '不合格', '3': '特采'};
			
			return data.map(item => {
				return {
					billNo: item[0] || '',
					billTypeName: item[1] || '',
					date: item[2] || '',
					documentStatus: item[3] ? documentStatusName[item[3]] : item[3] || '',
					materialID: item[4] || '',
					materialName: item[5] || '',  
					specification: item[6] || '',
					qcStatus: item[7] ? qcStatusName[item[7]] : item[7] || '',
					qcStatusCode: item[7] || '',
					inspectResult: item[8] || '',
					inspectResultName: item[8] ? inspectResultName[item[8]] : item[8] || '',
					inspectQty: item[9] || 0,
					unit: item[10] || '',
					stockLocId: item[11] || '',
					ifUrgent: item[12] || '',
					supplier: item[13] || '' 
				};
			});
		},
		
		// 获取状态标签类型
		getStatusTagType(status) {
			switch(status) {
				case '计划':
					return 'default'
				case '质检中':
					return 'warning'
				case '质检完成':
					return 'success'
				default:
					return 'default'
			}
		},
		
		timeFormate(time) {
			if (!time) return ''
			try {
				const now = new Date(time)
				const year = now.getFullYear()
				const month = (now.getMonth() + 1).toString().padStart(2, '0')
				const day = now.getDate().toString().padStart(2, '0')
				return `${year}-${month}-${day}`
			} catch (e) {
				return time
			}
		},
		
		refreshData() {
			this.pageNo = 1
			this.loadData(true)
		}
	}
}
</script>

<style lang="scss" scoped>
.page-container{
	display: flex;
	flex-direction: column;
}
.company-container{
	display: flex;
	flex-direction: column;
	flex: 1;
	.search-content{
		background: #fff;
		margin-bottom: 10px;
		.tags{
			display: flex;
			font-size: min(28rpx, 28px);
			color: #666;
			justify-content: space-between;
			padding: 10px 3px;
			.tag{
				color: #1890FF;
				position: relative;
				padding: 10rpx 20rpx;
				border: 1px solid #EDEDED;
				white-space: nowrap;
				margin: 5rpx 15rpx;
				position: relative;
				border-radius: 4px;
				.text{
					position: absolute;
					right: -10px;
					top: -10px;
					width: 20px;
					height: 20px;
					border-radius: 100%;
					color: #fff;
					background-color: #FF2626;
					font-size: 10px;
					text-align: center;
					line-height: 20px;
					z-index: 999;
					&.green{
						background-color: #00993D;
					}
				}
				&.active{
					color: #fff;
					background-color: #1890FF;
					border: 1px solid #1890FF;
				}
			}
		}
	}
	.company-box {
		.scroll-view-item{
			padding: 30rpx;
			background: #fff;
			margin: 0 20rpx 20rpx;
			border-radius: 4px;
			.header{
				display: flex;
				justify-content: space-between;
				align-items: center;
				margin-bottom: 20rpx;
				h2{
					position: relative;
					font-size: min(32rpx, 32px);
					font-weight: 700;
				}
			}
			.content{
				ul{
					list-style: none;
					font-size: min(30rpx, 30px);
					padding-left: 0;
					position: relative;
					li{
						padding: 5rpx 0;
						display: flex;
						color: #1C1C1C;
						font-size: min(30rpx, 30px);
						align-items: center;
						.label{
							width: 120rpx;
							white-space: nowrap;
							color: #666666;
							margin-right: 30rpx;
						}
						&.result{
							position: absolute;
							right: 10px;
							width: 130px;
							bottom: -15px;
						}
						.tag{
							padding: 5px 20px;
							border-radius: 4px;
							text-align: center;
							background-color: #00993D;
							color: #fff;
							&.blue{
								background-color: #1890FF;
							}
						}
					}
				}
			}
			.footer{
				padding: 20rpx 30rpx;
				display: grid;
				grid-template-columns: repeat(3, 1fr);
				gap: 50rpx;
				.count-nav{
					overflow: inherit !important;
					position: relative;
					.count{
						color: #fff;
						width: 30px;
						height: 30px;
						display: flex;
						justify-content: center;
						align-items: center;
						background-color: #46A6FF;
						position: absolute;
						right: -15px;
						top: -15px;
						border-radius: 100%;
						font-size: min(35rpx, 35px);
						box-shadow: 0px 2px 4px 0 rgba(0, 0, 0, 0.1);
					}
				}
				
			}
		}
	}
	.add-box{
		background-color: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
		flex: 1;
		border-top: 1px solid #EDEDED;
		.add{
			width: 100%;
			margin: 0 60rpx;
		}
	}
}

.two-line-ellipsis {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2; /* 限制显示 2 行 */
  overflow: hidden;
  text-overflow: ellipsis;
}
.redColor{
	color: #FF2626;
}
.greenColor{
	color: #00993D;
}
.btn{
	background-color: #e4f2ff;
	color: #65b5ff;
	box-shadow: 0px 2px 4px 0 rgba(0, 0, 0, 0.1);
	overflow: visible;	
}
.yellowBg{
	background-color: #ffc833 !important;
	color: #fff !important;
}
.localBtn{
	border-radius: 30px;
	height: 34px;
	line-height: 34px;
	padding: 0px 16px;
}
.company-pad-container{
	margin-top: 10px;
	display: flex;
	flex-direction: row;
	.search-content{
		width: 230px;
		flex: none;
		margin-bottom: 0;
		.tags{
			display: flex;
			flex-direction: column;
			.tag{
				font-size: 12rpx;
				padding-left: 10px;
			}
		}
	}
	.company-box{
		flex: 1;
		.scroll-view-item{
			padding: 20px !important;
			margin: 0 15px 15px !important;
			.header{
				margin-bottom: 10px !important;
				h2{
					font-size: 14rpx !important;
				}
			}
			.content{
				ul{
					font-size: 12rpx !important;
					li{
						font-size: 12rpx !important;
						padding: 3px 0;
						.label{
							width: 120px;
						}
						.tag{
							padding: 10px 20px;
							border-radius: 4px;
							text-align: center;
							background-color: #00993D;
							color: #fff;
						}
					}
				}
			}
		}
	}
}
.inputs{
	padding: 30rpx;
}
</style>
