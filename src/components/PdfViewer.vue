<template>
  <div class="pdf-viewer">
    <div class="pdf-toolbar" v-if="!isLoading && !error">
      <div class="toolbar-left">
        <button class="toolbar-btn" @click="prevPage" :disabled="currentPage <= 1" :title="toolbarT('prevPage')">
          <span class="icon">‹</span>
        </button>
        <div class="page-jump">
          <input
            type="number"
            v-model.number="jumpPage"
            @keyup.enter="handlePageJump"
            :min="1"
            :max="totalPages"
            class="page-input"
            :placeholder="toolbarT('pagePlaceholder')"
          />
          <button class="toolbar-btn go-btn" type="button" @click="handlePageJump($event)" :title="toolbarT('pageJump')">
            {{ toolbarT('pageJump') }}
          </button>
        </div>
        <span class="page-info">{{ currentPage }} / {{ totalPages }}</span>
        <button class="toolbar-btn" @click="nextPage" :disabled="currentPage >= totalPages" :title="toolbarT('nextPage')">
          <span class="icon">›</span>
        </button>
      </div>
      <div class="toolbar-center">
        <div class="search-box" v-if="!isMobile">
          <input
            type="text"
            v-model="searchText"
            @keyup.enter="searchNext"
            :placeholder="toolbarT('searchPlaceholder')"
            class="search-input"
          />
          <span class="search-count" v-if="searchResults.length > 0">
            {{ currentSearchIndex + 1 }}/{{ searchResults.length }}
          </span>
          <button class="toolbar-btn search-btn" @click="searchPrev" :disabled="searchResults.length === 0" :title="toolbarT('searchPrev')">
            <span class="icon">↑</span>
          </button>
          <button class="toolbar-btn search-btn" @click="searchNext" :disabled="searchResults.length === 0" :title="toolbarT('searchNext')">
            <span class="icon">↓</span>
          </button>
        </div>
      </div>
      <div class="toolbar-right">
        <template v-if="!isMobile">
          <button class="toolbar-btn" @click="zoomOut" :disabled="scale <= 0.5" :title="toolbarT('zoomOut')">
            <span class="icon">−</span>
          </button>
          <span class="scale-info">{{ Math.round(scale * 100) }}%</span>
          <button class="toolbar-btn" @click="zoomIn" :disabled="scale >= 3" :title="toolbarT('zoomIn')">
            <span class="icon">+</span>
          </button>
          <button class="toolbar-btn" @click="resetZoom" :title="toolbarT('resetZoom')">
            <span class="icon">⟲</span>
          </button>
        </template>
        <button class="toolbar-btn fullscreen-btn" @click="toggleFullscreen" :title="isFullscreen ? toolbarT('exitFullscreen') : toolbarT('fullscreen')">
          <span class="icon">{{ isFullscreen ? '⊡' : '▢' }}</span>
        </button>
      </div>
    </div>
    <div class="pdf-scroll-container" ref="scrollContainer" @scroll="handleScroll">
      <div class="pdf-inner" ref="innerContainer">
        <div class="pdf-pages" ref="pagesContainer">
          <div
            v-for="page in pages"
            :key="page.pageNum"
            class="pdf-page-wrapper"
          >
            <canvas
              :ref="(el) => setPageRef(el, page.pageNum)"
              class="pdf-canvas"
              :class="{ 'active-page': page.pageNum === currentPage }"
            ></canvas>
            <div
              :ref="(el) => setHighlightRef(el, page.pageNum)"
              class="pdf-highlight-layer"
            ></div>
          </div>
        </div>
      </div>
    </div>
    <div v-if="isLoading" class="pdf-loading">
      <span>{{ toolbarT('loading') }}</span>
    </div>
    <div v-if="error" class="pdf-error">
      <span>{{ error }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, onMounted, onUnmounted, computed } from 'vue'
import * as pdfjsLib from 'pdfjs-dist'

const props = defineProps({
  src: {
    type: String,
    required: true
  },
  title: {
    type: String,
    default: 'PDF Document'
  },
  currentLang: {
    type: String,
    default: 'zh'
  }
})

