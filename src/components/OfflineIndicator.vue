<template>
  <!-- Основной офлайн-баннер -->
  <div v-if="showOfflineBanner" class="offline-banner" :class="{ 'fade-in': isVisible }">
    <div class="offline-content">
      <div class="offline-icon">📶</div>
      <div class="offline-text">
        <h3>Работа в офлайн-режиме</h3>
        <p>Приложение работает без интернета. Некоторые функции могут быть ограничены.</p>
        <div class="offline-stats">
          <span class="stat">
            <span class="stat-icon">💾</span>
            <span class="stat-text">Данные сохраняются локально</span>
          </span>
          <span class="stat">
            <span class="stat-icon">✅</span>
            <span class="stat-text">Анализ доступен</span>
          </span>
          <span class="stat">
            <span class="stat-icon">📋</span>
            <span class="stat-text">История доступна</span>
          </span>
        </div>
      </div>
      <button @click="hideBanner" class="close-btn" title="Скрыть">
        ×
      </button>
    </div>
    <div class="reconnection-progress" v-if="isReconnecting">
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: reconnectProgress + '%' }"></div>
      </div>
      <span class="progress-text">Попытка переподключения... {{ reconnectProgress }}%</span>
    </div>
  </div>

  <!-- Плавающая кнопка для ручного переподключения -->
  <button 
    v-if="!isOnline && !showOfflineBanner" 
    @click="showOfflineBanner = true"
    class="floating-offline-btn"
    :class="{ 'pulse': showPulse }"
    title="Показать статус подключения"
  >
    <span class="btn-icon">📶</span>
    <span class="btn-text">Офлайн</span>
  </button>

  <!-- Мини-индикатор в углу экрана -->
  <div v-if="showMiniIndicator && !showOfflineBanner" class="mini-indicator">
    <div class="mini-indicator-content" @click="showOfflineBanner = true">
      <span class="mini-icon">📶</span>
      <span class="mini-text">Офлайн</span>
    </div>
  </div>

  <!-- Уведомление о восстановлении подключения -->
  <div v-if="showOnlineNotification" class="online-notification" :class="{ 'slide-in': isOnlineVisible }">
    <div class="online-content">
      <div class="online-icon">🌐</div>
      <div class="online-text">
        <h3>Подключение восстановлено!</h3>
        <p>Интернет снова доступен. Все функции приложения восстановлены.</p>
      </div>
      <button @click="hideOnlineNotification" class="online-close-btn">
        ×
      </button>
    </div>
  </div>

  <!-- Уведомление об ошибке синхронизации -->
  <div v-if="showSyncError" class="sync-error-notification">
    <div class="sync-error-content">
      <div class="sync-error-icon">⚠️</div>
      <div class="sync-error-text">
        <h3>Ошибка синхронизации</h3>
        <p>Не удалось синхронизировать данные при восстановлении подключения.</p>
      </div>
      <button @click="retrySync" class="sync-retry-btn">
        Повторить
      </button>
      <button @click="dismissSyncError" class="sync-dismiss-btn">
        Пропустить
      </button>
    </div>
  </div>

  <!-- Контекстное меню офлайн-режима -->
  <div v-if="showOfflineMenu" class="offline-context-menu">
    <div class="menu-header">
      <h4>Офлайн-режим</h4>
      <button @click="closeMenu" class="menu-close-btn">×</button>
    </div>
    <div class="menu-content">
      <div class="menu-section">
        <h5>Статус подключения</h5>
        <div class="connection-status">
          <span class="status-indicator" :class="{ 'online': isOnline, 'offline': !isOnline }"></span>
          <span>{{ isOnline ? 'Онлайн' : 'Офлайн' }}</span>
        </div>
      </div>
      
      <div class="menu-section">
        <h5>Локальное хранилище</h5>
        <div class="storage-info">
          <div class="storage-bar">
            <div class="storage-fill" :style="{ width: storageUsage + '%' }"></div>
          </div>
          <span class="storage-text">{{ storageUsed }} / {{ storageTotal }}</span>
        </div>
      </div>
      
      <div class="menu-section">
        <h5>Доступные функции</h5>
        <ul class="functions-list">
          <li v-for="func in availableFunctions" :key="func.id" class="function-item">
            <span class="func-icon">{{ func.icon }}</span>
            <span class="func-name">{{ func.name }}</span>
            <span class="func-status" :class="{ 'available': func.available }">
              {{ func.available ? '✓' : '✗' }}
            </span>
          </li>
        </ul>
      </div>
      
      <div class="menu-section">
        <button @click="clearCache" class="menu-btn cache-btn">
          🗑️ Очистить кэш
        </button>
        <button @click="exportLocalData" class="menu-btn export-btn">
          📤 Экспорт данных
        </button>
        <button v-if="hasPendingSync" @click="forceSync" class="menu-btn sync-btn">
          🔄 Синхронизировать
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useAnalysisStore } from '../stores/analysis'

