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
          <el-menu-item index="/">{{ t('home') }}</el-menu-item>
          <el-menu-item index="/company">{{ t('companyHealth') }}</el-menu-item>
          <el-menu-item index="/leisure">{{ t('leisure') }}</el-menu-item>
        </el-menu>
        <div class="lang-switch">
          <button 
            class="lang-btn" 
            :class="{ active: currentLang === 'zh' }"
            @click="currentLang = 'zh'"
          >中</button>
          <button 
            class="lang-btn" 
            :class="{ active: currentLang === 'en' }"
            @click="currentLang = 'en'"
          >EN</button>
        </div>
        <el-button class="mobile-menu-btn" @click="toggleMobileMenu" plain>
          <el-icon v-if="!mobileMenuVisible"><Fold /></el-icon>
          <el-icon v-else><Expand /></el-icon>
        </el-button>
      </div>
    </header>

    <div class="mobile-menu" :class="{ show: mobileMenuVisible }">
      <el-menu
        :default-active="activeMenu"
        :router="true"
        @select="handleMenuSelect"
      >
        <el-menu-item index="/">{{ t('home') }}</el-menu-item>
        <el-menu-item index="/company">{{ t('companyHealth') }}</el-menu-item>
        <el-menu-item index="/leisure">{{ t('leisure') }}</el-menu-item>
      </el-menu>
    </div>

    <main class="main">
      <div class="content-wrapper">
        <div class="content">
          <div class="welcome-card">
            <h1>{{ t('welcomeTitle') }}</h1>
            <p>{{ t('welcomeDesc') }}</p>
            <div class="action-buttons">
              <el-button type="primary" size="large" @click="$router.push('/company')">
                <el-icon><ChatDotRound /></el-icon>
                {{ t('startAsk') }}
              </el-button>
              <el-button size="large">
                <el-icon><Document /></el-icon>
                {{ t('browseKnowledge') }}
              </el-button>
            </div>
          </div>

          <div class="features">
            <el-row :gutter="20">
              <el-col :xs="24" :sm="12" :md="8">
                <div class="feature-card clickable" @click="$router.push('/company')">
                  <el-icon :size="48" color="#60a5fa"><ChatDotRound /></el-icon>
                  <h3>{{ t('smartQA') }}</h3>
                  <p>{{ t('smartQADesc') }}</p>
                </div>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8">
                <div class="feature-card">
                  <el-icon :size="48" color="#34d399"><Document /></el-icon>
                  <h3>{{ t('knowledgeManage') }}</h3>
                  <p>{{ t('knowledgeManageDesc') }}</p>
                </div>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8">
                <div class="feature-card">
                  <el-icon :size="48" color="#fbbf24"><Connection /></el-icon>
                  <h3>{{ t('fastResponse') }}</h3>
                  <p>{{ t('fastResponseDesc') }}</p>
                </div>
              </el-col>
            </el-row>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const mobileMenuVisible = ref(false)
const currentLang = ref('en')

const translations = {
  zh: {
    home: '首页',
    companyHealth: '企业健康',
    leisure: '悦享休闲',
    welcomeTitle: '欢迎使用Synhua AI',
    welcomeDesc: '基于先进的人工智能技术，为您提供便捷的问答服务',
    startAsk: '开始提问',
    browseKnowledge: '浏览知识库',
    smartQA: '智能问答',
    smartQADesc: '随时随地提出问题，获得精准答案',
    knowledgeManage: '知识管理',
    knowledgeManageDesc: '构建专属知识库，高效管理信息',
    fastResponse: '快速响应',
    fastResponseDesc: '毫秒级响应，提升工作效率'
  },
  en: {
    home: 'Home',
    companyHealth: 'Corporate Health',
    leisure: 'Leisure',
    welcomeTitle: 'Welcome to Synhua AI',
    welcomeDesc: 'Advanced AI technology providing convenient Q&A services',
    startAsk: 'Start Asking',
    browseKnowledge: 'Browse Knowledge',
    smartQA: 'Smart Q&A',
    smartQADesc: 'Ask questions anytime, get accurate answers',
    knowledgeManage: 'Knowledge Management',
    knowledgeManageDesc: 'Build your knowledge base, manage information efficiently',
    fastResponse: 'Fast Response',
    fastResponseDesc: 'Millisecond response, boost your productivity'
  }
}

const t = (key) => translations[currentLang.value][key]

const activeMenu = computed(() => route.path)

const toggleMobileMenu = () => {
  mobileMenuVisible.value = !mobileMenuVisible.value
}

const handleMenuSelect = () => {
  mobileMenuVisible.value = false
}
</script>

