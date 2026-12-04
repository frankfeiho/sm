<template>
  <uni-popup ref="popup" type="dialog">
		<radio-group @change="radioChange">
			<uni-popup-dialog mode="base" :title="title" :before-close="true" @close="close" @confirm="submitForm">
				<scroll-view scroll-y class="scroll-view">
						<uni-table ref="table" :loading="loading" border emptyText="暂无更多数据">
							<uni-tr>
								<uni-th align="center" v-for="(thItem, index) in tableHeader" :key="index">{{thItem}}</uni-th>
							</uni-tr>
							<uni-tr v-for="(item, index) in list" :key="index">
								<uni-td><radio :value="index" :checked="index === current" /></uni-td>
								<uni-td v-for="td in item">{{td}}</uni-td>
							</uni-tr>
						</uni-table>
				</scroll-view>
			</uni-popup-dialog>
		</radio-group>
  </uni-popup>
</template>

<script>
export default {
	props: {
		title: {
			type: String,
			default: '选择列表'
		},
		list: {
			type: Array,
			default: []
		},
		tableHeader: {
			type: Array,
			default: []
		},
		value: {
			type: String,
			default: ''
		},
		num: {
			type: Number,
			default: 0
		}
	},
	data() {
		return {
			selectedId: null,
			loading: false,
			checked: false,
			current: null
		}
	},
	methods: {
		open() {
			if (this.value) {
				this.list.map((item, index) => {
					if (item[this.num] === this.value) {
						this.current = index
					}
				})
			}
			this.$refs.popup.open()
		},
		radioChange(evt) {
			this.current = evt.detail.value
		},
		close() {
			this.$refs.popup.close()
		},
		async submitForm() {
			this.$emit('select', this.list[this.current])
			this.$refs.popup.close()
		}
	}
}
</script>

<style scoped >
.tags{
	display: flex;
	justify-content: space-between;
}
.selected-areas{
	max-height: 300rpx;
}
.area-tag{
	padding: 10rpx;
	border: 1px solid cadetblue;
	margin: 10rpx 0;
	display: flex;
	justify-content: space-between;
	align-items: center;
}
.uni-popup-dialog{
	width: 95vw;
}
.scroll-view{
	max-height: 70vh;
}
</style>