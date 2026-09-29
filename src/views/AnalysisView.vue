<template>
  <div class="analysis-view">
    <div class="analysis-header">
      <h1>Ветеринарная диагностика</h1>
      <p class="header-subtitle">Биохимический анализ печени и общий анализ крови</p>

      <div class="breadcrumbs">
        <span class="breadcrumb-step" :class="{ active: currentStep === 1 }">
          <span class="step-number">1</span>
          <span class="step-text">Выбор животного</span>
        </span>
        <span class="breadcrumb-divider">→</span>
        <span class="breadcrumb-step" :class="{ active: currentStep === 2 }">
          <span class="step-number">2</span>
          <span class="step-text">Ввод показателей</span>
        </span>
        <span class="breadcrumb-divider">→</span>
        <span class="breadcrumb-step" :class="{ active: currentStep === 3 }">
          <span class="step-number">3</span>
          <span class="step-text">Результаты анализа</span>
        </span>
      </div>
    </div>

    <div class="analysis-content">
      <div class="left-column">
        <!-- Шаг 1 -->
        <div v-show="currentStep >= 1" class="step-section">
          <div class="step-header">
            <h2>Шаг 1: Выберите вид животного</h2>
            <p>Выберите животное из списка ниже. Для каждого вида доступны специфические показатели.</p>
          </div>
          <AnimalSelector />
          <div v-if="store.selectedAnimal" class="selected-animal-summary">
            <div class="summary-card">
              <div class="summary-header">
                <span class="animal-icon">{{ getAnimalIcon(store.selectedAnimal) }}</span>
                <h3>{{ store.animalName }}</h3>
              </div>
              <div class="summary-stats">
                <div class="stat">
                  <span class="stat-label">Доступно показателей биохимии:</span>
                  <span class="stat-value">{{ store.availableParameters.length }}</span>
                </div>
                <div class="stat">
                  <span class="stat-label">Категория:</span>
                  <span class="stat-value">{{ getAnimalCategory(store.selectedAnimal) }}</span>
                </div>
              </div>
              <div class="essential-parameters">
                <h4>Ключевые показатели биохимии:</h4>
                <div class="parameters-list">
                  <span v-for="param in essentialParameters" :key="param.id" class="parameter-tag"
                    @click="scrollToParameter(param.id)" :title="param.note">
                    {{ param.id }}
                  </span>
                </div>
              </div>
              <button @click="goToStep2" class="btn-next-step" :disabled="!store.selectedAnimal">
                Далее: Ввод показателей ↓
              </button>
            </div>
          </div>
        </div>

        <!-- Шаг 2 -->
        <div v-show="currentStep >= 2" class="step-section" ref="parameterInputSection">
          <div class="step-header">
            <div class="step-header-top">
              <h2>Шаг 2: Введите показатели</h2>
              <button @click="goToStep1" class="btn-prev-step">← Назад к выбору</button>
            </div>
            <p>Выберите тип анализа и введите соответствующие показатели.</p>

            <div class="tabs">
              <button :class="{ active: activeTab === 'biochemistry' }" @click="activeTab = 'biochemistry'">
                🧪 Биохимия печени
              </button>
              <button :class="{ active: activeTab === 'cbc' }" @click="activeTab = 'cbc'">
                🩸 Общий анализ крови
              </button>
            </div>

            <div v-if="activeTab === 'biochemistry'" class="input-mode-selector">
              <button @click="fillWithBasicValues" :class="{ active: inputMode === 'basic' }" class="mode-btn">
                ⭐ Основные показатели
              </button>
              <button @click="fillWithAllValues" :class="{ active: inputMode === 'advanced' }" class="mode-btn">
                🔬 Все показатели
              </button>
              <button @click="fillWithQuickValues" :class="{ active: inputMode === 'quick' }" class="mode-btn">
                ⚡ Быстрый ввод
              </button>
            </div>
          </div>

          <div v-show="activeTab === 'biochemistry'">
            <ParameterInput v-if="store.selectedAnimal" :input-mode="inputMode" />
          </div>

          <div v-show="activeTab === 'cbc'">
            <CbcInput ref="cbcInputRef" :species="store.selectedAnimal" :initial-values="localCbcValues"
              @update:values="val => localCbcValues = val" @update:result="handleCbcResult" :auto-analyze="false" />
          </div>

          <div class="input-tips">
            <div class="tip-card">
              <div class="tip-icon">💡</div>
              <div class="tip-content">
                <h4>Советы по вводу данных:</h4>
                <ul>
                  <li>Значения вводите в тех единицах измерения, в которых проводился анализ</li>
                  <li>Используйте десятичную точку (.) для дробных чисел</li>
                  <li>Для расчёта биохимии можно ввести только основные показатели</li>
                </ul>
              </div>
            </div>
          </div>

          <div class="input-actions">
            <template v-if="activeTab === 'biochemistry'">
              <button @click="fillWithReferenceValues" class="btn-secondary" :disabled="!store.selectedAnimal">
                📋 Заполнить референсными значениями
              </button>
              <button @click="clearAllValues" class="btn-secondary"
                :disabled="Object.keys(store.inputValues).length === 0">
                🗑️ Очистить все
              </button>
              <button @click="runAnalysis" class="btn-primary" :disabled="!canRunAnalysis">
                🔍 Проанализировать биохимию
              </button>
            </template>

            <template v-if="activeTab === 'cbc'">
              <button @click="fillCbcWithReferenceValues" class="btn-secondary" :disabled="!store.selectedAnimal">
                📋 Заполнить референсными значениями
              </button>
              <button @click="fillCbcWithTypical" class="btn-secondary" :disabled="!store.selectedAnimal">
                📊 Заполнить средними
              </button>
              <button @click="clearCbcValues" class="btn-secondary"
                :disabled="Object.keys(localCbcValues).length === 0">
                🗑️ Очистить ОАК
              </button>
              <button @click="analyzeCbcManually" class="btn-primary" :disabled="!hasCbcValues">
                🔍 Анализировать ОАК
              </button>
            </template>
          </div>
        </div>
      </div>

      <!-- Правая колонка -->
      <div class="right-column">
        <div v-show="currentStep >= 3" class="results-section">
          <div class="results-header">
            <h2>Результаты анализа</h2>
            <div class="results-meta">
              <span class="meta-item">📅 {{ new Date().toLocaleDateString('ru-RU') }}</span>
              <span class="meta-item">{{ getAnimalIcon(store.selectedAnimal) }} {{ store.animalName }}</span>
            </div>
          </div>

          <div v-if="store.isLoading" class="loading-results">
            <div class="loading-spinner"></div>
            <h3>Анализируем данные...</h3>
          </div>

          <!-- Результаты биохимии – только на вкладке биохимии -->
          <div v-else-if="activeTab === 'biochemistry' && store.currentResult && !store.currentResult.error && store.currentResult.species === store.selectedAnimal">
            <AnalysisResult />
            <div class="results-actions">
              <button @click="startNewAnalysis" class="btn-secondary">🔄 Новый анализ</button>
            </div>
          </div>

          <!-- Результаты ОАК – только на вкладке ОАК -->
          <div v-else-if="activeTab === 'cbc' && localCbcResult" class="cbc-results-block">
            <div class="results-header" style="margin-top: 0; border-top: none; padding-top: 0;">
              <h3>🩸 Результаты общего анализа крови</h3>
            </div>
            <CbcResult :result="localCbcResult" />
            <div class="results-actions">
              <button @click="clearCbcResults" class="btn-secondary">🗑️ Скрыть</button>
            </div>
          </div>


          <div v-else class="empty-results">
            <div class="empty-icon">📊</div>
            <h3>Результаты анализа</h3>
            <p>Здесь появятся результаты после ввода данных</p>
          </div>
        </div>

        <div class="recent-history">
          <h3>📋 Последние анализы</h3>
          <div v-if="recentAnalyses.length === 0" class="no-history">
            <p>История анализов пуста</p>
          </div>
          <div v-else class="history-list">
            <div v-for="analysis in recentAnalyses" :key="analysis.id" class="history-item"
              @click="loadAnalysis(analysis)">
              <div class="history-item-header">
                <span class="animal-icon-small">{{ getAnimalIcon(analysis.animalType) }}</span>
                <span class="history-date">{{ formatDate(analysis.timestamp) }}</span>
              </div>
              <div class="history-diagnosis">
                {{ getRecordPreview(analysis) }}
              </div>
            </div>
          </div>
          <router-link to="/history" class="view-all-link">Посмотреть всю историю →</router-link>
        </div>
      </div>
    </div>

    <div class="info-panel">
      <div class="info-panel-content">
        <div class="info-item">
          <div class="info-icon">💾</div>
          <div class="info-text"><strong>Данные сохраняются локально</strong>
            <p>Все анализы сохраняются на вашем устройстве</p>
          </div>
        </div>
        <div class="info-item">
          <div class="info-icon">🔒</div>
          <div class="info-text"><strong>Конфиденциальность</strong>
            <p>Данные не передаются на серверы</p>
          </div>
        </div>
        <div class="info-item">
          <div class="info-icon">📱</div>
          <div class="info-text"><strong>Работа офлайн</strong>
            <p>Приложение работает без интернета</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAnalysisStore } from '../stores/analysis'
