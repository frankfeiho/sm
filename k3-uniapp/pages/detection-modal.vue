<template>
	<view>
		<uni-popup ref="popup" type="dialog" width="90%">
		  <uni-popup-dialog mode="base" :title="formData.itemName" :before-close="true" @close="close" @confirm="submitForm">
				<scroll-view scroll-y :class="isPad ? 'scroll-view pad-popup': 'scroll-view'">
					<uni-forms ref="form" :model="formData" :rules="rules" label-width="140rpx !important">
						<view class="h2">指标</view>
						<uni-forms-item label="分析方法" name="analysisMethod">
							<uni-data-select
								v-if="!readOnly"
								v-model="formData.analysisMethodId"
								:localdata="analysisMethodOptions"
								placeholder="请选择分析方法"
								@change="analysisSelectChange"
							></uni-data-select>
						  <uni-easyinput v-else v-model="formData.analysisMethod" disabled />
						</uni-forms-item>
						<uni-forms-item label="检验结果" name="inspectResult">
							<uni-data-select
								v-if="!readOnly"
								v-model="formData.inspectResult"
								:localdata="resultOptions"
								placeholder="请选择"
							></uni-data-select>
							<uni-easyinput v-else v-model="formData.inspectResultName" disabled />
						</uni-forms-item>
						<uni-forms-item label="状态" name="itemStatus">
							<uni-data-select
								v-if="!readOnly"
								v-model="formData.itemStatus"
								:localdata="resultOptions"
								placeholder="请选择状态"
								@change="itemStatusChange"
							></uni-data-select>
							<uni-easyinput v-else v-model="formData.itemStatusName" disabled />
						</uni-forms-item>
						<uni-forms-item label="比较符" name="compareSymbolName">
							<uni-data-select
								v-if="!readOnly && formData.analysisMethodId==='1'"
								v-model="formData.compareSymbol"
								:localdata="compareSymbolOptions"
								placeholder="请选择比较符"
								@change="changeCompareSymbol"
							></uni-data-select>
							<uni-easyinput v-else v-model="formData.compareSymbolName"  disabled />
						</uni-forms-item>
						<!-- <uni-forms-item label="单位" name="unitName">
							<uni-easyinput v-model="formData.unitName" disabled />
						</uni-forms-item> -->
						
						<template v-if="formData.analysisMethodId==='1'">
							<uni-row :gutter="20">
								<uni-col :span="12">
									<uni-forms-item label="检验值" name="inspectVal">
										<template v-if="readOnly">
											<uni-easyinput v-model="formData.inspectVal" disabled />
										</template>
										<template v-else>
											<uni-easyinput v-if="formData.analysisMethodId === '2'" class="uni-mt-5" suffixIcon="search" v-model="formData.inspectVal" disabled placeholder="请选择" @iconClick="iconClick"></uni-easyinput>
											<uni-easyinput v-else v-model="formData.inspectVal" @blur="analysisMethodChange"/>
										</template>
									</uni-forms-item>
								</uni-col>
								<uni-col :span="12">
									<uni-forms-item label-width="120rpx !important" label="目标值" name="targetValQ">
										<uni-easyinput v-model="formData.targetValQ" :disabled="readOnly"  @blur="analysisMethodChange"/>
									</uni-forms-item>
								</uni-col>
							</uni-row>
							<!-- <uni-row :gutter="20">
								<uni-col :span="12">
									<uni-forms-item label="上限值" name="upLimitQ">
										<uni-easyinput v-model="formData.upLimitQ"  @blur="analysisMethodChange" :disabled="readOnly || formData.compareSymbol!='1'" />
									</uni-forms-item>
								</uni-col>
								<uni-col :span="12">
									<uni-forms-item label-width="120rpx !important" label="下限值" name="downLimitQ">
										<uni-easyinput v-model="formData.downLimitQ"  @blur="analysisMethodChange" :disabled="readOnly || formData.compareSymbol!='1'" />
									</uni-forms-item>
								</uni-col>
							</uni-row>
							<uni-row :gutter="20">
								<uni-col :span="12">
									<uni-forms-item label="上偏差" name="upOffsetQ">
										<uni-easyinput v-model="formData.upOffsetQ"  @blur="analysisMethodChange" :disabled="readOnly || formData.compareSymbol!='1'" />
									</uni-forms-item>
								</uni-col>
								<uni-col :span="12">
									<uni-forms-item label-width="120rpx !important" label="下偏差" name="downOffsetQ">
										<uni-easyinput v-model="formData.downOffsetQ"  @blur="analysisMethodChange" :disabled="readOnly || formData.compareSymbol!='1'" />
									</uni-forms-item>
								</uni-col>
							</uni-row> -->
						</template>
						<template v-if="formData.analysisMethodId==='2'">
							<uni-row :gutter="20">
								<uni-col :span="12">
									<uni-forms-item label="检验值" name="inspectVal">
										<template v-if="readOnly">
											<uni-easyinput v-model="formData.inspectVal" disabled />
										</template>
										<template v-else>
											<uni-easyinput v-if="formData.analysisMethodId === '2'" class="uni-mt-5" suffixIcon="search" v-model="formData.inspectVal" disabled placeholder="请选择" @iconClick="iconClick"></uni-easyinput>
											<uni-easyinput v-else v-model="formData.inspectVal" @blur="analysisMethodChange"/>
										</template>
									</uni-forms-item>
								</uni-col>
								<uni-col :span="12">
									<uni-forms-item label-width="120rpx !important" label="目标值" name="targetValBName">
										<template v-if="readOnly">
											<uni-easyinput v-model="formData.targetValBName" disabled />
										</template>
										<template v-else>
											<uni-easyinput class="uni-mt-5" suffixIcon="search" v-model="formData.targetValBName" disabled placeholder="请选择" @iconClick="iconTargetClick"></uni-easyinput>
										</template>
									</uni-forms-item>
								</uni-col>
							</uni-row>
							<!-- <uni-row :gutter="20">
								<uni-col :span="12">
									<uni-forms-item label="上限值" name="upLimitBName">
										<uni-easyinput v-model="formData.upLimitBName" disabled />
									</uni-forms-item>
								</uni-col>
								<uni-col :span="12">
									<uni-forms-item label-width="120rpx !important" label="下限值" name="downLimitBName">
										<uni-easyinput v-model="formData.downLimitBName" disabled />
									</uni-forms-item>
								</uni-col>
							</uni-row>
							<uni-row :gutter="20">
								<uni-col :span="12">
									<uni-forms-item label="上偏差" name="upOffsetBName">
										<uni-easyinput v-model="formData.upOffsetBName" disabled />
									</uni-forms-item>
								</uni-col>
								<uni-col :span="12">
									<uni-forms-item label-width="120rpx !important" label="下偏差" name="downOffsetBName">
										<uni-easyinput v-model="formData.downOffsetBName" disabled />
									</uni-forms-item>
								</uni-col>
							</uni-row> -->
						</template>
						<template v-if="formData.analysisMethodId==='3'">
							<uni-row :gutter="20">
								<uni-col :span="12">
									<uni-forms-item label="检验值" name="inspectVal">
										<template v-if="readOnly">
											<uni-easyinput v-model="formData.inspectVal" disabled />
										</template>
										<template v-else>
											<uni-easyinput v-if="formData.analysisMethodId === '2'" class="uni-mt-5" suffixIcon="search" v-model="formData.inspectVal" disabled placeholder="请选择" @iconClick="iconClick"></uni-easyinput>
											<uni-easyinput v-else v-model="formData.inspectVal" @blur="analysisMethodChange"/>
										</template>
									</uni-forms-item>
								</uni-col>
								<uni-col :span="12">
									<uni-forms-item label-width="120rpx !important" label="目标值" name="targetValT">
										<uni-easyinput v-model="formData.targetValT"  @blur="analysisMethodChange" :disabled="readOnly" />
									</uni-forms-item>
								</uni-col>
							</uni-row>
							<!-- <uni-row :gutter="20">
								<uni-col :span="12">
									<uni-forms-item label="上限值" name="upLimitT">
										<uni-easyinput v-model="formData.upLimitT"  @blur="analysisMethodChange" :disabled="readOnly" />
									</uni-forms-item>
								</uni-col>
								<uni-col :span="12">
									<uni-forms-item label-width="120rpx !important" label="下限值" name="downLimitT">
										<uni-easyinput v-model="formData.downLimitT"  @blur="analysisMethodChange" :disabled="readOnly" />
									</uni-forms-item>
								</uni-col>
							</uni-row>
							<uni-row :gutter="20">
								<uni-col :span="12">
									<uni-forms-item label="上偏差" name="upOffsetT">
										<uni-easyinput v-model="formData.upOffsetT" disabled />
									</uni-forms-item>
								</uni-col>
								<uni-col :span="12">
									<uni-forms-item label-width="120rpx !important" label="下偏差" name="downOffsetT">
										<uni-easyinput v-model="formData.downOffsetT" disabled />
									</uni-forms-item>
								</uni-col>
							</uni-row> -->
						</template>
						<uni-forms-item label="备注" name="itemMemo">
							<uni-easyinput v-model="formData.itemMemo" :disabled="readOnly" />
						</uni-forms-item>
					</uni-forms>
				</scroll-view>
		  </uni-popup-dialog>
		</uni-popup>
		<scheme-modal 
			ref="schemeModal" 
			title="检测值列表"
			:list="list"
			:tableHeader="tableHeader"
			:value="formData.inspectValB"
			:num="0"
			@select="handleSchemeSelect" />
		<scheme-modal
			ref="targetModal" 
			title="检测值列表"
			:list="list"
			:tableHeader="tableHeader"
			:value="formData.targetValB"
			:num="0"
			@select="handleTargetSelect" />
	</view>