const store = useAnalysisStore()

// Состояния
const isOnline = ref(navigator.onLine)
const showOfflineBanner = ref(!navigator.onLine)
const showOnlineNotification = ref(false)
const showMiniIndicator = ref(false)
const showOfflineMenu = ref(false)
const showSyncError = ref(false)
const isVisible = ref(false)
const isOnlineVisible = ref(false)
const isReconnecting = ref(false)
const reconnectProgress = ref(0)
const reconnectAttempts = ref(0)
const showPulse = ref(false)
const hasPendingSync = ref(false)
const lastSyncTime = ref(null)

// Константы
const MAX_RECONNECT_ATTEMPTS = 3
const RECONNECT_INTERVAL = 3000 // 3 секунды
const BANNER_TIMEOUT = 5000 // 5 секунд для автоскрытия онлайн-уведомления
const MINI_INDICATOR_TIMEOUT = 3000 // 3 секунды для показа мини-индикатора

// Доступные функции в офлайн-режиме
const availableFunctions = computed(() => [
  { id: 'analysis', name: 'Биохимический анализ', icon: '🔬', available: true },
  { id: 'history', name: 'Просмотр истории', icon: '📋', available: true },
  { id: 'reference', name: 'Справочные значения', icon: '📚', available: true },
  { id: 'export', name: 'Экспорт данных', icon: '📤', available: true },
  { id: 'sync', name: 'Синхронизация', icon: '🔄', available: isOnline.value },
  { id: 'updates', name: 'Обновления', icon: '🔄', available: false }
])

// Статистика хранилища
const storageUsed = computed(() => {
  try {
    const history = localStorage.getItem('vetLiverAnalysisHistory')
    return history ? `${(history.length / 1024).toFixed(1)} KB` : '0 KB'
  } catch {
    return '0 KB'
  }
})

const storageTotal = computed(() => {
  // Обычно лимит localStorage 5-10 MB
  return '5 MB'
})

const storageUsage = computed(() => {
  try {
    const history = localStorage.getItem('vetLiverAnalysisHistory')
    const used = history ? history.length : 0
    // Предполагаем лимит 5 MB (5 * 1024 * 1024 байт)
    const total = 5 * 1024 * 1024
    return Math.min((used / total) * 100, 100).toFixed(1)
  } catch {
    return 0
  }
})

// Инициализация
onMounted(() => {
  setupEventListeners()
  checkConnection()
  startConnectionMonitor()
  setupPulseAnimation()
  
  // Показываем баннер с анимацией
  setTimeout(() => {
    isVisible.value = true
  }, 100)
})

onUnmounted(() => {
  removeEventListeners()
  stopConnectionMonitor()
  stopPulseAnimation()
})

// Настройка обработчиков событий
const setupEventListeners = () => {
  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)
  window.addEventListener('visibilitychange', handleVisibilityChange)
  document.addEventListener('keydown', handleKeyPress)
}

const removeEventListeners = () => {
  window.removeEventListener('online', handleOnline)
  window.removeEventListener('offline', handleOffline)
  window.removeEventListener('visibilitychange', handleVisibilityChange)
  document.removeEventListener('keydown', handleKeyPress)
}

// Обработчики событий
const handleOnline = () => {
  console.log('Соединение восстановлено')
  isOnline.value = true
  showOfflineBanner.value = false
  showMiniIndicator.value = false
  isReconnecting.value = false
  reconnectAttempts.value = 0
  
  // Показываем уведомление о восстановлении
  showOnlineNotification.value = true
  setTimeout(() => {
    isOnlineVisible.value = true
  }, 100)
  
  // Автоматически скрываем через 5 секунд
  setTimeout(() => {
    hideOnlineNotification()
  }, BANNER_TIMEOUT)
  
  // Пытаемся синхронизировать
  attemptSync()
}

const handleOffline = () => {
  console.log('Соединение потеряно')
  isOnline.value = false
  showOfflineBanner.value = true
  showMiniIndicator.value = true
  showOnlineNotification.value = false
  isOnlineVisible.value = false
  
  // Запускаем процесс переподключения
  startReconnection()
  
  // Скрываем мини-индикатор через 3 секунды
  setTimeout(() => {
    if (!isOnline.value) {
      showMiniIndicator.value = false
    }
  }, MINI_INDICATOR_TIMEOUT)
}

