<template>
	<view>
		<uni-forms ref="form" :model="formData" :rules="rules" label-width="140rpx !important">
			<view class="section-title">抽样检验</view>
			<uni-row :gutter="20">
				<uni-col :span="12">
					<uni-forms-item label="样本量" name="sampleQty">
					  <uni-easyinput v-model="formData.sampleQty" disabled />
					</uni-forms-item>
				</uni-col>
				<uni-col :span="12">
					<uni-forms-item label-width="120rpx !important" label="允收数" name="acceptQty">
						<uni-easyinput v-model="formData.acceptQty" disabled />
					</uni-forms-item>
				</uni-col>
			</uni-row>
			<uni-row :gutter="20">
				<uni-col :span="12">
					<uni-forms-item label="样本破坏数" name="sampleDamageQty">
						<uni-easyinput type="number" v-model="formData.sampleDamageQty" :disabled="readOnly" placeholder="请输入样本破坏数" />
					</uni-forms-item>
				</uni-col>
				<uni-col :span="12">
					<uni-forms-item label-width="120rpx !important" label="拒收数" name="rejectQty">
						<uni-easyinput v-model="formData.rejectQty" disabled />
					</uni-forms-item>
				</uni-col>
			</uni-row>
			<uni-row :gutter="20">
				<uni-col :span="12">
					<uni-forms-item label="样本不合格数" name="sUnqualifiedQty">
						<uni-easyinput type="number" v-model="formData.sUnqualifiedQty" :disabled="readOnly" placeholder="请输入样本不合格数" />
					</uni-forms-item>
				</uni-col>
				<uni-col :span="12">
					<view class="checkCol">
						<checkbox value="1" :disabled="readOnly" :checked="formData.keyInspect" @change="keyInspectChange"/><text style="font-size: 28rpx;">重点检查</text>
					</view>
				</uni-col>
			</uni-row>
			<uni-forms-item label="检验结果" name="inspectResult">
				<uni-data-select
					v-if="!readOnly"
					v-model="formData.inspectResult"
					:localdata="inspectResultOptions"
					placeholder="请选择检验结果"
				></uni-data-select>
				<uni-easyinput v-else v-model="formData.inspectResultName" disabled />
			</uni-forms-item>
			<view class="section-title">抽样方案</view>
		  <uni-forms-item label="抽样方案" name="sampleSchemeName">
				<uni-easyinput v-if="readOnly" v-model="formData.sampleSchemeName" disabled />
				<uni-easyinput v-else class="uni-mt-5" suffixIcon="search" v-model="formData.sampleSchemeName" disabled placeholder="右侧图标" @iconClick="iconClick"></uni-easyinput>
		  </uni-forms-item>
			<uni-forms-item label="抽样类型" name="sampleTypeName">
				<uni-easyinput v-model="formData.sampleTypeName" disabled />
			</uni-forms-item>
			<uni-row :gutter="20">
				<uni-col :span="12">
					<uni-forms-item label="严格度" name="strictLevelName">
						<uni-easyinput v-model="formData.strictLevelName" disabled />
					</uni-forms-item>
				</uni-col>
				<uni-col :span="12">
					<uni-forms-item label-width="80rpx !important" label="AQL" name="aqlName">
						<uni-easyinput v-model="formData.aqlName" disabled />
					</uni-forms-item>
				</uni-col>
			</uni-row>
			<uni-forms-item label="检验水平" name="inspectLevelName">
				<uni-easyinput v-model="formData.inspectLevelName"  disabled />
			</uni-forms-item>
			
		</uni-forms>
		<scheme-modal
			ref="sampleSchemeModel" 
			title="抽样方案列表"
			:list="list"
			:tableHeader="tableHeader"
			:value="formData.sampleSchemeId"
			:num="0"
			@select="handleSchemeSelect" />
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
			initialForm: {},
			rules: {},
			list: [],
			tableHeader: ['选择', '编码', '名称'],
			inspectResultOptions: [
				{ value: '1', text: '合格' },
				{ value: '2', text: '不合格' },
			]
		}
	},
	methods: {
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
		open(item) {
			this.formData = { ...item }
			this.initialForm = { ...item }
			this.getSampleSchemeList()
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
		async getSampleSchemeList() {
			const client = this.createK3Client()
			const postData = {
				FormId: "QM_SampleScheme",
				FieldKeys: "FNumber,FName",
				FilterString: [{"FieldName":"FDocumentStatus","Compare":"105","Value":"C","Left":"","Right":"","Logic":0},{"FieldName":"FForbidStatus","Compare":"105","Value":"A","Left":"","Right":"","Logic":0}],
				OrderString: "",
				TopRowCount: 0,
				SubSystemId: "",
			};
			const response = await client.executeBillQuery(postData)
			if (response && Array.isArray(response) && response.length) {
				this.list = response
			}
		},
		async getSampleSchemeDetail(id) {
			const client = this.createK3Client()
			const postData = {
				FormId: "QM_SampleScheme",
				FieldKeys: "FNumber,FName,FSampleType,FInspectLevel,FStrictLevel,FAQL,FSampleQty,FAcceptQty,FRejectQty",
				FilterString: [{"FieldName":"FNumber","Compare":"67","Value":id,"Left":"","Right":"","Logic":0},{"FieldName":"FForbidStatus","Compare":"105","Value":"A","Left":"","Right":"","Logic":0},{"FieldName":"FBatch","Compare":"65","Value":this.formData.inspectQty,"Left":"","Right":"","Logic":0}],
				OrderString: "",
				TopRowCount: 0,
				SubSystemId: "",
			};
			const response = await client.executeBillQuery(postData)
			if (response && Array.isArray(response) && response.length) {
				const detail = response[0]
				this.formData.sampleType = detail[2]
				this.formData.sampleTypeName = this.getSampleTypeName(detail[2])
				this.formData.inspectLevel = detail[3]
				this.formData.inspectLevelName = this.getInspectLevelName(detail[3])
				this.formData.strictLevel = detail[4]
				this.formData.strictLevelName = this.getStrictLevelName(detail[4])
				this.formData.aql = detail[5]
				this.formData.aqlName = this.getAQLName(detail[5])
				this.formData.sampleQty = detail[6]
				this.formData.acceptQty = detail[7]
				this.formData.rejectQty = detail[8]
				if (this.formData.sampleType !== '1') {
					if (Number(this.formData.sUnqualifiedQty) <= Number(this.formData.acceptQty)) {
						this.formData.inspectResult = '1'
						this.formData.inspectResultName = '合格'
					} else if (Number(this.formData.sUnqualifiedQty) >= Number(this.formData.rejectQty) && Number(this.formData.sUnqualifiedQty) > 0) {
						this.formData.inspectResult = '2'
						this.formData.inspectResultName = '不合格'
					} else if (Number(this.formData.this.formData.acceptQty) < Number(this.formData.sUnqualifiedQty) && Number(this.formData.sUnqualifiedQty) < Number(this.formData.rejectQty)) {
						this.formData.inspectResult = '3'
						this.formData.inspectResultName = '保留'
					}
				}
			}
		},
		handleSchemeSelect(item) {
			this.formData.sampleSchemeId = item[0]
			this.formData.sampleSchemeName = item[1]
			if (this.formData.sampleSchemeId) {
				 this.getSampleSchemeDetail(this.formData.sampleSchemeId)
			} else {
				this.formData.sampleQty = 0
				this.formData.acceptQty = 0
				this.formData.rejectQty = 0
				this.formData.sUnqualifiedQty = 0
			}
		},
		iconClick() {
			this.$refs.sampleSchemeModel.open()
		},
		close() {
			this.$refs.popup.close()
		},
		submitForm() {
			if(this.formData.inspectResult === '1') {
				this.formData.inspectResultName = '合格'
			} else if(this.formData.inspectResult === '2'){
				this.formData.inspectResultName = '不合格'
			}
			this.$emit('confirm', this.formData)
			this.$refs.popup.close()
		},
		getFormData() {
			if(this.formData.inspectResult === '1') {
				this.formData.inspectResultName = '合格'
			} else if(this.formData.inspectResult === '2'){
				this.formData.inspectResultName = '不合格'
			}
		  return this.formData
		},
		getChangedFields() {
			const changed = {}
			for (const key in this.formData) {
				// 值不一样，说明被修改了
				if (this.formData[key] !== this.initialForm[key]) {
					changed[key] = this.formData[key]
				}
			}
			return changed
		},
		keyInspectChange(event) {
			this.formData.keyInspect = event.detail.value
			console.log(this.formData.keyInspect)
		}
	}
}
</script>

<style lang="scss" scoped >
.section-title{
	font-size: min(28rpx, 28px);
	background-color: #F0F3F7;
	color: #333;
	padding: 10rpx;
	margin-bottom: 10rpx;
	border-radius: 4px;
	font-weight: bold;
}
.scroll-view{
	max-height: 70vh;
}
.checkCol{
	display: flex;
	align-items: center;
}
</style>