<style lang="scss" scoped>
.home-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100%;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 64px;
  padding: 0 24px;
  background: rgba(15, 23, 42, 0.8);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(59, 130, 246, 0.1);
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
    color: #60a5fa;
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

  .lang-switch {
    display: flex;
    gap: 4px;
    margin-right: 16px;

    .lang-btn {
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      border: 1px solid rgba(255, 255, 255, 0.3);
      color: rgba(255, 255, 255, 0.7);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s ease;
      border-radius: 4px;

      &:hover {
        background: rgba(255, 255, 255, 0.1);
        color: #fff;
      }

      &.active {
        background: linear-gradient(135deg, #3b82f6, #8b5cf6);
        border-color: transparent;
        color: #fff;
        box-shadow: 0 2px 8px rgba(59, 130, 246, 0.4);
      }
    }

    @media (max-width: 768px) {
      display: none;
    }
  }

  .header-menu {
    background: transparent;
    border-bottom: none;

    :deep(.el-menu-item) {
      color: rgba(226, 232, 240, 0.8);
      font-weight: 500;
      transition: all 0.3s ease;
      position: relative;

      &::after {
        content: '';
        position: absolute;
        bottom: -2px;
        left: 50%;
        transform: translateX(-50%) scaleX(0);
        width: 0;
        height: 2px;
        background: linear-gradient(90deg, #3b82f6, #8b5cf6);
        border-radius: 2px;
        transition: all 0.3s ease;
      }

      &:hover {
        color: #60a5fa;
        background: transparent;

        &::after {
          width: 60%;
        }
      }

      &.is-active {
        color: #60a5fa;
        background: transparent;

        &::after {
          width: 60%;
          transform: translateX(-50%) scaleX(1);
        }
      }
    }

    @media (max-width: 768px) {
      display: none;
    }
  }

  .mobile-menu-btn {
    display: none;
    background: rgba(59, 130, 246, 0.1);
    border: 1px solid rgba(59, 130, 246, 0.3);
    color: #60a5fa;

    &:hover {
      background: rgba(59, 130, 246, 0.2);
      border-color: rgba(59, 130, 246, 0.5);
    }

    @media (max-width: 768px) {
      display: flex;
    }
  }
}

.mobile-menu {
  position: fixed;
  right: 0;
  top: 64px;
  bottom: 0;
  width: 220px;
  background: rgba(15, 23, 42, 0.95);
  backdrop-filter: blur(20px);
  z-index: 999;
  transform: translateX(100%);
  transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);

  &.show {
    transform: translateX(0);
  }

  :deep(.el-menu) {
    background: transparent;
    border-right: none;
    height: 100%;

    .el-menu-item {
      color: rgba(226, 232, 240, 0.8);

      &:hover, &.is-active {
        color: #60a5fa;
        background: rgba(59, 130, 246, 0.1);
      }
    }
  }
}

.main {
  flex: 1;
  overflow: hidden;
}

.content-wrapper {
  height: 100%;
  overflow-y: auto;
  padding: 24px;
}

.content {
  max-width: 1200px;
  margin: 0 auto;
}

.welcome-card {
  background: linear-gradient(135deg, rgba(96, 165, 250, 0.2) 0%, rgba(139, 92, 246, 0.2) 100%);
  border: 1px solid rgba(96, 165, 250, 0.3);
  border-radius: 16px;
  padding: 48px;
  color: #e2e8f0;
  text-align: center;
  margin-bottom: 24px;
  backdrop-filter: blur(10px);

  h1 {
    font-size: 32px;
    margin-bottom: 16px;
    font-weight: 600;
    background: linear-gradient(135deg, #60a5fa 0%, #a78bfa 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  p {
    font-size: 16px;
    opacity: 0.8;
    margin-bottom: 32px;
    color: #cbd5e1;
  }

  .action-buttons {
    display: flex;
    justify-content: center;
    gap: 16px;
    flex-wrap: wrap;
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

.features {
  .feature-card {
    background: rgba(30, 41, 59, 0.6);
    border: 1px solid rgba(96, 165, 250, 0.1);
    border-radius: 12px;
    padding: 32px;
    text-align: center;
    margin-bottom: 20px;
    transition: transform 0.3s, border-color 0.3s;

    &:hover {
      transform: translateY(-4px);
      border-color: rgba(96, 165, 250, 0.3);
    }

    &.clickable {
      cursor: pointer;

      &:hover {
        transform: translateY(-6px);
        border-color: rgba(96, 165, 250, 0.5);
        box-shadow: 0 8px 24px rgba(59, 130, 246, 0.2);
      }

      &:active {
        transform: translateY(-2px);
      }
    }

    h3 {
      font-size: 18px;
      margin: 16px 0 8px;
      color: #e2e8f0;
    }

    p {
      font-size: 14px;
      color: #94a3b8;
    }
  }
}
</style>