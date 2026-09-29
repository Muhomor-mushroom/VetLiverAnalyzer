<template>
  <div class="import-export-panel">
    <div class="section">
      <h3>📥 Импорт истории</h3>
      <input 
        type="file" 
        accept=".json" 
        @change="handleFileImport"
        ref="fileInput"
        class="file-input"
      />
      <p class="helper-text">
        Поддерживаются файлы JSON, экспортированные из VetLiver Analyzer
      </p>
    </div>
    
    <div class="section">
      <h3>📤 Экспорт истории</h3>
      <button @click="exportAsJSON" class="btn-export">
        📄 Экспорт в JSON ({{ historyCount }} записей)
      </button>
      <div class="export-options">
        <label>
          <input type="checkbox" v-model="includeMetadata" />
          Включить метаданные
        </label>
      </div>
    </div>
    
    <div class="section danger-section">
      <h3>⚠️ Опасные действия</h3>
      <button @click="handleClearHistory" class="btn-danger">
        🗑️ Очистить всю историю
      </button>
      <p class="warning-text">
        Это действие нельзя отменить. Все данные будут удалены.
      </p>
    </div>
    
    <!-- Уведомления -->
    <div v-if="notification.message" 
         :class="['notification', notification.type]">
      {{ notification.message }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAnalysisStore } from '../stores/analysis'

const store = useAnalysisStore()
const fileInput = ref(null)
const includeMetadata = ref(true)
const notification = ref({ message: '', type: '' })

const historyCount = computed(() => store.historyCount)

const showNotification = (message, type = 'info') => {
  notification.value = { message, type }
  setTimeout(() => {
    notification.value = { message: '', type: '' }
  }, 3000)
}

const handleFileImport = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  if (!file.name.endsWith('.json')) {
    showNotification('Выберите файл в формате JSON', 'error')
    return
  }
  
  try {
    const result = await store.importHistory(file)
    
    if (result.success) {
      showNotification(
        `Импортировано ${result.imported} записей. Всего: ${result.total}`,
        'success'
      )
    } else {
      showNotification(`Ошибка импорта: ${result.error}`, 'error')
    }
  } catch (error) {
    showNotification('Неизвестная ошибка при импорте', 'error')
  }
  
  // Сброс input
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const exportAsJSON = () => {
  const result = store.exportHistory('json')
  if (result.success) {
    showNotification(`Экспортировано ${result.count} записей`, 'success')
  } else {
    showNotification(`Ошибка экспорта: ${result.error}`, 'error')
  }
}

const handleClearHistory = async () => {
  if (confirm('ВЫ УВЕРЕНЫ? Это удалит ВСЮ историю анализов без возможности восстановления.')) {
    const result = store.clearHistory()
    if (result.success) {
      showNotification('История успешно очищена', 'success')
    }
  }
}
</script>

<style scoped>
.import-export-panel {
  background: white;
  border-radius: 12px;
  padding: 25px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.section {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.section:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.section h3 {
  margin: 0 0 15px 0;
  color: #2c3e50;
  display: flex;
  align-items: center;
  gap: 10px;
}

.file-input {
  width: 100%;
  padding: 12px;
  border: 2px dashed #ddd;
  border-radius: 8px;
  margin-bottom: 10px;
  cursor: pointer;
}

.file-input:hover {
  border-color: #3498db;
}

.helper-text {
  font-size: 0.9rem;
  color: #7f8c8d;
  margin: 5px 0 0 0;
}

.btn-export, .btn-danger {
  width: 100%;
  padding: 15px;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.btn-export {
  background: #3498db;
  color: white;
}

.btn-export:hover {
  background: #2980b9;
  transform: translateY(-2px);
}

.btn-danger {
  background: #e74c3c;
  color: white;
  margin-bottom: 10px;
}

.btn-danger:hover {
  background: #c0392b;
}

.warning-text {
  color: #e74c3c;
  font-size: 0.9rem;
  margin: 5px 0 0 0;
}

.danger-section {
  border: 2px solid #ffeaea;
  border-radius: 8px;
  padding: 20px;
  margin-top: 20px;
}

.export-options {
  margin-top: 15px;
  padding: 10px;
  background: #f8f9fa;
  border-radius: 6px;
}

.export-options label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: #2c3e50;
}

.notification {
  padding: 15px;
  border-radius: 8px;
  margin-top: 20px;
  font-weight: 500;
}

.notification.success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.notification.error {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.notification.info {
  background: #e8f4fc;
  color: #0c5460;
  border: 1px solid #bee5eb;
}
</style>