import AnimalSelector from '../components/AnimalSelector.vue'
import ParameterInput from '../components/ParameterInput.vue'
import AnalysisResult from '../components/AnalysisResult.vue'
import CbcInput from '../components/CbcInput.vue'
import CbcResult from '../components/CbcResult.vue'
import { ReferenceUtils } from '../assets/data/referenceRanges'

const router = useRouter()
const store = useAnalysisStore()

const currentStep = ref(1)
const inputMode = ref('basic')
const recentAnalyses = ref([])
const activeTab = ref('biochemistry')
const localCbcValues = ref({})
const localCbcResult = ref(null)
const cbcInputRef = ref(null)
const parameterInputSection = ref(null)

const essentialParameters = computed(() => {
  if (!store.selectedAnimal) return []
  return ReferenceUtils.getEssentialParameters(store.selectedAnimal).slice(0, 5)
})
const canRunAnalysis = computed(() => Object.keys(store.inputValues).length >= 3 && store.selectedAnimal)
const hasCbcValues = computed(() => Object.keys(localCbcValues.value).length > 0)

const getAnimalIcon = (type) => ReferenceUtils.getSpeciesIcon(type)
const getAnimalCategory = (type) => ReferenceUtils.getSpeciesCategory(type)
const formatDate = (ts) => new Date(ts).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })

