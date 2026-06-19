<template>
  <div class="home-container">
    <header class="header">
      <div class="header-left">
        <div class="logo">
          <img src="@/assets/images/synhua.png" alt="Logo" class="logo-img" />
          <span class="logo-text">SynhuaAI</span>
        </div>
      </div>
      <div class="header-right">
        <el-menu
          mode="horizontal"
          :ellipsis="false"
          :router="true"
          :default-active="activeMenu"
          class="header-menu"
        >
          <el-menu-item index="/">首页</el-menu-item>
          <el-menu-item index="/company">企业健康</el-menu-item>
          <el-menu-item index="/leisure">悦享休闲</el-menu-item>
          <el-menu-item index="/paper">论文写作助手</el-menu-item>
          <el-menu-item index="/literature">文学作品评论</el-menu-item>
        </el-menu>
        <el-button class="mobile-menu-btn" @click="toggleMobileMenu" plain>
          <el-icon v-if="!mobileMenuVisible"><Fold /></el-icon>
          <el-icon v-else><Expand /></el-icon>
        </el-button>
      </div>
    </header>

    <div class="mobile-menu" v-show="mobileMenuVisible">
      <el-menu
        :default-active="activeMenu"
        :router="true"
        @select="handleMenuSelect"
      >
        <el-menu-item index="/">首页</el-menu-item>
        <el-menu-item index="/company">企业健康</el-menu-item>
        <el-menu-item index="/leisure">悦享休闲</el-menu-item>
        <el-menu-item index="/paper">论文写作助手</el-menu-item>
        <el-menu-item index="/literature">文学作品评论</el-menu-item>
      </el-menu>
    </div>

    <main class="main">
      <aside class="sidebar" :class="{ 'is-collapse': isCollapse }">
        <div class="sidebar-header">
          <span v-show="!isCollapse">导航菜单</span>
        </div>
        <el-menu
          :default-active="activeMenu"
          :collapse="isCollapse"
          :router="true"
          class="sidebar-menu"
        >
          <el-menu-item index="/company/qa">
            <el-icon><ChatDotRound /></el-icon>
            <template #title>知识问答-增强检索</template>
          </el-menu-item>
          <el-menu-item index="/company/score">
            <el-icon><Document /></el-icon>
            <template #title>企业健康-指标评分</template>
          </el-menu-item>
          <el-menu-item index="/company/report">
              <el-icon><Document /></el-icon>
              <template #title>企业年报-智能研读</template>
            </el-menu-item>
        </el-menu>
      </aside>

      <div class="content-wrapper">
        <div class="content">
          <div class="page-card">
            <h1>文学作品评论</h1>
            <p>深入解读经典文学作品，分享阅读感悟</p>
            <div class="feature-grid">
              <div class="feature-item">
                <el-icon :size="48" color="#909399"><BookOpen /></el-icon>
                <h3>名著解读</h3>
                <p>经典文学作品深度解析</p>
              </div>
              <div class="feature-item">
                <el-icon :size="48" color="#E6A23C"><MessageSquare /></el-icon>
                <h3>书评分享</h3>
                <p>分享您的阅读心得</p>
              </div>
              <div class="feature-item">
                <el-icon :size="48" color="#409EFF"><BookMarked /></el-icon>
                <h3>书单推荐</h3>
                <p>精选书单推荐</p>
              </div>
              <div class="feature-item">
                <el-icon :size="48" color="#F56C6C"><PenTool /></el-icon>
                <h3>写作交流</h3>
                <p>文学创作交流社区</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const isCollapse = ref(false)
const mobileMenuVisible = ref(false)

const activeMenu = computed(() => route.path)

const isCompanyPage = computed(() => {
  return route.path.startsWith('/company')
})

const isLeisurePage = computed(() => {
  return route.path === '/leisure'
})

const isPaperPage = computed(() => {
  return route.path === '/paper'
})

const isLiteraturePage = computed(() => {
  return route.path === '/literature'
})

const toggleMobileMenu = () => {
  mobileMenuVisible.value = !mobileMenuVisible.value
}

const handleMenuSelect = () => {
  mobileMenuVisible.value = false
}

const handleResize = () => {
  if (window.innerWidth <= 768) {
    isCollapse.value = true
  }
}

onMounted(() => {
  handleResize()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style lang="scss" scoped>
.home-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100%;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 60px;
  padding: 0 20px;
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 0;
  z-index: 100;

  .header-left {
    display: flex;
    align-items: center;
  }

  .logo {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #409EFF;
    font-weight: 600;
    font-size: 20px;

    .logo-img {
      width: 32px;
      height: 32px;
      object-fit: contain;
    }

    .logo-text {
      white-space: nowrap;
    }
  }

  .header-right {
    display: flex;
    align-items: center;
  }

  .header-menu {
    border-bottom: none;

    @media (max-width: 768px) {
      display: none;
    }
  }

  .mobile-menu-btn {
    display: none;
    @media (max-width: 768px) {
      display: flex;
    }
  }
}

.mobile-menu {
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);

  :deep(.el-menu) {
    border-right: none;
  }
}

.main {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.sidebar {
  width: 200px;
  background-color: #fff;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  transition: width 0.3s;
  overflow: hidden;

  &.is-collapse {
    width: 64px;

    .sidebar-header {
      justify-content: center;
    }
  }

  @media (max-width: 768px) {
    width: 64px;

    .sidebar-header {
      justify-content: center;
    }
  }

  .sidebar-header {
    height: 48px;
    display: flex;
    align-items: center;
    padding: 0 16px;
    font-size: 14px;
    color: #909399;
    border-bottom: 1px solid #f0f0f0;
  }

  .sidebar-menu {
    border-right: none;
  }
}

.content-wrapper {
  flex: 1;
  overflow-y: auto;
  background-color: #f5f7fa;
}

.content {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 48px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);

  h1 {
    font-size: 28px;
    margin-bottom: 16px;
    color: #303133;
  }

  p {
    font-size: 16px;
    color: #909399;
    margin-bottom: 32px;
  }

  .feature-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
  }

  .feature-item {
    text-align: center;
    padding: 24px;
    background-color: #f9fafb;
    border-radius: 8px;

    h3 {
      font-size: 16px;
      margin: 16px 0 8px;
      color: #303133;
    }

    p {
      font-size: 14px;
      color: #909399;
      margin-bottom: 0;
    }
  }

  @media (max-width: 768px) {
    padding: 32px 20px;

    h1 {
      font-size: 24px;
    }

    p {
      font-size: 14px;
    }
  }
}
</style>