</template>

<script>
import SchemeModal from './scheme-modal.vue'
import config from '@/config.js'
export default {
	props: {
		readOnly: {
			type: Boolean,
			default: true
		},
		isPad: {
			type: Boolean,
			default: false
		}
	},
	components: {
		SchemeModal
	},
	data() {
		return {
			formData: {},
			rules: {},
			list: [],
			tableHeader: ['选择', '编码', '名称'],
			analysisMethodOptions: [
				{ value: '1', text: '定量分析' },
				{ value: '2', text: '定性分析' },
				{ value: '3', text: '其他分析' }
			],
			resultOptions: [
				{ value: '1', text: '合格' },
				{ value: '2', text: '不合格' }
			],
			compareSymbolOptions: [
				{ value: '1', text: '=' },
				{ value: '2', text: '>' },
				{ value: '3', text: '>=' },
				{ value: '4', text: '<' },
				{ value: '5', text: '<=' },
				{ value: '6', text: '<>' },
				{ value: '7', text: 'between' }
			]
		}
	},
	methods: {
		open(item) {
			this.formData = { ...item }
			if (this.formData.analysisMethodId === '1'){
				this.formData.inspectVal = this.formData.inspectValQ
			} else if (this.formData.analysisMethodId === '2'){
				this.formData.inspectVal = this.formData.inspectValBName
			} else if (this.formData.analysisMethodId === '3'){
				this.formData.inspectVal = this.formData.inspectValT
			}
			this.$refs.popup.open()
			this.getCandidates()
		},
		async getCandidates() {
			const client = this.createK3Client()
			const postData = {
				FormId: "QM_IIIVRelated",
				FieldKeys: "FNumber,FName,FInspectValueName,FInspectValueId.FNumber",
				FilterString: [{"Left":"(","FieldName":"FNumber","Compare":"67","Value":this.formData.itemCode,"Right":")","Logic":"0"}],
				OrderString: "",
				TopRowCount: 0,
				SubSystemId: "",
			};
			const response = await client.executeBillQuery(postData)
			if (response && Array.isArray(response) && response.length) {
				if (response[0][2]) {
					this.list = response.map(item => [item[3], item[2]])
				} else {
					const postData2 = {
						FormId: "QM_IIIVRelated",
						FieldKeys: "FNumber,FName,FInspectValueName,FInspectValueId.FNumber",
						FilterString: "",
						OrderString: "",
						TopRowCount: 0,
						SubSystemId: "",
					};
					const response2 = await client.executeBillQuery(postData2)
					if (response2 && Array.isArray(response2) && response2.length) {
						this.list = response2.map(item => [item[3], item[2]])
					}
				}
			}
		},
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
		iconClick() {
			this.$refs.schemeModal.open()
		},
		iconTargetClick() {
			this.$refs.targetModal.open()
		},
		close() {
			this.$refs.popup.close()
		},
		submitForm() {
			this.$emit('confirm', this.formData)
			this.$refs.popup.close()
		},
		handleSchemeSelect(item) {
			this.formData.inspectVal = item[1]
			this.formData.inspectValB = item[0]
			this.analysisMethodChange()
		},
		handleTargetSelect(item) {
			this.formData.targetValBName = item[1]
			this.formData.targetValB = item[0]
			this.formData.upLimitBName = item[1]
			this.formData.upLimitB = item[0]
			this.formData.downLimitBName = item[1]
			this.formData.downLimitB = item[0]
			this.formData.upOffsetB = ''
			this.formData.upOffsetBName = ''
			this.formData.downOffsetB = ''
			this.formData.downOffsetBName = ''
			this.analysisMethodChange()
		},
		changeCompareSymbol(event) {
			this.formData.compareSymbol = event
			this.analysisMethodChange()
		},
		analysisSelectChange(event) {
			this.formData.analysisMethodId = event
			this.analysisMethodChange()
		},
		itemStatusChange(event) {
			this.formData.itemStatus = event
			this.analysisMethodChange()
		},
		analysisMethodChange() {
			if (this.formData.analysisMethodId === '1') {
				if (this.formData.compareSymbol === '1') {
					if((Number(this.formData.targetValQ) || Number(this.formData.targetValQ) === 0) && (Number(this.formData.upOffsetQ) || Number(this.formData.upOffsetQ) === 0)) {
						this.formData.upLimitQ = Number(this.formData.targetValQ) + Number(this.formData.upOffsetQ)
					}
					if((Number(this.formData.targetValQ) || Number(this.formData.targetValQ) === 0) && (Number(this.formData.downOffsetQ) || Number(this.formData.downOffsetQ) === 0)) {
						this.formData.downLimitQ = Number(this.formData.targetValQ) + Number(this.formData.downOffsetQ)
					}
					if ((this.formData.itemStatus == '1' && Number(this.formData.inspectVal) >= Number(this.formData.downLimitQ) && Number(this.formData.inspectVal) <= Number(this.formData.upLimitQ)) || (this.formData.itemStatus == '2'  && (Number(this.formData.inspectVal) < Number(this.formData.downLimitQ) || Number(this.formData.inspectVal) > Number(this.formData.upLimitQ)))) {
						this.formData.inspectResult = '1'
						this.formData.inspectResultName = '合格'
					} else if((this.formData.itemStatus == '1' &&  (Number(this.formData.inspectVal) < Number(this.formData.downLimitQ) || Number(this.formData.inspectVal) > Number(this.formData.upLimitQ))) || (this.formData.itemStatus == '2' && Number(this.formData.inspectVal) >= Number(this.formData.downLimitQ) && Number(this.formData.inspectVal) <= Number(this.formData.upLimitQ))){
						this.formData.inspectResult = '2'
						this.formData.inspectResultName = '不合格'
					}
				} else if (this.formData.compareSymbol === '2') {
					this.formData.upLimitQ = 0
					this.formData.downLimitQ = 0
					this.formData.downOffsetQ = 0
					this.formData.upOffsetQ = 0
					if((this.formData.itemStatus == '1' &&  Number(this.formData.inspectVal) > Number(this.formData.targetValQ)) || (this.formData.itemStatus == '2' &&  Number(this.formData.inspectVal) <= Number(this.formData.targetValQ))) {
						this.formData.inspectResult = '1'
						this.formData.inspectResultName = '合格'
					}else if((this.formData.itemStatus == '1' &&  Number(this.formData.inspectVal) <= Number(this.formData.targetValQ)) || (this.formData.itemStatus == '2' &&  Number(this.formData.inspectVal) > Number(this.formData.targetValQ))) {
						this.formData.inspectResult = '2'
						this.formData.inspectResultName = '不合格'
					}
				} else if (this.formData.compareSymbol === '3') {
					this.formData.upLimitQ = 0
					this.formData.downLimitQ = 0
					this.formData.downOffsetQ = 0
					this.formData.upOffsetQ = 0
					if ((this.formData.itemStatus == '1' &&  Number(this.formData.inspectVal) >= Number(this.formData.targetValQ)) || (this.formData.itemStatus == '2' &&  Number(this.formData.inspectVal) < Number(this.formData.targetValQ))) {
						this.formData.inspectResult = '1'
						this.formData.inspectResultName = '合格'
					} else if ((this.formData.itemStatus == '1' &&  Number(this.formData.inspectVal) < Number(this.formData.targetValQ)) || (this.formData.itemStatus == '2' &&  Number(this.formData.inspectVal) >= Number(this.formData.targetValQ))) {
						this.formData.inspectResult = '2'
						this.formData.inspectResultName = '不合格'
					}
				} else if (this.formData.compareSymbol === '4') {
					this.formData.upLimitQ = 0
					this.formData.downLimitQ = 0
					this.formData.downOffsetQ = 0
					this.formData.upOffsetQ = 0
					if ((this.formData.itemStatus == '1' &&  Number(this.formData.inspectVal) < Number(this.formData.targetValQ)) || (this.formData.itemStatus == '2' &&  Number(this.formData.inspectVal) >= Number(this.formData.targetValQ))) {
						this.formData.inspectResult = '1'
						this.formData.inspectResultName = '合格'
					} else if ((this.formData.itemStatus == '1' &&  Number(this.formData.inspectVal) >= Number(this.formData.targetValQ)) || (this.formData.itemStatus == '2' &&  Number(this.formData.inspectVal) < Number(this.formData.targetValQ))) {
						this.formData.inspectResult = '2'
						this.formData.inspectResultName = '不合格'
					}
				} else if (this.formData.compareSymbol === '5') {
					this.formData.upLimitQ = 0
					this.formData.downLimitQ = 0
					this.formData.downOffsetQ = 0
					this.formData.upOffsetQ = 0
					if ((this.formData.itemStatus == '1' &&  Number(this.formData.inspectVal) <= Number(this.formData.targetValQ)) || (this.formData.itemStatus == '2' &&  Number(this.formData.inspectVal) > Number(this.formData.targetValQ))) {
						this.formData.inspectResult = '1'
						this.formData.inspectResultName = '合格'
					} else if ((this.formData.itemStatus == '1' &&  Number(this.formData.inspectVal) > Number(this.formData.targetValQ)) || (this.formData.itemStatus == '2' &&  Number(this.formData.inspectVal) <= Number(this.formData.targetValQ))) {
						this.formData.inspectResult = '2'
						this.formData.inspectResultName = '不合格'
					}
				} else if (this.formData.compareSymbol === '6') {
					this.formData.upLimitQ = 0
					this.formData.downLimitQ = 0
					this.formData.downOffsetQ = 0
					this.formData.upOffsetQ = 0
					if ((this.formData.itemStatus == '1' &&  Number(this.formData.inspectVal) != Number(this.formData.targetValQ)) || (this.formData.itemStatus == '2' &&  Number(this.formData.inspectVal) == Number(this.formData.targetValQ))) {
						this.formData.inspectResult = '1'
						this.formData.inspectResultName = '合格'
					} else if ((this.formData.itemStatus == '1' &&  Number(this.formData.inspectVal) == Number(this.formData.targetValQ)) || (this.formData.itemStatus == '2' &&  Number(this.formData.inspectVal) != Number(this.formData.targetValQ))) {
						this.formData.inspectResult = '2'
						this.formData.inspectResultName = '不合格'
					}
				} else if (this.formData.compareSymbol === '7') {
					this.formData.targetValQ = 0
					this.formData.downOffsetQ = 0
					this.formData.upOffsetQ = 0
					if ((this.formData.itemStatus == '1'  && Number(this.formData.inspectVal) >= Number(this.formData.downLimitQ) && Number(this.formData.inspectVal) <= Number(this.formData.upLimitQ)) || (this.formData.itemStatus == '2'  && (Number(this.formData.inspectVal) < Number(this.formData.downLimitQ) || Number(this.formData.inspectVal) > Number(this.formData.upLimitQ)))) {
						this.formData.inspectResult = '1'
						this.formData.inspectResultName = '合格'
					} else if ((this.formData.itemStatus == '1' &&  (Number(this.formData.inspectVal) < Number(this.formData.downLimitQ) || Number(this.formData.inspectVal) > Number(this.formData.upLimitQ))) || (this.formData.itemStatus == '2' && Number(this.formData.inspectVal) >= Number(this.formData.downLimitQ) && Number(this.formData.inspectVal) <= Number(this.formData.upLimitQ))) {
						this.formData.inspectResult = '2'
						this.formData.inspectResultName = '不合格'
					}
				}
			} else if (this.formData.analysisMethodId === '3') {
				if( this.formData.compareSymbol  == '1' && ( (this.formData.itemStatus == '1' &&  Number(this.formData.inspectVal) == Number(this.formData.targetValT)) || (this.formData.itemStatus == '2' &&  Number(this.formData.inspectVal) != Number(this.formData.targetValT)) )) {
					this.formData.inspectResult = '1'
					this.formData.inspectResultName = '合格'
				} else if( this.formData.compareSymbol  == '1' && ( (this.formData.itemStatus == '1' &&  Number(this.formData.inspectVal) != Number(this.formData.targetValT)) || (this.formData.itemStatus == '2' &&  Number(this.formData.inspectVal) == Number(this.formData.targetValT)) )) {
					this.formData.inspectResult = '2'
					this.formData.inspectResultName = '不合格'
				}
			} else if (this.formData.analysisMethodId === '2') {
				
				if((this.formData.itemStatus == '1' && this.formData.inspectValB == this.formData.targetValB) || (this.formData.itemStatus == '2' && this.formData.inspectValB != this.formData.targetValB)) {
					this.formData.inspectResult = '1'
					this.formData.inspectResultName = '合格'
				} else if((this.formData.itemStatus == '1' && this.formData.inspectValB != this.formData.targetValB) || (this.formData.itemStatus == '2' && this.formData.inspectValB == this.formData.targetValB)) {
					this.formData.inspectResult = '2'
					this.formData.inspectResultName = '不合格'
				}
			}
		}
	}
}
</script>

<style lang="scss" scoped >
.h2{
	font-size: min(28rpx, 28px);
	background-color: #F0F3F7;
	color: #333;
	padding: 10rpx;
	margin-bottom: 20rpx;
	border-radius: 4px;
}
.scroll-view{
	max-height: 75vh;
}
</style>