<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { ProjectDetailResponse } from '@project-management/contracts'
import { deleteProject, getProject } from '../../api/projects'
import AppShell from '../../components/layout/AppShell.vue'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const project = ref<ProjectDetailResponse | null>(null)

const projectId = computed(() => String(route.params.projectId))

async function loadProject() {
  loading.value = true
  try {
    project.value = await getProject(projectId.value)
  } finally {
    loading.value = false
  }
}

async function removeProject() {
  await deleteProject(projectId.value)
  await router.push('/projects')
}

onMounted(loadProject)
</script>

<template>
  <AppShell>
    <el-skeleton :loading="loading" animated>
      <template #template>
        <el-skeleton-item variant="p" style="width: 80%" />
      </template>
      <template #default>
        <section v-if="project" class="detail-card">
          <header class="detail-card__header">
            <div>
              <h2>{{ project.projectName }}</h2>
              <p>{{ project.releaseVersion }}</p>
            </div>
            <el-space>
              <el-button @click="router.push(`/projects/${project.id}/edit`)">Edit</el-button>
              <el-button type="danger" @click="removeProject">Delete</el-button>
            </el-space>
          </header>

          <el-descriptions :column="2" border>
            <el-descriptions-item label="Group">{{ project.projectGroup.label }}</el-descriptions-item>
            <el-descriptions-item label="Team">{{ project.responsibleTeam.label }}</el-descriptions-item>
            <el-descriptions-item label="Priority">{{ project.priority }}</el-descriptions-item>
            <el-descriptions-item label="Status">{{ project.status }}</el-descriptions-item>
            <el-descriptions-item label="Progress">{{ project.progress }}%</el-descriptions-item>
            <el-descriptions-item label="Project Manager">{{ project.assignments.projectManager.label }}</el-descriptions-item>
            <el-descriptions-item label="Software Owner">{{ project.assignments.softwareOwner.label }}</el-descriptions-item>
            <el-descriptions-item label="Participants">{{ project.assignments.softwareParticipants.map((user) => user.label).join(', ') || '-' }}</el-descriptions-item>
            <el-descriptions-item label="Software Managers">{{ project.assignments.softwareManagers.map((user) => user.label).join(', ') || '-' }}</el-descriptions-item>
            <el-descriptions-item label="Planned Range">{{ project.plannedStartDate ?? '-' }} ~ {{ project.plannedEndDate ?? '-' }}</el-descriptions-item>
            <el-descriptions-item label="Actual Range">{{ project.actualStartDate ?? '-' }} ~ {{ project.actualEndDate ?? '-' }}</el-descriptions-item>
            <el-descriptions-item label="Updated At">{{ project.updatedAt }}</el-descriptions-item>
            <el-descriptions-item label="Remark" :span="2">{{ project.remark ?? '-' }}</el-descriptions-item>
          </el-descriptions>
        </section>
      </template>
    </el-skeleton>
  </AppShell>
</template>

<style scoped>
.detail-card {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 24px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
}

.detail-card__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}
</style>
