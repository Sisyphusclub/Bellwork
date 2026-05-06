import { createApp } from 'vue'
import {
  ElButton,
  ElCheckbox,
  ElDatePicker,
  ElDescriptions,
  ElDescriptionsItem,
  ElDialog,
  ElEmpty,
  ElForm,
  ElFormItem,
  ElInput,
  ElInputNumber,
  ElOption,
  ElSelect,
  ElSkeleton,
  ElSkeletonItem,
  ElSpace,
  ElTable,
  ElTableColumn,
  ElTooltip,
} from 'element-plus'
import 'element-plus/dist/index.css'
import { createPinia } from 'pinia'
import { router } from './router'
import './style.css'
import App from './App.vue'

const app = createApp(App)
const elementComponents = [
  ElButton,
  ElCheckbox,
  ElDatePicker,
  ElDescriptions,
  ElDescriptionsItem,
  ElDialog,
  ElEmpty,
  ElForm,
  ElFormItem,
  ElInput,
  ElInputNumber,
  ElOption,
  ElSelect,
  ElSkeleton,
  ElSkeletonItem,
  ElSpace,
  ElTable,
  ElTableColumn,
  ElTooltip,
]

app.use(createPinia())
app.use(router)
elementComponents.forEach((component) => app.use(component))
app.mount('#app')
