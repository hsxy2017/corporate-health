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
          <button class="toggle-btn" @click="toggleSidebar">
            <el-icon v-if="isCollapse"><Menu /></el-icon>
            <el-icon v-else><Fold /></el-icon>
          </button>
          <span v-show="!isCollapse">企业健康</span>
        </div>
        
        <el-menu
          :default-active="activeMenu"
          :collapse="isCollapse"
          :router="true"
          class="sidebar-menu"
        >
          <el-menu-item index="/company/qa">
            <el-icon><ChatDotRound /></el-icon>
            <template #title>知识问答 - 增强检索</template>
          </el-menu-item>
          <el-menu-item index="/company/score">
            <el-icon><Document /></el-icon>
            <template #title>企业健康 - 指标评分</template>
          </el-menu-item>
          <el-menu-item index="/company/report">
              <el-icon><Document /></el-icon>
              <template #title>企业年报 - 智能研读</template>
            </el-menu-item>
        </el-menu>
        <div class="new-chat-section" v-show="!isCollapse">
          <el-button type="primary" @click="createNewChat" class="new-chat-btn">
            <el-icon><Plus /></el-icon>
            <span>新建对话</span>
          </el-button>
        </div>
        <div class="chat-history-section" v-show="!isCollapse">
          <div class="section-title">对话记录</div>
          <div class="chat-history-list">
            <div 
              v-for="(chat, index) in chatHistory" 
              :key="index"
              :class="['chat-history-item', { active: currentChatIndex === index }]"
              @click="selectChat(index)"
            >
              
              <span class="chat-title">{{ chat.title }}</span>
              <span class="chat-date">{{ chat.date }}</span>
              <el-icon class="delete-icon" @click.stop="deleteChat(index)"><Delete /></el-icon>
            </div>
          </div>
        </div>
      </aside>

      <div class="content-wrapper">
        <div class="content">
          <div class="info-panel">
            <div class="info-card">
              <div class="info-header">
                <el-icon :size="24" color="#409EFF"><Building /></el-icon>
                <span>{{ infoTitle }}</span>
              </div>
              <div class="info-row" v-if="infoContent || showCompanyList">
                <div class="info-content" v-if="infoContent">
                  {{ infoContent }}
                </div>
                <div class="company-selector" v-if="showCompanyList">
                  <el-select 
                    v-model="selectedCompany" 
                    placeholder="请输入股票代码或公司名称进行搜索"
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

              <div class="company-info" v-if="selectedCompanyInfo">
                <div class="health-indicators-table">
                  <h4 class="info-section-title">
                    <el-icon :size="18" color="#409EFF"><TrendingUp /></el-icon>
                    健康活力指标
                  </h4>
                  <div class="table-container">
                    <table class="indicators-table">
                      <thead>
                        <tr>
                          <th>代码</th>
                          <th>名称</th>
                          <th>城市</th>
                          <th>上市日期</th>
                          <th>公司属性</th>
                          <th>所属行业</th>
                          <th>1.1.1 核心绩效</th>
                          <th>1.1.2 领导能力</th>
                          <th>1.1.3 分红能力</th>
                          <th>1.2.1 独董占董事比</th>
                          <th>1.2.2 治理指数</th>
                          <th>1.2.3 年内诉讼次数</th>
                          <th>1.3.1 是否新兴产业</th>
                          <th>1.3.2 研发费用占营业总收入比</th>
                          <th>1.1 管理层绩效</th>
                          <th>1.2 治理结构</th>
                          <th>1.3 产业创新</th>
                          <th>1 中枢神经系统</th>
                          <th>2.1 筹资活动产生的现金流量净额增长率</th>
                          <th>2.2 流动资产周转率</th>
                          <th>2.3 利润总额增长率</th>
                          <th>2 呼吸系统</th>
                          <th>3.1 营业成本占营业总收入比</th>
                          <th>3.2 管理费用占营业总收入比</th>
                          <th>3.3 销售毛利率</th>
                          <th>3 消化系统</th>
                          <th>4.1 经营活动产生的现金流量净额占营业总收入比</th>
                          <th>4.2 流动比率</th>
                          <th>4.3 速动比率</th>
                          <th>4.4 融资额占负债合计比</th>
                          <th>4 循环系统</th>
                          <th>5.1 长期投资回报率</th>
                          <th>5.2 持续创新能力</th>
                          <th>5 内分泌系统</th>
                          <th>6.1 资产负债率</th>
                          <th>6.2 已获利息倍数</th>
                          <th>6.3 每股自由现金流量</th>
                          <th>6 泌尿系统</th>
                          <th>7.1 会计三要素非正常性平衡</th>
                          <th>7.2 总资产周转率</th>
                          <th>7.3 存货周转天数</th>
                          <th>7.4 应收账款周转天数</th>
                          <th>7 运动平衡系统</th>
                          <th>8.1 营业总收入增长率</th>
                          <th>8.2 净利润增长率</th>
                          <th>8.3 资本支出增长率</th>
                          <th>8 生殖系统</th>
                          <th>9.1 年内业绩预告</th>
                          <th>9.2 违规处罚次数</th>
                          <th>9.3 相对大盘区间涨跌幅</th>
                          <th>9.4 年内被调研次数</th>
                          <th>9.5 综合评级</th>
                          <th>9 信号感知系统</th>
                          <th>总得分</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-if="healthLoading">
                          <td colspan="42" class="empty-tip">正在加载健康活力指标...</td>
                        </tr>
                        <tr v-else-if="selectedCompanyInfo && healthIndicators">
                          <td>{{ healthIndicators.code || '-' }}</td>
                          <td>{{ healthIndicators.name || '-' }}</td>
                          <td>{{ healthIndicators.city || '-' }}</td>
                          <td>{{ (healthIndicators.listing_date || '').split(' ')[0] || '-' }}</td>
                          <td>{{ healthIndicators.company_property || '-' }}</td>
                          <td>{{ healthIndicators.industry || '-' }}</td>
                          <td>{{ healthIndicators.score_1_1_1 !== undefined ? healthIndicators.score_1_1_1 : '-' }}</td>
                          <td>{{ healthIndicators.score_1_1_2 !== undefined ? healthIndicators.score_1_1_2 : '-' }}</td>
                          <td>{{ healthIndicators.score_1_1_3 !== undefined ? healthIndicators.score_1_1_3 : '-' }}</td>
                          <td>{{ healthIndicators.score_1_2_1 !== undefined ? healthIndicators.score_1_2_1 : '-' }}</td>
                          <td>{{ healthIndicators.score_1_2_2 !== undefined ? healthIndicators.score_1_2_2 : '-' }}</td>
                          <td>{{ healthIndicators.score_1_2_3 !== undefined ? healthIndicators.score_1_2_3 : '-' }}</td>
                          <td>{{ healthIndicators.score_1_3_1 !== undefined ? healthIndicators.score_1_3_1 : '-' }}</td>
                          <td>{{ healthIndicators.score_1_3_2 !== undefined ? healthIndicators.score_1_3_2 : '-' }}</td>
                          <td>{{ healthIndicators.score_1_1 !== undefined ? healthIndicators.score_1_1 : '-' }}</td>
                          <td>{{ healthIndicators.score_1_2 !== undefined ? healthIndicators.score_1_2 : '-' }}</td>
                          <td>{{ healthIndicators.score_1_3 !== undefined ? healthIndicators.score_1_3 : '-' }}</td>
                          <td>{{ healthIndicators.system_1 !== undefined ? healthIndicators.system_1 : '-' }}</td>
                          <td>{{ healthIndicators.score_2_1 !== undefined ? healthIndicators.score_2_1 : '-' }}</td>
                          <td>{{ healthIndicators.score_2_2 !== undefined ? healthIndicators.score_2_2 : '-' }}</td>
                          <td>{{ healthIndicators.score_2_3 !== undefined ? healthIndicators.score_2_3 : '-' }}</td>
                          <td>{{ healthIndicators.system_2 !== undefined ? healthIndicators.system_2 : '-' }}</td>
                          <td>{{ healthIndicators.score_3_1 !== undefined ? healthIndicators.score_3_1 : '-' }}</td>
                          <td>{{ healthIndicators.score_3_2 !== undefined ? healthIndicators.score_3_2 : '-' }}</td>
                          <td>{{ healthIndicators.score_3_3 !== undefined ? healthIndicators.score_3_3 : '-' }}</td>
                          <td>{{ healthIndicators.system_3 !== undefined ? healthIndicators.system_3 : '-' }}</td>
                          <td>{{ healthIndicators.score_4_1 !== undefined ? healthIndicators.score_4_1 : '-' }}</td>
                          <td>{{ healthIndicators.score_4_2 !== undefined ? healthIndicators.score_4_2 : '-' }}</td>
                          <td>{{ healthIndicators.score_4_3 !== undefined ? healthIndicators.score_4_3 : '-' }}</td>
                          <td>{{ healthIndicators.score_4_4 !== undefined ? healthIndicators.score_4_4 : '-' }}</td>
                          <td>{{ healthIndicators.system_4 !== undefined ? healthIndicators.system_4 : '-' }}</td>
                          <td>{{ healthIndicators.score_5_1 !== undefined ? healthIndicators.score_5_1 : '-' }}</td>
                          <td>{{ healthIndicators.score_5_2 !== undefined ? healthIndicators.score_5_2 : '-' }}</td>
                          <td>{{ healthIndicators.system_5 !== undefined ? healthIndicators.system_5 : '-' }}</td>
                          <td>{{ healthIndicators.score_6_1 !== undefined ? healthIndicators.score_6_1 : '-' }}</td>
                          <td>{{ healthIndicators.score_6_2 !== undefined ? healthIndicators.score_6_2 : '-' }}</td>
                          <td>{{ healthIndicators.score_6_3 !== undefined ? healthIndicators.score_6_3 : '-' }}</td>
                          <td>{{ healthIndicators.system_6 !== undefined ? healthIndicators.system_6 : '-' }}</td>
                          <td>{{ healthIndicators.score_7_1 !== undefined ? healthIndicators.score_7_1 : '-' }}</td>
                          <td>{{ healthIndicators.score_7_2 !== undefined ? healthIndicators.score_7_2 : '-' }}</td>
                          <td>{{ healthIndicators.score_7_3 !== undefined ? healthIndicators.score_7_3 : '-' }}</td>
                          <td>{{ healthIndicators.score_7_4 !== undefined ? healthIndicators.score_7_4 : '-' }}</td>
                          <td>{{ healthIndicators.system_7 !== undefined ? healthIndicators.system_7 : '-' }}</td>
                          <td>{{ healthIndicators.score_8_1 !== undefined ? healthIndicators.score_8_1 : '-' }}</td>
                          <td>{{ healthIndicators.score_8_2 !== undefined ? healthIndicators.score_8_2 : '-' }}</td>
                          <td>{{ healthIndicators.score_8_3 !== undefined ? healthIndicators.score_8_3 : '-' }}</td>
                          <td>{{ healthIndicators.system_8 !== undefined ? healthIndicators.system_8 : '-' }}</td>
                          <td>{{ healthIndicators.score_9_1 !== undefined ? healthIndicators.score_9_1 : '-' }}</td>
                          <td>{{ healthIndicators.score_9_2 !== undefined ? healthIndicators.score_9_2 : '-' }}</td>
                          <td>{{ healthIndicators.score_9_3 !== undefined ? healthIndicators.score_9_3 : '-' }}</td>
                          <td>{{ healthIndicators.score_9_4 !== undefined ? healthIndicators.score_9_4 : '-' }}</td>
                          <td>{{ healthIndicators.score_9_5 !== undefined ? healthIndicators.score_9_5 : '-' }}</td>
                          <td>{{ healthIndicators.system_9 !== undefined ? healthIndicators.system_9 : '-' }}</td>
                          <td>{{ healthIndicators.total_score !== undefined ? healthIndicators.total_score : '-' }}</td>
                        </tr>
                        <tr v-else>
                          <td colspan="42" class="empty-tip">请选择公司查看健康活力指标</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div class="annual-reports-section" v-if="selectedCompanyInfo">
                  <span class="report-label">公司年报文件：</span>
                  <a 
                    href="javascript:void(0)" 
                    class="report-link"
                    @click="openAnnualReport(selectedCompanyInfo.code)"
                  >
                    <el-icon :size="14" color="#409EFF"><File /></el-icon>
                    {{ selectedCompanyInfo.name }}.pdf
                  </a>
                </div>


              </div>
            </div>
          </div>

          <div class="chat-panel">
            <div class="chat-messages" ref="chatMessages">
              <div class="message system-message">
                <span>您好！我是企业健康AI助手，请问有什么可以帮助您的？</span>
              </div>
              <div v-for="(msg, index) in messages" :key="index" :class="['message', msg.type]">
                <div class="message-content markdown-body" v-if="msg.type === 'bot'" v-html="renderMarkdown(msg.content)"></div>
                <div class="message-content" v-else>{{ msg.content }}</div>
                <div class="message-actions" v-if="msg.type === 'bot'">
                  <el-button 
                    type="text" 
                    :class="['feedback-btn', 'like-btn', { active: msg.feedback === 'like' }]"
                    @click="handleFeedback(index, 'like')"
                    :disabled="!msg.message_id"
                    title="点赞"
                  >
                    <el-icon><Star v-if="msg.feedback !== 'like'" /><StarFilled v-else /></el-icon>
                  </el-button>
                  <el-button 
                    type="text" 
                    :class="['feedback-btn', 'dislike-btn', { active: msg.feedback === 'dislike' }]"
                    @click="handleFeedback(index, 'dislike')"
                    :disabled="!msg.message_id"
                    title="点踩"
                  >
                    <el-icon><CircleClose v-if="msg.feedback !== 'dislike'" /><CircleCloseFilled v-else /></el-icon>
                  </el-button>
                </div>
              </div>
            </div>
            <div class="chat-input">
              <div class="input-wrapper">
                <el-input 
                  v-model="inputMessage" 
                  type="textarea"
                  :rows="3"
                  placeholder="请输入您的问题... (Ctrl+Enter发送)" 
                  class="chat-input-field"
                  @keydown.ctrl.enter="sendMessage"
                />
              </div>
              <div class="button-wrapper">
                <el-upload
                  class="upload-btn"
                  action="/upload"
                  :show-file-list="false"
                  :on-success="handleFileUpload"
                  :before-upload="beforeUpload"
                >
                  <el-button type="default">
                    <el-icon :size="16" color="#909399"><Paperclip /></el-icon>
                    上传文件
                  </el-button>
                </el-upload>
                <el-button type="primary" @click="sendMessage" :loading="isLoading">发送</el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <div v-if="showPdfModal" class="pdf-modal-overlay" @click="closePdfModal">
      <div class="pdf-modal-content" @click.stop>
        <div class="pdf-modal-header" style="display: flex;justify-content: space-around;">
          <h3>公司年度报告</h3>
          <el-button type="text" @click="closePdfModal" class="close-btn">
            <el-icon :size="20" color="#909399"><Close /></el-icon>
          </el-button>
        </div>
        <div class="pdf-modal-body">
          <div v-if="selectedReport" class="pdf-viewer">
            <embed 
              :src="`/upload/2023/${selectedReport.code}.pdf#view=FitH&toolbar=0`" 
              type="application/pdf"
              :title="selectedReport.filename"
              class="pdf-embed" style="width:100%"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { marked } from 'marked'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRoute } from 'vue-router'
