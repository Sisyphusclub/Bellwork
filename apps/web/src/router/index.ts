import { createRouter, createWebHashHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      redirect: '/project-dashboard',
    },
    {
      path: '/project-dashboard',
      name: 'project-dashboard',
      component: () => import('../views/dashboard/DashboardView.vue'),
    },
    {
      path: '/projects',
      name: 'projects',
      component: () => import('../views/projects/ProjectListView.vue'),
    },
    {
      path: '/employee-workloads',
      name: 'employee-workloads',
      component: () => import('../views/workloads/EmployeeWorkloadView.vue'),
    },
    {
      path: '/projects/new',
      name: 'project-create',
      component: () => import('../views/projects/ProjectFormView.vue'),
      props: { mode: 'create' },
    },
    {
      path: '/projects/:projectId',
      name: 'project-detail',
      component: () => import('../views/projects/ProjectDetailView.vue'),
      props: true,
    },
    {
      path: '/projects/:projectId/edit',
      name: 'project-edit',
      component: () => import('../views/projects/ProjectFormView.vue'),
      props: (route) => ({ mode: 'edit', projectId: route.params.projectId }),
    },
  ],
})