const getRecordPreview = (record) => {
  if (record.result && record.result.diagnoses) {
    return record.result.diagnoses[0] || 'Анализ'
  }
  if (record.cbcResult && record.cbcResult.interpretation) {
    return '🩸 ' + (record.cbcResult.interpretation[0] || 'Анализ ОАК')
  }
  return 'Анализ'
}

const goToStep1 = async () => { currentStep.value = 1; await nextTick(); window.scrollTo({ top: 0, behavior: 'smooth' }) }
const goToStep2 = async () => { currentStep.value = 2; await nextTick(); if (parameterInputSection.value) parameterInputSection.value.scrollIntoView({ behavior: 'smooth', block: 'start' }) }

const fillWithBasicValues = () => {
  if (!store.selectedAnimal) return
  const essential = ReferenceUtils.getEssentialParameters(store.selectedAnimal)
  const newVals = {}
  essential.forEach(p => { newVals[p.id] = (p.min + p.max) / 2 })
  store.inputValues = newVals
  inputMode.value = 'basic'
}
const fillWithAllValues = () => {
  if (!store.selectedAnimal) return
  const all = store.availableParameters
  const newVals = {}
  all.forEach(p => { newVals[p.id] = p.min })
  store.inputValues = newVals
  inputMode.value = 'advanced'
}
const fillWithQuickValues = () => {
  if (!store.selectedAnimal) return
  const all = store.availableParameters
  const newVals = {}
  all.forEach(p => { newVals[p.id] = (p.min + p.max) / 2 })
  store.inputValues = newVals
  inputMode.value = 'quick'
}
const fillWithReferenceValues = () => {
  if (!store.selectedAnimal) return
  const refs = ReferenceUtils.getForSpecies(store.selectedAnimal)
  const newVals = {}
  Object.keys(refs).forEach(k => { newVals[k] = (refs[k].min + refs[k].max) / 2 })
  store.inputValues = newVals
  currentStep.value = 2
}
const clearAllValues = () => { if (confirm('Очистить все введенные значения?')) store.clearCurrentAnalysis() }
const clearCbcValues = () => { localCbcValues.value = {}; localCbcResult.value = null }

