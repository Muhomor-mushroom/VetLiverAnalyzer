<template>
  <div class="parameter-input">
    <h2>Введите биохимические показатели</h2>
    <p class="subtitle">Для {{ store.animalName }}</p>
    
    <!-- Информация о режиме -->
    <div v-if="showModeInfo" class="mode-info">
      <div class="mode-icon">{{ modeIcon }}</div>
      <div class="mode-text">
        <h3>{{ modeTitle }}</h3>
        <p>{{ modeDescription }}</p>
      </div>
    </div>
    
    <div v-if="filteredParameters.length === 0" class="no-parameters">
      <p>Пожалуйста, сначала выберите вид животного</p>
    </div>
    
    <form v-else @submit.prevent="submitForm" class="parameters-form">
      <!-- Быстрый ввод: все параметры в одной таблице -->
      <div v-if="inputMode === 'quick'" class="quick-input-table">
        <table>
          <thead>
            <tr>
              <th>Показатель</th>
              <th>Референс</th>
              <th>Значение</th>
              <th>Статус</th>
              <th>Быстрый ввод</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="param in filteredParameters" :key="param.id">
              <td class="parameter-name-cell">
                <label :for="`quick-${param.id}`" class="parameter-label">
                  {{ param.name }}
                  <span class="parameter-unit">({{ param.unit }})</span>
                </label>
              </td>
              <td class="reference-cell">
                {{ param.min }} - {{ param.max }}
              </td>
              <td class="input-cell">
                <input
                  :id="`quick-${param.id}`"
                  :value="store.inputValues[param.id] || ''"
                  @input="updateValue(param.id, $event.target.value)"
                  type="number"
                  :step="getStep(param.unit)"
                  placeholder="Введите"
                  class="quick-input-field"
                />
              </td>
              <td class="status-cell">
                <span v-if="showStatus(param.id)" :class="statusClass(param.id)">
                  {{ statusText(param.id) }}
                </span>
              </td>
              <td class="quick-actions-cell">
                <button 
                  type="button" 
                  class="quick-action-btn"
                  @click="setValue(param.id, param.min)"
                  title="Нижняя граница"
                >
                  min
                </button>
                <button 
                  type="button" 
                  class="quick-action-btn"
                  @click="setValue(param.id, (param.min + param.max) / 2)"
                  title="Среднее"
                >
                  middle
                </button>
                <button 
                  type="button" 
                  class="quick-action-btn"
                  @click="setValue(param.id, param.max)"
                  title="Верхняя граница"
                >
                  max
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <!-- Обычный ввод: по одному параметру -->
      <div v-else class="parameter-group" v-for="param in filteredParameters" :key="param.id">
        <div class="parameter-header">
          <label :for="param.id" class="parameter-label">
            {{ param.name }}
            <span class="parameter-unit">({{ param.unit }})</span>
            <span v-if="param.importance === 'high'" class="required-star">*</span>
          </label>
          <span class="reference-range">
            Референс: {{ param.min }} - {{ param.max }}
          </span>
        </div>
        
        <div class="input-container">
          <input
            :id="param.id"
            :value="store.inputValues[param.id] || ''"
            @input="updateValue(param.id, $event.target.value)"
            type="number"
            :step="getStep(param.unit)"
            placeholder="Введите значение"
            class="parameter-input-field"
            :required="inputMode === 'basic' && param.importance === 'high'"
          />
          
          <div class="input-status" v-if="showStatus(param.id)">
            <span :class="statusClass(param.id)">
              {{ statusText(param.id) }}
            </span>
          </div>
        </div>
        
        <div v-if="param.note" class="parameter-note">
          📌 {{ param.note }}
        </div>
        
        <div class="quick-buttons" v-if="showQuickButtons(param.unit)">
          <button 
            type="button" 
            class="quick-btn"
            @click="setValue(param.id, param.min)"
          >
            Нижняя граница
          </button>
          <button 
            type="button" 
            class="quick-btn"
            @click="setValue(param.id, (param.min + param.max) / 2)"
          >
            Среднее
          </button>
          <button 
            type="button" 
            class="quick-btn"
            @click="setValue(param.id, param.max)"
          >
            Верхняя граница
          </button>
        </div>
      </div>
      
     <!--  <div class="form-actions">
        <div class="mode-actions" v-if="inputMode !== 'quick'">
          <button 
            type="button" 
            @click="fillWithMedianValues" 
            class="btn-secondary"
            :disabled="filteredParameters.length === 0"
          >
            📊 Заполнить средними значениями
          </button>
          
          <button 
            type="button" 
            @click="fillWithReferenceValues" 
            class="btn-secondary"
            :disabled="filteredParameters.length === 0"
          >
            📋 Заполнить референсными значениями
          </button>
        </div>
        
        <div class="submit-actions">
          <button 
            type="button" 
            @click="clearAll" 
            class="btn-secondary"
            :disabled="Object.keys(store.inputValues).length === 0"
          >
            🗑️ Очистить все
          </button>
          <button 
            type="submit" 
            class="btn-primary"
            :disabled="!canSubmit || store.isLoading"
          >
            <span v-if="store.isLoading">Анализ...</span>
            <span v-else>🔍 Проанализировать</span>
          </button>
        </div>
      </div> -->
    </form>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAnalysisStore } from '../stores/analysis'
