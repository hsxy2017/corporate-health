<template>
  <div class="home-container" @click="handleOutsideClick">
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
          <el-menu-item index="/company">{{ currentLang === 'zh' ? '企业健康' : 'Corporate Health' }}</el-menu-item>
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
      </div>
    </header>

    <main class="main">
      <aside class="sidebar" :class="{ 'is-collapse': isCollapse }" @click.stop>
        <div class="sidebar-header">
          <span v-show="!isCollapse">{{ t('sidebarTitle') }}</span>
        </div>
        
        <el-menu
          :default-active="activeMenu"
          :collapse="isCollapse"
          :router="true"
          class="sidebar-menu"
        >
        </el-menu>
        
        <div v-show="!isCollapse" class="conversation-list">
          <div class="conversation-header">
            <el-icon :size="16" color="#60a5fa"><MessageSquare /></el-icon>
            <span>{{ t('conversationList') }}</span>
            <el-button size="mini" class="new-conv-btn" @click="newConversation">
              <el-icon :size="14"><Plus /></el-icon>
            </el-button>
          </div>
          <div class="conversation-items">
            <div 
              v-for="conv in conversations" 
              :key="conv.id" 
              class="conversation-item"
              :class="{ active: conversationId === conv.id }"
              @click="selectConversation(conv.id)"
            >
              <div class="conv-avatar">
                <el-icon :size="18"><User /></el-icon>
              </div>
              <div class="conv-content">
                <div class="conv-title">{{ conv.name || t('unnamedConversation') }}</div>
                <div class="conv-preview">{{ getPreview(conv) }}</div>
              </div>
              <div class="conv-time">{{ formatTime(conv.updated_at) }}</div>
            </div>
            <div v-if="conversations.length === 0" class="empty-conversation">
              <el-icon :size="24" color="#64748b"><MessageSquare /></el-icon>
              <span>{{ t('noConversation') }}</span>
            </div>
          </div>
        </div>
      </aside>
      
      <div class="sidebar-toggle-wrapper" :class="{ 'is-collapse': isCollapse }" @click.stop>
        <button class="toggle-btn" @click="toggleSidebar">
          <el-icon v-if="isCollapse" :size="18"><ArrowRight /></el-icon>
          <el-icon v-else :size="18"><ArrowLeft /></el-icon>
        </button>
      </div>

      <div class="content-wrapper">
        <div class="content">
          <div class="info-panel">
            <div class="info-card">
            <div class="info-row" v-if="showCompanyList">
              <div class="year-selector" v-if="showCompanyList">
                <span class="selector-label">{{ t('reportYear') }}</span>
                <el-select 
                  v-model="selectedYear" 
                  :placeholder="t('yearPlaceholder')"
                  class="year-select"
                  @change="handleYearChange"
                >
                  <el-option
                    v-for="year in availableYears"
                    :key="year"
                    :label="currentLang === 'zh' ? `${year}年` : year"
                    :value="year"
                  />
                </el-select>
              </div>
              <div class="company-selector" v-if="showCompanyList">
                <span class="selector-label">{{ t('listedCompany') }}</span>
                <el-select 
                  v-model="selectedCompany" 
                  :placeholder="t('companyPlaceholder')"
                  class="company-select"
                    filterable
                    @change="handleCompanySelect"
                  >
                    <el-option
                      v-for="company in companyList"
                      :key="company.code"
                      :label="`${company.code} ${company.name}`"
                      :value="company.code"
                    />
                  </el-select>
                </div>
              </div>
            </div>
          </div>

          <div class="annual-report-panel">
            <div class="report-header">
              <el-icon :size="20" color="#60a5fa"><Document /></el-icon>
              <span>{{ selectedCompany ? `${selectedYear}${t('annualReport')}（${selectedCompany}）` : t('noReportSelected') }}</span>
            </div>
            <div class="report-content" ref="reportContentRef">
              <div v-if="!selectedCompany" class="no-report-message">
                <img src="@/assets/images/pdf.png" alt="PDF" class="pdf-icon">
                <span>{{ t('noReportHint') }}</span>
              </div>
              <PdfViewer
                v-else
                :src="`/upload/${selectedYear}/${selectedCompany}.pdf`"
                :key="`${selectedCompany}-${selectedYear}`"
                :current-lang="currentLang"
                @loaded="onPdfLoaded"
              />
            </div>
          </div>
        </div>
      </div>
    </main>

    <footer class="footer">
      <span>{{ t('copyright') }}</span>
    </footer>

    <div class="floating-chat" @click.stop>
      <div v-if="isChatOpen" class="chat-window">
        <div class="chat-header">
          <span>{{ t('chatTitle') }}</span>
          <el-button type="text" @click="isChatOpen = false">
            <el-icon :size="18" color="#fff"><Close /></el-icon>
          </el-button>
        </div>
        <div class="chat-messages" ref="chatMessagesRef" @scroll="handleChatScroll">
          <div v-if="chatMessages.length === 0" class="chat-empty">
            {{ currentLang === 'zh' ? '您好！我是智能问答助手，请问有什么可以帮您？' : 'Hello! I am an AI assistant. How can I help you?' }}
          </div>
          <div v-for="(msg, index) in chatMessages" :key="index" :class="['message', msg.role]">
            <div class="message-content" v-html="renderMarkdown(msg.content)"></div>
          </div>
          <div v-if="isLoading" class="message assistant">
            <div class="message-content loading">
              <span class="loading-dot"></span>
              <span class="loading-dot"></span>
              <span class="loading-dot"></span>
            </div>
          </div>
        </div>
        <div class="chat-input-area">
          <div class="input-wrapper">
            <textarea
              ref="chatInputRef"
              v-model="inputMessage"
              :placeholder="t('askPlaceholder')"
              @keydown="handleInputKeydown"
              :disabled="isLoading"
              class="chat-textarea"
            />
            <div class="input-actions">
              <span class="input-tip">{{ currentLang === 'zh' ? 'Enter 发送 | Ctrl + Enter 换行' : 'Enter to send | Ctrl + Enter for newline' }}</span>
              <button
                class="send-btn"
                @click="sendChatMessage"
                :disabled="isLoading || !inputMessage.trim()"
                :title="t('sendBtn')"
              >
                <el-icon :size="16" color="#fff"><Position /></el-icon>
              </button>
            </div>
          </div>
        </div>
      </div>
      <button v-else class="chat-toggle-btn" @click="isChatOpen = true">
        <span class="ai-text">AI</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { companiesByYear } from '@/data/companies'