// Заполнение ОАК референсными значениями (минимальными)
const fillCbcWithReferenceValues = () => {
  if (cbcInputRef.value && typeof cbcInputRef.value.fillWithMinValues === 'function') {
    cbcInputRef.value.fillWithMinValues()
  } else {
    alert('Не удалось заполнить – введите вид животного или повторите попытку')
  }
}

// Заполнение ОАК средними значениями (типичными)
const fillCbcWithTypical = () => {
  if (cbcInputRef.value && typeof cbcInputRef.value.fillTypical === 'function') {
    cbcInputRef.value.fillTypical()
  }
}

const runAnalysis = () => {
  store.runAnalysis()
  currentStep.value = 3
}

// Автоматическое сохранение ОАК
const autoSaveCbcToHistory = () => {
  if (!store.selectedAnimal) return
  if (Object.keys(localCbcValues.value).length === 0) return

  const cbcRecord = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    animalType: store.selectedAnimal,
    animalName: store.animalName,
    petName: store.petName,
    petAge: store.petAge,
    recordType: 'cbc',
    cbcValues: { ...localCbcValues.value },
    cbcResult: localCbcResult.value ? { ...localCbcResult.value } : null
  }

  const newHistory = [cbcRecord, ...(store.analysisHistory || [])]
  store.analysisHistory = newHistory

  try {
    const toSave = newHistory.slice(-200)
    localStorage.setItem('vetLiverAnalysisHistory_v2', JSON.stringify({
      version: "2.0",
      timestamp: new Date().toISOString(),
      count: toSave.length,
      data: toSave
    }))
    console.log('ОАК автоматически сохранён в историю')
    loadRecentAnalyses()
  } catch (error) {
    console.error('Ошибка автосохранения ОАК:', error)
  }
}

const handleCbcResult = (result) => {
  localCbcResult.value = result
  if (result && store.selectedAnimal && Object.keys(localCbcValues.value).length > 0) {
    autoSaveCbcToHistory()
  }
}

