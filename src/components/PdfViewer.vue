<template>
  <div class="pdf-container" ref="container">
    <iframe
      :src="props.src"
      type="application/pdf"
      class="pdf-iframe"
      :title="title"
      @load="onLoad"
    ></iframe>
    <div v-if="isLoading" class="pdf-loading">
      <span>加载中...</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from 'vue'

const props = defineProps({
  src: {
    type: String,
    required: true
  },
  title: {
    type: String,
    default: 'PDF Document'
  }
})

const emit = defineEmits(['loaded'])

const container = ref(null)
const isLoading = ref(true)

const onLoad = () => {
  isLoading.value = false
  emit('loaded')
}

onMounted(() => {
  isLoading.value = false
})

watch(() => props.src, () => {
  isLoading.value = true
  nextTick(() => {
    isLoading.value = false
  })
})

defineExpose({
  reload: () => {
    isLoading.value = true
    nextTick(() => {
      isLoading.value = false
    })
  }
})
</script>

<style scoped>
.pdf-container {
  width: 100%;
  min-height: 100%;
  background-color: #1e293b;
  padding: 10px;
  box-sizing: border-box;
  display: flex;
  justify-content: center;
  position: relative;
}

.pdf-iframe {
  display: block;
  width: 100%;
  min-height: 600px;
  border: none;
  border-radius: 8px;
}

.pdf-loading {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #60a5fa;
  font-size: 14px;
}
</style>