import { marked } from 'marked'
import { ElMessage } from 'element-plus'
import PdfViewer from '@/components/PdfViewer.vue'

const route = useRoute()
const isCollapse = ref(false)
const infoTitle = ref('企业健康概览')
const infoContent = ref('')
const showCompanyList = ref(false)
const selectedCompany = ref('')
const companyList = ref([...companiesByYear[2023]])
const isChatOpen = ref(false)
const chatMessages = ref([])
const inputMessage = ref('')
const isLoading = ref(false)
const chatMessagesRef = ref(null)
const chatInputRef = ref(null)

// 语言切换
const currentLang = ref('en')

const translations = {
  zh: {
    yearPlaceholder: '选择年份',
    companyPlaceholder: '输入股票代码或公司名称',
    askPlaceholder: '请输入您的问题...',
    infoTitle: '企业健康概览',
    chatTitle: '企业健康评估与诊断',
    sendBtn: '发送',
    loading: '加载中...',
    sidebarTitle: '企业健康',
    conversationList: '会话列表',
    unnamedConversation: '未命名会话',
    noConversation: '暂无会话',
    annualReport: '年度报告',
    companyAnnualReport: '上市公司年报',
    reportYear: '报告年份:',
    listedCompany: '上市公司:',
    copyright: '@2026 Shenhua AI Vision Institute V2.0',
    noReportSelected: '未选择年报',
    noReportHint: '请选择一家上市公司查看其年度报告PDF'
  },
  en: {
    yearPlaceholder: 'Select Year',
    companyPlaceholder: 'Stock code or company name',
    askPlaceholder: 'Ask a question...',
    infoTitle: 'Corporate Health Overview',
    chatTitle: 'CH Al',
    sendBtn: 'Send',
    loading: 'Loading...',
    sidebarTitle: 'Corporate Health',
    conversationList: 'Conversation List',
    unnamedConversation: 'Unnamed',
    noConversation: 'No conversations',
    annualReport: ' Annual Report',
    companyAnnualReport: 'Listed Company Annual Reports',
    reportYear: 'Report Year:',
    listedCompany: 'Company:',
    copyright: '@2026 Shenhua AI Vision Institute V2.0',
    noReportSelected: 'No annual report',
    noReportHint: 'Select a listed Company to view its annual report PDF'
  }
}

const t = (key) => translations[currentLang.value][key]

// 监听语言切换，更新 infoTitle 和 infoContent
watch(currentLang, (newLang) => {
  infoTitle.value = translations[newLang].infoTitle
  if (showCompanyList.value) {
    infoContent.value = translations[newLang].companyAnnualReport
  }
})

const conversationId = ref('')
const conversations = ref([])
const firstMessageId = ref(null)
const isLoadingMessages = ref(false)

const reportContentRef = ref(null)
const selectedYear = ref(2023)
const availableYears = [2023, 2024, 2025]

const onPdfLoaded = () => {
}

const activeMenu = computed(() => {
  return '/company'
})

const toggleSidebar = () => {
  isCollapse.value = !isCollapse.value
}

const handleOutsideClick = () => {
  if (window.innerWidth <= 768 && !isCollapse.value) {
    isCollapse.value = true
  }
  if (isChatOpen.value) {
    isChatOpen.value = false
  }
}

const handleResize = () => {
  if (window.innerWidth <= 768) {
    isCollapse.value = true
  }
}

const handleYearChange = (year) => {
  companyList.value = [...companiesByYear[year]]
  selectedCompany.value = ''
}

const handleCompanySelect = (code) => {
  selectedCompany.value = code
  const company = companyList.value.find(c => c.code === code)
  if (company) {
    inputMessage.value = company.code + '：'
  }
}



const fetchConversations = async () => {
  try {
    const response = await fetch('/api/v1/conversations?user=' + encodeURIComponent(getUserId()) + '&last_id=&limit=20', {
      method: 'GET'
    })
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const data = await response.json()
    conversations.value = data.data || []
  } catch (error) {
    console.error('获取会话列表失败:', error)
  }
}