// PDF 工具栏翻译
const toolbarTranslations = {
  zh: {
    prevPage: '上一页',
    nextPage: '下一页',
    pageJump: '跳转',
    pagePlaceholder: '页码',
    searchPlaceholder: '搜索文本...',
    searchPrev: '上一个',
    searchNext: '下一个',
    zoomOut: '缩小',
    zoomIn: '放大',
    resetZoom: '重置缩放',
    fullscreen: '全屏预览',
    exitFullscreen: '退出全屏',
    loading: '加载中...'
  },
  en: {
    prevPage: 'Prev',
    nextPage: 'Next',
    pageJump: 'Go',
    pagePlaceholder: 'Page',
    searchPlaceholder: 'Search text...',
    searchPrev: 'Prev',
    searchNext: 'Next',
    zoomOut: 'Zoom Out',
    zoomIn: 'Zoom In',
    resetZoom: 'Reset',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit',
    loading: 'Loading...'
  }
}

const toolbarT = (key) => toolbarTranslations[props.currentLang][key]

const emit = defineEmits(['loaded'])

const scrollContainer = ref(null)
const innerContainer = ref(null)
const pagesContainer = ref(null)
const isLoading = ref(true)
const error = ref('')
const pages = ref([])
const pageRefs = ref({})
const highlightRefs = ref({})
const scale = ref(1)
const currentPage = ref(1)
const jumpPage = ref(1)
const searchText = ref('')
const searchResults = ref([])
const currentSearchIndex = ref(-1)
const pageTextContents = ref({})
const isFullscreen = ref(false)
const isMobile = ref(window.innerWidth <= 768)

let pdfDoc = null

onMounted(() => {
  window.addEventListener('resize', () => {
    isMobile.value = window.innerWidth <= 768
  })
})

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'

const totalPages = computed(() => pages.value.length)

const setPageRef = (el, pageNum) => {
  if (el) {
    pageRefs.value[pageNum] = el
  }
}

const setHighlightRef = (el, pageNum) => {
  if (el) {
    highlightRefs.value[pageNum] = el
  }
}

const renderPage = async (pageNum) => {
  if (!pdfDoc || !pageRefs.value[pageNum]) return
  
  try {
    const page = await pdfDoc.getPage(pageNum)
    const canvas = pageRefs.value[pageNum]
    const ctx = canvas.getContext('2d')
    
    const viewport = page.getViewport({ scale: scale.value })
    canvas.width = viewport.width
    canvas.height = viewport.height
    
    const renderContext = {
      canvasContext: ctx,
      viewport: viewport
    }
    
    await page.render(renderContext).promise
  } catch (e) {
    console.error('渲染页面失败:', e)
  }
}

const renderAllPages = async () => {
  for (let i = 1; i <= totalPages.value; i++) {
    await renderPage(i)
  }
}

const loadPdf = async (src) => {
  isLoading.value = true
  error.value = ''
  pages.value = []
  currentPage.value = 1
  jumpPage.value = 1
  scale.value = 1
  searchText.value = ''
  searchResults.value = []
  currentSearchIndex.value = -1
  pageTextContents.value = {}
  clearHighlights()
  
  try {
    const url = new URL(src, window.location.origin)
    url.hash = ''
    const cleanUrl = url.toString()
    
    pdfDoc = await pdfjsLib.getDocument({
      url: cleanUrl,
      cMapUrl: '/cmaps/',
      cMapPacked: true
    }).promise
    
    const numPages = pdfDoc.numPages
    pages.value = Array.from({ length: numPages }, (_, i) => ({
      pageNum: i + 1
    }))
    
    await nextTick()
    await renderAllPages()
    
    isLoading.value = false
    emit('loaded')
  } catch (e) {
    console.error('加载PDF失败:', e)
    error.value = '无法加载PDF文件，请检查网络或文件路径'
    isLoading.value = false
  }
}

const zoomIn = () => {
  if (scale.value < 3) {
    scale.value = Math.round((scale.value + 0.2) * 10) / 10
    renderAllPages()
  }
}

const zoomOut = () => {
  if (scale.value > 0.5) {
    scale.value = Math.round((scale.value - 0.2) * 10) / 10
    renderAllPages()
  }
}

const resetZoom = () => {
  scale.value = 1
  renderAllPages()
}

// 全屏切换
const toggleFullscreen = () => {
  const viewerEl = document.querySelector('.pdf-viewer')
  
  if (!isFullscreen.value) {
    // 进入全屏
    if (viewerEl.requestFullscreen) {
      viewerEl.requestFullscreen()
    } else if (viewerEl.webkitRequestFullscreen) {
      viewerEl.webkitRequestFullscreen()
    } else if (viewerEl.msRequestFullscreen) {
      viewerEl.msRequestFullscreen()
    }
  } else {
    // 退出全屏
    if (document.exitFullscreen) {
      document.exitFullscreen()
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen()
    } else if (document.msExitFullscreen) {
      document.msExitFullscreen()
    }
  }
}