const handleVisibilityChange = () => {
  if (!document.hidden) {
    checkConnection()
  }
}

const handleKeyPress = (event) => {
  // Ctrl+Shift+O для открытия меню офлайн-режима
  if (event.ctrlKey && event.shiftKey && event.key === 'O') {
    event.preventDefault()
    toggleOfflineMenu()
  }
}

// Проверка соединения
const checkConnection = () => {
  // Используем fetch для проверки реального соединения
  if (navigator.onLine) {
    fetch('https://httpbin.org/status/200', {
      method: 'HEAD',
      mode: 'no-cors',
      cache: 'no-cache'
    })
      .then(() => {
        if (!isOnline.value) {
          handleOnline()
        }
      })
      .catch(() => {
        if (isOnline.value) {
          handleOffline()
        }
      })
  }
}

// Мониторинг соединения
let connectionMonitor = null
const startConnectionMonitor = () => {
  connectionMonitor = setInterval(checkConnection, 30000) // Проверка каждые 30 секунд
}

const stopConnectionMonitor = () => {
  if (connectionMonitor) {
    clearInterval(connectionMonitor)
  }
}

// Процесс переподключения
let reconnectTimer = null
const startReconnection = () => {
  if (reconnectAttempts.value >= MAX_RECONNECT_ATTEMPTS) {
    console.log('Достигнуто максимальное количество попыток переподключения')
    return
  }
  
  isReconnecting.value = true
  reconnectProgress.value = 0
  
  // Анимация прогресса
  const progressInterval = setInterval(() => {
    reconnectProgress.value += 10
    if (reconnectProgress.value >= 100) {
      clearInterval(progressInterval)
      reconnectAttempts.value++
      
      // Проверяем соединение
      checkConnection()
      
      if (!isOnline.value && reconnectAttempts.value < MAX_RECONNECT_ATTEMPTS) {
        // Пытаемся снова через интервал
        setTimeout(startReconnection, RECONNECT_INTERVAL)
      } else {
        isReconnecting.value = false
      }
    }
  }, 300)
}

// Синхронизация
const attemptSync = () => {
  if (!isOnline.value) return
  
  console.log('Попытка синхронизации данных...')
  hasPendingSync.value = true
  
  // Имитация синхронизации
  setTimeout(() => {
    const success = Math.random() > 0.3 // 70% успешных синхронизаций
    
    if (success) {
      console.log('Синхронизация успешна')
      hasPendingSync.value = false
      lastSyncTime.value = new Date().toISOString()
    } else {
      console.log('Ошибка синхронизации')
      showSyncError.value = true
    }
  }, 2000)
}

const retrySync = () => {
  showSyncError.value = false
  attemptSync()
}

const forceSync = () => {
  attemptSync()
}

const dismissSyncError = () => {
  showSyncError.value = false
}

// Действия пользователя
const hideBanner = () => {
  isVisible.value = false
  setTimeout(() => {
    showOfflineBanner.value = false
  }, 300)
}

const hideOnlineNotification = () => {
  isOnlineVisible.value = false
  setTimeout(() => {
    showOnlineNotification.value = false
  }, 300)
}

const toggleOfflineMenu = () => {
  showOfflineMenu.value = !showOfflineMenu.value
}

const closeMenu = () => {
  showOfflineMenu.value = false
}

const clearCache = () => {
  if (confirm('Очистить кэш приложения? Это удалит временные данные, но сохранит историю анализов.')) {
    // Очищаем только временные данные
    const history = localStorage.getItem('vetLiverAnalysisHistory')
    localStorage.clear()
    if (history) {
      localStorage.setItem('vetLiverAnalysisHistory', history)
    }
    alert('Кэш очищен!')
    showOfflineMenu.value = false
  }
}

const exportLocalData = () => {
  store.exportHistory()
  showOfflineMenu.value = false
}

// Анимация пульсации для плавающей кнопки
let pulseInterval = null
const setupPulseAnimation = () => {
  pulseInterval = setInterval(() => {
    showPulse.value = !showPulse.value
  }, 2000)
}

const stopPulseAnimation = () => {
  if (pulseInterval) {
    clearInterval(pulseInterval)
  }
}

// Методы для внешнего использования
const showIndicator = () => {
  showOfflineBanner.value = true
  isVisible.value = true
}