const selectConversation = async (convId) => {
  conversationId.value = convId
  chatMessages.value = []
  isChatOpen.value = true
  await fetchMessages(convId)
}

const newConversation = () => {
  conversationId.value = ''
  chatMessages.value = []
  firstMessageId.value = null
  isChatOpen.value = true
}

const fetchMessages = async (convId, firstId = null) => {
  if (isLoadingMessages.value) return
  
  isLoadingMessages.value = true
  try {
    const params = new URLSearchParams({
      user: getUserId(),
      conversation_id: convId,
      limit: 20
    })
    if (firstId) {
      params.set('first_id', firstId)
    }
    
    const response = await fetch('/api/v1/messages?' + params.toString(), {
      method: 'GET'
    })
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const data = await response.json()
    const messages = data.data || []
    
    const formattedMessages = []
    messages.forEach(msg => {
      if (msg.query) {
        formattedMessages.push({
          id: msg.id + '_user',
          role: 'user',
          content: msg.query
        })
      }
      if (msg.answer) {
        formattedMessages.push({
          id: msg.id + '_assistant',
          role: 'assistant',
          content: msg.answer
        })
      }
    })
    
    if (formattedMessages.length > 0) {
      if (!firstId) {
        firstMessageId.value = messages[0]?.id
        chatMessages.value = formattedMessages
      } else {
        const newFirstId = messages[0]?.id
        if (newFirstId && newFirstId !== firstMessageId.value) {
          firstMessageId.value = newFirstId
          chatMessages.value = [...formattedMessages, ...chatMessages.value]
        }
      }
    }
    
    nextTick(() => {
      if (!firstId) {
        scrollToBottom()
      }
    })
  } catch (error) {
    console.error('获取历史消息失败:', error)
  } finally {
    isLoadingMessages.value = false
  }
}

const handleChatScroll = async () => {
  if (!chatMessagesRef.value) return
  
  const scrollTop = chatMessagesRef.value.scrollTop
  if (scrollTop === 0 && chatMessages.value.length > 0 && !isLoadingMessages.value && firstMessageId.value) {
    await fetchMessages(conversationId.value, firstMessageId.value)
  }
}

const formatTime = (timestamp) => {
  if (!timestamp) return ''
  
  const date = new Date(timestamp * 1000)
  const now = new Date()
  const diff = now - date
  
  if (diff < 60000) {
    return '刚刚'
  } else if (diff < 3600000) {
    return Math.floor(diff / 60000) + '分钟前'
  } else if (diff < 86400000) {
    return Math.floor(diff / 3600000) + '小时前'
  } else {
    return date.toLocaleDateString('zh-CN')
  }
}

const getPreview = (conv) => {
  if (conv.introduction) {
    return conv.introduction
  }
  if (conv.inputs && typeof conv.inputs === 'object') {
    const values = Object.values(conv.inputs).filter(v => typeof v === 'string')
    if (values.length > 0) {
      return values[0].substring(0, 30) + (values[0].length > 30 ? '...' : '')
    }
  }
  return '暂无消息'
}

watch(() => route.path, (newPath) => {
  if (newPath.startsWith('/company')) {
    infoTitle.value = '企业健康概览'
    infoContent.value = '您想了解哪个公司'
    showCompanyList.value = true
    selectedCompany.value = ''
  }
})

const renderMarkdown = (text) => {
  if (!text) return ''
  return marked(text)
}

const scrollToBottom = async () => {
  await nextTick()
  if (chatMessagesRef.value) {
    chatMessagesRef.value.scrollTop = chatMessagesRef.value.scrollHeight
  }
}

const focusInput = async () => {
  await nextTick()
  if (chatInputRef.value) {
    chatInputRef.value.focus()
  }
}

const getCookie = (name) => {
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop().split(';').shift()
}

const setCookie = (name, value, days = 365) => {
  const date = new Date()
  date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000))
  const expires = `expires=${date.toUTCString()}`
  document.cookie = `${name}=${value}; ${expires}; path=/`
}

const getUserId = () => {
  let userId = localStorage.getItem('user')
  if (!userId) {
    userId = getCookie('user')
  }
  if (!userId) {
    userId = 'user' + Date.now()
    localStorage.setItem('user', userId)
    setCookie('user', userId)
  }
  return userId
}

const handleInputKeydown = (e) => {
  if (e.key === 'Enter' && !e.ctrlKey && !e.shiftKey) {
    e.preventDefault()
    sendChatMessage()
  }
}

const sendChatMessage = async () => {
  if (!inputMessage.value.trim() || isLoading.value) return
  
  chatMessages.value.push({ role: 'user', content: inputMessage.value })
  
  const userMessage = inputMessage.value
  inputMessage.value = ''
  
  nextTick(() => {
    scrollToBottom()
  })
  
  isLoading.value = true
  
  try {
    await sendStreamingMessage(userMessage)
  } catch (streamingError) {
    console.warn('流式请求失败，尝试非流式请求:', streamingError)
    try {
      await sendNonStreamingMessage(userMessage)
    } catch (nonStreamingError) {
      console.error('非流式请求也失败:', nonStreamingError)
      throw nonStreamingError
    }
  } finally {
    isLoading.value = false
    nextTick(() => {
      scrollToBottom()
    })
    await fetchConversations()
    focusInput()
  }
}

