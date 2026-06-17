<template>
	<view :class="isPad ? 'page-container page-pad-container' : 'page-container'">
		<scroll-view scroll-y class="main-scroll" :style="{height: scrollHeight}">
			<uni-forms ref="form" :model="formData" :rules="rules" labelWidth="90px">
				<!-- 检验项目头部 -->
				<view class="section-header">
					<view class="header-left">
						<text class="title">检验项目</text>
						<text class="sub-title">共{{inspectItems.length}}项</text>
					</view>
					<view class="scan" @click="startScan()">
						<uni-icons type="scan" :size="28"></uni-icons>
						<text class="scan-text">扫码</text>
					</view>
				</view>
				
				<!-- 物料基本信息 -->
				<view class="section">
					<view class="material-info">
						<view class="form-item">
							<view class="label">物料编码</view>
							<view class="value">{{materialInfo.code || ''}}</view>
						</view>
						<view class="form-item">
							<view class="label">规格型号</view>
							<view class="value">{{materialInfo.spec || ''}}</view>
						</view>
						<view class="form-item">
							<view class="label">物料名称</view>
							<view class="value">{{materialInfo.name || ''}}</view>
						</view>
					</view>
					<view class="inspect-items">
						<view class="item" v-for="(item, index) in inspectItems" :key="index">
							<view class="item-header">
								<text class="item-name"><text class="num">{{index+1}}</text>{{item.itemName}}</text>
								<view class="item-tags">
									<text v-if="item.defectLevel && item.defectLevel === '3'" class="tag defect" :class="item.defectLevel">{{item.defectLevelName}}</text>
									<text v-else-if="item.defectLevel" class="tag defect red" :class="item.defectLevel">!{{item.defectLevelName}}</text>
								</view>
							</view>
							<view :class="isPad?'item-content pad-content':'item-content'">
								<view class="info-row">
									<text class="label">检验结果：</text>
									<text class="value">
										<uni-data-select
											v-if="!readOnly"
											v-model="item.inspectResult"
											:localdata="resultOptions"
											placeholder="请选择检验结果"
											
										></uni-data-select>
										<text v-else class="value">{{item.inspectResultName }}</text>
									</text>
								</view>
								<view class="info-row">
									<text class="label">分析方法：</text>
									<text class="value">{{ getAnalysisName(item.analysisMethodId) }}</text>
								</view>
								<!-- <view class="info-row">
									<text class="label">比较符：</text>
									<text class="value">{{getCompareName(item.compareSymbol) || ''}}</text>
								</view> -->
								<view class="info-row">
									<text class="label">检验值：</text>
									<text class="value" v-if="item.analysisMethodId==='1'">{{item.inspectValQ }}</text>
									<text class="value" v-if="item.analysisMethodId==='2'">{{item.inspectValBName }}</text>
									<text class="value" v-if="item.analysisMethodId==='3'">{{item.inspectValT }}</text>
								</view>
								<view class="info-row">
									<text class="label">目标值：</text>
									<text class="value" v-if="item.analysisMethodId==='1'">{{item.targetValQ }}</text>
									<text class="value" v-if="item.analysisMethodId==='2'">{{item.targetValBName }}</text>
									<text class="value" v-if="item.analysisMethodId==='3'">{{item.targetValT }}</text>
								</view>
								<view class="info-row">
									<text class="value"><checkbox value="1" disabled :checked="item.DestructInspect" />破坏性检验</text>
								</view>
								<view class="info-row">
									<text class="value"><checkbox value="1" disabled :checked="item.keyInspect" />重点检查</text>
								</view>
							</view>
							<view class="item-actions">
								<button class="btn" type="default" @click="openPopModal(item, index)">检验</button>
								<!-- <button class="btn" type="default" size="mini" @click="openDetectionModal(item, index)">检测值</button> -->
							</view>
						</view>
					</view>
				</view>

				<!-- 分录明细 -->
				<view class="section-header">
					<text class="title">分录明细</text>
				</view>
				<view class="section">
					<view class="form-item">
						<view class="label">物料编码</view>
						<view class="value">{{materialInfo.code || ''}}</view>
					</view>
					<view class="form-item">
						<view class="label">物料名称</view>
						<view class="value">{{materialInfo.name || ''}}</view>
					</view>
					<view class="form-item">
						<view class="label">规格型号</view>
						<view class="value">{{materialInfo.spec || ''}}</view>
					</view>
					<uni-forms-item v-if="!readOnly" label="质检方案" name="qcSchemeName">
						<view class="combox">
							<uni-easyinput suffixIcon="search" v-model="formData.qcSchemeName" disabled placeholder="请选择质检方案" @iconClick="qcSchemeClick"></uni-easyinput>
						</view>
					</uni-forms-item>
					<view v-else class="form-item">
						<view class="label">质检方案</view>
						<view class="value">{{formData.qcSchemeName || ''}}</view>
					</view>
					<uni-forms-item v-if="!readOnly" label="单位" name="unitName">
						<uni-easyinput suffixIcon="search" v-model="formData.unitName" disabled placeholder="请选择单位" @iconClick="unitClick"></uni-easyinput>
					</uni-forms-item>
					<view v-else class="form-item">
						<view class="label">单位</view>
						<view class="value">{{formData.unitName || ''}}</view>
					</view>
					<!-- <uni-forms-item v-if="!readOnly" label="检验数量" name="inspectQty" class="custom-form-item">
						<uni-easyinput 
							type="number" 
							v-model="formData.inspectQty" 
							placeholder="请输入检验数量"
							@blur="validateInspectQty"
						/>
					</uni-forms-item> -->
					<view class="form-item">
						<view class="label">检验数量</view>
						<view class="value">{{formData.inspectQty}}</view>
					</view>
					<view v-if="formData.inspectResult!=='3'">
						<uni-forms-item v-if="!readOnly" label="合格数" name="qualifiedQty">
							<uni-easyinput 
								type="number"
								v-model="formData.qualifiedQty" 
								placeholder="请输入合格数"
								@blur="validateQualifiedQty"
								@input="filterNumber($event, 'qualifiedQty')"
							/>
						</uni-forms-item>
						<view v-else class="form-item">
							<view class="label">合格数</view>
							<view class="value">{{formData.qualifiedQty}}</view>
						</view>
						<uni-forms-item v-if="!readOnly" label="不合格数" name="unqualifiedQty">
							<uni-easyinput 
								type="number"
								v-model="formData.unqualifiedQty" 
								placeholder="请输入不合格数"
								@blur="validateUnqualifiedQty"
								@input="filterNumber($event, 'unqualifiedQty')"
								 class="my-input"
							/>
						</uni-forms-item>
						<view v-else class="form-item">
							<view class="label">不合格数</view>
							<view class="value">{{formData.unqualifiedQty}}</view>
						</view>
						<uni-forms-item v-if="!readOnly" label="样本破坏数" name="sampleDamageQty">
							<uni-easyinput 
								type="number"
								v-model="formData.sampleDamageQty" 
								placeholder="请输入样本破坏数"
								@blur="validateSampleDamageQty"
								@input="filterNumber($event, 'sampleDamageQty')"
								class="my-input"
							/>
						</uni-forms-item>
						<view v-else class="form-item">
							<view class="label">样本破坏数</view>
							<view class="value">{{formData.sampleDamageQty}}</view>
						</view>
						<uni-forms-item v-if="!readOnly" label="备注" name="memo">
							<uni-easyinput
								v-model="formData.memo" 
								placeholder="请输入备注"
								class="my-input"
							/>
						</uni-forms-item>
						<view v-else class="form-item">
							<view class="label">备注</view>
							<view class="value">{{formData.memo || ''}}</view>
						</view>
						<uni-forms-item v-if="!readOnly" label="样本破坏承担方" name="sampleDamageBearer">
							<uni-data-select
								v-model="formData.sampleDamageBearer"
								:localdata="sampleDamageBearerOptions"
								placeholder="请选择样本破坏承担方"
							></uni-data-select>
						</uni-forms-item>
						<view v-else class="form-item">
							<view class="label">样本破坏承担方</view>
							<view class="value">{{formData.sampleDamageBearerName || ''}}</view>
						</view>
						<template v-if="ifPass">
							<uni-forms-item v-if="!readOnly" label="合格决策" name="usePolicyPass">
								<uni-data-select
									v-model="formData.usePolicyPass"
									:localdata="decisionOptions"
									placeholder="请选择使用决策"
									@change="changeUsePolicy($event, 'pass')"
								></uni-data-select>
							</uni-forms-item>
							<view v-else class="form-item">
								<view class="label">合格决策</view>
								<view class="value">{{formData.usePolicyPassName || ''}}</view>
							</view>
						</template>
						<template v-if="ifUnpass">
							<uni-forms-item v-if="!readOnly" label="不合格决策" name="usePolicyUnpass">
								<uni-data-select
									v-model="formData.usePolicyUnpass"
									:localdata="decisionOptions"
									placeholder="请选择使用决策"
									@change="changeUsePolicy($event, 'unpass')"
								></uni-data-select>
							</uni-forms-item>
							<view v-else class="form-item">
								<view class="label">不合格决策</view>
								<view class="value">{{formData.usePolicyUnpassName || ''}}</view>
							</view>
						</template>
					</view>
					<uni-forms-item v-if="!readOnly" label="检验结果" name="inspectResult">
						<uni-data-select
							v-model="formData.inspectResult"
							:localdata="resultOptions"
							placeholder="请选择检验结果"
						></uni-data-select>
					</uni-forms-item>
					<view v-else class="form-item">
						<view class="label">检验结果</view>
						<view class="value">{{formData.inspectResultName || ''}}</view>
					</view>
					
					<view class="form-item">
						<view class="label">质检状态</view>
						<view class="value">{{formData.qcStatusName}}</view>
					</view>
					
					<view class="form-item">
						<view class="label">供应商</view>
						<view class="value">{{supplierInfo.name || ''}}</view>
					</view>
					
					<view class="form-item">
						<view class="label">仓库</view>
						<view class="value">{{warehouseInfo.name || ''}}</view>
					</view>
					<!-- 
					<view class="form-item">
						<view class="label">批号</view>
						<view class="value">{{warehouseInfo.lot || ''}}</view>
					</view> -->
					<uni-forms-item v-if="!readOnly" label="wms仓位" name="fWStockLocId">
						<uni-easyinput
							v-model="formData.fWStockLocId" 
							placeholder="请输入wms仓位"
						/>
					</uni-forms-item>
					<view v-else class="form-item">
						<view class="label">wms仓位</view>
						<view class="value">{{formData.fWStockLocId || ''}}</view>
					</view>
				<!-- 	
					<view class="form-item">
						<view class="label">折让金额</view>
						<view class="value">{{warehouseInfo.discountQty || ''}}</view>
					</view> -->
					
				</view>

				<!-- 基本信息 -->
				<view class="section-header">
					<text class="title">基本信息</text>
				</view>
				<view class="section">
					<view class="form-item">
						<view class="label">单据编号</view>
						<view class="value">{{formData.billNo}}</view>
					</view>
					<view class="form-item">
						<view class="label">单据类型</view>
						<view class="value">{{formData.billTypeName}}</view>
					</view>
					<view class="form-item">
						<view class="label">业务类型</view>
						<view class="value">{{formData.businessTypeName}}</view>
					</view>
					<view class="form-item">
						<view class="label">单据日期</view>
						<view class="value">{{formData.date}}</view>
					</view>
					<view class="form-item">
						<view class="label">质检组织</view>
						<view class="value">{{formData.inspectOrgName}}</view>
					</view>
					<view class="form-item">
						<view class="label">来源组织</view>
						<view class="value">{{formData.sourceOrgName}}</view>
					</view>
					<view class="form-item">
						<view class="label">检验部门</view>
						<view class="value">{{formData.inspectDepName}}</view>
					</view>
					<view class="form-item">
						<view class="label">单据状态</view>
						<view class="value">{{formData.documentStatusName}}</view>
					</view>
					<view class="form-item">
						<view class="label">质检组</view>
						<view class="value">{{formData.inspectGroupName}}</view>
					</view>
					<view class="form-item">
						<view class="label">质检员</view>
						<view class="value">{{formData.inspectorName}}</view>
					</view>
					<view class="form-item">
						<view class="label">描述</view>
						<view class="value">{{formData.description}}</view>
					</view>
				</view>
			</uni-forms>
		</scroll-view>
		<!-- 底部操作栏 -->
		<view class="bottom-actions" v-if="!readOnly">
			<button class="action-btn draft" @click="saveAsDraft">保存</button>
			<button class="action-btn submit" @click="saveAsDraft(true)">提交</button>
		</view>
		<!-- 模态框 -->
		<sampling-modal :readOnly="readOnly" :isPad="isPad" ref="samplingModal" @confirm="handleSamplingConfirm" />
		<detection-modal :readOnly="readOnly" :isPad="isPad" ref="detectionModal" @confirm="handleDetectionConfirm" />
		<pop-modal :readOnly="readOnly" :isPad="isPad" ref="popModal" @confirm="handlePopConfirm" />
		<scheme-modal
			ref="schemeModal" 
			title="质检方案"
			:list="schemeList"
			:tableHeader="tableHeader"
			:value="formData.qcSchemeId"
			:num="0"
			@select="handleSchemeSelect" />
		<scheme-modal
			ref="unitModal" 
			title="单位列表"
			:list="unitList"
			:tableHeader="unitTableHeader"
			:value="formData.unitId"
			:num="0"
			@select="handleUnitSelect" />
		<upload-modal ref="uploadModal" @success="handleUploadSuccess" />
	</view>