import { companies } from '@/data/companies'

const route = useRoute()
const isCollapse = ref(false)
const mobileMenuVisible = ref(false)
const inputMessage = ref('')
const messages = ref([])
const chatMessages = ref(null)
const userId = ref('')
const chatHistory = ref([
  { title: '平安银行的内部控制如何？', date: '今天' },
  { title: '万科的年度财务状况如何', date: '昨天' },
  { title: '万科的各项健康活力指标得分是多少', date: '3 天前' }
])
const currentChatIndex = ref(0)
const infoTitle = ref('企业健康概览')
const infoContent = ref('')
const showCompanyList = ref(false)
const selectedCompany = ref('')
const selectedCompanyInfo = ref(null)
const companyList = ref([...companies])
const healthIndicators = ref(null)
const healthLoading = ref(false)
const selectedReport = ref(null)
const showPdfModal = ref(false)

const fetchHealthIndicators = async (companyName) => {
  if (!companyName) return
  healthLoading.value = true
  console.log('fetchHealthIndicators called with:', companyName)
  try {
    const url = `/api/company/search/?name=${encodeURIComponent(companyName)}`
    console.log('Fetching URL:', url)
    const response = await fetch(url)
    console.log('Response status:', response.status)
    if (response.ok) {
      const data = await response.json()
      console.log('Response data:', data)
      if (Array.isArray(data) && data.length > 0) {
        healthIndicators.value = data[0]
        console.log('Set healthIndicators to first item:', healthIndicators.value)
      } else {
        healthIndicators.value = data
        console.log('Set healthIndicators to data:', healthIndicators.value)
      }
    } else {
      const errorText = await response.text()
      console.error('获取健康活力指标失败:', response.status, errorText)
      healthIndicators.value = null
    }
  } catch (error) {
    console.error('获取健康活力指标出错:', error)
    healthIndicators.value = null
  } finally {
    healthLoading.value = false
    console.log('healthLoading set to false, healthIndicators:', healthIndicators.value)
  }
}