const sendStreamingMessage = async (userMessage) => {
  const abortController = new AbortController()
  const timeoutId = setTimeout(() => abortController.abort(), 30000)
  
  const response = await fetch('/api/v1/chat-messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      inputs: {},
      query: userMessage,
      response_mode: 'streaming',
      conversation_id: conversationId.value,
      user: getUserId(),
      files: []
    }),
    signal: abortController.signal
  })
  
  clearTimeout(timeoutId)
  
  if (!response.ok) {
    const errorText = await response.text()
    console.error('API错误响应:', errorText)
    throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`)
  }
  
  if (!response.body) {
    throw new Error('响应体为空')
  }
  
  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let botMessage = ''
  let botMessageIndex = -1
  
  while (true) {
    const { done, value } = await reader.read()
    
    if (done) {
      break
    }
    
    const chunk = decoder.decode(value, { stream: true })
    console.log('接收到的数据块:', chunk)
    
    const lines = chunk.split('\n').filter(line => line.trim())
    
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const dataStr = line.substring(6).trim()
        if (dataStr === '[DONE]') {
          break
        }
        try {
          const data = JSON.parse(dataStr)
          if (data.answer !== undefined) {
            botMessage += data.answer
            if (botMessageIndex === -1) {
              botMessageIndex = chatMessages.value.push({
                role: 'assistant',
                content: ''
              }) - 1
            }
            chatMessages.value[botMessageIndex].content = botMessage
            nextTick(() => {
              scrollToBottom()
            })
          } else if (data.content !== undefined) {
            botMessage += data.content
            if (botMessageIndex === -1) {
              botMessageIndex = chatMessages.value.push({
                role: 'assistant',
                content: ''
              }) - 1
            }
            chatMessages.value[botMessageIndex].content = botMessage
            nextTick(() => {
              scrollToBottom()
            })
          }
          if (data.conversation_id) {
            conversationId.value = data.conversation_id
          }
        } catch (e) {
          console.error('解析JSON失败，忽略该数据块:', e)
        }
      }
    }
  }
  
  if (botMessageIndex === -1) {
    throw new Error('未接收到有效的响应数据')
  }
}

const sendNonStreamingMessage = async (userMessage) => {
  const abortController = new AbortController()
  const timeoutId = setTimeout(() => abortController.abort(), 30000)
  
  const response = await fetch('/api/v1/chat-messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      inputs: {},
      query: userMessage,
      response_mode: 'blocking',
      conversation_id: conversationId.value,
      user: getUserId(),
      files: []
    }),
    signal: abortController.signal
  })
  
  clearTimeout(timeoutId)
  
  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`)
  }
  
  const data = await response.json()
  
  console.log('非流式响应数据:', data)
  
  if (data.event === 'message' && data.answer !== undefined) {
    chatMessages.value.push({
      role: 'assistant',
      content: data.answer
    })
    if (data.conversation_id) {
      conversationId.value = data.conversation_id
    }
    if (data.task_id) {
      console.log('任务ID:', data.task_id)
    }
  } else if (data.content) {
    chatMessages.value.push({
      role: 'assistant',
      content: data.content
    })
    if (data.conversation_id) {
      conversationId.value = data.conversation_id
    }
  } else {
    throw new Error('响应数据格式不正确，缺少answer或content字段')
  }
}

