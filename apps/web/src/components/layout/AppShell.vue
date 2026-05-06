<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const navItems = [
  { label: '仪表盘', to: '/project-dashboard', match: (path: string) => path === '/project-dashboard' },
  { label: '项目管理', to: '/projects', match: (path: string) => path.startsWith('/projects') },
  { label: '员工负载', to: '/employee-workloads', match: (path: string) => path === '/employee-workloads' },
]

const activeNavLabel = computed(() => navItems.find((item) => item.match(route.path))?.label ?? '工作台')

function isActive(path: string): boolean {
  return navItems.find((item) => item.to === path)?.match(route.path) ?? false
}
</script>

<template>
  <div class="app-shell">
    <header class="app-shell__header">
      <div class="app-shell__header-inner">
        <div class="app-shell__brand">
          <div class="app-shell__brand-mark">项</div>
          <div>
            <strong>项目管理人员调度系统</strong>
            <p>{{ activeNavLabel }}</p>
          </div>
        </div>

        <nav class="app-shell__nav" aria-label="主导航">
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="app-shell__nav-link"
            :class="{ 'app-shell__nav-link--active': isActive(item.to) }"
          >
            {{ item.label }}
          </RouterLink>
        </nav>
      </div>
    </header>

    <main class="app-shell__content">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  background: #f8fafc;
}

.app-shell__header {
  position: sticky;
  top: 0;
  z-index: 40;
  border-bottom: 1px solid #e2e8f0;
  background: rgba(255, 255, 255, 0.84);
  backdrop-filter: blur(12px);
}

.app-shell__header-inner {
  width: min(1400px, 100%);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px 14px;
}

.app-shell__brand {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.app-shell__brand-mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 10px;
  background: #0099ff;
  box-shadow: 0 10px 18px -10px rgba(0, 153, 255, 0.7);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}

.app-shell__brand strong {
  display: block;
  color: #0f172a;
  font-size: 14px;
  line-height: 1.25;
}

.app-shell__brand p {
  margin-top: 2px;
  color: #64748b;
  font-size: 11px;
}

.app-shell__nav {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  width: 100%;
  padding: 4px;
  background: #f1f5f9;
  border-radius: 12px;
  gap: 4px;
}

.app-shell__nav-link {
  padding: 8px 10px;
  border-radius: 10px;
  color: #64748b;
  text-align: center;
  text-decoration: none;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.2s ease;
}

.app-shell__nav-link:hover {
  color: #0f172a;
}

.app-shell__nav-link--active {
  background: #fff;
  color: #0099ff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
}

.app-shell__content {
  width: min(1400px, 100%);
  margin: 0 auto;
  padding: 20px 16px 32px;
}

@media (min-width: 900px) {
  .app-shell__header-inner {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 16px 32px;
    gap: 16px;
  }

  .app-shell__nav {
    display: inline-flex;
    width: auto;
  }

  .app-shell__nav-link {
    padding: 8px 14px;
    font-size: 13px;
  }

  .app-shell__content {
    padding: 24px 32px 40px;
  }
}
</style>