const activeMenu = computed(() => {
  const path = route.path
  if (path.startsWith('/company')) {
    return '/company'
  } else if (path.startsWith('/leisure')) {
    return '/leisure'
  } else if (path.startsWith('/paper')) {
    return '/paper'
  } else if (path.startsWith('/literature')) {
    return '/literature'
  }
  return path
})

const isCompanyPage = computed(() => {
  return route.path.startsWith('/company')
})

const openAnnualReport = (code) => {
  selectedReport.value = { filename: `${code}.pdf`, code }
  showPdfModal.value = true
}

const closePdfModal = () => {
  showPdfModal.value = false
  selectedReport.value = null
}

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

const toggleSidebar = () => {
  isCollapse.value = !isCollapse.value
}

const handleResize = () => {
  if (window.innerWidth <= 768) {
    isCollapse.value = true
  }
}

const isLoading = ref(false)
const conversationId = ref('')

const sendMessage = async () => {
  if (!inputMessage.value.trim() || isLoading.value) return
  
  messages.value.push({
    type: 'user',
    content: inputMessage.value
  })
  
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
  }
}

const sendStreamingMessage = async (userMessage) => {
  const abortController = new AbortController()
  const timeoutId = setTimeout(() => abortController.abort(), 30000)
  
  const response = await fetch('http://172.16.17.60/v1/chat-messages', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer app-Swjyy3nnKZOnzN8BOoJnO02g',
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
              botMessageIndex = messages.value.push({
                type: 'bot',
                content: '',
                message_id: data.message_id || '',
                feedback: null
              }) - 1
            }
            messages.value[botMessageIndex].content = botMessage
            if (data.message_id) {
              messages.value[botMessageIndex].message_id = data.message_id
            }
            nextTick(() => {
              scrollToBottom()
            })
          } else if (data.content !== undefined) {
            botMessage += data.content
            if (botMessageIndex === -1) {
              botMessageIndex = messages.value.push({
                type: 'bot',
                content: '',
                message_id: data.message_id || '',
                feedback: null
              }) - 1
            }
            messages.value[botMessageIndex].content = botMessage
            if (data.message_id) {
              messages.value[botMessageIndex].message_id = data.message_id
            }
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
  
  const response = await fetch('http://172.16.17.60/v1/chat-messages', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer app-Swjyy3nnKZOnzN8BOoJnO02g',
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
    messages.value.push({
      type: 'bot',
      content: data.answer,
      message_id: data.message_id || '',
      feedback: null
    })
    if (data.conversation_id) {
      conversationId.value = data.conversation_id
    }
    if (data.task_id) {
      console.log('任务ID:', data.task_id)
    }
  } else if (data.content) {
    messages.value.push({
      type: 'bot',
      content: data.content,
      message_id: data.message_id || '',
      feedback: null
    })
    if (data.conversation_id) {
      conversationId.value = data.conversation_id
    }
  } else {
    throw new Error('响应数据格式不正确，缺少answer或content字段')
  }
}

