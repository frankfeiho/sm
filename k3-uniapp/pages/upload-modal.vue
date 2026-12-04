<template>
  <uni-popup ref="popup" type="dialog">
    <uni-popup-dialog
      mode="base"
      title="透光率"
      :before-close="true"
      @close="close"
      @confirm="submitForm"
    >
			<scroll-view
			scroll-y 
			class="scroll-view">
				<uni-forms ref="form" :model="formData" :rules="rules" :label-width="80">
					<view class="h2">抽样方案</view>
				  <uni-forms-item label="抽样方案" name="name">
				    <uni-easyinput v-model="formData.name" placeholder="请输入抽样方案" />
				  </uni-forms-item>
					<uni-forms-item label="抽样类型" name="certificateCode">
						<uni-easyinput v-model="formData.certificateCode" disabled placeholder="请输入抽样类型" />
					</uni-forms-item>
					<uni-forms-item label="检验水平" name="mobile">
						<uni-easyinput v-model="formData.mobile"  disabled placeholder="请输入检验水平" />
					</uni-forms-item>
					<uni-forms-item label="严格度" name="mobile">
						<uni-easyinput v-model="formData.mobile" disabled placeholder="请输入严格度" />
					</uni-forms-item>
					<uni-forms-item label="AQL" name="mobile">
						<uni-easyinput v-model="formData.mobile" disabled placeholder="请输入AQL" />
					</uni-forms-item>
					<view class="h2">抽样检验</view>
					<uni-forms-item label="样本量" name="name">
					  <uni-easyinput v-model="formData.name" disabled placeholder="请输入样本量" />
					</uni-forms-item>
					<uni-forms-item label="允许数" name="certificateCode">
						<uni-easyinput v-model="formData.certificateCode" disabled placeholder="请输入允许数" />
					</uni-forms-item>
					<uni-forms-item label="拒收数" name="mobile">
						<uni-easyinput v-model="formData.mobile"  disabled placeholder="请输入拒收数" />
					</uni-forms-item>
					<uni-forms-item label="样本不合格数" name="mobile">
						<uni-easyinput v-model="formData.mobile" placeholder="请输入样本不合格数" />
					</uni-forms-item>
					<uni-forms-item label="样本破坏数" name="mobile">
						<uni-easyinput v-model="formData.mobile" placeholder="请输入样本破坏数" />
					</uni-forms-item>
					<uni-forms-item label="检验结果" name="mobile">
						<uni-easyinput v-model="formData.mobile" placeholder="请输入检验结果" />
					</uni-forms-item>
					<uni-forms-item label="重点检查" name="mobile">
						<uni-easyinput v-model="formData.mobile" placeholder="请输入重点检查" />
					</uni-forms-item>
				</uni-forms>
			</scroll-view>
      
    </uni-popup-dialog>
  </uni-popup>
</template>

<script>
export default {
	props: {
		values: {
			type: Object
		},
		sid:  {
			type: String
		}
	},
	data() {
		return {
			formData: {
				id: null,
				name: '',
				certificateCode: '',
				certificateDate: '',
				mobile: '',
				ifPartTime: false,
				note: '',
				companyId: this.id
			},
			rules: {
				name: {
				  rules: [
					{ required: true, errorMessage: '用户名不能为空' }
				  ]
				},
				certificateCode: {
				  rules: [
					{ required: true, errorMessage: '证书编号不能为空' }
				  ]
				},
				certificateDate: {
				  rules: [
					{ required: true, errorMessage: '发证日期不能为空' }
				  ]
				},
			}
		}
	},
	methods: {
		open() {
			this.$refs.popup.open()
		},
		close() {
			this.$refs.popup.close()
		},
		submitForm() {
		 this.$refs.popup.close()
		}
	}
}
</script>

<style lang="scss" scoped >
.h2{
	font-size: 32rpx;
	background-color: #53769d;
	color: #fff;
	padding: 10rpx 20rpx;
	margin-bottom: 20rpx;
	border-radius: 4px;
}
.scroll-view{
	max-height: 60vh;
}
</style>