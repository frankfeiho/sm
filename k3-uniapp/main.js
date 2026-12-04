import Vue from 'vue'
import App from './App'
import store from './store' // store
import plugins from './plugins' // plugins
import './permission' // permission
import { getSateAreaTop } from '@/utils/safeArea.js'
Vue.use(plugins)

Vue.config.productionTip = false
Vue.prototype.$store = store
Vue.prototype.$getSateAreaTop = getSateAreaTop
App.mpType = 'app'

const app = new Vue({
  ...App
})

app.$mount()