const handleFileUpload = (response, file) => {
  messages.value.push({
    type: 'user',
    content: `已上传文件：${file.name}`
  })
  nextTick(() => {
    scrollToBottom()
  })
  
  setTimeout(() => {
    messages.value.push({
      type: 'bot',
      content: `文件 ${file.name} 已接收，正在分析中...`
    })
    nextTick(() => {
      scrollToBottom()
    })
  }, 500)
}

const beforeUpload = (file) => {
  const isImage = file.type.indexOf('image') !== -1
  const isPdf = file.type === 'application/pdf'
  const isDoc = file.type.indexOf('document') !== -1
  const isExcel = file.type.indexOf('spreadsheet') !== -1
  
  if (!isImage && !isPdf && !isDoc && !isExcel) {
    ElMessage.error('只支持上传图片、PDF、文档和表格文件')
    return false
  }
  
  const isLt2M = file.size / 1024 / 1024 < 2
  if (!isLt2M) {
    ElMessage.error('文件大小不能超过 2MB')
    return false
  }
  
  return true
}

const createNewChat = () => {
  messages.value = []
  conversationId.value = ''
  currentChatIndex.value = -1
  fetchConversationList()
  nextTick(() => {
    scrollToBottom()
  })
}

const selectChat = (index) => {
  currentChatIndex.value = index
  const chat = chatHistory.value[index]
  if (chat && chat.id) {
    conversationId.value = chat.id
    fetchConversationMessages(chat.id)
  } else {
    messages.value = []
    messages.value.push({
      type: 'system',
      content: `已切换到对话：${chat.title}`
    })
  }
  nextTick(() => {
    scrollToBottom()
  })
}