onMounted(() => {
  handleResize()
  window.addEventListener('resize', handleResize)
  if (route.path.startsWith('/company')) {
    infoTitle.value = t('infoTitle')
    infoContent.value = t('companyAnnualReport')
    showCompanyList.value = true
  }
  fetchConversations()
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
  background: linear-gradient(135deg, #0a0a1a 0%, #1a1a2e 50%, #0f1525 100%);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: 
      radial-gradient(circle at 15% 15%, rgba(59, 130, 246, 0.12) 0%, transparent 45%),
      radial-gradient(circle at 85% 85%, rgba(139, 92, 246, 0.1) 0%, transparent 45%),
      radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.05) 0%, transparent 60%);
    pointer-events: none;
    z-index: 0;
  }
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 64px;
  padding: 0 32px;
  background: rgba(15, 23, 42, 0.85);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(59, 130, 246, 0.15);
  position: relative;
  z-index: 100;

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(90deg, 
      transparent, 
      rgba(59, 130, 246, 0.4) 20%, 
      rgba(139, 92, 246, 0.3) 50%, 
      rgba(59, 130, 246, 0.4) 80%, 
      transparent
    );
  }

  .header-left {
    display: flex;
    align-items: center;
  }

  .logo {
    display: flex;
    align-items: center;
    gap: 12px;

    .logo-img {
      width: 36px;
      height: 36px;
      object-fit: contain;
      filter: drop-shadow(0 0 10px rgba(59, 130, 246, 0.5));
    }

    .logo-text {
      font-size: 22px;
      font-weight: 700;
      background: linear-gradient(135deg, #60a5fa, #a78bfa);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      text-shadow: 0 0 30px rgba(96, 165, 250, 0.3);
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
        color: #2f80ed;
        background: transparent;

        &::after {
          width: 60%;
        }
      }

      &.is-active {
        color: #2f80ed;
        background: transparent;

        &::after {
          width: 80%;
          background: linear-gradient(90deg, #3b82f6, #a78bfa);
          box-shadow: 0 0 12px rgba(59, 130, 246, 0.5);
        }
      }
    }

    @media (max-width: 768px) {
      display: none;
    }
  }

  .mobile-menu-btn {
    background: rgba(59, 130, 246, 0.1);
    border: 1px solid rgba(59, 130, 246, 0.3);
    color: #60a5fa;

    &:hover {
      background: rgba(59, 130, 246, 0.2);
      border-color: rgba(59, 130, 246, 0.5);
    }

    @media (min-width: 769px) {
      display: none;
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
  display: flex;
  flex: 1;
  overflow: hidden;
  position: relative;
  z-index: 1;
}

.footer {
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 0.8);
  border-top: 1px solid rgba(59, 130, 246, 0.1);
  color: rgba(148, 163, 184, 0.7);
  font-size: 12px;
  position: relative;
  z-index: 1;
}

.sidebar {
  width: 220px;
  height: 100%;
  background: rgba(15, 23, 42, 0.6);
  backdrop-filter: blur(10px);
  border-right: 1px solid rgba(59, 130, 246, 0.1);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
  position: relative;

  &.is-collapse {
    width: 0;
  }

  .sidebar-header {
    display: flex;
    align-items: center;
    padding: 20px 2px 20px 4px;
    border-bottom: 1px solid rgba(59, 130, 246, 0.1);
    position: relative;

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 20%;
      right: 20%;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.3), transparent);
    }

    .toggle-btn {
      background: rgba(59, 130, 246, 0.05);
      border: 1px solid rgba(59, 130, 246, 0.1);
      cursor: pointer;
      padding: 6px;
      margin-right: 12px;
      color: #64748b;
      border-radius: 8px;
      transition: all 0.3s ease;

      &:hover {
        background: rgba(59, 130, 246, 0.15);
        border-color: rgba(59, 130, 246, 0.3);
        box-shadow: 0 0 15px rgba(59, 130, 246, 0.15);
        color: #94a3b8;
      }
    }

    .sidebar-toggle-wrapper {
      position: fixed;
      top: 50%;
      left: 220px;
      transform: translateY(-50%);
      z-index: 100;
      transition: left 0.4s cubic-bezier(0.4, 0, 0.2, 1);

      &.is-collapse {
        left: 0;
      }

      .toggle-btn {
        margin-right: 0;
        width: 32px;
        height: 56px;
        border-radius: 0 8px 8px 0;
        border-left: none;
        padding: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
      }
    }

    span {
      font-weight: 600;
      color: #e2e8f0;
      font-size: 15px;
      white-space: nowrap;
    }
  }

  .sidebar-menu {
    flex: 1;
    border-right: none;
    background: transparent;

    :deep(.el-menu-item) {
      color: rgba(226, 232, 240, 0.7);
      transition: all 0.3s ease;

      &:hover {
        color: #60a5fa;
        background: rgba(59, 130, 246, 0.08);
      }

      &.is-active {
        color: #60a5fa;
        background: linear-gradient(90deg, rgba(59, 130, 246, 0.15), rgba(139, 92, 246, 0.1));
        border-right: 3px solid #3b82f6;
      }
    }
  }

  .conversation-list {
    border-top: 1px solid rgba(59, 130, 246, 0.1);
    padding: 12px 0;

    .conversation-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 0 16px 12px;
      font-size: 13px;
      color: rgba(226, 232, 240, 0.6);
      font-weight: 500;
    }

    .new-conv-btn {
      padding: 4px 8px;
      background: rgba(96, 165, 250, 0.2);
      border: 1px solid rgba(96, 165, 250, 0.3);
      color: #60a5fa;
      border-radius: 4px;

      &:hover {
        background: rgba(96, 165, 250, 0.3);
        border-color: rgba(96, 165, 250, 0.5);
      }
    }

    .conversation-items {
      max-height: 300px;
      overflow-y: auto;

      &::-webkit-scrollbar {
        width: 4px;
      }

      &::-webkit-scrollbar-track {
        background: transparent;
      }

      &::-webkit-scrollbar-thumb {
        background: rgba(59, 130, 246, 0.3);
        border-radius: 2px;
      }
    }

    .conversation-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        background: rgba(59, 130, 246, 0.08);
      }

      &.active {
        background: rgba(59, 130, 246, 0.12);

        .conv-title {
          color: #60a5fa;
        }
      }

      .conv-avatar {
        width: 32px;
        height: 32px;
        border-radius: 8px;
        background: rgba(59, 130, 246, 0.15);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #60a5fa;
        flex-shrink: 0;
      }

      .conv-content {
        flex: 1;
        min-width: 0;
        overflow: hidden;

        .conv-title {
          font-size: 13px;
          color: #e2e8f0;
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .conv-preview {
          font-size: 12px;
          color: rgba(226, 232, 240, 0.5);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-top: 2px;
        }
      }

      .conv-time {
        font-size: 11px;
        color: rgba(226, 232, 240, 0.4);
        flex-shrink: 0;
      }
    }

    .empty-conversation {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 30px 16px;
      gap: 8px;
      color: rgba(226, 232, 240, 0.4);
      font-size: 13px;
    }
  }
}

