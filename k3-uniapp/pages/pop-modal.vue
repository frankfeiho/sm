<template>
	<view>
		<uni-popup ref="popup" type="dialog" width="90%" @change="onPopupChange">
		  <uni-popup-dialog mode="base" :title="formData.itemName" :before-close="true" @close="close" @confirm="submitForm">
				<scroll-view scroll-y :class="isPad ? 'scroll-view pad-popup': 'scroll-view'">
					<detection-form ref="det" :readOnly="readOnly" />
					<sampling-form ref="sam" :readOnly="readOnly" />
				</scroll-view>
		  </uni-popup-dialog>
		</uni-popup>
	</view>
</template>

<script>
import SamplingForm from './sampling-form.vue'
import DetectionForm from './detection-form.vue'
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
		SamplingForm,
		DetectionForm
	},
	data() {
		return {
			formData: {}
		}
	},
	methods: {
		open(item) {
			this.formData = { ...item }
			this.$refs.popup.open()
		},
		onPopupChange(e) {
			if (e.show) {
				setTimeout(() => {
					this.$nextTick(() => {
						if (this.$refs.det) {
							this.$refs.det.open(this.formData)
						}
						if (this.$refs.sam) {
							this.$refs.sam.open(this.formData)
						}
					})
				}, 100)
			}
		},
		close() {
			this.$refs.popup.close()
		},
		async submitForm() {
			const detChanged = this.$refs.det?.getChangedFields() || {}
			const samChanged = this.$refs.sam?.getChangedFields() || {}
			const finalData = {
				...this.formData,
				...detChanged,
				...samChanged
			}
			this.$emit('confirm', finalData)
			this.$refs.popup.close()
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