</template>

<script>
import SamplingModal from './sampling-modal.vue'
import DetectionModal from './detection-modal.vue'
import SchemeModal from './scheme-modal.vue'
import UploadModal from './upload-modal.vue'
import PopModal from './pop-modal.vue'
import { mapState } from 'vuex'
import config from '@/config.js'
export default {
	components: {
		SamplingModal,
		DetectionModal,
		SchemeModal,
		UploadModal,
		PopModal
	},
	data() {
		return {
			isPad: false,
			readOnly: true,
			scrollHeight: '0px',
			billNo: '',
			tableHeader: ['选择','编码','名称','检验水平','抽样方案','严格度','AQL','数据状态'],
			unitTableHeader: ['选择','编码','名称','基准计量单位','数据状态'],
			unitList: [],
			initInspectQty: undefined,
			initQualifiedQty: undefined,
			initUnqualifiedQty: undefined,
			initSampleDamageQty: undefined,
			formData: {
				fWStockLocId: undefined,
				basePolicyQty: undefined,
				baseUnitId: undefined,
				billNo: "",
				billTypeID: "",
				billTypeName: "",
				businessType: "",
				businessTypeName: "",
				date: "",
				description: "",
				documentStatus: "",
				documentStatusName: "",
				fId: undefined,
				inspectDepId: undefined,
				inspectDepName: undefined,
				inspectGroupId: undefined,
				inspectGroupName: undefined,
				inspectOrgId: "",
				inspectOrgName: "",
				inspectQty: undefined,
				inspectResult: "",
				inspectResultName: "",
				inspectorId: undefined,
				inspectorName: undefined,
				isReturn: undefined,
				policyMaterialId: "",
				policyQty: undefined,
				qcSchemeId: "",
				qcSchemeName: "",
				qcStatus: "",
				qcStatusName: "",
				qualifiedQty: undefined,
				sourceOrgId: "",
				sourceOrgName: "",
				unitId: "",
				unitName: "",
				unqualifiedQty: undefined,
				sampleDamageQty: undefined,
				usePolicy: "",
				usePolicyName: "",
				usePolicyPass: "",
				usePolicyPassName: "",
				usePolicyUnpass: "",
				usePolicyUnpassName: ""
			},
			policyDetail: {},
			currentIndex: null,
			rules: {
				// schemeId: {
				// 	rules: [{ required: true, errorMessage: '请选择质检方案' }]
				// },
				// inspectQty: {
				// 	rules: [
				// 		{ required: true, errorMessage: '请输入检验数量' },
				// 		{ pattern: /^[1-9]\d*$/, errorMessage: '检验数量必须为正整数' }
				// 	]
				// },
				// inspectResult: {
				// 	rules: [{ required: true, errorMessage: '请选择检验结果' }]
				// }
			},
			
			// 物料信息
			materialInfo: {
				id: '',
				code: '',
				name: '',
				spec: ''
			},
			
			// 检验项目列表
			inspectItems: [],
			
			// 质检方案列表
			schemeList: [],
			
			// 供应商信息
			supplierInfo: {
				id: '',
				code: '',
				name: ''
			},
			
			// 仓库信息
			warehouseInfo: {
				id: '',
				code: '',
				name: ''
			},
			
			// 组织信息
			orgInfo: {
				qcOrg: '',
				sourceOrg: ''
			},
			
			// 选项数据
			decisionOptions: [
				{ value: 'A', text: '接收' },
				{ value: 'B', text: '让步接收' },
				{ value: 'E', text: '挑选（全检）' },
				{ value: 'F', text: '判退' },
				{ value: 'G', text: '不良' }
			],
			sampleDamageBearerOptions: [
				{ value: '1', text: '我方' },
				{ value: '2', text: '供应商' }
			],
			resultOptions: [
				{ value: '1', text: '合格' },
				{ value: '2', text: '不合格' },
				{ value: '3', text: '保留' }
			],
			
			// 状态
			billStatus: '', // A-创建 B-审核中 C-已审核 Z-暂存
			qcStatus: '', // 1-计划 2-质检中 3-质检完成
			
			// 扫码相关
			scanning: false,
			scanResult: '',
			apiConfig: {
				auth_type: 2,
				host_url: config.baseUrl,
				acct_id: config.acct_id,
				username: config.username,
				appid: config.appid,
				appsecret: config.appsecret,
				lcid: 2052,
			}
		}
	},
	computed: {
		ifPass() {
			if (this.formData.qualifiedQty) {
				this.formData.usePolicyPass = 'A'
				return true
			} else {
				return false
			}
		},
		ifUnpass() {
			if (this.formData.unqualifiedQty) {
				if (this.formData.usePolicyUnpass === 'A' || !this.formData.usePolicyUnpass) {
					this.formData.usePolicyUnpass = 'F'
				}
				return true
			} else {
				return false
			}
		}
	},
	onLoad(options) {
		this.checkDeviceType();
		this.initScrollHeight();
		if (options.billNo) {
			setTimeout(() => {
			    if (options.billNo) {
			      this.billNo = options.billNo;
			      this.$nextTick(async () => {
			        await this.loadBillDetail();
			      });
			    }
			  }, 500);
		}
	},
	mounted() {},
	methods: {
		checkDeviceType() {
			const systemInfo = uni.getSystemInfoSync()
			this.windowWidth = systemInfo.windowWidth
			this.windowHeight = systemInfo.windowHeight		
			// 判断是否为Pad（根据屏幕宽度和像素比）
			// 通常Pad宽度大于768px
			this.isPad = this.windowWidth >= this.windowHeight
		},
		filterNumber(val, prop) {
			if (val !== '') {
				const numString = val.replace(/[^\d]/g, '')
				const num = Number(numString)
				this.$nextTick(() => {
					this.$set(this.formData, prop, num ?? 0)
				})
			}
		},
		createK3Client() {
			try {
				const K3CloudApiSdk = require("@kingdee-nodejs/k3cloud");
				return new K3CloudApiSdk(this.apiConfig);
			} catch (error) {
				console.error('创建K3客户端失败:', error);
				uni.showToast({
					title: 'SDK加载失败',
					icon: 'error',
					duration: '3000'
				});
				return null;
			}
		},
		// 初始化滚动高度
		initScrollHeight() {
			const systemInfo = uni.getSystemInfoSync()
			const windowHeight = systemInfo.windowHeight
			// 44px是导航栏高度，60px是底部操作栏高度
			this.scrollHeight = (windowHeight - 44 - 60) + 'px'
		},
		// 加载单据详情
		async loadBillDetail() {
			uni.showLoading({ title: '加载中...' })
			try {
				const K3CloudApiSdk = require("@kingdee-nodejs/k3cloud")
				const client = new K3CloudApiSdk(this.apiConfig)
				
				const viewData = {
					FormId: "QM_InspectBill",
					Number: this.billNo
				}
				
				const response = await client.view("QM_InspectBill", viewData)
				
				if (response && response.Result && response.Result.Result) {
					this.$nextTick(() => {
						this.parseBillData(response.Result.Result)
					})
				}
			} catch (error) {
				console.error('加载单据失败:', error)
				uni.showToast({
					title: '加载失败',
					icon: 'error',
					duration: '3000'
				})
			} finally {
				uni.hideLoading()
			}
		},
		
		// 解析单据数据
		parseBillData(data) {
			// 基本信息
			this.formData.fId = data.Id
			this.formData.billNo = data.BillNo
			this.formData.billTypeID = data.FBillTypeID?.Number
			this.formData.billTypeName = data.FBillTypeID?.Name[0].Value
			this.formData.businessType = data.BusinessType
			this.formData.businessTypeName = this.getBusinessTypeName(data.BusinessType)
			this.formData.date = this.timeFormate(data.FDate)
			this.formData.inspectOrgId = data.InspectOrgId?.Number
			this.formData.inspectOrgName = data.InspectOrgId?.Name[0].Value
			this.formData.sourceOrgId = data.SourceOrgId?.Number
			this.formData.sourceOrgName = data.SourceOrgId?.Name[0].Value
			this.formData.inspectDepId = data.InspectDepId?.Number
			this.formData.inspectDepName = data.InspectDepId?.Name[0].Value
			this.formData.documentStatus = data.DocumentStatus
			this.formData.documentStatusName = this.getDocumentStatusName(data.DocumentStatus)
			this.formData.inspectGroupId = data.InspectGroupId?.Number
			this.formData.inspectGroupName = data.InspectGroupId?.Name[0].Value
			this.formData.inspectorId = data.InspectorId?.Number
			this.formData.inspectorName = data.InspectorId?.Name[0].Value
			this.formData.description = data.Description.length ? data.Description[0].Value : ''
			if (['A','D','Z'].includes(this.formData.documentStatus)){
				this.readOnly = false
			} else {
				this.readOnly = true
			}
			// 物料信息
			if (data.Entity && data.Entity[0] && data.Entity[0]?.MaterialId) {
				this.materialInfo = {
					id: data.Entity[0].Id,
					code: data.Entity[0].MaterialId.Number,
					name: data.Entity[0].MaterialId.Name[0].Value,
					spec: data.Entity[0].MaterialId.Specification[0].Value
				}
			}
			// 检验数量
			this.formData.qcSchemeId = data.Entity[0].QCSchemeId?.Number
			this.formData.qcSchemeName = data.Entity[0].QCSchemeId?.Name[0].Value
			this.formData.unitId = data.Entity[0].UnitId?.Number
			this.formData.unitName = data.Entity[0].UnitId?.Name[0].Value
			this.formData.baseUnitId = data.Entity[0].BaseUnitId?.Number
			this.formData.inspectQty = data.Entity[0].InspectQty
			this.initInspectQty = data.Entity[0].InspectQty
			this.formData.qualifiedQty = data.Entity[0].QualifiedQty
			this.initQualifiedQty = data.Entity[0].QualifiedQty
			this.formData.unqualifiedQty = data.Entity[0].UnqualifiedQty
			this.initUnqualifiedQty = data.Entity[0].UnqualifiedQty
			this.formData.sampleDamageQty = data.Entity[0].SampleDamageQty
			this.initSampleDamageQty = data.Entity[0].SampleDamageQty
			this.formData.sampleDamageBearer = data.Entity[0].SampleDamageBearer
			this.formData.sampleDamageBearerName = this.getSampleDamageBearer(data.Entity[0].SampleDamageBearer)
			this.formData.memo = data.Entity[0].FMemo2
			this.formData.inspectResult = data.Entity[0].InspectResult
			this.formData.inspectResultName = this.getResultName(data.Entity[0].InspectResult)
			this.formData.fWStockLocId = data.Entity[0].F_W_StockLocId
			if (data.Entity[0].PolicyDetail.length) {
				this.policyDetail = {...data.Entity[0].PolicyDetail}
				this.formData.policyMaterialId = data.Entity[0].PolicyDetail[0].PolicyMaterialId.Number
				data.Entity[0].PolicyDetail.map(item => {
					if (item.UsePolicy === 'A') {
						this.formData.usePolicyPass = item.UsePolicy
						this.formData.usePolicyPassId = item.Id
						this.formData.usePolicyPassName = this.getUsePolicyName(item.UsePolicy)
					} else {
						this.formData.usePolicyUnpass = item.UsePolicy
						this.formData.usePolicyUnpassId = item.Id
						this.formData.usePolicyUnpassName = this.getUsePolicyName(item.UsePolicy)
					}
				})
			}
			this.formData.qcStatus = data.Entity[0].QCStatus
			this.formData.qcStatusName = this.getQCStatusName(data.Entity[0].QCStatus)
			// 供应商
			if (data.Entity[0]&& data.Entity[0].SupplierId_Id) {
				this.supplierInfo = {
					id: data.Entity[0].SupplierId?.Number,
					name: data.Entity[0].SupplierId?.Name[0].Value,
				}
			}
			// 仓库
			if (data.Entity[0]&& data.Entity[0].StockId_Id) {
				this.warehouseInfo = {
					id: data.Entity[0].StockId?.Number,
					name: data.Entity[0].StockId?.Name[0].Value,
					lot: data.Entity[0].Lot?.Number,
					discountQty: data.Entity[0].DiscountQty,
					WorkshopId: data.Entity[0].WorkshopId?.Number
				}
			}
			// 检验项目
			if (data.Entity && data.Entity[0]) {
				this.inspectItems = this.parseInspectItems(data.Entity[0].ItemDetail)
			}
			this.loadSchemeList();
			this.getUnitList();
		},
		// 解析检验项目
		parseInspectItems(entityData) {
			if (!entityData || !Array.isArray(entityData)) return []
			return entityData.map((item, index) => {
				return {
					fId: this.formData.fId,
					billNo: this.formData.billNo,
					id: item.Id,
					itemCode: item.InspectItemId?.Number ? item.InspectItemId?.Number : '',
					itemName: item.InspectItemId?.Name[0] ? item.InspectItemId?.Name[0].Value : '',
					itemMemo: item?.ItemMemo?.length?item?.ItemMemo[0].Value:'',
					itemStatus: item?.ItemStatus,
					itemStatusName: this.getInspectResultName(item?.ItemStatus),
					analysisMethodId: item.AnalysisMethod,
					analysisMethod: this.getAnalysisName(item.AnalysisMethod),
					defectLevel: item.DefectLevel1 || '',
					defectLevelName: this.getDefectLevelName(item.DefectLevel1),
					compareSymbol: item.CompareSymbol,
					compareSymbolName: this.getCompareName(item.CompareSymbol),
					sampleSchemeId: item.SampleSchemeId?.Number,
					sampleSchemeName: item.SampleSchemeId?.Name[0].Value,
					sampleType: item.SampleSchemeId?.SampleType,
					sampleTypeName: this.getSampleTypeName(item.SampleSchemeId?.SampleType),
					inspectLevel: item.SampleSchemeId?.InspectLevel,
					inspectLevelName: this.getInspectLevelName(item.SampleSchemeId?.InspectLevel),
					strictLevel: item.SampleSchemeId?.StrictLevel,
					strictLevelName: this.getStrictLevelName(item.SampleSchemeId?.StrictLevel),
					aql: item.SampleSchemeId?.AQL,
					aqlName: this.getAQLName(item.SampleSchemeId?.AQL),
					inspectQty: this.formData.inspectQty,
					sampleQty: item.SampleQty,
					acceptQty: item.AcceptQty,
					rejectQty: item.RejectQty,
					sUnqualifiedQty: item.SUnqualifiedQty,
					sampleDamageQty: item.SampleDamageQty,
					inspectResult: item.InspectResult,
					inspectResultName: this.getInspectResultName(item.InspectResult),
					keyInspect: item.KeyInspect,
					unitId: item.UnitId?.Number || '',
					unitName: item.UnitId?.Name[0].Value,
					inspectVal: item.InspectVal,
					inspectValBName: item.InspectValB?.Name[0].Value,
					inspectValB: item.InspectValB?.Number,
					inspectValQ: item.InspectValQ,
					inspectValT: item.InspectValT,
					targetVal: item.TargetVal,
					upLimit: item.UpLimit,
					downLimit: item.DownLimit,
					upOffset: item.UpOffset,
					downOffset: item.DownOffset,
					targetValQ: item.TargetValQ,
					upLimitQ: item.UpLimitQ,
					downLimitQ: item.DownLimitQ,
					upOffsetQ: item.UpOffsetQ,
					downOffsetQ: item.DownOffsetQ,
					targetValB: item.TargetValB?.Number,
					upLimitB: item.UpLimitB?.Number,
					downLimitB: item.DownLimitB?.Number,
					upOffsetB: item.UpOffsetB?.Number,
					downOffsetB: item.DownOffsetB?.Number,
					targetValBName: item.TargetValB?.Name[0].Value,
					upLimitBName: item.UpLimitB?.Name[0].Value,
					downLimitBName: item.DownLimitB?.Name[0].Value,
					upOffsetBName: item.UpOffsetB?.Name[0].Value,
					downOffsetBName: item.DownOffsetB?.Name[0].Value,
					targetValT: item.TargetValT,
					upLimitT: item.UpLimitT,
					downLimitT: item.DownLimitT,
					upOffsetT: item.UpOffsetT,
					downOffsetT: item.DownOffsetT
				}
			})
		},
		async getUnitList() {
			const client = this.createK3Client()
			let FilterString = []
			if (this.formData.baseUnitId) {
				FilterString = [{"Left":"(","FieldName":"FUnitGroupId.FNumber","Compare":"67","Value":this.formData.baseUnitId,"Right":")","Logic":"0"},{"Left":"(","FieldName":"FDocumentStatus","Compare":"105","Value":"C","Right":")","Logic":"0"}]
			} else {
				FilterString = [{"Left":"(","FieldName":"FDocumentStatus","Compare":"105","Value":"C","Right":")","Logic":"0"}]
			}
			const postData = {
				FormId: "BD_UNIT",
				FieldKeys: "FNumber,FName,FIsBaseUnit,FDocumentStatus",
				FilterString: FilterString,
				OrderString: "",
				TopRowCount: 0,
				SubSystemId: "",
			};
			const response = await client.executeBillQuery(postData)
			if (response && Array.isArray(response)) {
				this.unitList = response.map(item => [item[0], item[1], item[2]?'是':'否', this.getDocumentStatusName(item[3])])
			}
		},
		// 加载质检方案列表
		async loadSchemeList() {			
			try {
				const client = this.createK3Client();
				if (!client) {
					return;
				}
				const queryData = {
					FormId: "QM_QCScheme",
					FieldKeys: "FNumber,FName,FSSInspectLevel,FSampleSchemeId.FName,FSSStrictLevel,FSSAQL,FDocumentStatus",
					FilterString: [{"Left":"(","FieldName":"FEffectDate","Compare":"<=","Value":this.formData.date,"Right":")","Logic":"0"},{"Left":"(","FieldName":"FExpireDate","Compare":">=","Value":this.formData.date,"Right":")","Logic":"0"},{"Left":"(","FieldName":"FDocumentStatus","Compare":"105","Value":"C","Right":")","Logic":"0"}],
					OrderString: "",
					TopRowCount: 0,
					SubSystemId: "",
				};
				const response = await client.executeBillQuery(queryData);
				if (response && Array.isArray(response)) {
					if (response.length > 0) {
						this.schemeList = response.map(item => {
							// 确保item是数组且有足够长度
							if (Array.isArray(item)) {
								return [item[0], item[1], this.getInspectLevelName(item[2]), item[3], this.getStrictLevelName(item[4]), this.getAQLName(item[5]), this.getDocumentStatusName(item[6])]
							}
						});
					} else {
						this.schemeList = [];
						console.log('没有找到质检方案数据');
					}
				} else {
					this.schemeList = [];
				}			
			} catch (error) {
				this.schemeList = [];
			}
		},
		// 扫码
		startScan() {
			if (this.scanning) return
			this.scanning = true
			if (typeof dd === 'undefined') {
				uni.showToast({
					title: '请在钉钉小程序中打开',
					icon: 'error',
					duration: '3000'
				})
				this.scanning = false
				return
			}
			dd.scan({
				type: 'qr',
				success: (res) => {
					this.handleScanResult(res.code)
				},
				fail: (err) => {
					uni.showToast({
						title: '扫码失败',
						icon: 'error',
						duration: '3000'
					})
				},
				complete: () => {
					this.scanning = false
				}
			})
		},
		
		// 处理扫码结果
		async handleScanResult(code) {
			if (code) {
				const array = code.split('|')
				if (array.length > 3) {
					const codeId = array[2]
					if (this.materialInfo.code === codeId) {
						uni.showToast({
							title: '物料编码一致',
							icon: 'success',
							duration: '3000'
						})
					} else {
						uni.showToast({
							title: '物料编码不一致',
							icon: 'error',
							duration: '4000'
						})
					}
				} else {
					uni.showToast({
						title: '未识别的条码',
						icon: 'error',
						duration: '4000'
					})
				}
			}
		},
		
		// 根据条码加载物料
		async loadMaterialByCode(code) {
			uni.showLoading({ title: '查询物料...' })
			try {
				const K3CloudApiSdk = require("@kingdee-nodejs/k3cloud")
				const client = new K3CloudApiSdk(config)
				
				const queryData = {
					FormId: "BD_MATERIAL",
					FieldKeys: "FNumber,FName,FSpecification",
					FilterString: `FNumber = '${code}' OR FBarCode = '${code}'`,
					TopRowCount: 1
				}
				
				const response = await client.executeBillQuery(queryData)
				
				if (response && response.length > 0) {
					this.materialInfo = {
						code: response[0][0],
						name: response[0][1],
						spec: response[0][2] || ''
					}
					
					// 加载该物料的检验项目
					await this.loadMaterialInspectItems(this.materialInfo.code)
				} else {
					uni.showToast({
						title: '未找到物料',
						icon: 'none'
					})
				}
			} catch (error) {
				console.error('查询物料失败:', error)
			} finally {
				uni.hideLoading()
			}
		},
		
		// 加载物料检验项目
		async loadMaterialInspectItems(materialCode) {
			// 根据物料编码从方案中获取检验项目
			if (this.formData.schemeId) {
				await this.loadSchemeItems(this.formData.schemeId)
			}
		},
		
		// 加载方案检验项目
		async loadSchemeItems(schemeCode) {
			if (!schemeCode) {
				uni.showToast({
					title: '质检方案编号不能为空',
					icon: 'none'
				});
				return;
			}
			uni.showLoading({ title: '加载检验项目...' });
			
			try {
				const client = this.createK3Client();
				if (!client) {
					return;
				}
				const viewData = {
					FormId: "QM_QCScheme",
					Number: schemeCode
				};
				
				try {
					this.inspectItems = []
					const response = await client.view("QM_QCScheme", viewData);					
					if (response && response.Result && response.Result.Result) {
						const schemeData = response.Result.Result;
						if (schemeData.Entity && Array.isArray(schemeData.Entity)) {
							const array = schemeData.Entity.map(item => {
								if (!item.InspectResult) {
									item.InspectResult = '1'
								}
								return item
							})
							this.inspectItems = this.parseInspectItems(array)
						}
					}
				} catch (viewError) {
					uni.showToast({
						title: '加载项目失败',
						icon: 'error',
						duration: '3000'
					});
				}
				
			} catch (error) {
				console.error('加载检验项目失败:', error);
				uni.showToast({
					title: '加载项目失败',
					icon: 'error',
					duration: '3000'
				});
			} finally {
				uni.hideLoading();
			}
		},
		async loadSchemeItemsByQuery(schemeCode) {
			try {
				const client = this.createK3Client();
				if (!client) return;
				
				const queryData = {
					FormId: "QM_InspectScheme",
					FieldKeys: "FNumber,FName,FEntity.FInspectItemId,FEntity.FInspectItem.FNumber,FEntity.FInspectItem.FName,FEntity.FInspectType,FEntity.FStandardValue,FEntity.FMinValue,FEntity.FMaxValue,FEntity.FUnit,FEntity.FIsKeyCheck,FEntity.FIsDestructive,FEntity.FDefectLevel,FEntity.FInspectMethod,FEntity.FInstrument",
					FilterString: `FNumber = '${schemeCode}'`,
					OrderString: "",
					TopRowCount: 1,
					StartRow: 0,
					Limit: 1
				};
				
				const response = await client.executeBillQuery(queryData);
				
				if (response && Array.isArray(response) && response.length > 0) {
					// 这里需要根据实际返回格式解析
					// 由于executeBillQuery对于明细的处理较复杂，暂时使用模拟数据
					
				} 
			} catch (error) {
				console.error('查询方案明细失败:', error);
			}
		},
		// 解析方案检验项目
		parseSchemeItems(entityData) {
			if (!entityData || !Array.isArray(entityData) || entityData.length === 0) {
				return [];
			}
			
			return entityData.map((item, index) => {
				// 安全获取字段值
				const getFieldValue = (obj, field, defaultValue = '') => {
					try {
						if (!obj) return defaultValue;
						
						// 处理嵌套字段
						if (field.includes('.')) {
							const fields = field.split('.');
							let value = obj;
							for (const f of fields) {
								value = value[f];
								if (value === undefined || value === null) return defaultValue;
							}
							return value !== undefined && value !== null ? value : defaultValue;
						}
						
						const val = obj[field];
						return val !== undefined && val !== null ? val : defaultValue;
					} catch (e) {
						return defaultValue;
					}
				};
				
				// 获取检验项目信息
				let itemCode = '';
				let itemName = '';
				
				if (item.FInspectItem) {
					itemCode = getFieldValue(item.FInspectItem, 'FNumber', '');
					itemName = getFieldValue(item.FInspectItem, 'FName', '');
				}
				
				// 如果上面没取到，尝试直接取
				if (!itemCode) itemCode = getFieldValue(item, 'FInspectItemId', '');
				if (!itemName) itemName = getFieldValue(item, 'FInspectItemName', '');
				
				// 如果没有项目名称，使用默认名称
				if (!itemName) itemName = `检验项目${index + 1}`;
				
				// 获取检验类型
				let inspectType = getFieldValue(item, 'FInspectType', 'quantitative');
				// 转换类型：1-定量，2-定性
				if (inspectType === '1') inspectType = 'quantitative';
				else if (inspectType === '2') inspectType = 'qualitative';
				
				// 获取缺陷等级
				const defectLevel = getFieldValue(item, 'FDefectLevel', 'major');
				const defectLevelName = this.getDefectLevelName(defectLevel);
				
				// 获取标准值
				let standardValue = getFieldValue(item, 'FStandardValue', '');
				const minValue = getFieldValue(item, 'FMinValue', '');
				const maxValue = getFieldValue(item, 'FMaxValue', '');
				
				// 如果有最小最大值但没有标准值，构建标准值字符串
				if (!standardValue && (minValue || maxValue)) {
					if (minValue && maxValue) {
						standardValue = `${minValue}~${maxValue}${getFieldValue(item, 'FUnit', '')}`;
					} else if (minValue) {
						standardValue = `≥${minValue}${getFieldValue(item, 'FUnit', '')}`;
					} else if (maxValue) {
						standardValue = `≤${maxValue}${getFieldValue(item, 'FUnit', '')}`;
					}
				}
				
				return {
					id: index + 1,
					entryId: getFieldValue(item, 'FEntryId', index + 1),
					itemCode: itemCode,
					itemName: itemName,
					inspectType: inspectType,
					analysisMethod: getFieldValue(item, 'FAnalysisMethod', inspectType === 'quantitative' ? '定量分析' : '定性分析'),
					standardValue: standardValue,
					minValue: minValue,
					maxValue: maxValue,
					unit: getFieldValue(item, 'FUnit', ''),
					actualValue: '',
					result: '',
					resultName: '待检',
					isKeyCheck: getFieldValue(item, 'FIsKeyCheck', '0') === '1',
					isDestructive: getFieldValue(item, 'FIsDestructive', '0') === '1',
					defectLevel: defectLevel,
					defectLevelName: defectLevelName,
					inspectMethod: getFieldValue(item, 'FInspectMethod', ''),
					instrument: getFieldValue(item, 'FInstrument', ''),
					needAttachment: getFieldValue(item, 'FNeedAttachment', '0') === '1',
					remark: ''
				};
			});
		},
		
		// 检验数量 合格数 不合格数检验
		validateInspectQty() {
			const jysl = Math.floor(this.formData.inspectQty)
			const hgs = Math.floor(this.formData.qualifiedQty)
			const bhgs = Math.floor(this.formData.unqualifiedQty)
			const phs = Math.floor(this.formData.sampleDamageQty)
			this.$set(this.formData, 'inspectQty', jysl)
			if (!jysl && jysl!==0) {
				this.formData.inspectQty = 0
			} else {
				if (jysl > (hgs + bhgs + phs) && (bhgs + phs) >= 0) {
					this.formData.qualifiedQty = jysl - (bhgs + phs)
				}
				if (jysl < (hgs + bhgs + hps)) {
					this.formData.qualifiedQty = jysl - hps
					this.formData.unqualifiedQty = 0
				}
			}
		},
		validateQualifiedQty() {
			const jysl = Math.floor(this.formData.inspectQty)
			const hgs = Math.floor(this.formData.qualifiedQty)
			const bhgs = Math.floor(this.formData.unqualifiedQty)
			const phs = Math.floor(this.formData.sampleDamageQty)
			this.$set(this.formData, 'qualifiedQty', hgs)
			if ((!hgs || !jysl) && hgs!==0) {
				this.formData.qualifiedQty = 0
			} else {
				if ((hgs + phs) > jysl) {
					this.formData.unqualifiedQty = 0
					this.formData.qualifiedQty = jysl - phs
				} else if ((hgs + bhgs + phs) > jysl) {
					this.formData.unqualifiedQty = jysl - hgs -phs
				} else {
					this.formData.unqualifiedQty = jysl - hgs -phs
				}
			}
		},
		validateUnqualifiedQty() {
			const jysl = Math.floor(this.formData.inspectQty)
			const hgs = Math.floor(this.formData.qualifiedQty)
			const bhgs = Math.floor(this.formData.unqualifiedQty)
			const phs = Math.floor(this.formData.sampleDamageQty)
			this.$set(this.formData, 'unqualifiedQty', bhgs)
			if ((!bhgs || !jysl) && bhgs!==0) {
				this.formData.unqualifiedQty = 0
			} else {
				if ((bhgs + phs) > jysl) {
					this.formData.qualifiedQty = 0
					this.formData.unqualifiedQty = jysl - phs
				} else if ((hgs + bhgs + phs) > jysl) {
					this.formData.qualifiedQty = jysl - bhgs - phs
				} else {
					this.formData.qualifiedQty = jysl - bhgs - phs
				}
			}
		},
		validateSampleDamageQty() {
			const jysl = Math.floor(this.formData.inspectQty)
			const hgs = Math.floor(this.formData.qualifiedQty)
			const bhgs = Math.floor(this.formData.unqualifiedQty)
			const phs = Math.floor(this.formData.sampleDamageQty)
			this.$set(this.formData, 'sampleDamageQty', phs)
			if ((!phs || !jysl) && phs!==0) {
				this.formData.sampleDamageQty = 0
			} else {
				if (phs >= jysl) {
					this.formData.qualifiedQty = 0
					this.formData.unqualifiedQty = 0
					this.formData.sampleDamageQty = jysl
				} else if ((hgs + bhgs + phs) > jysl ){
					if ((hgs + phs) >= jysl) {
						this.formData.unqualifiedQty = 0
						this.formData.qualifiedQty = jysl - phs
					} else {
						this.formData.unqualifiedQty = jysl - (hgs + phs)
					}
				} else {
					this.formData.qualifiedQty = jysl - phs - bhgs
				}
			}
		},
		changeUsePolicy(e, type) {
			const jysl = Math.floor(this.formData.inspectQty)
			if (type === 'pass') {
				if (e !== 'A') {
					this.$set(this.formData, 'qualifiedQty', null)
					this.$set(this.formData, 'unqualifiedQty', jysl)
				}
			} else {
				if (e === 'A') {
					this.$set(this.formData, 'qualifiedQty', jysl)
					this.$set(this.formData, 'unqualifiedQty', null)
				}
			}
		},
		// 计算整体检验结果
		calculateOverallResult() {
			if (!this.inspectItems || this.inspectItems.length === 0) return
			
			// 检查是否有不合格项
			const hasUnqualified = this.inspectItems.some(item => item.result === '2')
			
			if (hasUnqualified) {
				this.formData.inspectResult = '2'
				this.formData.unqualifiedQty = this.formData.inspectQty
				this.formData.qualifiedQty = 0
				this.formData.decision = '2' // 拒收
			} else {
				// 检查是否所有项目都已检验
				const allInspected = this.inspectItems.every(item => item.result && item.result !== '')
				
				if (allInspected) {
					this.formData.inspectResult = '1'
					this.formData.unqualifiedQty = 0
					this.formData.qualifiedQty = this.formData.inspectQty
					this.formData.decision = '1' // 接收
				}
			}
		},
		
		// 计算合格率
		calculateQualifiedRate() {
			const qty = Number(this.formData.inspectQty)
			const qualified = Number(this.formData.qualifiedQty)
			const unqualified = Number(this.formData.unqualifiedQty)
			
			if (qualified + unqualified > qty) {
				uni.showToast({
					title: '合格数+不合格数不能大于检验数量',
					icon: 'none'
				})
				return
			}
			
			if (qualified > 0 || unqualified > 0) {
				this.formData.inspectResult = unqualified > 0 ? '2' : '1'
				this.formData.decision = unqualified > 0 ? '2' : '1'
			}
		},
		
		// 方案输入处理
		onSchemeInput(value) {
			if (!value) return;
			
			console.log('方案输入:', value);
			
			// 先按名称匹配
			let scheme = this.schemeList.find(s => s.name === value);
			
			// 如果没找到，按代码匹配
			if (!scheme) {
				scheme = this.schemeList.find(s => s.code === value);
			}
			
			if (scheme) {
				this.formData.schemeId = scheme.code;
				this.formData.schemeName = scheme.name;
				this.loadSchemeItems(scheme.code);
			} else {
				// 如果输入的不是列表中的值，不清空，但也不加载
				console.log('未找到匹配的方案:', value);
			}
		},
		
		// 保存
		async saveAsDraft(type) {
			if (type === true) {
				uni.showLoading({ title: '提交中...' })
			} else {
				uni.showLoading({ title: '保存中...' })
			}
			try {
				const saveData = this.buildSaveData(true)
				const saveData2 = this.buildSaveData2()
				const saveData3 = this.buildSaveData3()
				const K3CloudApiSdk = require("@kingdee-nodejs/k3cloud")
				const client = new K3CloudApiSdk(this.apiConfig)
				const response_ = await client.save("QM_InspectBill", saveData)
				const response = await client.save("QM_InspectBill", saveData2)
				if (response && response.Result && response.Result.ResponseStatus.IsSuccess) {
					if (type === true) {
						const param = {
							Ids: response.Result.Id
						}
						const res = await client.submit("QM_InspectBill", param)
						if (res && res.Result && res.Result.ResponseStatus.IsSuccess) {
							// const result = await client.audit("QM_InspectBill", param)
							// uni.hideLoading()
							// if (result && result.Result && result.Result.ResponseStatus.IsSuccess) {
							// 	uni.showToast({
							// 		title: '提交成功',
							// 		icon: 'success',
							// 		duration: '3000'
							// 	})
							// 	uni.navigateTo({
							// 	  url: '/pages/index'
							// 	})
							// } else {
							// 	let errorString = '审核失败'
							// 	if (result && result.Result && result.Result.ResponseStatus?.Errors && result.Result.ResponseStatus.Errors.length) {
							// 		errorString = result.Result.ResponseStatus.Errors[0].Message
							// 	}
							// 	uni.showToast({
							// 		title: errorString,
							// 		icon: 'error',
							// 		duration: '3000'
							// 	})
							// }
							uni.hideLoading()
							uni.showToast({
								title: '提交成功',
								icon: 'success',
								duration: '3000'
							})
							uni.navigateTo({
							  url: '/pages/index'
							})
						} else {
							uni.hideLoading()
							let errorString = '提交失败'
							if (res && res.Result && res.Result.ResponseStatus?.Errors && res.Result.ResponseStatus.Errors.length) {
								errorString = res.Result.ResponseStatus.Errors[0].Message
							}
							uni.showToast({
								title: '提交失败',
								icon: 'error',
								duration: '3000'
							})
						}
					} else {
						uni.hideLoading()
						const billNo = this.billNo
						uni.showToast({
						  title: '保存成功',
						  icon: 'success',
						  duration: 1500
						})
						setTimeout(() => {
						  uni.navigateTo({
						    url: `/pages/detail?billNo=${encodeURIComponent(billNo)}&formId=QM_InspectBill`
						  })
						}, 1500)
					}
				} else {
					uni.hideLoading()
					let errorString = '保存失败'
					if (response && response.Result && response.Result.ResponseStatus?.Errors && response.Result.ResponseStatus.Errors.length) {
						errorString = response.Result.ResponseStatus.Errors[0].Message
					}
					uni.showToast({
						title: errorString,
						icon: 'error',
						duration: '3000'
					})
				}
			} catch (error) {
				uni.hideLoading()
				console.error('保存失败:', error)
				uni.showToast({
					title: error.message || '保存失败',
					icon: 'error',
					duration: '3000'
				})
			}
		},
		
		// 构建保存数据
		buildSaveData(ifFirst) {
			const itemDetails = this.inspectItems.map((item, index) => {
				let FInspectValKey = ''
				let FTargetValKey = ''
				let FUpLimitKey = ''
				let FDownLimitKey = ''
				let FUpOffsetKey = ''
				let FDownOffsetKey = ''
				if (item.analysisMethodId==='1') {
					FInspectValKey = 'FInspectValQ'
					FTargetValKey = 'FTargetValQ'
					FUpLimitKey = 'FUpLimitQ'
					FDownLimitKey = 'FDownLimitQ'
					FUpOffsetKey = 'FUpOffsetQ'
					FDownOffsetKey = 'FDownOffsetQ'
				} else if (item.analysisMethodId==='2') {
					FInspectValKey = 'FInspectValB'
					FTargetValKey = 'FTargetValB'
					FUpLimitKey = 'FUpLimitB'
					FDownLimitKey = 'FDownLimitB'
					FUpOffsetKey = 'FUpOffsetB'
					FDownOffsetKey = 'FDownOffsetB'
				} else if (item.analysisMethodId==='3') {
					FInspectValKey = 'FInspectValT'
					FTargetValKey = 'FTargetValT'
					FUpLimitKey = 'FUpLimitT'
					FDownLimitKey = 'FDownLimitT'
					FUpOffsetKey = 'FUpOffsetT'
					FDownOffsetKey = 'FDownOffsetT'
				}
				return {
					FDetailID: item.id,
					FInspectItemId: {
							FNUMBER: item.itemCode
					},
					FInspectResult1: item.inspectResult,
					FAnalysisMethod: item.analysisMethodId,
					FUnitId2:{
							FNUMBER: item.unitId
					}, 
					FDefectlevel1: item.defectLevel,
					FKeyInspect: item.keyInspect,
					FSampleSchemeId1: {
							FNUMBER: item.sampleSchemeId
					},
					FItemStatus: item.itemStatus,
					FCompareSymbol: item.compareSymbol,
					FSampleQty1: item.sampleQty,
					FAcceptQty1: item.acceptQty,
					FRejectQty1: item.rejectQty,
					FSampleDamageQty1: item.sampleDamageQty,
					FItemMemo: item.itemMemo,
					FSUnqualifiedQty1: item.sUnqualifiedQty,
					FInspectValKey: FInspectValKey,
					FTargetValKey: FTargetValKey,
					FUpLimitKey: FUpLimitKey,
					FDownLimitKey: FDownLimitKey,
					FUpOffsetKey: FUpOffsetKey,
					FDownOffsetKey: FDownOffsetKey,
					FInspectValQ: item.inspectValQ,
					FInspectValT: item.inspectValT,
					FInspectValB: {
							FNUMBER: item.inspectValB
					},
					FTargetValQ: item.targetValQ,
					// FUpLimitQ: item.upLimitQ,
					// FDownLimitQ: item.downLimitQ,
					// FUpOffsetQ: item.upOffsetQ,
					// FDownOffsetQ: item.downOffsetQ,
					FTargetValT: item.targetValT,
					// FUpLimitT: item.upLimitT,
					// FDownLimitT: item.downLimitT,
					// FUpOffsetT: item.upOffsetT,
					// FDownOffsetT: item.downOffsetT,
					FTargetValB: {
							FNUMBER: item.targetValB
					},
					// FUpLimitB: {
					// 		FNUMBER: item.upLimitB
					// },
					// FDownLimitB:{
					// 		FNUMBER: item.downLimitB
					// }
				};
			});
			let ifChanged = true
			if (this.formData.inspectQty === this.initInspectQty && this.formData.qualifiedQty === this.initQualifiedQty && this.formData.unqualifiedQty === this.initUnqualifiedQty ) {
				ifChanged = false
			}
			const policyDetails = []
			if (this.formData.inspectQty && this.formData.inspectResult !== '3') {
				if (this.formData.qualifiedQty) {
					const data1 = {
						FDetailID: ifChanged ? 0 : this.formData.usePolicyPassId ?? 0,
						FPolicyMaterialId: {
							FNUMBER: this.formData.policyMaterialId
						},
						FPolicyStatus: '1',
						FPolicyQty: this.formData.qualifiedQty,
						FBasePolicyQty: this.formData.qualifiedQty,
						FUsePolicy: this.formData.usePolicyPass
					}
					policyDetails.push(data1)
				}
				if (this.formData.unqualifiedQty) {
					const data1 = {
						FDetailID: ifChanged ? 0 : this.formData.usePolicyUnpassId ?? 0,
						FPolicyMaterialId: {
							FNUMBER: this.formData.policyMaterialId
						},
						FPolicyStatus: '2',
						FPolicyQty: this.formData.unqualifiedQty,
						FBasePolicyQty: this.formData.unqualifiedQty,
						FUsePolicy: this.formData.usePolicyUnpass
					}
					policyDetails.push(data1)
				}
			}
			let entityEntry = {}
			if (ifFirst) {
				entityEntry = {
					FEntryID: this.materialInfo.id,
					FMaterialId: {
							FNUMBER: this.materialInfo.code
					},
					FQCSchemeId: {
							FNUMBER: this.formData.qcSchemeId
					},
					FUnitID: {
							FNUMBER: this.formData.unitId
					},
					FInspectResult: this.formData.inspectResult,
					FQCStatus: this.formData.qcStatus,
					FSupplierId:{
							FNUMBER: this.supplierInfo?.id
					},
					FStockId: {
							FNUMBER: this.warehouseInfo?.id
					},
					FLot: {
							FNumber: this.warehouseInfo?.lot
					},
					FWorkshopId: {
							FNUMBER: this.warehouseInfo?.WorkshopId
					},
					F_W_StockLocId: this.formData.fWStockLocId,
					FBaseUnitId: {
							FNUMBER: this.formData.baseUnitId ? this.formData.baseUnitId : this.formData.unitId
					},
					FItemDetail: itemDetails
				}
			} else {
				if (ifChanged) {
					entityEntry = {
						FEntryID: this.materialInfo.id,
						FQCSchemeId: {
								FNUMBER: this.formData.qcSchemeId
						},
						FUnitID: {
								FNUMBER: this.formData.unitId
						},
						FSampleDamageQty: Number(this.formData.sampleDamageQty), //ifChanged ? Number(this.formData.sampleDamageQty) : 0,
						FUnqualifiedQty: ifChanged ? Number(this.formData.unqualifiedQty) : 0,
						FQualifiedQty: ifChanged ? Number(this.formData.qualifiedQty) : 0,
						FMemo2: this.formData.memo,
						FSampleDamageBearer: this.formData.sampleDamageBearer,
						FInspectResult: this.formData.inspectResult,
						F_W_StockLocId: this.formData.fWStockLocId,
						FPolicyDetail: policyDetails,
					}
				} else {
					entityEntry = {
						FEntryID: this.materialInfo.id,
						FQCSchemeId: {
								FNUMBER: this.formData.qcSchemeId
						},
						FUnitID: {
								FNUMBER: this.formData.unitId
						},
						FMemo2: this.formData.memo,
						FSampleDamageBearer: this.formData.sampleDamageBearer,
						FInspectResult: this.formData.inspectResult,
						F_W_StockLocId: this.formData.fWStockLocId,
						FPolicyDetail: policyDetails,
					}
				}
			}
			const saveData = {
				NeedUpDateFields: [],
				NeedReturnFields: [],
				IsDeleteEntry: false,
				SubSystemId: "",
				IsVerifyBaseDataField: false,
				IsEntryBatchFill: false,
				ValidateFlag: true,
				NumberSearch: true,
				IsAutoAdjustField: false,
				InterationFlags: "",
				IgnoreInterationFlag: "",
				IsControlPrecision: false,
				ValidateRepeatJson: false,
				Model: {
					FID: this.formData.fId,
					FBillTypeID: {
							FNUMBER: this.formData.billTypeID
					},
					FBusinessType: this.formData.businessType,
					FDate: this.formData.date || dateStr, 
					FSourceOrgId: {
							FNUMBER: this.formData.sourceOrgId
					},
					FInspectOrgId: {
							FNUMBER: this.formData.inspectOrgId
					},
					FEntity: [entityEntry]
				}
			};
			if (!ifFirst) {
				saveData.NeedUpDateFields = ["FEntity", "FQCSchemeId", "FUnitID", "FSampleDamageQty", "FQualifiedQty", "FUnqualifiedQty", "FMemo2", "FSampleDamageBearer", "FInspectResult", "F_W_StockLocId", "FPolicyDetail", "FPolicyStatus", "FPolicyQty", "FBasePolicyQty", "FUsePolicy"]
			}
			saveData.Model.F_XCX_JSON = JSON.stringify(saveData)
			return saveData;
		},
		
		// 构建保存数据
		buildSaveData2() {
			let entityEntry = {}
			entityEntry = {
				FEntryID: this.materialInfo.id,
				FQCSchemeId: {
						FNUMBER: this.formData.qcSchemeId
				},
				FUnitID: {
						FNUMBER: this.formData.unitId
				},
				FSampleDamageQty: Number(this.formData.sampleDamageQty), //ifChanged ? Number(this.formData.sampleDamageQty) : 0,
				FUnqualifiedQty: ifChanged ? Number(this.formData.unqualifiedQty) : 0,
				FQualifiedQty: ifChanged ? Number(this.formData.qualifiedQty) : 0,
				FMemo2: this.formData.memo,
				FSampleDamageBearer: this.formData.sampleDamageBearer,
				FInspectResult: this.formData.inspectResult,
				F_W_StockLocId: this.formData.fWStockLocId
			}
			const saveData = {
				NeedUpDateFields: [],
				NeedReturnFields: [],
				IsDeleteEntry: false,
				SubSystemId: "",
				IsVerifyBaseDataField: false,
				IsEntryBatchFill: false,
				ValidateFlag: true,
				NumberSearch: true,
				IsAutoAdjustField: false,
				InterationFlags: "",
				IgnoreInterationFlag: "",
				IsControlPrecision: false,
				ValidateRepeatJson: false,
				Model: {
					FID: this.formData.fId,
					FBillTypeID: {
							FNUMBER: this.formData.billTypeID
					},
					FBusinessType: this.formData.businessType,
					FDate: this.formData.date || dateStr, 
					FSourceOrgId: {
							FNUMBER: this.formData.sourceOrgId
					},
					FInspectOrgId: {
							FNUMBER: this.formData.inspectOrgId
					},
					FEntity: [entityEntry]
				}
			};
			if (!ifFirst) {
				saveData.NeedUpDateFields = ["FEntity", "FQCSchemeId", "FUnitID", "FSampleDamageQty", "FQualifiedQty", "FUnqualifiedQty", "FMemo2", "FSampleDamageBearer", "FInspectResult", "F_W_StockLocId", "FPolicyDetail", "FPolicyStatus", "FPolicyQty", "FBasePolicyQty", "FUsePolicy"]
			}
			saveData.Model.F_XCX_JSON = JSON.stringify(saveData)
			return saveData;
		},
		
		// 构建保存数据
		buildSaveData3(ifFirst) {
			const itemDetails = this.inspectItems.map((item, index) => {
				let FInspectValKey = ''
				let FTargetValKey = ''
				let FUpLimitKey = ''
				let FDownLimitKey = ''
				let FUpOffsetKey = ''
				let FDownOffsetKey = ''
				if (item.analysisMethodId==='1') {
					FInspectValKey = 'FInspectValQ'
					FTargetValKey = 'FTargetValQ'
					FUpLimitKey = 'FUpLimitQ'
					FDownLimitKey = 'FDownLimitQ'
					FUpOffsetKey = 'FUpOffsetQ'
					FDownOffsetKey = 'FDownOffsetQ'
				} else if (item.analysisMethodId==='2') {
					FInspectValKey = 'FInspectValB'
					FTargetValKey = 'FTargetValB'
					FUpLimitKey = 'FUpLimitB'
					FDownLimitKey = 'FDownLimitB'
					FUpOffsetKey = 'FUpOffsetB'
					FDownOffsetKey = 'FDownOffsetB'
				} else if (item.analysisMethodId==='3') {
					FInspectValKey = 'FInspectValT'
					FTargetValKey = 'FTargetValT'
					FUpLimitKey = 'FUpLimitT'
					FDownLimitKey = 'FDownLimitT'
					FUpOffsetKey = 'FUpOffsetT'
					FDownOffsetKey = 'FDownOffsetT'
				}
				return {
					FDetailID: item.id,
					FInspectItemId: {
							FNUMBER: item.itemCode
					},
					FInspectResult1: item.inspectResult,
					FAnalysisMethod: item.analysisMethodId,
					FUnitId2:{
							FNUMBER: item.unitId
					}, 
					FDefectlevel1: item.defectLevel,
					FKeyInspect: item.keyInspect,
					FSampleSchemeId1: {
							FNUMBER: item.sampleSchemeId
					},
					FItemStatus: item.itemStatus,
					FCompareSymbol: item.compareSymbol,
					FSampleQty1: item.sampleQty,
					FAcceptQty1: item.acceptQty,
					FRejectQty1: item.rejectQty,
					FSampleDamageQty1: item.sampleDamageQty,
					FItemMemo: item.itemMemo,
					FSUnqualifiedQty1: item.sUnqualifiedQty,
					FInspectValKey: FInspectValKey,
					FTargetValKey: FTargetValKey,
					FUpLimitKey: FUpLimitKey,
					FDownLimitKey: FDownLimitKey,
					FUpOffsetKey: FUpOffsetKey,
					FDownOffsetKey: FDownOffsetKey,
					FInspectValQ: item.inspectValQ,
					FInspectValT: item.inspectValT,
					FInspectValB: {
							FNUMBER: item.inspectValB
					},
					FTargetValQ: item.targetValQ,
					// FUpLimitQ: item.upLimitQ,
					// FDownLimitQ: item.downLimitQ,
					// FUpOffsetQ: item.upOffsetQ,
					// FDownOffsetQ: item.downOffsetQ,
					FTargetValT: item.targetValT,
					// FUpLimitT: item.upLimitT,
					// FDownLimitT: item.downLimitT,
					// FUpOffsetT: item.upOffsetT,
					// FDownOffsetT: item.downOffsetT,
					FTargetValB: {
							FNUMBER: item.targetValB
					},
					// FUpLimitB: {
					// 		FNUMBER: item.upLimitB
					// },
					// FDownLimitB:{
					// 		FNUMBER: item.downLimitB
					// }
				};
			});
			let ifChanged = true
			if (this.formData.inspectQty === this.initInspectQty && this.formData.qualifiedQty === this.initQualifiedQty && this.formData.unqualifiedQty === this.initUnqualifiedQty ) {
				ifChanged = false
			}
			const policyDetails = []
			if (this.formData.inspectQty && this.formData.inspectResult !== '3') {
				if (this.formData.qualifiedQty) {
					const data1 = {
						FDetailID: ifChanged ? 0 : this.formData.usePolicyPassId ?? 0,
						FPolicyMaterialId: {
							FNUMBER: this.formData.policyMaterialId
						},
						FPolicyStatus: '1',
						FPolicyQty: this.formData.qualifiedQty,
						FBasePolicyQty: this.formData.qualifiedQty,
						FUsePolicy: this.formData.usePolicyPass
					}
					policyDetails.push(data1)
				}
				if (this.formData.unqualifiedQty) {
					const data1 = {
						FDetailID: ifChanged ? 0 : this.formData.usePolicyUnpassId ?? 0,
						FPolicyMaterialId: {
							FNUMBER: this.formData.policyMaterialId
						},
						FPolicyStatus: '2',
						FPolicyQty: this.formData.unqualifiedQty,
						FBasePolicyQty: this.formData.unqualifiedQty,
						FUsePolicy: this.formData.usePolicyUnpass
					}
					policyDetails.push(data1)
				}
			}
			let entityEntry = {}
			if (ifFirst) {
				entityEntry = {
					FEntryID: this.materialInfo.id,
					FMaterialId: {
							FNUMBER: this.materialInfo.code
					},
					FQCSchemeId: {
							FNUMBER: this.formData.qcSchemeId
					},
					FUnitID: {
							FNUMBER: this.formData.unitId
					},
					FInspectResult: this.formData.inspectResult,
					FQCStatus: this.formData.qcStatus,
					FSupplierId:{
							FNUMBER: this.supplierInfo?.id
					},
					FStockId: {
							FNUMBER: this.warehouseInfo?.id
					},
					FLot: {
							FNumber: this.warehouseInfo?.lot
					},
					FWorkshopId: {
							FNUMBER: this.warehouseInfo?.WorkshopId
					},
					F_W_StockLocId: this.formData.fWStockLocId,
					FBaseUnitId: {
							FNUMBER: this.formData.baseUnitId ? this.formData.baseUnitId : this.formData.unitId
					},
					FItemDetail: itemDetails
				}
			} else {
				if (ifChanged) {
					entityEntry = {
						FEntryID: this.materialInfo.id,
						FQCSchemeId: {
								FNUMBER: this.formData.qcSchemeId
						},
						FUnitID: {
								FNUMBER: this.formData.unitId
						},
						FSampleDamageQty: Number(this.formData.sampleDamageQty), //ifChanged ? Number(this.formData.sampleDamageQty) : 0,
						FUnqualifiedQty: ifChanged ? Number(this.formData.unqualifiedQty) : 0,
						FQualifiedQty: ifChanged ? Number(this.formData.qualifiedQty) : 0,
						FMemo2: this.formData.memo,
						FSampleDamageBearer: this.formData.sampleDamageBearer,
						FInspectResult: this.formData.inspectResult,
						F_W_StockLocId: this.formData.fWStockLocId,
						FPolicyDetail: policyDetails,
					}
				} else {
					entityEntry = {
						FEntryID: this.materialInfo.id,
						FQCSchemeId: {
								FNUMBER: this.formData.qcSchemeId
						},
						FUnitID: {
								FNUMBER: this.formData.unitId
						},
						FMemo2: this.formData.memo,
						FSampleDamageBearer: this.formData.sampleDamageBearer,
						FInspectResult: this.formData.inspectResult,
						F_W_StockLocId: this.formData.fWStockLocId,
						FPolicyDetail: policyDetails,
					}
				}
			}
			const saveData = {
				NeedUpDateFields: [],
				NeedReturnFields: [],
				IsDeleteEntry: false,
				SubSystemId: "",
				IsVerifyBaseDataField: false,
				IsEntryBatchFill: false,
				ValidateFlag: true,
				NumberSearch: true,
				IsAutoAdjustField: false,
				InterationFlags: "",
				IgnoreInterationFlag: "",
				IsControlPrecision: false,
				ValidateRepeatJson: false,
				Model: {
					FID: this.formData.fId,
					FBillTypeID: {
							FNUMBER: this.formData.billTypeID
					},
					FBusinessType: this.formData.businessType,
					FDate: this.formData.date || dateStr, 
					FSourceOrgId: {
							FNUMBER: this.formData.sourceOrgId
					},
					FInspectOrgId: {
							FNUMBER: this.formData.inspectOrgId
					},
					FEntity: [entityEntry]
				}
			};
			if (!ifFirst) {
				saveData.NeedUpDateFields = ["FEntity", "FQCSchemeId", "FUnitID", "FSampleDamageQty", "FQualifiedQty", "FUnqualifiedQty", "FMemo2", "FSampleDamageBearer", "FInspectResult", "F_W_StockLocId", "FPolicyDetail", "FPolicyStatus", "FPolicyQty", "FBasePolicyQty", "FUsePolicy"]
			}
			saveData.Model.F_XCX_JSON = JSON.stringify(saveData)
			return saveData;
		},
		
		// 模态框方法
		openSchemeModal() {
			this.$refs.schemeModal.open()
		},
		// 打开抽样检验
		openSamplingModal(item, index) {
			this.currentIndex = index
			this.$refs.samplingModal.open(item)
		},
		// 打开检测值
		openDetectionModal(item, index) {
			this.currentIndex = index
			this.$refs.detectionModal.open(item)
		},
		// 打开检验弹框
		openPopModal(item, index) {
			this.currentIndex = index
			this.$refs.popModal.open(item)
		},
		
		uploadAttachment(item) {
			this.$refs.uploadModal.open({
				item: item,
				billNo: this.formData.billNo
			})
		},
		
		// 质检方案回调
		handleSchemeSelect(scheme) {
			if (!scheme) return;
			this.formData.qcSchemeId = scheme[0]
			this.formData.qcSchemeName = scheme[1]
			this.loadSchemeItems(this.formData.qcSchemeId);
		},
		handleUnitSelect(obj) {
			if (!obj) return;
			this.formData.unitId = obj[0]
			this.formData.unitName = obj[1]
		},
		handleSamplingConfirm(data) {
			this.$nextTick(() => {
				this.$set(this.inspectItems, this.currentIndex, {
					...this.inspectItems[this.currentIndex],
					...data,
					inspectResult: data.inspectResult
				})
			})
		},
		
		handleDetectionConfirm(data) {
			if (data.analysisMethodId === '1'){
				data.inspectValQ = data.inspectVal
			} else if (data.analysisMethodId === '2'){
				data.inspectValB = data.inspectValB
				data.inspectValBName = data.inspectVal
			} else if (data.analysisMethodId === '3'){
				data.inspectValT = data.inspectVal
			}
			this.$set(this.inspectItems, this.currentIndex, {
				...this.inspectItems[this.currentIndex],
				...data,
				inspectResult: data.inspectResult
			})
		},
		
		handlePopConfirm(data) {
			if (data.analysisMethodId === '1'){
				data.inspectValQ = data.inspectVal
			} else if (data.analysisMethodId === '2'){
				data.inspectValB = data.inspectValB
				data.inspectValBName = data.inspectVal
			} else if (data.analysisMethodId === '3'){
				data.inspectValT = data.inspectVal
			}
			this.$set(this.inspectItems, this.currentIndex, {
				...this.inspectItems[this.currentIndex],
				...data,
				inspectResult: data.inspectResult
			})
		},
		handleUploadSuccess(data) {
			// 处理上传成功
			console.log('上传成功:', data)
		},
		
		// 工具方法
		getResultName(resultCode) {
			const code = String(resultCode);
			const map = { 
				'1': '合格', 
				'2': '不合格', 
				'3': '保留'
			};
			return map[code] || '';
		},
		getDocumentStatusName(resultCode) {
			const code = String(resultCode);
			const map = { 
				'A': '创建', 
				'B': '审核中', 
				'C': '已审核',
				'D': '重新审核',
				'Z': '暂存'
			};
			return map[code] || '';
		},
		getBusinessTypeName(resultCode) {
			const code = String(resultCode);
			const map = { 
				'8': '发货检验', 
				'25': '生产退料检验', 
				'26': '委外退料检验',
				'3': '产品检验', 
				'20': '其他检验', 
				'6': '委外工序', 
				'10': '受托材料检验', 
				'2': '委外检验', 
				'21': '工序巡检', 
				'7': '退货检验', 
				'9': '生产线检验', 
				'1': '采购检验', 
				'4': '库存检验', 
				'5': '自制工序'
			};
			return map[code] || '';
		},
		getQCStatusName(resultCode) {
			const code = String(resultCode);
			const map = { 
				'1': '计划', 
				'2': '质检开始', 
				'3': '质检完成'
			};
			return map[code] || '';
		},
		getAnalysisName(name) {
			const code = String(name);
			const map = { 
				'1': '定量分析', 
				'2': '定性分析', 
				'3': '其他分析'
			};
			return map[code] || '';
		},
		getDefectLevelName(level) {
			if (!level) return '';
			const levelStr = String(level);
			const map = { 
				'1': '致命缺陷',
				'2': '重缺陷',
				'3': '轻缺陷'
			};
			return map[levelStr] || '';
		},
		getCompareName(symbol) {
			if (!symbol) return '';
			const symbolStr = String(symbol);
			const map = { 
				'<': '<',
				'=': '=',
				'5': '<=',
				'<>': '<>',
				'>': '>',
				'1': '=',
				'4': '<',
				'6': '<>',
				'2': '>',
				'7': 'between',
				'between': 'between',
				'>=': '>=',
				'<=': '<=',
				'3': '>=',
			};
			return map[symbolStr] || '';
		},
		getUsePolicyName(item) {
			if (!item) return '';
			const itemStr = String(item);
			const map = {
				'N': '作业不良',
				'J': '返工',
				'D': '报废',
				'A': '接收',
				'C': '返修',
				'I': '工废',
				'F': '判退',
				'G': '不良',
				'B': '让步接收',
				'E': '挑选（全检）',
				'M': '来料不良',
				'H': '料废'
			};
			return map[itemStr] || '';
		},
		getSampleDamageBearer(item) {
			if (!item) return '';
			const itemStr = String(item);
			const map = {
				'1': '我方',
				'2': '供应商'
			};
			return map[itemStr] || '';
		},
		getQualitativeOptions(item) {
			return [
				{ value: '1', label: '合格' },
				{ value: '2', label: '不合格' }
			]
		},
		getSampleTypeName(resultCode) {
			const code = String(resultCode);
			const map = { 
				'1': '全检', 
				'2': '固定数量', 
				'3': '按百分比抽样',
				'4': '按国标抽样',
				'5': '自定义抽样',
				'6': '公式计算'
			};
			return map[code] || '';
		},
		getInspectLevelName(resultCode) {
			const code = String(resultCode);
			const map = { 
				'1': '特殊(S-1)', 
				'2': '特殊(S-2)', 
				'3': '特殊(S-3)',
				'4': '特殊(S-4)',
				'5': '一般(I)',
				'6': '一般(Ⅱ)',
				'6': '一般(Ⅲ)'
			};
			return map[code] || '';
		},
		getStrictLevelName(resultCode) {
			const code = String(resultCode);
			const map = { 
				'C': '放宽检验', 
				'B': '加严检验', 
				'A': '正常检验',
			};
			return map[code] || '';
		},
		getAQLName(resultCode) {
			const code = String(resultCode);
			const map = { 
				'A': '0.010', 
				'B': '0.015', 
				'C': '0.025',
				'D': '0.040',
				'E': '0.065',
				'F': '0.10',
				'G': '0.15',
				'H': '0.25',
				'I': '0.40',
				'J': '0.65',
				'K': '1.0',
				'L': '1.5',
				'M': '2.5',
				'N': '4.0',
				'O': '6.5',
				'P': '10',
				'Q': '15',
				'R': '25',
				'S': '40',
				'T': '65',
				'U': '100',
				'V': '150',
				'W': '250',
				'X': '400',
				'Y': '650',
				'Z': '1000',
			};
			return map[code] || '';
		},
		getInspectResultName(resultCode) {
			const code = String(resultCode);
			const map = { 
				'1': '合格', 
				'2': '不合格',
				'3': '保留'
			};
			return map[code] || '';
		},
		formatDate(date) {
			const year = date.getFullYear()
			const month = (date.getMonth() + 1).toString().padStart(2, '0')
			const day = date.getDate().toString().padStart(2, '0')
			return `${year}-${month}-${day}`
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
		qcSchemeClick() {
			this.$refs.schemeModal.open()
		},
		unitClick() {
			this.$refs.unitModal.open()
		},
		goBack() {
			uni.navigateBack()
		}
	}
}
</script>

<style lang="scss" scoped>
.page-container {
	display: flex;
	flex-direction: column;
	height: 100vh;
	background-color: #F0F3F7;
}

.nav-right {
	display: flex;
	gap: 20rpx;
	
	.nav-btn {
		font-size: min(28rpx, 28px);
		padding: 0 16rpx;
		color: #333;
		
		&.primary {
			color: #1890FF;
		}
	}
}

.main-scroll {
	flex: 1;
}

.section-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 30rpx 30rpx 20rpx;
	
	.header-left {
		display: flex;
		align-items: baseline;
		gap: 20rpx;
		
		.title {
			font-size: min(32rpx, 32px);
			font-weight: 700;
			color: #333;
		}
		
		.sub-title {
			font-size: min(26rpx, 26px);
			color: #999;
		}
	}
	
	.scan {
		display: flex;
		align-items: center;
		padding: 8rpx 24rpx;
		background: #fff;
		border-radius: 30rpx;
		box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.05);
		
		.scan-text {
			font-size: min(30rpx, 30px);
			color: #1890FF;
			margin-left: 8rpx;
			font-weight: bold;
		}
		
		&:active {
			opacity: 0.7;
		}
	}
}