import { ReferenceUtils } from '../assets/data/referenceRanges'

const props = defineProps({
  inputMode: {
    type: String,
    default: 'basic',
    validator: (value) => ['basic', 'advanced', 'quick'].includes(value)
  }
})

const store = useAnalysisStore()

// Вычисляемые свойства для режимов
const showModeInfo = computed(() => {
  return props.inputMode === 'basic' || props.inputMode === 'quick'
})

const modeIcon = computed(() => {
  const icons = {
    basic: '⭐',
    advanced: '🔬',
    quick: '⚡'
  }
  return icons[props.inputMode] || '📝'
})

const modeTitle = computed(() => {
  const titles = {
    basic: 'Основные показатели',
    advanced: 'Все показатели',
    quick: 'Быстрый ввод'
  }
  return titles[props.inputMode] || 'Ввод данных'
})

const modeDescription = computed(() => {
  const descriptions = {
    basic: 'Ввод только ключевых показателей. Поля со звёздочкой (*) обязательны.',
    advanced: 'Ввод всех доступных биохимических показателей.',
    quick: 'Табличный ввод всех показателей с быстрыми кнопками заполнения.'
  }
  return descriptions[props.inputMode] || 'Введите значения биохимических показателей'
})

// Фильтрация параметров по режиму
const filteredParameters = computed(() => {
  const allParams = store.availableParameters
  
  if (!allParams || allParams.length === 0) {
    return []
  }
  
  switch (props.inputMode) {
    case 'basic':
      // Только высоковажные показатели
      return allParams.filter(param => param.importance === 'high')
    case 'advanced':
      // Все показатели
      return allParams
    case 'quick':
      // Все показатели для таблицы
      return allParams
    default:
      return allParams
  }
})

// Проверка возможности отправки формы
const canSubmit = computed(() => {
  if (filteredParameters.value.length === 0) return false
  
  if (props.inputMode === 'basic') {
    // Для базового режима должны быть заполнены все обязательные поля
    const requiredParams = filteredParameters.value.filter(p => p.importance === 'high')
    return requiredParams.every(param => store.inputValues[param.id] !== undefined && store.inputValues[param.id] !== '')
  }
  
  // Для других режимов достаточно хотя бы одного заполненного поля
  return Object.keys(store.inputValues).length > 0
})

const getStep = (unit) => {
  if (unit.includes('мг/дл')) return '0.1'
  if (unit.includes('г/дл')) return '0.01'
  return '1'
}

const showQuickButtons = (unit) => {
  return props.inputMode !== 'quick' && !unit.includes('Ед/л')
}

const updateValue = (paramId, value) => {
  store.updateInputValue(paramId, value)
}

const setValue = (paramId, value) => {
  store.updateInputValue(paramId, value.toFixed(2))
}

const clearAll = () => {
  if (confirm('Очистить все введенные значения?')) {
    store.clearCurrentAnalysis()
  }
}

const submitForm = () => {
  if (!canSubmit.value) {
    alert('Пожалуйста, заполните обязательные поля')
    return
  }
  
  store.runAnalysis()
  // Прокрутка к результатам
  setTimeout(() => {
    const resultsElement = document.querySelector('.analysis-results')
    if (resultsElement) {
      resultsElement.scrollIntoView({ behavior: 'smooth' })
    }
  }, 100)
}

