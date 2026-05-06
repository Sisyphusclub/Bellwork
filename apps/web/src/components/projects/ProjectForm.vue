<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import type {
  CreateProjectRequest,
  LookupOption,
  ProjectDetailResponse,
  UpdateProjectRequest,
} from '@project-management/contracts'
import { projectPriorities, projectStatuses } from '@project-management/contracts'

function formatPriorityLabel(priority: string): string {
  if (priority === 'high') return '高'
  if (priority === 'medium') return '中'
  if (priority === 'low') return '低'
  return priority
}

function formatStatusLabel(status: string): string {
  if (status === 'not_started') return '未开始'
  if (status === 'in_progress') return '进行中'
  if (status === 'completed') return '已完成'
  return status
}
import { getUsers } from '../../api/projects'
import type { ApiError } from '../../api/http'

const props = defineProps<{
  mode: 'create' | 'edit'
  initialValue?: ProjectDetailResponse | null
  projectGroups: LookupOption[]
  teams: LookupOption[]
  submitting?: boolean
  submitError?: ApiError | null
}>()

const emit = defineEmits<{
  (event: 'submit', value: CreateProjectRequest | UpdateProjectRequest): void
}>()

const userOptions = ref<LookupOption[]>([])
const loadingUsers = ref(false)

const form = reactive<CreateProjectRequest & { rowVersion?: number }>({
  projectGroupId: '',
  responsibleTeamId: '',
  projectName: '',
  releaseVersion: '',
  priority: 'medium',
  status: 'not_started',
  progress: 0,
  plannedStartDate: null,
  plannedEndDate: null,
  actualStartDate: null,
  actualEndDate: null,
  remark: null,
  assignments: {
    projectManagerUserId: '',
    softwareOwnerUserId: '',
    softwareParticipantUserIds: [],
    softwareManagerUserIds: [],
  },
})

watch(
  () => props.initialValue,
  (value) => {
    if (!value) {
      return
    }

    form.projectGroupId = value.projectGroup.id
    form.responsibleTeamId = value.responsibleTeam.id
    form.projectName = value.projectName
    form.releaseVersion = value.releaseVersion
    form.priority = value.priority
    form.status = value.status
    form.progress = value.progress
    form.plannedStartDate = value.plannedStartDate
    form.plannedEndDate = value.plannedEndDate
    form.actualStartDate = value.actualStartDate
    form.actualEndDate = value.actualEndDate
    form.remark = value.remark
    form.rowVersion = value.rowVersion
    form.assignments.projectManagerUserId = value.assignments.projectManager.id
    form.assignments.softwareOwnerUserId = value.assignments.softwareOwner.id
    form.assignments.softwareParticipantUserIds = value.assignments.softwareParticipants.map((user) => user.id)
    form.assignments.softwareManagerUserIds = value.assignments.softwareManagers.map((user) => user.id)
    userOptions.value = [
      value.assignments.projectManager,
      value.assignments.softwareOwner,
      ...value.assignments.softwareParticipants,
      ...value.assignments.softwareManagers,
    ]
  },
  { immediate: true },
)

const fieldErrorMap = computed(() => {
  const result = new Map<string, string>()

  for (const fieldError of props.submitError?.fieldErrors ?? []) {
    result.set(fieldError.field, fieldError.message)
  }

  return result
})

async function searchUsers(keyword: string) {
  loadingUsers.value = true
  try {
    const response = await getUsers({ keyword, page: 1, pageSize: 20 })
    userOptions.value = response.items
  } finally {
    loadingUsers.value = false
  }
}

function submit() {
  if (props.mode === 'edit') {
    emit('submit', {
      ...(form as UpdateProjectRequest),
      rowVersion: form.rowVersion ?? 1,
    })
    return
  }

  emit('submit', form)
}
</script>

