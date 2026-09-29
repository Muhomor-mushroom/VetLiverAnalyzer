import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

// Стили
import './assets/styles/main.css'

// Создаем приложение
const app = createApp(App)

// Используем Pinia
const pinia = createPinia()
app.use(pinia)

// Используем Router
app.use(router)

// Регистрируем кастомные директивы для PWA
app.directive('install', {
  mounted(el, binding) {
    if ('beforeinstallprompt' in window) {
      el.style.display = 'block'
      el.addEventListener('click', () => {
        binding.value()
      })
    } else {
      el.style.display = 'none'
    }
  }
})

// Миксин для PWA функциональности
app.mixin({
  methods: {
    checkConnectivity() {
      return navigator.onLine
    },
    async requestNotificationPermission() {
      if ('Notification' in window && Notification.permission === 'default') {
        const permission = await Notification.requestPermission()
        return permission === 'granted'
      }
      return Notification.permission === 'granted'
    },
    shareResults(results) {
      if (navigator.share) {
        navigator.share({
          title: 'Результаты анализа печени',
          text: this.formatResultsForShare(results),
          url: window.location.href
        })
      }
    },
    formatResultsForShare(results) {
      // Форматирование для шаринга
      return `Диагноз: ${results.diagnoses.join(', ')}`
    }
  }
})

// Глобальные свойства для PWA
app.config.globalProperties.$pwa = {
  isStandalone: window.matchMedia('(display-mode: standalone)').matches,
  isInstallable: 'beforeinstallprompt' in window,
  hasNotifications: 'Notification' in window,
  hasBackgroundSync: 'SyncManager' in window
}

app.mount('#app')

// Уведомляем о готовности Vue
window.dispatchEvent(new CustomEvent('vue-mounted'))

// Сохраняем ссылку на приложение для использования в консоли
window.VetLiverApp = app