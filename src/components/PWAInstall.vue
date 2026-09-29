<template>
  <div v-if="showInstallButton" class="pwa-install-banner">
    <div class="pwa-install-content">
      <div class="pwa-icon">🐾</div>
      <div class="pwa-text">
        <h3>Установите VetLiver</h3>
        <p>Для быстрого доступа и работы офлайн</p>
      </div>
    </div>
    <div class="pwa-actions">
      <button @click="installPWA" class="pwa-install-btn">
        Установить
      </button>
      <button @click="dismiss" class="pwa-dismiss-btn">
        Позже
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const showInstallButton = ref(false)
let deferredPrompt = null

const installPWA = async () => {
  if (!deferredPrompt) return
  
  deferredPrompt.prompt()
  const { outcome } = await deferredPrompt.userChoice
  
  if (outcome === 'accepted') {
    console.log('Пользователь установил PWA')
    showInstallButton.value = false
    localStorage.setItem('pwa-install-dismissed', 'true')
  }
  
  deferredPrompt = null
}

const dismiss = () => {
  showInstallButton.value = false
  localStorage.setItem('pwa-install-dismissed', 'true')
  
  // Не показывать снова 7 дней
  const dismissDate = new Date()
  dismissDate.setDate(dismissDate.getDate() + 7)
  localStorage.setItem('pwa-install-dismiss-date', dismissDate.toISOString())
}

const checkDismissStatus = () => {
  const dismissed = localStorage.getItem('pwa-install-dismissed')
  if (dismissed) {
    const dismissDate = localStorage.getItem('pwa-install-dismiss-date')
    if (dismissDate && new Date(dismissDate) > new Date()) {
      return true
    }
  }
  return false
}

onMounted(() => {
  // Проверяем, не был ли баннер уже отклонен
  if (checkDismissStatus()) return
  
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferredPrompt = e
    showInstallButton.value = true
  })
  
  // Если уже установлено как PWA, скрываем
  if (window.matchMedia('(display-mode: standalone)').matches) {
    showInstallButton.value = false
  }
})

onUnmounted(() => {
  window.removeEventListener('beforeinstallprompt', () => {})
})
</script>

<style scoped>
.pwa-install-banner {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  width: 90%;
  max-width: 400px;
  background: white;
  border-radius: 12px;
  padding: 1rem;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
  z-index: 10000;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateX(-50%) translateY(100%);
    opacity: 0;
  }
  to {
    transform: translateX(-50%) translateY(0);
    opacity: 1;
  }
}

.pwa-install-content {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.pwa-icon {
  font-size: 2rem;
}

.pwa-text h3 {
  margin: 0 0 0.25rem 0;
  color: #2c3e50;
}

.pwa-text p {
  margin: 0;
  color: #7f8c8d;
  font-size: 0.9rem;
}

.pwa-actions {
  display: flex;
  gap: 0.5rem;
}

.pwa-install-btn, .pwa-dismiss-btn {
  flex: 1;
  padding: 0.75rem;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s;
}

.pwa-install-btn {
  background: #3498db;
  color: white;
}

.pwa-install-btn:hover {
  background: #2980b9;
}

.pwa-dismiss-btn {
  background: #ecf0f1;
  color: #7f8c8d;
}

.pwa-dismiss-btn:hover {
  background: #d5dbdb;
}
</style>