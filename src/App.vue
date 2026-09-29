<template>
  <div id="app">
    <OfflineIndicator v-if="!isOnline" />
    
    <nav class="app-nav">
      <router-link to="/">Главная</router-link>
      <router-link to="/analysis">Анализ</router-link>
      <router-link to="/history">История</router-link>
      <router-link to="/reference">Референсы</router-link>
      <router-link to="/comparison">Сравнение</router-link>
    </nav>
    
    <main class="app-main">
      <router-view />
    </main>
    
    <footer class="app-footer">
      <p>Для ветеринарных врачей. Не заменяет клинический осмотр.</p>
    </footer>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue'
import OfflineIndicator from './components/OfflineIndicator.vue'

export default {
  name: 'App',
  components: {
    OfflineIndicator,
  },
  setup() {
    const isOnline = ref(navigator.onLine)
    
    const updateOnlineStatus = () => {
      isOnline.value = navigator.onLine
    }
    
    onMounted(() => {
      window.addEventListener('online', updateOnlineStatus)
      window.addEventListener('offline', updateOnlineStatus)
    })
    
    onUnmounted(() => {
      window.removeEventListener('online', updateOnlineStatus)
      window.removeEventListener('offline', updateOnlineStatus)
    })
    
    return {
      isOnline
    }
  }
}
</script>

<style scoped>
.app-nav {
  background: #2c3e50;
  padding: 1rem;
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.app-nav a {
  color: white;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
}

.app-nav a.router-link-active {
  background: #3498db;
}

.app-main {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.app-footer {
  text-align: center;
  padding: 1rem;
  background: #f5f5f5;
  margin-top: 2rem;
  font-size: 0.9rem;
  color: #666;
}

.method-switcher-container {
  position: fixed;
  top: 80px;
  margin-bottom: 100px;
  left: 50%;
  z-index: 999;
}

@media (max-width: 768px) {
  .method-switcher-container {
    top: auto;
    bottom: 20px;
    right: 20px;
  }
}
@media (max-width: 347px) {
  .app-nav > a {
    font-size: 14px;
    padding: 1rem 0;
  }
  .app-footer {
    font-size: 10px;
  }
}
</style>