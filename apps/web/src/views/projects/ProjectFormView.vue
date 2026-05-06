<script setup lang="ts">
import { ArrowLeft } from '@element-plus/icons-vue'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { CreateProjectRequest, LookupOption, ProjectDetailResponse, UpdateProjectRequest } from '@project-management/contracts'
import { createProject, getProject, getProjectGroups, getTeams, updateProject } from '../../api/projects'
import type { ApiError } from '../../api/http'
import AppShell from '../../components/layout/AppShell.vue'
import ProjectForm from '../../components/projects/ProjectForm.vue'

const props = defineProps<{
  mode: 'create' | 'edit'
  projectId?: string
}>()

const router = useRouter()
const submitting = ref(false)
const submitError = ref<ApiError | null>(null)
const projectGroups = ref<LookupOption[]>([])
const teams = ref<LookupOption[]>([])
const initialValue = ref<ProjectDetailResponse | null>(null)

const title = computed(() => (props.mode === 'create' ? '创建项目' : '编辑项目'))

async function loadReferenceData() {
  const [groupsResponse, teamsResponse] = await Promise.all([
    getProjectGroups({ page: 1, pageSize: 100 }),
    getTeams({ page: 1, pageSize: 100 }),
  ])

  projectGroups.value = groupsResponse.items
  teams.value = teamsResponse.items
}

async function loadProject() {
  if (props.mode !== 'edit' || !props.projectId) {
    return
  }

  initialValue.value = await getProject(props.projectId)
}

async function handleSubmit(payload: CreateProjectRequest | UpdateProjectRequest) {
  submitting.value = true
  submitError.value = null

  try {
    const response =
      props.mode === 'create'
        ? await createProject(payload as CreateProjectRequest)
        : await updateProject(props.projectId!, payload as UpdateProjectRequest)

    await router.push(`/projects/${response.id}`)
  } catch (error) {
    submitError.value = error as ApiError
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  await loadReferenceData()
  await loadProject()
})
</script>

<template>
  <AppShell>
    <section class="page-header">
      <div>
        <h2>{{ title }}</h2>
        <p>使用统一的项目表单结构创建或编辑项目记录。</p>
      </div>
      <el-button text :icon="ArrowLeft" @click="router.back()">返回</el-button>
    </section>

    <ProjectForm
      :mode="mode"
      :initial-value="initialValue"
      :project-groups="projectGroups"
      :teams="teams"
      :submitting="submitting"
      :submit-error="submitError"
      @submit="handleSubmit"
    />
  </AppShell>
</template>

<style scoped>
.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}
</style>