const showStatus = (paramId) => {
  const value = store.inputValues[paramId]
  return value !== undefined && value !== null && value !== ''
}

const checkValue = (paramId) => {
  const value = store.inputValues[paramId]
  if (value === undefined) return null
  
  return ReferenceUtils.checkValue(
    store.selectedAnimal,
    paramId,
    value
  )
}

const statusClass = (paramId) => {
  const result = checkValue(paramId)
  if (!result) return ''
  
  return {
    'status-normal': result.valid,
    'status-low': result.status === 'low',
    'status-high': result.status === 'high',
    'status-critical-low': result.status === 'critical-low',
    'status-critical-high': result.status === 'critical-high'
  }
}

const statusText = (paramId) => {
  const result = checkValue(paramId)
  if (!result) return ''
  
  return result.message
}

const fillWithMedianValues = () => {
  if (!store.selectedAnimal || filteredParameters.value.length === 0) return
  
  const newValues = {}
  filteredParameters.value.forEach(param => {
    // Заполняем средними значениями между min и max
    newValues[param.id] = (param.min + param.max) / 2
  })
  
  Object.assign(store.inputValues, newValues)
}

const fillWithReferenceValues = () => {
  if (!store.selectedAnimal) return
  
  const refs = ReferenceUtils.getForSpecies(store.selectedAnimal)
  const newValues = {}
  
  filteredParameters.value.forEach(param => {
    if (refs[param.id]) {
      // Заполняем минимальными значениями для демонстрации
      newValues[param.id] = refs[param.id].min
    }
  })
  
  Object.assign(store.inputValues, newValues)
}
</script>

<style scoped>
.parameter-input {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.subtitle {
  color: #7f8c8d;
  margin-bottom: 2rem;
  font-size: 1.1rem;
}

/* Информация о режиме */
.mode-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: linear-gradient(135deg, #f8f9fa, #e9ecef);
  padding: 1.5rem;
  border-radius: 10px;
  margin-bottom: 2rem;
  border-left: 5px solid #3498db;
}

.mode-icon {
  font-size: 2.5rem;
  flex-shrink: 0;
}

.mode-text h3 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-size: 1.3rem;
}

.mode-text p {
  margin: 0;
  color: #6c757d;
  font-size: 0.95rem;
}

.no-parameters {
  text-align: center;
  padding: 3rem;
  background: #f8f9fa;
  border-radius: 8px;
  color: #6c757d;
}

.parameters-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* Быстрый ввод - таблица */
.quick-input-table {
  overflow-x: auto;
  margin-bottom: 1rem;
}

.quick-input-table table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  border-radius: 8px;
  overflow: hidden;
}

.quick-input-table th {
  background: #2c3e50;
  color: white;
  padding: 12px 15px;
  text-align: left;
  font-weight: 600;
  font-size: 0.9rem;
  white-space: nowrap;
}

.quick-input-table td {
  padding: 10px 15px;
  border-bottom: 1px solid #eee;
  vertical-align: middle;
}

.quick-input-table tr:hover {
  background: #f8f9fa;
}

.parameter-name-cell {
  min-width: 200px;
}

.reference-cell {
  min-width: 100px;
  font-family: monospace;
  font-weight: 500;
  color: #495057;
}

.input-cell {
  min-width: 120px;
}

.status-cell {
  min-width: 150px;
}

.quick-actions-cell {
  min-width: 120px;
  white-space: nowrap;
}

.parameter-label {
  font-weight: 600;
  color: #2c3e50;
  display: block;
  margin-bottom: 5px;
}

.parameter-unit {
  color: #6c757d;
  font-weight: normal;
  font-size: 0.9rem;
}

.quick-input-field {
  width: 100%;
  padding: 8px 8px;
  border: 2px solid #dee2e6;
  border-radius: 6px;
  font-size: 0.95rem;
  font-family: monospace;
  transition: border-color 0.3s;
}

.quick-input-field:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.2);
}

