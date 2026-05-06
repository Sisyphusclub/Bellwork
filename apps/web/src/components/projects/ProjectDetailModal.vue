<script setup lang="ts">
import type { Project } from '../../utils/project-system'

const props = defineProps<{
  modelValue: boolean
  project: Project | null
}>()

const emit = defineEmits<{
  (event: 'update:modelValue', value: boolean): void
}>()

function close() {
  emit('update:modelValue', false)
}
</script>

<template>
  <el-dialog :model-value="props.modelValue" title="项目详情" width="min(560px, calc(100vw - 24px))" @close="close">
    <el-empty v-if="!props.project" description="暂无项目详情" />

    <el-descriptions v-else :column="1" border>
      <el-descriptions-item label="项目名称">{{ props.project.name }}</el-descriptions-item>
      <el-descriptions-item label="项目经理">{{ props.project.manager }}</el-descriptions-item>
      <el-descriptions-item label="优先级">{{ props.project.priority }}</el-descriptions-item>
      <el-descriptions-item label="状态">{{ props.project.status }}</el-descriptions-item>
      <el-descriptions-item label="项目进度">{{ props.project.progress }}%</el-descriptions-item>
      <el-descriptions-item label="预计结束时间">{{ props.project.endDate || '未设置' }}</el-descriptions-item>
      <el-descriptions-item label="创建时间">{{ props.project.createdAt || '未设置' }}</el-descriptions-item>
      <el-descriptions-item label="更新时间">{{ props.project.updatedAt || '未设置' }}</el-descriptions-item>
      <el-descriptions-item label="项目描述">{{ props.project.description || '暂无描述' }}</el-descriptions-item>
    </el-descriptions>
  </el-dialog>
</template>