.content-wrapper {
  flex: 1;
  overflow: auto;

  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  &::-webkit-scrollbar-track {
    background: rgba(15, 23, 42, 0.3);
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: linear-gradient(180deg, rgba(59, 130, 246, 0.4), rgba(139, 92, 246, 0.4));
    border-radius: 4px;

    &:hover {
      background: linear-gradient(180deg, rgba(59, 130, 246, 0.6), rgba(139, 92, 246, 0.6));
    }
  }
}

.content {
  padding: 32px 15px;
}

.info-panel {
  background: linear-gradient(145deg, rgba(30, 41, 59, 0.7), rgba(15, 23, 42, 0.8));
  backdrop-filter: blur(20px);
  border-radius: 20px;
  border: 1px solid rgba(59, 130, 246, 0.12);
  box-shadow: 
    0 0 40px rgba(59, 130, 246, 0.08),
    0 20px 50px rgba(0, 0, 0, 0.3);
  animation: panelGlow 4s ease-in-out infinite alternate;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(59, 130, 246, 0.03) 0%, transparent 50%);
    animation: rotateGlow 15s linear infinite;
  }
}

@keyframes panelGlow {
  0% {
    box-shadow: 0 0 40px rgba(59, 130, 246, 0.08), 0 20px 50px rgba(0, 0, 0, 0.3);
  }
  100% {
    box-shadow: 0 0 60px rgba(59, 130, 246, 0.12), 0 20px 50px rgba(0, 0, 0, 0.3);
  }
}

@keyframes rotateGlow {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.info-card {
  padding: 28px 32px;
  position: relative;
  z-index: 1;
}

.info-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;

  span {
    font-size: 18px;
    font-weight: 600;
    color: #e2e8f0;
  }
}

.info-row {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}

.info-content {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 15px;
  color: rgba(226, 232, 240, 0.85);
  line-height: 1.6;

  .el-icon {
    color: #60a5fa;
    filter: drop-shadow(0 0 8px rgba(59, 130, 246, 0.5));
  }
}

.year-selector {
  min-width: 160px;
  max-width: 200px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.selector-label {
  color: #94a3b8;
  font-size: 13px;
  white-space: nowrap;
  width: 72px;
  text-align: right;
  flex-shrink: 0;
}

.year-select {
  width: 100%;

  :deep(.el-input__wrapper) {
    background: rgba(15, 23, 42, 0.8);
    border: 1px solid rgba(59, 130, 246, 0.2);
    box-shadow: none;
    border-radius: 12px;
    padding: 4px 16px;
    transition: all 0.3s ease;

    &:hover, &:focus {
      border-color: rgba(59, 130, 246, 0.5);
      box-shadow: 0 0 20px rgba(59, 130, 246, 0.15);
    }
  }

  :deep(.el-input__inner) {
    color: #e2e8f0;
    font-size: 14px;

    &::placeholder {
      color: rgba(148, 163, 184, 0.5);
    }
  }
}

.company-selector {
  flex: 1;
  min-width: 320px;
  max-width: 460px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.company-select {
  width: 100%;

  :deep(.el-input__wrapper) {
    background: rgba(15, 23, 42, 0.8);
    border: 1px solid rgba(59, 130, 246, 0.2);
    box-shadow: none;
    border-radius: 12px;
    padding: 4px 16px;
    transition: all 0.3s ease;

    &:hover, &:focus {
      border-color: rgba(59, 130, 246, 0.5);
      box-shadow: 0 0 20px rgba(59, 130, 246, 0.15);
    }
  }

  :deep(.el-input__inner) {
    color: #e2e8f0;
    font-size: 14px;

    &::placeholder {
      color: rgba(148, 163, 184, 0.5);
    }
  }

  :deep(.el-input__prefix) {
    color: rgba(148, 163, 184, 0.6);
  }
}

.annual-report-panel {
  margin-top: 28px;
  background: linear-gradient(145deg, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.9));
  backdrop-filter: blur(20px);
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid rgba(59, 130, 246, 0.15);
  box-shadow: 
    0 0 50px rgba(59, 130, 246, 0.1),
    0 25px 60px rgba(0, 0, 0, 0.35);
  animation: panelSlideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1);

  .report-header {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 6px 28px;
    background: linear-gradient(135deg, rgba(59, 130, 246, 0.12), rgba(139, 92, 246, 0.08));
    border-bottom: 1px solid rgba(59, 130, 246, 0.1);
    font-size: 16px;
    font-weight: 600;
    color: #e2e8f0;
    position: relative;

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 40%;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.4), transparent);
    }

    > .el-icon {
      color: #60a5fa;
      filter: drop-shadow(0 0 10px rgba(59, 130, 246, 0.6));
    }

    > span {
      flex-shrink: 0;
    }

    .year-link {
      color: #94a3b8;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      padding: 4px 10px;
      border-radius: 4px;
      transition: all 0.3s ease;
      cursor: pointer;

      &:hover {
        color: #60a5fa;
        background: rgba(59, 130, 246, 0.15);
      }

      &.active {
        color: #60a5fa;
        background: rgba(59, 130, 246, 0.25);
        font-weight: 600;
      }

      &:not(:last-child)::after {
        content: '/';
        margin-left: 10px;
        color: #475569;
      }
    }

    .toolbar-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-left: auto;
      flex-wrap: wrap;

      .el-button-group {
        display: flex;
      }

      .el-button {
        background: rgba(59, 130, 246, 0.1);
        border: 1px solid rgba(59, 130, 246, 0.25);
        color: #60a5fa;
        padding: 6px 10px;
        transition: all 0.3s ease;

        &:hover:not(:disabled) {
          background: rgba(59, 130, 246, 0.2);
          border-color: rgba(59, 130, 246, 0.5);
          box-shadow: 0 0 12px rgba(59, 130, 246, 0.25);
        }

        &:disabled {
          opacity: 0.4;
          background: rgba(59, 130, 246, 0.05);
        }

        .el-icon {
          color: #60a5fa;
          filter: none;
        }
      }

      .page-display,
      .zoom-display {
        min-width: 70px;
        color: #e2e8f0;
        font-size: 13px;
        font-weight: 500;
        background: rgba(15, 23, 42, 0.6);
        border: 1px solid rgba(59, 130, 246, 0.2);
      }
    }
  }

  .report-content {
    padding: 0;
    height: calc(100vh - 200px);
    background: rgba(15, 23, 42, 0.4);
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .no-report-message {
    color: rgba(148, 163, 184, 0.6);
    font-size: 16px;
    text-align: center;
    padding: 40px;
    background: rgba(30, 41, 59, 0.3);
    border-radius: 16px;
    border: 1px dashed rgba(59, 130, 246, 0.2);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;

    .pdf-icon {
      width: 64px;
      height: 64px;
      opacity: 0.6;
    }
  }

  .pdf-viewer-container {
    width: 100%;
    min-height: 600px;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    background: rgba(30, 41, 59, 0.3);
    border-radius: 16px;
    overflow: auto;
    position: relative;

    .pdf-canvas {
      display: block;
      margin: 0 auto;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    }

    .pdf-loading {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      color: #60a5fa;

      .el-icon {
        animation: rotate 1s linear infinite;
      }

      span {
        font-size: 14px;
      }
    }
  }

  @keyframes rotate {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
}

@keyframes panelSlideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translate(-50%, -40%) !important;
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) !important;
  }
}