// 监听全屏状态变化
const handleFullscreenChange = () => {
  isFullscreen.value = !!(
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.msFullscreenElement
  )
}

onMounted(() => {
  // 添加全屏事件监听
  document.addEventListener('fullscreenchange', handleFullscreenChange)
  document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
  document.addEventListener('msfullscreenchange', handleFullscreenChange)
  
  if (props.src) {
    loadPdf(props.src)
  }
})

onUnmounted(() => {
  // 移除全屏事件监听
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
  document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
  document.removeEventListener('msfullscreenchange', handleFullscreenChange)
  
  if (pdfDoc) {
    pdfDoc.destroy()
  }
})

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
    jumpPage.value = currentPage.value
    scrollToPage(currentPage.value)
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
    jumpPage.value = currentPage.value
    scrollToPage(currentPage.value)
  }
}

const handlePageJump = (event) => {
  if (event) {
    event.preventDefault()
  }
  
  const targetPage = parseInt(jumpPage.value)
  
  if (!targetPage || targetPage < 1) {
    jumpPage.value = 1
  } else if (targetPage > totalPages.value) {
    jumpPage.value = totalPages.value
  } else {
    jumpPage.value = targetPage
  }
  
  currentPage.value = jumpPage.value
  scrollToPage(currentPage.value)
}

const scrollToPage = (pageNum) => {
  nextTick(() => {
    requestAnimationFrame(() => {
      const canvas = pageRefs.value[pageNum]
      const container = scrollContainer.value
      
      if (canvas && container) {
        // canvas 现在在 pdf-page-wrapper 内，需要获取 wrapper 的位置
        const wrapper = canvas.parentElement
        const canvasTop = wrapper ? wrapper.offsetTop : canvas.offsetTop
        
        // 滚动到页面顶部（考虑到容器的 padding）
        const paddingOffset = 16
        const targetScrollTop = canvasTop - paddingOffset
        
        container.scrollTo({
          top: Math.max(0, targetScrollTop),
          behavior: 'smooth'
        })
      }
    })
  })
}

const handleScroll = () => {
  if (!scrollContainer.value || totalPages.value === 0) return
  
  const containerRect = scrollContainer.value.getBoundingClientRect()
  const viewportCenterY = scrollContainer.value.scrollTop + containerRect.height / 2
  
  let closestPage = currentPage.value
  let minDistance = Infinity
  
  for (let i = 1; i <= totalPages.value; i++) {
    const canvas = pageRefs.value[i]
    if (canvas) {
      // canvas 现在在 pdf-page-wrapper 内
      const wrapper = canvas.parentElement
      const canvasTop = wrapper ? wrapper.offsetTop : canvas.offsetTop
      const canvasBottom = canvasTop + (wrapper ? wrapper.offsetHeight : canvas.offsetHeight)
      
      if (viewportCenterY >= canvasTop && viewportCenterY <= canvasBottom) {
        closestPage = i
        minDistance = 0
        break
      }
      
      const canvasCenterY = canvasTop + (wrapper ? wrapper.offsetHeight : canvas.offsetHeight) / 2
      const distance = Math.abs(viewportCenterY - canvasCenterY)
      
      if (distance < minDistance) {
        minDistance = distance
        closestPage = i
      }
    }
  }
  
  if (closestPage !== currentPage.value) {
    currentPage.value = closestPage
    jumpPage.value = closestPage
  }
}

// 获取页面文本内容
const getPageTextContent = async (pageNum) => {
  if (!pdfDoc) return null
  
  try {
    const page = await pdfDoc.getPage(pageNum)
    const textContent = await page.getTextContent()
    pageTextContents.value[pageNum] = textContent
    return textContent
  } catch (e) {
    console.error('获取文本内容失败:', e)
    return null
  }
}