const selectCompany = (code) => {
  selectedCompany.value = code
  const company = companyList.value.find(c => c.code === code)
  if (company) {
    selectedCompanyInfo.value = company
    inputMessage.value = `${company.name}：`
    fetchHealthIndicators(company.name)
  } else {
    selectedCompanyInfo.value = null
    healthIndicators.value = null
  }
}

const handleCompanySelect = (code) => {
  selectCompany(code)
}



const getUserId = () => {
  const cookieKey = 'chat_user_id'
  const cookies = document.cookie.split(';')
  for (let cookie of cookies) {
    const [key, value] = cookie.trim().split('=')
    if (key === cookieKey) {
      userId.value = value
      return value
    }
  }
  const newUserId = `temp${Date.now()}`
  document.cookie = `${cookieKey}=${newUserId};path=/;max-age=31536000`
  userId.value = newUserId
  return newUserId
}

const fetchConversationList = async () => {
  try {
    const response = await fetch(
      `http://172.16.17.60/v1/conversations?user=${getUserId()}&last_id=&limit=20`,
      {
        method: 'GET',
        headers: {
          'Authorization': 'Bearer app-Swjyy3nnKZOnzN8BOoJnO02g',
          'Content-Type': 'application/json'
        }
      }
    )
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const data = await response.json()
    
    if (data.data && Array.isArray(data.data)) {
      chatHistory.value = data.data.map(item => ({
        id: item.id,
        title: item.name || item.title || '未命名对话',
        date: formatDate(item.created_at),
        last_messages: item.last_messages || []
      }))
    }
  } catch (error) {
    console.error('获取对话列表失败:', error)
  }
}

const formatDate = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(timestamp * 1000)
  const now = new Date()
  const diff = now - date
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (days === 0) return '今天'
  if (days === 1) return '昨天'
  if (days < 7) return `${days} 天前`
  return date.toLocaleDateString('zh-CN')
}

const deleteConversation = async (index) => {
  const chat = chatHistory.value[index]
  if (!chat || !chat.id) return
  
  try {
    const response = await fetch(
      `http://172.16.17.60/v1/conversations/${chat.id}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': 'Bearer app-Swjyy3nnKZOnzN8BOoJnO02g',
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          user: getUserId()
        })
      }
    )
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    chatHistory.value.splice(index, 1)
    
    if (currentChatIndex.value === index) {
      currentChatIndex.value = -1
      messages.value = []
      conversationId.value = ''
    } else if (currentChatIndex.value > index) {
      currentChatIndex.value--
    }
  } catch (error) {
    console.error('删除对话失败:', error)
    ElMessage.error('删除对话失败，请稍后重试')
  }
}

const deleteChat = (index) => {
  ElMessageBox.confirm('确定要删除这个对话吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    deleteConversation(index)
  }).catch(() => {})
}

const fetchConversationMessages = async (convId) => {
  try {
    const response = await fetch(
      `http://172.16.17.60/v1/messages?user=${getUserId()}&conversation_id=${convId}`,
      {
        method: 'GET',
        headers: {
          'Authorization': 'Bearer app-Swjyy3nnKZOnzN8BOoJnO02g',
          'Content-Type': 'application/json'
        }
      }
    )
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const data = await response.json()
    
    if (data.data && Array.isArray(data.data)) {
      messages.value = []
      data.data.forEach(item => {
        if (item.query) {
          messages.value.push({
            type: 'user',
            content: item.query
          })
        }
        if (item.answer) {
          messages.value.push({
            type: 'bot',
            content: item.answer,
            message_id: item.id,
            feedback: item.feedback && item.feedback.rating
          })
        }
      })
      nextTick(() => {
        scrollToBottom()
      })
    }
  } catch (error) {
    console.error('获取对话消息失败:', error)
    messages.value = []
    messages.value.push({
      type: 'system',
      content: '无法加载历史消息，请稍后重试'
    })
  }
}

