<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { projectPriorities, projectStatuses, type LookupOption, type ProjectQuery } from '@project-management/contracts'

const props = defineProps<{
  modelValue: ProjectQuery
  projectGroups: LookupOption[]
  teams: LookupOption[]
  users: LookupOption[]
}>()

const emit = defineEmits<{
  (event: 'update:modelValue', value: ProjectQuery): void
  (event: 'apply'): void
  (event: 'reset'): void
}>()

const isMobileOpen = ref(false)
const form = reactive<ProjectQuery>({ ...props.modelValue })

watch(
  () => props.modelValue,
  (value) => {
    Object.assign(form, value)
  },
  { deep: true },
)

const activeFilterCount = computed(() =>
  Object.values(form).filter((value) => value !== undefined && value !== null && value !== '').length,
)

function submit() {
  emit('update:modelValue', { ...form })
  emit('apply')
  isMobileOpen.value = false
}

function reset() {
  Object.assign(form, {})
  emit('update:modelValue', {})
  emit('reset')
  isMobileOpen.value = false
}

function toggleMobilePanel() {
  isMobileOpen.value = !isMobileOpen.value
}
</script>

<template>
  <section class="project-filters">
    <div class="project-filters__toolbar">
      <div>
        <h3>筛选条件</h3>
        <p>{{ activeFilterCount > 0 ? `已启用 ${activeFilterCount} 项筛选` : '按项目、团队、负责人和状态快速筛选' }}</p>
      </div>

      <el-button class="project-filters__mobile-trigger" @click="toggleMobilePanel">
        {{ isMobileOpen ? '收起筛选' : activeFilterCount > 0 ? `筛选 (${activeFilterCount})` : '筛选' }}
      </el-button>
    </div>

    <div class="project-filters__panel" :class="{ 'project-filters__panel--open': isMobileOpen }">
      <el-form class="project-filters__form" label-position="top" @submit.prevent="submit">
        <div class="project-filters__grid">
          <el-form-item label="关键词">
            <el-input v-model="form.keyword" placeholder="搜索项目名称 / 版本 / 备注" clearable />
          </el-form-item>
          <el-form-item label="项目组">
            <el-select v-model="form.projectGroupId" clearable placeholder="全部项目组">
              <el-option v-for="option in projectGroups" :key="option.id" :label="option.label" :value="option.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="团队">
            <el-select v-model="form.responsibleTeamId" clearable placeholder="全部团队">
              <el-option v-for="option in teams" :key="option.id" :label="option.label" :value="option.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="项目经理">
            <el-select v-model="form.projectManagerUserId" clearable placeholder="全部项目经理">
              <el-option v-for="option in users" :key="option.id" :label="option.label" :value="option.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="软件负责人">
            <el-select v-model="form.softwareOwnerUserId" clearable placeholder="全部软件负责人">
              <el-option v-for="option in users" :key="option.id" :label="option.label" :value="option.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="form.status" clearable placeholder="全部状态">
              <el-option v-for="status in projectStatuses" :key="status" :label="status" :value="status" />
            </el-select>
          </el-form-item>
          <el-form-item label="优先级">
            <el-select v-model="form.priority" clearable placeholder="全部优先级">
              <el-option v-for="priority in projectPriorities" :key="priority" :label="priority" :value="priority" />
            </el-select>
          </el-form-item>
        </div>

        <div class="project-filters__actions">
          <el-button type="primary" @click="submit">应用筛选</el-button>
          <el-button @click="reset">重置</el-button>
        </div>
      </el-form>
    </div>
  </section>
</template>

<style scoped>
.project-filters {
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  background: #fff;
}

.project-filters__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 18px;
}

.project-filters__toolbar h3 {
  color: #0f172a;
  font-size: 15px;
  font-weight: 600;
}

.project-filters__toolbar p {
  margin-top: 4px;
  color: #94a3b8;
  font-size: 12px;
}

.project-filters__mobile-trigger {
  flex-shrink: 0;
}

.project-filters__panel {
  display: none;
  border-top: 1px solid #f1f5f9;
}

.project-filters__panel--open {
  display: block;
}

.project-filters__form {
  padding: 18px;
}

.project-filters__grid {
  display: grid;
  gap: 12px;
}

.project-filters__actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (min-width: 768px) {
  .project-filters__mobile-trigger {
    display: none;
  }

  .project-filters__panel {
    display: block;
  }

  .project-filters__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
  }
}
</style>