// 搜索文本
const performSearch = async () => {
  if (!searchText.value.trim() || !pdfDoc) {
    searchResults.value = []
    currentSearchIndex.value = -1
    clearHighlights()
    return
  }
  
  const query = searchText.value.toLowerCase()
  const results = []
  
  // 预加载所有页面的文本内容
  for (let pageNum = 1; pageNum <= totalPages.value; pageNum++) {
    const textContent = pageTextContents.value[pageNum] || await getPageTextContent(pageNum)
    if (!textContent) continue
    
    // 搜索匹配项
    let fullText = ''
    let positions = []
    
    textContent.items.forEach((item, index) => {
      const startIdx = fullText.length
      fullText += item.str
      positions.push({
        start: startIdx,
        end: startIdx + item.str.length,
        itemIndex: index,
        item: item
      })
    })
    
    // 在全文中搜索
    let searchPos = 0
    while (true) {
      const foundIdx = fullText.toLowerCase().indexOf(query, searchPos)
      if (foundIdx === -1) break
      
      // 找到匹配项所在的文本项
      for (const pos of positions) {
        if (foundIdx >= pos.start && foundIdx < pos.end) {
          results.push({
            pageNum,
            itemIndex: pos.itemIndex,
            item: pos.item,
            matchStart: foundIdx - pos.start,
            matchLength: query.length
          })
          break
        }
      }
      
      searchPos = foundIdx + 1
    }
  }
  
  searchResults.value = results
  currentSearchIndex.value = results.length > 0 ? 0 : -1
  
  // 渲染高亮
  if (results.length > 0) {
    await renderHighlights()
    jumpToSearchResult(0)
  }
}

// 渲染搜索高亮
const renderHighlights = async () => {
  clearHighlights()
  
  if (!pdfDoc) return
  
  // 按页面分组结果
  const resultsByPage = {}
  searchResults.value.forEach((result, index) => {
    if (!resultsByPage[result.pageNum]) {
      resultsByPage[result.pageNum] = []
    }
    resultsByPage[result.pageNum].push({
      ...result,
      resultIndex: index
    })
  })
  
  // 为每个页面渲染高亮
  for (const [pageNum, pageResults] of Object.entries(resultsByPage)) {
    const highlightLayer = highlightRefs.value[pageNum]
    const canvas = pageRefs.value[pageNum]
    
    if (!highlightLayer || !canvas) continue
    
    const page = await pdfDoc.getPage(parseInt(pageNum))
    const viewport = page.getViewport({ scale: scale.value })
    
    // 设置高亮层尺寸与 canvas 相同
    highlightLayer.style.width = `${viewport.width}px`
    highlightLayer.style.height = `${viewport.height}px`
    
    // 获取文本项的位置信息
    const textContent = pageTextContents.value[pageNum]
    if (!textContent) continue
    
    // 渲染每个匹配项的高亮
    pageResults.forEach(result => {
      const item = result.item
      if (!item.transform) return
      
      // 计算文本项的位置
      const tx = pdfjsLib.Util.transform(viewport.transform, item.transform)
      
      // 计算高亮框的位置（简化版本）
      const x = tx[4]
      const y = tx[5]
      const width = item.width * scale.value
      const height = (item.height || 12) * scale.value
      
      // 创建高亮元素
      const highlightEl = document.createElement('div')
      highlightEl.className = 'search-highlight'
      if (result.resultIndex === currentSearchIndex.value) {
        highlightEl.className += ' current-highlight'
      }
      highlightEl.style.left = `${x}px`
      highlightEl.style.top = `${viewport.height - y}px`
      highlightEl.style.width = `${width}px`
      highlightEl.style.height = `${height}px`
      
      highlightLayer.appendChild(highlightEl)
    })
  }
}

// 清除所有高亮
const clearHighlights = () => {
  Object.values(highlightRefs.value).forEach(layer => {
    if (layer) {
      layer.innerHTML = ''
    }
  })
}

// 跳转到搜索结果
const jumpToSearchResult = (index) => {
  if (index < 0 || index >= searchResults.value.length) return
  
  const result = searchResults.value[index]
  currentSearchIndex.value = index
  currentPage.value = result.pageNum
  jumpPage.value = result.pageNum
  
  scrollToPage(result.pageNum)
  
  // 更新高亮样式
  renderHighlights()
}

// 搜索下一个
const searchNext = () => {
  if (searchResults.value.length === 0) {
    performSearch()
    return
  }
  
  const nextIndex = (currentSearchIndex.value + 1) % searchResults.value.length
  jumpToSearchResult(nextIndex)
}

// 搜索上一个
const searchPrev = () => {
  if (searchResults.value.length === 0) return
  
  const prevIndex = currentSearchIndex.value - 1
  if (prevIndex < 0) {
    jumpToSearchResult(searchResults.value.length - 1)
  } else {
    jumpToSearchResult(prevIndex)
  }
}

// 监听搜索文本变化
watch(searchText, () => {
  performSearch()
})

// 监听缩放变化，重新渲染高亮
watch(scale, () => {
  if (searchResults.value.length > 0) {
    nextTick(() => {
      renderHighlights()
    })
  }
})