<template>
  <el-form label-position="top" class="project-form">
    <div class="project-form__grid">
      <el-form-item label="项目组" :error="fieldErrorMap.get('projectGroupId')">
        <el-select v-model="form.projectGroupId" placeholder="请选择项目组">
          <el-option v-for="option in projectGroups" :key="option.id" :label="option.label" :value="option.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="负责团队" :error="fieldErrorMap.get('responsibleTeamId')">
        <el-select v-model="form.responsibleTeamId" placeholder="请选择团队">
          <el-option v-for="option in teams" :key="option.id" :label="option.label" :value="option.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="项目名称" :error="fieldErrorMap.get('projectName')">
        <el-input v-model="form.projectName" />
      </el-form-item>
      <el-form-item label="版本号" :error="fieldErrorMap.get('releaseVersion')">
        <el-input v-model="form.releaseVersion" />
      </el-form-item>
      <el-form-item label="优先级" :error="fieldErrorMap.get('priority')">
        <el-select v-model="form.priority">
          <el-option v-for="priority in projectPriorities" :key="priority" :label="formatPriorityLabel(priority)" :value="priority" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" :error="fieldErrorMap.get('status')">
        <el-select v-model="form.status">
          <el-option v-for="status in projectStatuses" :key="status" :label="formatStatusLabel(status)" :value="status" />
        </el-select>
      </el-form-item>
      <el-form-item label="项目进度" :error="fieldErrorMap.get('progress')">
        <el-input-number v-model="form.progress" :min="0" :max="100" />
      </el-form-item>
      <el-form-item label="预计开始时间" :error="fieldErrorMap.get('plannedStartDate')">
        <el-date-picker v-model="form.plannedStartDate" type="date" value-format="YYYY-MM-DD" />
      </el-form-item>
      <el-form-item label="预计结束时间" :error="fieldErrorMap.get('plannedEndDate')">
        <el-date-picker v-model="form.plannedEndDate" type="date" value-format="YYYY-MM-DD" />
      </el-form-item>
      <el-form-item label="实际开始时间" :error="fieldErrorMap.get('actualStartDate')">
        <el-date-picker v-model="form.actualStartDate" type="date" value-format="YYYY-MM-DD" />
      </el-form-item>
      <el-form-item label="实际结束时间" :error="fieldErrorMap.get('actualEndDate')">
        <el-date-picker v-model="form.actualEndDate" type="date" value-format="YYYY-MM-DD" />
      </el-form-item>
      <el-form-item label="项目经理" :error="fieldErrorMap.get('assignments.projectManagerUserId')">
        <el-select v-model="form.assignments.projectManagerUserId" filterable remote :remote-method="searchUsers" :loading="loadingUsers">
          <el-option v-for="option in userOptions" :key="option.id" :label="option.label" :value="option.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="软件负责人" :error="fieldErrorMap.get('assignments.softwareOwnerUserId')">
        <el-select v-model="form.assignments.softwareOwnerUserId" filterable remote :remote-method="searchUsers" :loading="loadingUsers">
          <el-option v-for="option in userOptions" :key="option.id" :label="option.label" :value="option.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="参与人员" :error="fieldErrorMap.get('assignments')">
        <el-select v-model="form.assignments.softwareParticipantUserIds" multiple filterable remote :remote-method="searchUsers" :loading="loadingUsers">
          <el-option v-for="option in userOptions" :key="option.id" :label="option.label" :value="option.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="软件管理人员" :error="fieldErrorMap.get('assignments')">
        <el-select v-model="form.assignments.softwareManagerUserIds" multiple filterable remote :remote-method="searchUsers" :loading="loadingUsers">
          <el-option v-for="option in userOptions" :key="option.id" :label="option.label" :value="option.id" />
        </el-select>
      </el-form-item>
    </div>
    <el-form-item label="备注">
      <el-input v-model="form.remark" type="textarea" :rows="4" />
    </el-form-item>
    <el-space>
      <el-button type="primary" :loading="submitting" @click="submit">{{ mode === 'create' ? '创建项目' : '保存修改' }}</el-button>
    </el-space>
  </el-form>
</template>

<style scoped>
.project-form {
  padding: 24px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
}

.project-form__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}
</style>