const handleFeedback = async (index, rating) => {
  const msg = messages.value[index]
  if (!msg || !msg.message_id) return
  
  let newRating = rating
  let message = ''
  
  if (msg.feedback === rating) {
    newRating = null
    message = rating === 'like' ? '已取消点赞' : '已取消点踩'
  } else {
    message = rating === 'like' ? '点赞成功' : '点踩成功'
  }
  
  try {
    const response = await fetch(
      `http://172.16.17.60/v1/messages/${msg.message_id}/feedbacks`,
      {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer app-Swjyy3nnKZOnzN8BOoJnO02g',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          rating: newRating,
          user: getUserId(),
          content: 'message feedback information'
        })
      }
    )
    
    if (response.ok) {
      msg.feedback = newRating
      ElMessage.success(message)
    } else {
      ElMessage.error('操作失败，请稍后重试')
    }
  } catch (error) {
    console.error('反馈操作失败:', error)
    ElMessage.error('操作失败，请检查网络连接')
  }
}

marked.setOptions({
  breaks: true,
  gfm: true
})

const renderMarkdown = (content) => {
  if (!content) return ''
  return marked.parse(content)
}

const scrollToBottom = () => {
  if (chatMessages.value) {
    chatMessages.value.scrollTop = chatMessages.value.scrollHeight
  }
}

watch(() => route.path, (newPath) => {
  if (newPath === '/company/qa') {
    infoTitle.value = '知识问答 - 增强检索'
    infoContent.value = '您想了解哪个上市公司'
    showCompanyList.value = true
    selectedCompany.value = ''
    selectedCompanyInfo.value = null
  } else if (newPath === '/company/score') {
    infoTitle.value = '企业健康 - 指标评分'
    infoContent.value = ''
    showCompanyList.value = false
    selectedCompany.value = ''
    selectedCompanyInfo.value = null
  } else if (newPath === '/company/report') {
    infoTitle.value = '企业年报 - 智能研读'
    infoContent.value = ''
    showCompanyList.value = false
    selectedCompany.value = ''
    selectedCompanyInfo.value = null
  } else {
    infoTitle.value = '企业健康概览'
    infoContent.value = ''
    showCompanyList.value = false
    selectedCompany.value = ''
    selectedCompanyInfo.value = null
  }
})