watch(() => props.src, (newSrc) => {
  if (newSrc) {
    loadPdf(newSrc)
  }
})

defineExpose({
  reload: () => {
    if (props.src) {
      loadPdf(props.src)
    }
  },
  zoomIn,
  zoomOut,
  resetZoom,
  prevPage,
  nextPage,
  handlePageJump
})
</script>

<style scoped>
.pdf-viewer {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #1e293b;
  position: relative;
  overflow: hidden;
}

.pdf-viewer:fullscreen,
.pdf-viewer:-webkit-full-screen,
.pdf-viewer:-ms-fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 9999;
  background-color: #1e293b;
}

.fullscreen-btn {
  margin-left: 8px;
}

.pdf-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background-color: #334155;
  border-bottom: 1px solid #475569;
  flex-shrink: 0;
  position: sticky;
  top: 0;
  z-index: 10;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.toolbar-btn {
  height: 32px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #475569;
  border: none;
  border-radius: 6px;
  color: #f1f5f9;
  cursor: pointer;
  font-size: 18px;
  transition: background-color 0.2s;
}

.toolbar-btn:hover:not(:disabled) {
  background-color: #64748b;
}

.toolbar-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info,
.scale-info {
  color: #cbd5e1;
  font-size: 14px;
  min-width: 60px;
  text-align: center;
}

.scale-info {
  min-width: 50px;
}

.page-jump {
  display: flex;
  align-items: center;
  gap: 4px;
}

.page-input {
  width: 50px;
  height: 32px;
  padding: 0 8px;
  background-color: #475569;
  border: 1px solid #64748b;
  border-radius: 6px;
  color: #f1f5f9;
  font-size: 14px;
  text-align: center;
}

.page-input::placeholder {
  color: #94a3b8;
  font-size: 12px;
}

.page-input:focus {
  outline: none;
  border-color: #3b82f6;
}

.page-input::-webkit-inner-spin-button,
.page-input::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.go-btn {
  font-size: 12px;
  padding: 0 10px;
  white-space: nowrap;
}

.toolbar-center {
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 4px;
}

.search-input {
  width: 150px;
  height: 32px;
  padding: 0 10px;
  background-color: #475569;
  border: 1px solid #64748b;
  border-radius: 6px;
  color: #f1f5f9;
  font-size: 14px;
}

.search-input::placeholder {
  color: #94a3b8;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
}

.search-count {
  color: #cbd5e1;
  font-size: 12px;
  min-width: 40px;
  text-align: center;
}

.search-btn {
  height: 28px;
  padding: 0 8px;
  font-size: 14px;
}

.pdf-page-wrapper {
  position: relative;
}

.pdf-highlight-layer {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  overflow: hidden;
}

.search-highlight {
  position: absolute;
  background-color: rgba(255, 235, 59, 0.4);
  border-radius: 2px;
}

.current-highlight {
  background-color: rgba(255, 152, 0, 0.6);
}

.pdf-scroll-container {
  flex: 1;
  overflow: auto;
  padding: 16px;
  box-sizing: border-box;
}

.pdf-inner {
  width: min-content;
  min-width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.pdf-pages {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.pdf-canvas {
  display: block;
  max-width: 100%;
  height: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  transition: box-shadow 0.3s;
}

.pdf-canvas.active-page {
  box-shadow: 0 0 0 3px #3b82f6, 0 4px 20px rgba(0, 0, 0, 0.3);
}

.pdf-loading {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #60a5fa;
  font-size: 14px;
}

.pdf-error {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #ef4444;
  font-size: 14px;
  text-align: center;
}

@media (max-width: 768px) {
  .pdf-toolbar {
    padding: 6px 12px;
  }
  
  .toolbar-btn {
    height: 28px;
    padding: 0 8px;
    font-size: 16px;
  }
  
  .page-info,
  .scale-info {
    font-size: 12px;
    min-width: 50px;
  }
  
  .page-input {
    width: 40px;
    height: 28px;
    font-size: 12px;
  }
  
  .go-btn {
    font-size: 10px;
    padding: 0 6px;
  }
  
  .search-input {
    width: 80px;
    height: 28px;
    font-size: 12px;
    padding: 0 6px;
  }
  
  .search-count {
    font-size: 10px;
    min-width: 30px;
  }
  
  .search-btn {
    height: 24px;
    padding: 0 6px;
    font-size: 12px;
  }
  
  .pdf-scroll-container {
    padding: 8px;
  }
  
  .pdf-pages {
    gap: 8px;
  }
}
</style>