.quick-action-btn {
  width: 40px;
  height: 32px;
  border: 1px solid #dee2e6;
  background: white;
  border-radius: 4px;
  margin: 0 4px;
  cursor: pointer;
  font-size: 0.7rem;
  transition: all 0.2s;
}

.quick-action-btn:hover {
  background: #3498db;
  color: white;
  border-color: #3498db;
}

/* Обычный ввод */
.parameter-group {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 1rem;
  background: #f8f9fa;
}

.parameter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.parameter-label {
  font-weight: 600;
  color: #2c3e50;
}

.required-star {
  color: #e74c3c;
  margin-left: 3px;
}

.reference-range {
  background: #e3f2fd;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-size: 0.9rem;
  color: #1565c0;
  font-family: monospace;
}

.input-container {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.parameter-input-field {
  flex: 1;
  padding: 0.75rem;
  border: 2px solid #ddd;
  border-radius: 6px;
  font-size: 1rem;
  min-width: 200px;
  font-family: monospace;
}

.parameter-input-field:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.2);
}

.input-status {
  min-width: 150px;
}

.status-normal, .status-low, .status-high,
.status-critical-low, .status-critical-high {
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-size: 0.9rem;
  font-weight: 500;
  display: inline-block;
}

.status-normal {
  background: #d4edda;
  color: #155724;
}

.status-low {
  background: #fff3cd;
  color: #856404;
}

.status-high {
  background: #f8d7da;
  color: #721c24;
}

.status-critical-low {
  background: #dc3545;
  color: white;
  font-weight: bold;
}

.status-critical-high {
  background: #fd7e14;
  color: white;
  font-weight: bold;
}

.parameter-note {
  margin-top: 0.5rem;
  font-size: 0.9rem;
  color: #6c757d;
  font-style: italic;
  padding: 8px;
  background: rgba(255, 193, 7, 0.1);
  border-radius: 4px;
  border-left: 3px solid #ffc107;
}

.quick-buttons {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.5rem;
  flex-wrap: wrap;
}

.quick-btn {
  padding: 0.25rem 0.75rem;
  background: #e9ecef;
  border: none;
  border-radius: 4px;
  font-size: 0.8rem;
  cursor: pointer;
  color: #495057;
  transition: background 0.2s;
}

.quick-btn:hover {
  background: #dee2e6;
}

/* Действия формы */
.form-actions {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid #eee;
}

.mode-actions {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.submit-actions {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.btn-primary, .btn-secondary {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.3s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-primary {
  background: #3498db;
  color: white;
  font-weight: 600;
}

.btn-primary:hover:not(:disabled) {
  background: #2980b9;
}

.btn-primary:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
  opacity: 0.7;
}

.btn-secondary {
  background: #95a5a6;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background: #7f8c8d;
}

.btn-secondary:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
  opacity: 0.7;
}

/* Адаптивность */
@media (max-width: 768px) {
  .quick-input-table {
    font-size: 0.85rem;
  }
  
  .quick-input-table th,
  .quick-input-table td {
    padding: 8px 10px;
  }
  
  .input-container {
    flex-direction: column;
    align-items: stretch;
  }
  
  .input-status {
    min-width: auto;
    text-align: center;
  }
  
  .submit-actions {
    flex-direction: column;
  }
  
  .btn-primary, .btn-secondary {
    width: 100%;
    justify-content: center;
  }

  @media (max-width: 347px) {
    .parameter-input > h2 {
      font-size: 15px;
    }
    .subtitle {
      font-size: 13px;
    }

    .mode-info {
      display: flex;
      flex-direction: column;
    }
    .mode-icon {
      font-size: 20px;
    }
    .mode-text > h3 {
      font-size: 13px;
    }
    .mode-text > p {
      font-size: 9px;
    }

    .parameter-header {
      display: flex;
      flex-direction: column;
    }
    .parameter-label {
      font-size: 7px;
    }
    .parameter-unit {
      font-size: 8px;
    }
    .reference-range {
      font-size: 10px;
    }
    .parameter-input-field {
      font-size: 7px;
      width: 50px !important;
      min-width: 85px;
    }
    .parameter-note {
      font-size: 9px;
    }

    .btn-secondary {
      font-size: 10px;
    }

    .submit-actions > .btn-primary {
      font-size: 11px;
    }
  }
}
</style>