<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { Project } from '../../utils/project-system'

const props = defineProps<{
  modelValue: boolean
  project: Project | null
  title?: string
}>()

const emit = defineEmits<{
  (event: 'update:modelValue', value: boolean): void
  (event: 'save', value: Project): void
}>()

const form = reactive<Project>({
  id: '',
  name: '',
  description: '',
  manager: '',
  priority: '中',
  status: '未开始',
  progress: 0,
  endDate: '',
  createdAt: '',
  updatedAt: '',
})

watch(
  () => props.project,
  (project) => {
    if (!project) {
      return
    }

    Object.assign(form, project)
  },
  { immediate: true },
)

function close() {
  emit('update:modelValue', false)
}

function save() {
  emit('save', {
    ...form,
    updatedAt: new Date().toISOString().slice(0, 10),
  })
  close()
}
</script>

<template>
  <el-dialog :model-value="props.modelValue" :title="props.title ?? '编辑项目'" width="min(640px, calc(100vw - 24px))" @close="close">
    <el-form label-position="top" class="project-edit-form">
      <div class="project-edit-form__grid">
        <el-form-item label="项目名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="项目经理">
          <el-input v-model="form.manager" />
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="form.priority">
            <el-option label="高" value="高" />
            <el-option label="中" value="中" />
            <el-option label="低" value="低" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status">
            <el-option label="未开始" value="未开始" />
            <el-option label="进行中" value="进行中" />
            <el-option label="已完成" value="已完成" />
          </el-select>
        </el-form-item>
        <el-form-item label="项目进度">
          <el-input-number v-model="form.progress" :min="0" :max="100" />
        </el-form-item>
        <el-form-item label="预计结束时间">
          <el-date-picker v-model="form.endDate" type="date" value-format="YYYY-MM-DD" />
        </el-form-item>
      </div>

      <el-form-item label="项目描述">
        <el-input v-model="form.description" type="textarea" :rows="4" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="close">取消</el-button>
      <el-button type="primary" @click="save">保存修改</el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.project-edit-form__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}
</style>