onMounted(() => {
  handleResize()
  window.addEventListener('resize', handleResize)
  fetchConversationList()
  if (route.path === '/company/qa') {
    infoTitle.value = '知识问答 - 增强检索'
    infoContent.value = '您想了解哪个上市公司'
    showCompanyList.value = true
  }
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

.pdf-modal-overlay {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  background-color: rgba(0, 0, 0, 0.5) !important;
  z-index: 1000 !important;
  animation: fadeIn 0.2s ease;
  display: block !important;
}

.pdf-modal-content {
  position: absolute !important;
  top: 50% !important;
  left: 50% !important;
  transform: translate(-50%, -50%) !important;
  width: 90% !important;
  max-width: 1200px !important;
  height: 80% !important;
  max-height: 90vh !important;
  background-color: #ffffff !important;
  border-radius: 12px !important;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3) !important;
  overflow: hidden !important;
  animation: slideUp 0.3s ease;
  margin: 0 !important;
  padding: 0 !important;
  display: flex !important;
  flex-direction: column !important;
  min-height: 400px !important;
}

.pdf-modal-header {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  padding: 12px 20px !important;
  background: linear-gradient(135deg, #409EFF 0%, #67C23A 100%) !important;
  color: #ffffff !important;
  position: relative !important;
  z-index: 1 !important;
  flex-shrink: 0 !important;
  min-height: 44px !important;

  h3 {
    margin: 0 !important;
    font-size: 16px !important;
    font-weight: 600 !important;
    flex: 1 !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
    color: #ffffff !important;
  }

  .close-btn {
    color: #ffffff !important;
    flex-shrink: 0 !important;
    margin-left: 12px !important;
    padding: 4px !important;
    
    &:hover {
      background-color: rgba(255, 255, 255, 0.2) !important;
    }
  }
}

.pdf-modal-body {
  padding: 0 !important;
  margin: 0 !important;
  height: calc(100% - 52px) !important;
  overflow: auto !important;
  background-color: #ffffff !important;
  width: 100% !important;
  flex: 1 !important;
}

.pdf-viewer {
  padding: 0 !important;
  margin: 0 !important;
  width: 100% !important;
  height: 100% !important;
  border-radius: 0 !important;
  overflow: auto !important;
  background-color: #ffffff !important;
}

.pdf-embed {
  padding: 0 !important;
  margin: 0 !important;
  width: 100% !important;
  height: 100% !important;
  border: none !important;
  display: block !important;
}

.resize-handle {
  flex-shrink: 0 !important;
  height: 20px !important;
  background-color: #e4e7ed !important;
  cursor: ns-resize !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  border-top: 1px solid #dcdfe6 !important;
  transition: background-color 0.2s !important;

  &:hover {
    background-color: #dcdfe6 !important;
  }

  &:active {
    background-color: #c0c4cc !important;
  }

  .resize-icon {
    font-size: 14px !important;
    color: #909399 !important;
    letter-spacing: 2px !important;
    font-weight: bold !important;
  }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { 
    opacity: 0;
    transform: translateY(20px);
  }
  to { 
    opacity: 1;
    transform: translateY(0);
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
  overflow-y: auto;
  overflow-x: hidden;

  &.is-collapse {
    width: 64px;

    .sidebar-header {
      justify-content: center;
    }
  }

  @media (max-width: 768px) {
    width: 193px;
    
  }

  .sidebar-header {
    height: 48px;
    display: flex;
    align-items: center;
    padding: 0 8px;
    font-size: 14px;
    color: #909399;
    border-bottom: 1px solid #f0f0f0;
    gap: 8px;

    .toggle-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border: none;
      background: none;
      border-radius: 6px;
      cursor: pointer;
      transition: background-color 0.3s;

      &:hover {
        background-color: #f5f7fa;
      }

      :deep(.el-icon) {
        font-size: 18px;
        color: #606266;
      }
    }
  }

  .new-chat-section {
    padding: 16px;
    border-bottom: 1px solid #f0f0f0;

    .new-chat-btn {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
  }

  .chat-history-section {
    padding: 16px;
    border-bottom: 1px solid #f0f0f0;

    .section-title {
      font-size: 12px;
      color: #909399;
      margin-bottom: 12px;
      padding-left: 8px;
    }

    .chat-history-list {
      display: flex;
      flex-direction: column;
      gap: 8px;

      .chat-history-item {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 12px;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.3s;
        font-size: 13px;

        &:hover {
          background-color: #f5f7fa;
        }

        &.active {
          background-color: #ecf5ff;
          color: #409EFF;
        }

        .el-icon {
          flex-shrink: 0;
          font-size: 16px;
        }

        .chat-title {
          flex: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .chat-date {
          font-size: 11px;
          color: #909399;
          flex-shrink: 0;
        }

        .delete-icon {
          opacity: 0;
          color: #909399;
          flex-shrink: 0;
          transition: opacity 0.3s;
          
          &:hover {
            color: #f56c6c;
          }
        }

        &:hover .delete-icon {
          opacity: 1;
        }
      }
    }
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
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 15px;
  gap: 15px;
}

.info-panel {
  flex-shrink: 0;

  .info-card {
    background-color: #fff;
    border-radius: 12px;
    padding: 15px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);

    .info-header {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 16px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 15px;
      padding-bottom: 15px;
      border-bottom: 1px solid #f0f0f0;
    }

    .info-row {
      display: flex;
      align-items: center;
      gap: 15px;
      padding-top: 15px;
    }

    .info-content {
      font-size: 14px;
      color: #606266;
      line-height: 1.6;
      white-space: nowrap;
    }

    .company-selector {
      flex: 1;

      .company-select {
        width: 100%;
        max-width: 300px;
      }
    }

    .company-info {
      margin-top: 15px;
      padding-top: 15px;
      border-top: 1px solid #f0f0f0;

      .info-section-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 16px;
      }

      .health-indicators-table {
        margin-bottom: 24px;

        .table-container {
          max-height: 400px;
          overflow-x: auto;
          overflow-y: auto;
          border: 1px solid #e4e7ed;
          border-radius: 4px;

          &::-webkit-scrollbar {
            width: 8px;
            height: 8px;
          }

          &::-webkit-scrollbar-thumb {
            background-color: #c0c4cc;
            border-radius: 4px;
          }

          &::-webkit-scrollbar-track {
            background-color: #f5f7fa;
          }
        }

        .indicators-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;

          th, td {
            border: 1px solid #e4e7ed;
            padding: 8px;
            text-align: center;
            white-space: nowrap;
          }

          th {
            background-color: #f5f7fa;
            color: #606266;
            font-weight: 600;
            position: sticky;
            top: 0;
            z-index: 10;
          }

          td {
            color: #303133;
          }

          tr:nth-child(even) {
            background-color: #fafafa;
          }

          tr:hover {
            background-color: #f5f7fa;
          }
        }
      }

      .annual-reports-section {
        margin-top: 16px;
        padding-top: 16px;
        border-top: 1px solid #e4e7ed;
        display: flex;
        align-items: center;
        gap: 8px;

        .report-label {
          font-size: 13px;
          color: #606266;
        }

        .report-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: #409EFF;
          text-decoration: none;
          cursor: pointer;

          &:hover {
            color: #67C23A;
            text-decoration: underline;
          }
        }
      }
    }

    .annual-reports {
      .reports-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .report-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px;
        background-color: #fafafa;
        border-radius: 8px;

        .report-name {
          flex: 1;
          font-size: 13px;
          color: #606266;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .report-size {
          font-size: 12px;
          color: #909399;
        }
      }
    }

    .info-stats {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 24px;

      .stat-item {
        text-align: center;

        .stat-value {
          display: block;
          font-size: 28px;
          font-weight: 700;
          color: #409EFF;
        }

        .stat-label {
          display: block;
          font-size: 14px;
          color: #909399;
          margin-top: 4px;
        }
      }
    }
  }
}