.section {
	margin: 0 20rpx 0;
	padding: 30rpx;
	background-color: #fff;
	border-radius: 12rpx;
	box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.03);
	.my-input ::v-deep .uni-easyinput__content-input {
	    font-size: min(32rpx, 32px); /* 在这里修改为你需要的字体大小 */
	}
	.form-item {
		display: flex;
		align-items: center;
		margin-bottom: 18px;
		font-size: min(28rpx, 28px);
		.label{
			width: min(160rpx, 160px);
			color: #606266;
			flex: none;
		}
		.value{
			min-height: 35px;
			display: flex;
			align-items: center;
			flex: 1;
			border: 1px solid #e5e5e5;
			padding-left: 10px;
			background-color: #eee;
		}
	}
}

.material-info {
	.form-item {
		display: flex;
		margin-bottom: 20rpx;
		
		&:last-child {
			margin-bottom: 0;
		}
		
		.label {
			width: min(160rpx, 160px);
			font-size: min(28rpx, 28px);
			color: #606266;
			flex-shrink: 0;
		}
		
		.value {
			flex: 1;
			font-size: min(28rpx, 28px);
			color: #333;
			word-break: break-all;
			line-height: 1.5;
		}
	}
}

.inspect-items {
	margin-top: 20px;
	.item-actions {
		display: flex;
		justify-content: center;
		margin-bottom: min(24rpx, 24px);
		button {
			font-size: min(24rpx, 24px);
			width: 50%;
			height: min(60rpx, 60px);
			line-height: min(60rpx, 60px);
			padding: 0 24rpx;
			background: #fff;
			border: 2rpx solid #DCDFE6;
			color: #333;
			border-radius: 10px;
			&:active {
				background: #f5f5f5;
			}
		}
	}
	.item {
		margin-bottom: 30rpx;
		border: 2rpx solid #f0f0f0;
		border-radius: 12rpx;
		overflow: hidden;
		
		&:last-child {
			margin-bottom: 0;
		}
		
		.item-header {
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding: 20rpx 24rpx;
			background: #fafafa;
			border-bottom: 2rpx solid #f0f0f0;
			
			.item-name {
				font-size: min(30rpx, 30px);
				font-weight: 600;
				color: #333;
				.num{
					color: #1890FF;
					margin-right: 5px;
				}
			}
			
			.item-tags {
				display: flex;
				gap: 12rpx;
				
				.tag {
					padding: 4rpx 16rpx;
					font-size: min(22rpx, 22px);
					border-radius: 4rpx;
					background: #fffbe6;
					color: #1890ff;
					
					&.red {
						background: #fff1f0;
						color: #ff4d4f;
					}
					
					&.defect {
						&.critical {
							background: #fef0f0;
							color: #f53b3b;
						}
						&.major {
							background: #fff2e8;
							color: #fa6419;
						}
						&.minor {
							background: #fffbe6;
							color: #faba2a;
						}
					}
				}
			}
		}
		
		.item-content {
			padding: 24rpx 12rpx;
			display: grid;
			grid-template-columns: repeat(2,1fr);
			gap: 10px;
			.info-row {
				display: flex;
				margin-bottom: 16rpx;
				align-items: center;
				.label {
					width: min(150rpx, 150px);
					font-size: min(26rpx, 26px);
					color: #666;
				}
				
				.value {
					flex: 1;
					font-size: min(26rpx, 26px);
					color: #333;
					display: flex;
					align-items: center;
				}
			}
			
			.input-row {
				display: flex;
				align-items: center;
				margin-bottom: 16rpx;
				
				.label {
					width: min(140rpx, 140px);
					font-size: min(26rpx, 26px);
					color: #666;
				}
				
				.input-wrapper {
					flex: 1;
					display: flex;
					align-items: center;
					margin-right: 16rpx;
					
					input {
						flex: 1;
						height: 64rpx;
						padding: 0 16rpx;
						border: 2rpx solid #DCDFE6;
						border-radius: 4rpx;
						font-size: min(26rpx, 26px);
						
						&:focus {
							border-color: #1890FF;
						}
					}
					
					.unit {
						margin-left: 12rpx;
						font-size: min(26rpx, 26px);
						color: #666;
					}
				}
				
				.result-tag {
					width: min(100rpx, 100px);
					text-align: center;
					padding: 8rpx 0;
					font-size: min(24rpx, 24px);
					border-radius: 4rpx;
				}
			}
			
			.radio-group {
				display: flex;
				align-items: flex-start;
				margin-bottom: 16rpx;
				
				.label {
					width: min(140rpx, 140px);
					font-size: min(26rpx, 26px);
					color: #666;
				}
				
				.radio-list {
					flex: 1;
					display: flex;
					gap: 40rpx;
					
					.radio-item {
						display: flex;
						align-items: center;
						gap: 8rpx;
						font-size: min(26rpx, 26px);
					}
				}
			}
			
			.info-grid {
				display: flex;
				flex-wrap: wrap;
				margin-bottom: 16rpx;
				padding: 16rpx;
				background: #f9f9f9;
				border-radius: 8rpx;
				
				.grid-item {
					display: flex;
					width: 50%;
					margin-bottom: 8rpx;
					
					.label {
						width: min(120rpx, 120px);
						font-size: min(24rpx, 24px);
						color: #999;
					}
					
					.value {
						flex: 1;
						font-size: min(24rpx, 24px);
						color: #333;
					}
				}
			}
			
			.remark-input {
				height: 64rpx;
				padding: 0 16rpx;
				border: 2rpx solid #DCDFE6;
				border-radius: 4rpx;
				font-size: min(26rpx, 26px);
				
				&:focus {
					border-color: #1890FF;
				}
			}
			&.pad-content{
				grid-template-columns: repeat(1,1fr);
			}
		}
	}
}