const hideIndicator = () => {
  hideBanner()
}

// Экспортируем методы для использования в других компонентах
defineExpose({
  showIndicator,
  hideIndicator,
  checkConnection,
  isOnline
})
</script>

<style scoped>
/* Основной офлайн-баннер */
.offline-banner {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: linear-gradient(135deg, #ff9800, #ff5722);
  color: white;
  z-index: 9999;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  transform: translateY(-100%);
  opacity: 0;
  transition: transform 0.4s ease, opacity 0.4s ease;
}

.offline-banner.fade-in {
  transform: translateY(0);
  opacity: 1;
}

.offline-content {
  display: flex;
  align-items: center;
  padding: 15px 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.offline-icon {
  font-size: 2rem;
  margin-right: 15px;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

.offline-text {
  flex: 1;
}

.offline-text h3 {
  margin: 0 0 5px 0;
  font-size: 1.2rem;
  font-weight: 600;
}

.offline-text p {
  margin: 0 0 10px 0;
  opacity: 0.9;
  font-size: 0.95rem;
}

.offline-stats {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.stat {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.85rem;
  opacity: 0.9;
}

.stat-icon {
  font-size: 1rem;
}

.close-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  font-size: 1.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s;
  margin-left: 15px;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* Прогресс переподключения */
.reconnection-progress {
  background: rgba(0, 0, 0, 0.2);
  padding: 8px 20px;
}

.progress-bar {
  width: 100%;
  height: 4px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
  overflow: hidden;
  margin-bottom: 5px;
}

.progress-fill {
  height: 100%;
  background: white;
  border-radius: 2px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 0.8rem;
  opacity: 0.9;
  display: block;
  text-align: center;
}

/* Плавающая кнопка */
.floating-offline-btn {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: linear-gradient(135deg, #ff9800, #ff5722);
  color: white;
  border: none;
  border-radius: 25px;
  padding: 10px 20px;
  cursor: pointer;
  z-index: 9998;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  gap: 8px;
  transition: transform 0.3s, box-shadow 0.3s;
  animation: slideInRight 0.5s ease;
}

@keyframes slideInRight {
  from { transform: translateX(100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}

.floating-offline-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.3);
}

.floating-offline-btn.pulse {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { box-shadow: 0 4px 12px rgba(255, 87, 34, 0.4); }
  50% { box-shadow: 0 4px 20px rgba(255, 87, 34, 0.8); }
  100% { box-shadow: 0 4px 12px rgba(255, 87, 34, 0.4); }
}

.btn-icon {
  font-size: 1.2rem;
}

.btn-text {
  font-weight: 600;
  font-size: 0.9rem;
}

/* Мини-индикатор */
.mini-indicator {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9997;
  animation: slideInTop 0.5s ease;
}

@keyframes slideInTop {
  from { transform: translateY(-100%); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.mini-indicator-content {
  background: rgba(255, 152, 0, 0.9);
  color: white;
  padding: 6px 12px;
  border-radius: 15px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  transition: background 0.3s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.mini-indicator-content:hover {
  background: rgba(255, 152, 0, 1);
}

.mini-icon {
  font-size: 0.9rem;
}

.mini-text {
  font-size: 0.75rem;
}

/* Уведомление о восстановлении подключения */
.online-notification {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: linear-gradient(135deg, #4CAF50, #2E7D32);
  color: white;
  z-index: 9999;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  transform: translateY(-100%);
  opacity: 0;
  transition: transform 0.4s ease, opacity 0.4s ease;
}

.online-notification.slide-in {
  transform: translateY(0);
  opacity: 1;
}

.online-content {
  display: flex;
  align-items: center;
  padding: 15px 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.online-icon {
  font-size: 2rem;
  margin-right: 15px;
  animation: spin 1s ease;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.online-text {
  flex: 1;
}

.online-text h3 {
  margin: 0 0 5px 0;
  font-size: 1.2rem;
  font-weight: 600;
}

.online-text p {
  margin: 0;
  opacity: 0.9;
  font-size: 0.95rem;
}

.online-close-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  font-size: 1.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s;
  margin-left: 15px;
}

.online-close-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* Уведомление об ошибке синхронизации */
.sync-error-notification {
  position: fixed;
  bottom: 20px;
  left: 20px;
  right: 20px;
  max-width: 400px;
  background: white;
  border-left: 4px solid #f44336;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  z-index: 9999;
  border-radius: 8px;
  overflow: hidden;
  animation: slideInLeft 0.5s ease;
}

@keyframes slideInLeft {
  from { transform: translateX(-100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}

.sync-error-content {
  display: flex;
  align-items: center;
  padding: 15px;
  gap: 15px;
}

.sync-error-icon {
  font-size: 1.5rem;
  color: #f44336;
}

.sync-error-text {
  flex: 1;
}

.sync-error-text h3 {
  margin: 0 0 5px 0;
  color: #333;
  font-size: 1rem;
}

.sync-error-text p {
  margin: 0;
  color: #666;
  font-size: 0.9rem;
}

.sync-retry-btn, .sync-dismiss-btn {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.sync-retry-btn {
  background: #4CAF50;
  color: white;
}

.sync-retry-btn:hover {
  background: #388E3C;
}

.sync-dismiss-btn {
  background: #f5f5f5;
  color: #666;
  margin-left: 8px;
}

.sync-dismiss-btn:hover {
  background: #e0e0e0;
}

/* Контекстное меню офлайн-режима */
.offline-context-menu {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  z-index: 10000;
  width: 90%;
  max-width: 400px;
  animation: scaleIn 0.3s ease;
}

@keyframes scaleIn {
  from { transform: translate(-50%, -50%) scale(0.9); opacity: 0; }
  to { transform: translate(-50%, -50%) scale(1); opacity: 1; }
}

.menu-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: linear-gradient(135deg, #2196F3, #0D47A1);
  color: white;
  border-radius: 12px 12px 0 0;
}

.menu-header h4 {
  margin: 0;
  font-size: 1.2rem;
}

.menu-close-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  font-size: 1.2rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s;
}

.menu-close-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.menu-content {
  padding: 20px;
}

.menu-section {
  margin-bottom: 25px;
}

.menu-section:last-child {
  margin-bottom: 0;
}

.menu-section h5 {
  margin: 0 0 15px 0;
  color: #333;
  font-size: 1rem;
  font-weight: 600;
}

.connection-status {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1rem;
}

.status-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
}

.status-indicator.online {
  background: #4CAF50;
  box-shadow: 0 0 8px rgba(76, 175, 80, 0.6);
}

.status-indicator.offline {
  background: #f44336;
  box-shadow: 0 0 8px rgba(244, 67, 54, 0.6);
}

.storage-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.storage-bar {
  width: 100%;
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
}

.storage-fill {
  height: 100%;
  background: linear-gradient(90deg, #4CAF50, #8BC34A);
  border-radius: 4px;
  transition: width 0.5s ease;
}

.storage-text {
  font-size: 0.85rem;
  color: #666;
  text-align: right;
}

.functions-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.function-item {
  display: flex;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}

.function-item:last-child {
  border-bottom: none;
}

.func-icon {
  font-size: 1.2rem;
  margin-right: 12px;
  width: 24px;
  text-align: center;
}

.func-name {
  flex: 1;
  color: #333;
  font-size: 0.95rem;
}

.func-status {
  font-size: 1rem;
  font-weight: bold;
}

.func-status.available {
  color: #4CAF50;
}

.func-status:not(.available) {
  color: #f44336;
}

.menu-btn {
  width: 100%;
  padding: 12px;
  margin-bottom: 10px;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s;
}

.menu-btn:last-child {
  margin-bottom: 0;
}

.cache-btn {
  background: #ff9800;
  color: white;
}

.cache-btn:hover {
  background: #f57c00;
}

.export-btn {
  background: #2196F3;
  color: white;
}

.export-btn:hover {
  background: #1976D2;
}

.sync-btn {
  background: #4CAF50;
  color: white;
}

.sync-btn:hover {
  background: #388E3C;
}

/* Адаптивность */
@media (max-width: 768px) {
  .offline-content,
  .online-content {
    padding: 12px 15px;
  }
  
  .offline-stats {
    flex-direction: column;
    gap: 10px;
  }
  
  .floating-offline-btn {
    bottom: 10px;
    right: 10px;
    padding: 8px 16px;
  }
  
  .sync-error-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .sync-retry-btn,
  .sync-dismiss-btn {
    align-self: flex-end;
  }
}

@media (max-width: 480px) {
  .offline-text h3 {
    font-size: 1rem;
  }
  
  .offline-text p {
    font-size: 0.85rem;
  }
  
  .stat {
    font-size: 0.8rem;
  }
  
  .floating-offline-btn .btn-text {
    display: none;
  }
  
  .floating-offline-btn {
    padding: 10px;
    width: 46px;
    height: 46px;
    border-radius: 50%;
  }
}
</style>