.chat-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  min-height: 400px;

  .chat-header {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 16px 24px;
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    border-bottom: 1px solid #f0f0f0;
  }

  .chat-messages {
    flex: 1;
    padding: 20px;
    overflow-y: auto;

    .message {
      margin-bottom: 16px;
      max-width: 85%;

      &.system-message {
        text-align: center;
        margin: 16px auto;
        max-width: 100%;

        span {
          display: inline-block;
          padding: 8px 16px;
          background-color: #f5f7fa;
          border-radius: 20px;
          font-size: 14px;
          color: #909399;
        }
      }

      &.user {
        margin-left: auto;

        .message-content {
          background-color: #409EFF;
          color: #fff;
          border-radius: 16px 0 16px 16px;
        }
      }

      &.bot {
        margin-right: auto;

        .message-content {
          background-color: #f5f7fa;
          color: #303133;
          border-radius: 0 16px 16px 16px;
        }
      }

      .message-content {
        padding: 12px 16px;
        font-size: 14px;
        line-height: 1.5;
        word-break: break-word;
      }
    }
  }

  .markdown-body {
    color: #303133;
    
    h1, h2, h3, h4, h5, h6 {
      margin-top: 16px;
      margin-bottom: 8px;
      font-weight: 600;
      color: #303133;
    }
    
    h1 { font-size: 20px; border-bottom: 1px solid #e4e7ed; padding-bottom: 8px; }
    h2 { font-size: 18px; border-bottom: 1px solid #e4e7ed; padding-bottom: 6px; }
    h3 { font-size: 16px; }
    h4 { font-size: 15px; }
    
    p {
      margin: 8px 0;
    }
    
    ul, ol {
      padding-left: 20px;
      margin: 8px 0;
    }
    
    li {
      margin: 4px 0;
    }
    
    code {
      background-color: #f5f7fa;
      padding: 2px 6px;
      border-radius: 4px;
      font-family: Consolas, Monaco, 'Andale Mono', monospace;
      font-size: 13px;
      color: #e6a23c;
    }
    
    pre {
      background-color: #f5f7fa;
      padding: 12px;
      border-radius: 6px;
      overflow-x: auto;
      margin: 12px 0;
      
      code {
        background-color: transparent;
        padding: 0;
        color: #303133;
      }
    }
    
    blockquote {
      border-left: 4px solid #409EFF;
      padding-left: 12px;
      margin: 12px 0;
      color: #606266;
      background-color: #f5f7fa;
      padding: 8px 12px;
      border-radius: 0 6px 6px 0;
    }
    
    table {
      border-collapse: collapse;
      width: 100%;
      margin: 12px 0;
      
      th, td {
        border: 1px solid #e4e7ed;
        padding: 8px 12px;
        text-align: left;
      }
      
      th {
        background-color: #f5f7fa;
        font-weight: 600;
      }
      
      tr:nth-child(even) {
        background-color: #fafafa;
      }
    }
    
    a {
      color: #409EFF;
      text-decoration: none;
      
      &:hover {
        text-decoration: underline;
      }
    }
    
    hr {
      border: none;
      border-top: 1px solid #e4e7ed;
      margin: 16px 0;
    }
    
    img {
      max-width: 100%;
      border-radius: 6px;
    }
  }

  .chat-input {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 16px 24px;
    border-top: 1px solid #f0f0f0;

    .input-wrapper {
      width: 100%;

      .chat-input-field {
        :deep(.el-textarea__inner) {
          resize: none;
          border-radius: 8px;
        }
      }
    }

    .button-wrapper {
      display: flex;
      justify-content: flex-end;
      gap: 12px;

      :deep(.el-button) {
        flex-shrink: 0;
      }

      .upload-btn :deep(.el-button) {
        margin-right: 0;
      }
    }
  }
}

@media (max-width: 768px) {
  .content {
    padding: 16px;
    gap: 16px;
  }

  .info-panel .info-card {
    padding: 16px;

    .info-stats {
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
    }
  }

  .chat-panel {
    min-height: 300px;

    .chat-header,
    .chat-input {
      padding: 12px 16px;
    }

    .chat-messages {
      padding: 12px;
    }
  }
}
</style>