const analyzeCbcManually = async () => {
  if (cbcInputRef.value && typeof cbcInputRef.value.analyzeCbc === 'function') {
    // Вызываем анализ
    cbcInputRef.value.analyzeCbc()
    // Даём Vue время обновить DOM (на всякий случай)
    await nextTick()
    // Переключаем на шаг 3
    currentStep.value = 3
    // Плавно скроллим к результатам (опционально)
    setTimeout(() => {
      const resultsBlock = document.querySelector('.results-section')
      if (resultsBlock) resultsBlock.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  } else {
    alert('Введите значения ОАК для анализа')
  }
}

const clearCbcResults = () => {
  localCbcResult.value = null
}

const startNewAnalysis = () => { store.clearCurrentAnalysis(); currentStep.value = 1; store.inputValues = {}; window.scrollTo({ top: 0, behavior: 'smooth' }) }

const loadAnalysis = (analysis) => {
  store.setAnimalType(analysis.animalType)
  if (analysis.inputValues) store.inputValues = { ...analysis.inputValues }
  if (analysis.cbcValues) {
    store.setCbcValues(analysis.cbcValues)
    store.setCbcResult(analysis.cbcResult)
  }
  currentStep.value = 3
  if (analysis.result) store.currentResult = analysis.result
  activeTab.value = analysis.cbcValues ? 'cbc' : 'biochemistry'
}

const loadRecentAnalyses = () => {
  recentAnalyses.value = (store.analysisHistory || []).slice(0, 3)
}

const scrollToParameter = (paramId) => {
  const el = document.getElementById(paramId)
  if (el) { el.scrollIntoView({ behavior: 'smooth' }); el.focus() }
}

watch(() => store.selectedAnimal, () => {
  // При смене вида животного сбрасываем результаты
  store.currentResult = null
  localCbcResult.value = null
  localCbcValues.value = {}
  if (currentStep.value === 3) {
    currentStep.value = 2
  }
})

onMounted(() => {
  loadRecentAnalyses()
  if (store.selectedAnimal) currentStep.value = 2
  if (Object.keys(store.inputValues).length) currentStep.value = 2
  if (store.currentResult) { currentStep.value = 3; store.restoreIIPNFromCurrentResult() }
})
</script>

<style scoped>
.analysis-view {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

/* Заголовок */
.analysis-header {
  margin-bottom: 30px;
}

.analysis-header h1 {
  color: #2c3e50;
  margin-bottom: 10px;
  font-size: 2.5rem;
}

.header-subtitle {
  color: #7f8c8d;
  margin-bottom: 20px;
  font-size: 1.1rem;
}

/* Вкладки */
.tabs {
  display: flex;
  gap: 10px;
  margin: 20px 0;
}

.tabs button {
  flex: 1;
  padding: 12px 20px;
  background: #f0f0f0;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.tabs button:hover {
  background: #e0e0e0;
}

.tabs button.active {
  background: #3498db;
  color: white;
}

.mode-btn.active {
  background: #3498db;
  color: white;
  border-color: #3498db;
  box-shadow: 0 2px 8px rgba(52, 152, 219, 0.3);
}

/* Хлебные крошки */
.breadcrumbs {
  display: flex;
  align-items: center;
  gap: 10px;
  background: white;
  padding: 15px;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.breadcrumb-step {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 15px;
  border-radius: 8px;
  transition: all 0.3s;
}

.breadcrumb-step.active {
  background: #3498db;
  color: white;
}

.step-number {
  width: 30px;
  height: 30px;
  background: #f0f0f0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.breadcrumb-step.active .step-number {
  background: white;
  color: #3498db;
}

.breadcrumb-divider {
  color: #bdc3c7;
  font-weight: bold;
}

/* Основной контент */
.analysis-content {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

@media (min-width: 1024px) {
  .analysis-content {
    flex-direction: row;
  }

  .left-column {
    flex: 2;
  }

  .right-column {
    flex: 1;
    min-width: 350px;
  }
}

/* Шаги */
.step-section {
  background: white;
  border-radius: 15px;
  padding: 25px;
  margin-bottom: 20px;
  box-shadow: 0 2px 15px rgba(0, 0, 0, 0.1);
}

.step-header {
  margin-bottom: 25px;
}

.step-header h2 {
  color: #2c3e50;
  margin-bottom: 10px;
  font-size: 1.5rem;
}

.step-header p {
  color: #7f8c8d;
  margin-bottom: 20px;
}

.step-header-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  flex-wrap: wrap;
  gap: 10px;
}

.btn-prev-step,
.btn-next-step {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  white-space: nowrap;
}

.btn-prev-step {
  background: #f0f0f0;
  color: #7f8c8d;
}

.btn-prev-step:hover {
  background: #e0e0e0;
}

.btn-next-step {
  background: #3498db;
  color: white;
}

.btn-next-step:hover:not(:disabled) {
  background: #2980b9;
}

.btn-next-step:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
}

/* Выбор животного */
.selected-animal-summary {
  margin-top: 20px;
}

.summary-card {
  background: #f8f9fa;
  border-radius: 10px;
  padding: 20px;
  border-left: 5px solid #3498db;
}

.summary-header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
}

.animal-icon {
  font-size: 2rem;
}

.summary-stats {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.stat {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 0.9rem;
  color: #7f8c8d;
}

.stat-value {
  font-weight: bold;
  color: #2c3e50;
}

.essential-parameters h4 {
  margin-bottom: 10px;
  color: #2c3e50;
}

.parameters-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.parameter-tag {
  background: #e8f4fc;
  color: #3498db;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.parameter-tag:hover {
  background: #3498db;
  color: white;
}

/* Режимы ввода */
.input-mode-selector {
  display: flex;
  gap: 10px;
  margin-top: 20px;
  flex-wrap: wrap;
}

.mode-btn {
  flex: 1;
  padding: 15px;
  border: 2px solid #ddd;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
  min-width: 150px;
  text-align: center;
}

.mode-btn.active {
  border-color: #3498db;
  background: #e8f4fc;
  color: #3498db;
}

.mode-btn:hover:not(.active) {
  border-color: #3498db;
}

/* Подсказки */
.input-tips {
  margin-top: 20px;
}

.tip-card {
  background: #fff9e6;
  border-left: 4px solid #f39c12;
  border-radius: 8px;
  padding: 15px;
  display: flex;
  gap: 15px;
}

.tip-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.tip-content h4 {
  margin: 0 0 10px 0;
  color: #d35400;
}

.tip-content ul {
  margin: 0;
  padding-left: 20px;
  color: #7f8c8d;
}

.tip-content li {
  margin-bottom: 5px;
}

/* Действия с вводом */
.input-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 20px;
}

@media (min-width: 768px) {
  .input-actions {
    flex-direction: row;
    justify-content: flex-end;
  }
}

.btn-primary,
.btn-secondary {
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-primary {
  background: #2ecc71;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #27ae60;
}

.btn-secondary {
  background: #ecf0f1;
  color: #2c3e50;
}

.btn-secondary:hover:not(:disabled) {
  background: #d5dbdb;
}

.btn-primary:disabled,
.btn-secondary:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
}

/* Правая колонка: Результаты */
.results-section {
  background: white;
  border-radius: 15px;
  padding: 25px;
  box-shadow: 0 2px 15px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.results-header {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #eee;
}

.results-header h2 {
  color: #2c3e50;
  margin-bottom: 15px;
  font-size: 1.8rem;
}

.results-meta {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #7f8c8d;
  font-size: 0.9rem;
}

.meta-icon {
  font-size: 1rem;
}

/* Загрузка */
.loading-results {
  text-align: center;
  padding: 40px;
}

.loading-spinner {
  width: 60px;
  height: 60px;
  border: 5px solid #f3f3f3;
  border-top: 5px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

/* Дополнительная информация */
.additional-info {
  margin-top: 30px;
}

.info-card {
  background: #f8f9fa;
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 15px;
}

.info-card h3 {
  margin: 0 0 15px 0;
  color: #2c3e50;
  font-size: 1.1rem;
  display: flex;
  align-items: center;
  gap: 8px;
}

.recommendations-list,
.limitations-list {
  margin: 0;
  padding-left: 20px;
  color: #666;
}

.recommendations-list li,
.limitations-list li {
  margin-bottom: 8px;
}

/* Действия с результатами */
.results-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 30px;
}

@media (min-width: 768px) {
  .results-actions {
    flex-direction: row;
    flex-wrap: wrap;
  }
}

/* Ошибка */
.error-results {
  text-align: center;
  padding: 40px;
  background: #fff5f5;
  border-radius: 10px;
  border-left: 5px solid #e74c3c;
}

.error-icon {
  font-size: 3rem;
  margin-bottom: 20px;
}

.error-results h3 {
  color: #e74c3c;
  margin-bottom: 10px;
}

.error-details {
  color: #c0392b;
  font-size: 0.9rem;
  margin-bottom: 20px;
}

/* Пустые результаты */
.empty-results {
  text-align: center;
  padding: 40px;
  color: #7f8c8d;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 20px;
  opacity: 0.5;
}

.empty-tips {
  background: #f8f9fa;
  border-radius: 10px;
  padding: 20px;
  margin-top: 20px;
  text-align: left;
}

.empty-tips h4 {
  margin: 0 0 15px 0;
  color: #2c3e50;
}

.empty-tips ol {
  margin: 0;
  padding-left: 20px;
  color: #666;
}

.empty-tips li {
  margin-bottom: 10px;
}

/* История последних анализов */
.recent-history {
  background: white;
  border-radius: 15px;
  padding: 25px;
  box-shadow: 0 2px 15px rgba(0, 0, 0, 0.1);
}

.recent-history h3 {
  color: #2c3e50;
  margin-bottom: 20px;
  font-size: 1.3rem;
  display: flex;
  align-items: center;
  gap: 10px;
}

.no-history {
  text-align: center;
  padding: 30px;
  color: #95a5a6;
  border: 2px dashed #ddd;
  border-radius: 10px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-bottom: 20px;
}

.history-item {
  background: #f8f9fa;
  border-radius: 10px;
  padding: 15px;
  cursor: pointer;
  transition: all 0.3s;
  border-left: 4px solid #3498db;
}

.history-item:hover {
  background: #e8f4fc;
  transform: translateX(5px);
}

.history-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.animal-icon-small {
  font-size: 1.2rem;
}

.history-date {
  font-size: 0.9rem;
  color: #7f8c8d;
}

.history-confidence {
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: bold;
}

.history-confidence.high-confidence {
  background: #d4edda;
  color: #155724;
}

.history-confidence.medium-confidence {
  background: #fff3cd;
  color: #856404;
}

.history-confidence.low-confidence {
  background: #f8d7da;
  color: #721c24;
}

.history-diagnosis {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 10px;
  font-size: 1rem;
}

.history-stats {
  display: flex;
  gap: 15px;
  font-size: 0.8rem;
  color: #7f8c8d;
}

.view-all-link {
  display: block;
  text-align: center;
  padding: 12px;
  background: #3498db;
  color: white;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  transition: background 0.3s;
}

.view-all-link:hover {
  background: #2980b9;
}

/* Информационная панель */
.info-panel {
  background: linear-gradient(135deg, #2c3e50, #3498db);
  color: white;
  border-radius: 15px;
  padding: 20px;
  margin-top: 30px;
}

.info-panel-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

@media (min-width: 768px) {
  .info-panel-content {
    flex-direction: row;
    justify-content: space-around;
  }
}

.info-item {
  display: flex;
  align-items: center;
  gap: 15px;
}

.info-icon {
  font-size: 2rem;
  opacity: 0.9;
}

.info-text strong {
  display: block;
  margin-bottom: 5px;
  font-size: 1.1rem;
}

.info-text p {
  margin: 0;
  opacity: 0.8;
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .analysis-header h1 {
    font-size: 1.8rem;
  }

  .tabs button {
    font-size: 0.9rem;
    padding: 8px 12px;
  }

  .step-header-top {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 480px) {
  .analysis-view {
    padding: 10px;
  }

  .analysis-header h1 {
    font-size: 1.5rem;
  }

  .breadcrumb-step .step-text {
    display: none;
  }

  .breadcrumb-step {
    padding: 5px 10px;
  }

  .tabs {
    flex-direction: column;
  }

  .tabs button {
    width: 100%;
  }

  .info-item {
    flex-direction: column;
    text-align: center;
  }
}
</style>