.floating-chat {
  position: fixed;
  bottom: 28px;
  right: 28px;
  z-index: 1000;

  .chat-window {
    width: 390px;
    height: 540px;
    background: linear-gradient(145deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.98));
    backdrop-filter: blur(30px);
    border-radius: 20px;
    box-shadow: 
      0 0 60px rgba(59, 130, 246, 0.2),
      0 25px 80px rgba(0, 0, 0, 0.5);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    animation: chatSlideIn 0.5s cubic-bezier(0.16, 1, 0.3, 1);
    border: 1px solid rgba(59, 130, 246, 0.2);
  }

  .chat-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 4px 24px;
    background: linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(139, 92, 246, 0.15));
    border-bottom: 1px solid rgba(59, 130, 246, 0.15);
    color: #e2e8f0;
    font-size: 16px;
    font-weight: 600;
    position: relative;

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 20%;
      right: 20%;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.4), transparent);
    }

    .el-button {
      background: rgba(59, 130, 246, 0.15);
      border: none;
      border-radius: 8px;
      transition: all 0.3s ease;

      &:hover {
        background: rgba(239, 68, 68, 0.3);
      }
    }
  }

  .chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    background: transparent;

    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-track {
      background: rgba(15, 23, 42, 0.3);
      border-radius: 3px;
    }

    &::-webkit-scrollbar-thumb {
      background: rgba(59, 130, 246, 0.3);
      border-radius: 3px;

      &:hover {
        background: rgba(59, 130, 246, 0.5);
      }
    }

    .chat-empty {
      text-align: center;
      color: rgba(148, 163, 184, 0.8);
      padding: 50px 20px;
      font-size: 14px;
      line-height: 1.8;
    }

    .message {
      margin-bottom: 14px;
      display: flex;
      animation: messageSlide 0.3s ease;

      &.user {
        justify-content: flex-end;

        .message-content {
          background: linear-gradient(135deg, #3b82f6, #6366f1);
          color: #fff;
          border-radius: 20px 20px 6px 20px;
          max-width: 80%;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
        }
      }

      &.assistant {
        justify-content: flex-start;

        .message-content {
          background: rgba(30, 41, 59, 0.8);
          color: #e2e8f0;
          border-radius: 20px 20px 20px 6px;
          max-width: 80%;
          border: 1px solid rgba(59, 130, 246, 0.1);
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);

          &.loading {
            display: flex;
            align-items: center;
            gap: 5px;
            padding: 14px 20px;
          }
        }
      }

      .message-content {
        padding: 12px 18px;
        font-size: 14px;
        line-height: 1.7;
        word-break: break-word;

        :deep(p) {
          margin: 0 0 10px 0;

          &:last-child {
            margin-bottom: 0;
          }
        }

        :deep(code) {
          background: rgba(59, 130, 246, 0.15);
          padding: 3px 8px;
          border-radius: 6px;
          font-size: 13px;
          color: #a5f3fc;
        }

        :deep(pre) {
          background: rgba(15, 23, 42, 0.8);
          padding: 14px;
          border-radius: 10px;
          overflow-x: auto;
          border: 1px solid rgba(59, 130, 246, 0.1);

          code {
            background: none;
            padding: 0;
            color: #e2e8f0;
          }
        }
      }
    }

    .loading-dot {
      width: 8px;
      height: 8px;
      background: linear-gradient(135deg, #3b82f6, #8b5cf6);
      border-radius: 50%;
      animation: bounce 1.4s infinite ease-in-out both;
      box-shadow: 0 0 10px rgba(59, 130, 246, 0.5);

      &:nth-child(1) {
        animation-delay: -0.32s;
      }

      &:nth-child(2) {
        animation-delay: -0.16s;
      }
    }
  }

  .chat-input-area {
    padding: 12px 15px;
    border-top: 1px solid rgba(59, 130, 246, 0.1);
    background: rgba(15, 23, 42, 0.5);

    .input-wrapper {
      display: flex;
      flex-direction: column;
      background: rgba(30, 41, 59, 0.8);
      border: 1px solid rgba(59, 130, 246, 0.2);
      border-radius: 16px;
      overflow: hidden;
      transition: all 0.3s ease;

      &:focus-within {
        border-color: rgba(59, 130, 246, 0.5);
        box-shadow: 0 0 20px rgba(59, 130, 246, 0.15);
      }
    }

    .chat-textarea {
      flex: 1;
      width: 100%;
      min-height: 60px;
      max-height: 200px;
      padding: 12px 16px;
      background: transparent;
      border: none;
      outline: none;
      resize: none;
      color: #e2e8f0;
      font-size: 14px;
      line-height: 1.5;

      &::placeholder {
        color: rgba(148, 163, 184, 0.4);
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }

    .input-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 16px;
      border-top: 1px solid rgba(59, 130, 246, 0.1);
      background: rgba(15, 23, 42, 0.5);
    }

    .input-tip {
      font-size: 12px;
      color: rgba(148, 163, 184, 0.5);
    }

    .send-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 4px 10px;
      background: linear-gradient(135deg, #3b82f6, #6366f1);
      border: none;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 2px 10px rgba(59, 130, 246, 0.3);
      color: #fff;
      font-size: 14px;

      &:hover:not(:disabled) {
        transform: translateY(-1px);
        box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }
  }

  .chat-toggle-btn {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: linear-gradient(135deg, #3b82f6, #8b5cf6);
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 
      0 0 30px rgba(59, 130, 246, 0.4),
      0 8px 25px rgba(0, 0, 0, 0.3);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    animation: pulse 1.5s ease-in-out infinite, bounce 2s ease-in-out infinite;

    .ai-text {
      color: #fff;
      font-size: 18px;
      font-weight: 700;
      letter-spacing: -1px;
    }

    &:hover {
      transform: scale(1.15) rotate(5deg);
      box-shadow: 
        0 0 50px rgba(59, 130, 246, 0.6),
        0 0 80px rgba(139, 92, 246, 0.4),
        0 12px 35px rgba(0, 0, 0, 0.4);
      animation: none;
      
      .el-icon {
        animation: none;
        transform: scale(1.2);
      }
    }

    &:active {
      transform: scale(0.95);
    }
  }
}

@keyframes chatSlideIn {
  from {
    opacity: 0;
    transform: translateY(30px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes messageSlide {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes bounce {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}

@keyframes pulse {
  0%, 100% {
    box-shadow: 
      0 0 30px rgba(59, 130, 246, 0.4),
      0 0 20px rgba(139, 92, 246, 0.2),
      0 8px 25px rgba(0, 0, 0, 0.3);
  }
  50% {
    box-shadow: 
      0 0 50px rgba(59, 130, 246, 0.6),
      0 0 40px rgba(139, 92, 246, 0.4),
      0 8px 25px rgba(0, 0, 0, 0.3);
  }
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-8px);
  }
}

@keyframes rotateIcon {
  0%, 100% {
    transform: rotate(0deg);
  }
  25% {
    transform: rotate(-10deg);
  }
  75% {
    transform: rotate(10deg);
  }
}

@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 64px;
    bottom: 0;
    z-index: 99;
    transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);

    &.is-collapse {
      width: 0;
    }
  }

  .sidebar-toggle-wrapper {
    z-index: 100;

    .toggle-btn {
      touch-action: manipulation;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }
  }

  .content-wrapper {
    width: 100%;
  }

  .content {
    padding: 20px 2px;
  }

  .info-card {
    padding: 16px 20px;
  }

  .info-header {
    margin-bottom: 12px;

    span {
      font-size: 16px;
    }
  }

  .info-row {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .year-selector,
  .company-selector {
    min-width: unset;
    max-width: unset;
    width: 100%;
    flex: none;
    gap: 6px;
  }

  .selector-label {
    font-size: 12px;
  }

  :deep(.year-select .el-input__wrapper),
  :deep(.company-select .el-input__wrapper) {
    padding: 6px 12px;
    min-height: 36px;
  }

  :deep(.year-select .el-input__inner),
  :deep(.company-select .el-input__inner) {
    font-size: 13px;
    padding: 0;
    height: 24px;
    line-height: 24px;
  }
}

@media (max-width: 480px) {
  .header {
    padding: 0 16px;
  }

  .floating-chat {
    bottom: 16px;
    right: 16px;

    .chat-window {
      width: calc(100vw - 32px);
      height: calc(100vh - 120px);
      max-height: 540px;
    }
  }
}
</style>