.combox {
	display: flex;
	align-items: center;
	gap: 16rpx;
	
	.comInput {
		flex: 1;
	}
}

.custom-textarea {
	width: 100%;
	height: 160rpx;
	padding: 16rpx;
	border: 2rpx solid #DCDFE6;
	border-radius: 4rpx;
	font-size: min(26rpx, 26px);
	line-height: 1.5;
	
	&:focus {
		border-color: #1890FF;
	}
}

.bottom-actions {
	display: flex;
	padding: 15rpx 20rpx;
	background: #fff;
	box-shadow: 0 -4rpx 12rpx rgba(0,0,0,0.03);
	gap: 20rpx;
	
	.action-btn {
		flex: 1;
		height: min(70rpx, 70px);
		line-height: min(70rpx, 70px);
		font-size: min(26rpx, 26px);
		border-radius: 30rpx;
		
		&.draft {
			background: #f5f5f5;
			color: #666;
		}
		
		&.submit {
			background: #1890FF;
			color: #fff;
		}
		
		&:active {
			opacity: 0.8;
		}
	}
}
.page-pad-container{
	.section{
		.inspect-items{
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
			gap: 15px;
		}
	}
}
// .page-pad-container{
// 	.section-header{
// 		padding: 15px !important;
// 		font-weight: 700 !important;
// 		.title{
// 			font-size: 12rpx !important;
// 		}
// 		.header-left{
// 			.sub-title{
// 				font-size: 11rpx !important;
// 			}
// 		}
// 		.scan{
// 			padding: 3px 15px !important;
// 			.scan-text{
// 				font-size: 12rpx !important;
// 			}
// 		}
// 	}
// 	.section{
// 		margin: 0 !important;
// 		padding: 10px 15px !important;
// 		border-radius: inherit;
// 		.form-item{
// 			margin-bottom: 10px !important;
// 			.label{
// 				font-size: 15px !important;
// 				width: 90px !important;
// 			}
// 			.value{
// 				font-size: 15px !important;
// 			}
// 		}
// 		.inspect-items{
// 			display: grid;
// 			grid-template-columns: repeat(3, 1fr);
// 			gap: 15px;
// 			.item{
// 				margin-bottom: 0px !important;
// 				.item-header{
// 					padding: 10px;
// 					.item-name{
// 						font-size: 16px !important;
// 					}
// 					.tag{
// 						font-size: 14px !important;
// 					}
// 				}
// 				.item-content{
// 					padding: 10px !important;
// 					.info-row{
// 						margin-bottom: 10px !important;;
// 						.label{
// 							font-size: 14px !important;
// 							width: 120px !important;;
// 						}
// 						.value{
// 							font-size: 14px !important;
// 						}
// 					}
// 				}
// 				.item-actions{
// 					margin-bottom: 10px !important;
// 					margin-right: 10px !important;
// 					gap: 10px;
// 					button {
// 						font-size: 14px !important;
// 						display: flex;
// 						height: 35px;
// 						align-items: center;
// 						justify-content: center;
// 						padding: 0 10px !important;
// 						border-radius: 4px !important;
// 					}
// 				}
// 				&:last-child{
// 					margin-bottom: auto !important;
// 				}
// 			}
// 		}
// 	}
// 	.bottom-actions {
// 		padding: 10px 15px !important;
// 		gap: 20px !important;
// 		.action-btn {
// 			height: 40px !important;
// 			line-height: 40px !important;
// 			font-size: 15px !important;
// 			border-radius: 20px !important;
// 		}
// 	}
// }
</style>
