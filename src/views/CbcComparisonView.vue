<template>
  <div class="cbc-comparison-view">
    <h1>Сравнение общего анализа крови</h1>
    <p class="subtitle">Сравнение двух или трёх выбранных анализов ОАК</p>

    <div v-if="records.length >= 2" class="comparison-container">
      <!-- Заголовки с датами -->
      <div class="comparison-header">
        <div v-for="(rec, idx) in records" :key="rec.id" class="date-header">
          <div>{{ formatDate(rec.timestamp) }}</div>
          <div class="animal-name">{{ getAnimalName(rec.animalType) }}</div>
          <div v-if="rec.petName" class="pet-name">{{ rec.petName }}</div>
        </div>
      </div>

      <!-- Таблица сравнения -->
      <div class="table-wrapper">
        <table class="comparison-table">
          <thead>
            <tr>
              <th>Показатель</th>
              <th v-for="(rec, idx) in records" :key="rec.id">
                Анализ {{ idx + 1 }}<br><small>{{ formatTime(rec.timestamp) }}</small>
              </th>
              <th v-if="records.length === 2">Изменение</th>
              <th v-if="records.length === 2">Динамика</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="param in commonParameters" :key="param">
              <td class="param-name">{{ getParameterName(param) }}</td>
              <td v-for="rec in records" :key="rec.id"
                  :class="getValueClass(rec.cbcValues[param], param, rec.animalType)">
                {{ formatValue(rec.cbcValues[param]) }} {{ getUnit(param, rec.animalType) }}
              </td>
              <td v-if="records.length === 2"
                  :class="getChangeClass(records[0].cbcValues[param], records[1].cbcValues[param])">
                {{ getChange(records[0].cbcValues[param], records[1].cbcValues[param]) }}
              </td>
              <td v-if="records.length === 2">
                <span :class="getTrendClass(records[0], records[1], param)">
                  {{ getTrendIcon(records[0].cbcValues[param], records[1].cbcValues[param], param) }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Блок интерпретации различий (кратко) -->
      <div v-if="interpretationSummary" class="interpretation-summary">
        <h3>Общая интерпретация изменений:</h3>
        <p>{{ interpretationSummary }}</p>
      </div>

      <div class="comparison-actions">
        <button @click="router.push('/history')" class="back-btn">← Назад к истории</button>
        <button @click="exportComparison" class="export-btn">📄 Экспорт сравнения</button>
      </div>
    </div>

    <div v-else class="error-message">
      <p>Не удалось загрузить данные для сравнения (нужно минимум 2 записи ОАК)</p>
      <button class="error-button" @click="router.push('/history')">Вернуться к истории</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAnalysisStore } from '../stores/analysis'
import { CbcUtils } from '../assets/data/referenceRanges'

const route = useRoute()
const router = useRouter()
const store = useAnalysisStore()

const records = ref([])

onMounted(() => {
  const idsParam = route.query.ids
  if (idsParam && store.cbcHistory) {
    const ids = idsParam.split(',').map(id => parseInt(id))
    if (ids.length >= 2 && ids.length <= 3) {
      const loaded = ids.map(id => store.cbcHistory.find(r => r.id === id)).filter(r => r)
      if (loaded.length === ids.length) {
        records.value = loaded
      }
    }
  }
})

const commonParameters = computed(() => {
  if (records.value.length < 2) return []
  const allKeys = records.value.map(r => Object.keys(r.cbcValues || {}))
  return allKeys.reduce((common, keys) => common.filter(k => keys.includes(k)), [...allKeys[0]])
})

const getParameterName = (param) => CbcUtils.getParameterName(param)
const getUnit = (param, animalType) => {
  const ref = CbcUtils.getForSpecies(animalType)[param]
  return ref ? ref.unit : ''
}
const formatValue = (val) => val !== undefined && val !== null ? val : '—'
const formatDate = (ts) => new Date(ts).toLocaleDateString('ru-RU')
const formatTime = (ts) => new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
const getAnimalName = (type) => {
  const names = { dog: 'Собака', cat: 'Кошка', horse: 'Лошадь', pig: 'Свинья', cattle: 'КРС', sheepGoat: 'МРС', rabbit: 'Кролик', guineaPig: 'Морская свинка', rat: 'Крыса', chinchilla: 'Шиншилла', hamster: 'Хомяк' }
  return names[type] || type
}

const getValueClass = (value, param, animalType) => {
  if (value === undefined) return ''
  const check = CbcUtils.checkValue(animalType, param, value)
  const status = check.status
  if (status === 'normal') return 'value-normal'
  if (status === 'low') return 'value-low'
  if (status === 'high') return 'value-high'
  if (status.includes('critical')) return 'value-critical'
  return ''
}

const getChange = (val1, val2) => {
  if (val1 === undefined || val2 === undefined) return '—'
  const diff = val2 - val1
  const percent = (diff / val1 * 100).toFixed(1)
  return `${diff > 0 ? '+' : ''}${diff.toFixed(1)} (${percent}%)`
}

const getChangeClass = (val1, val2) => {
  if (val1 === undefined || val2 === undefined) return ''
  if (val2 > val1) return 'change-up'
  if (val2 < val1) return 'change-down'
  return 'change-stable'
}

const getTrendClass = (rec1, rec2, param) => {
  const val1 = rec1.cbcValues[param]
  const val2 = rec2.cbcValues[param]
  if (val1 === undefined || val2 === undefined) return ''
  const check1 = CbcUtils.checkValue(rec1.animalType, param, val1)
  const check2 = CbcUtils.checkValue(rec2.animalType, param, val2)
  if (check1.status === 'normal' && check2.status === 'normal') return 'trend-stable'
  if (check1.status === 'normal' && check2.status !== 'normal') return 'trend-worse'
  if (check1.status !== 'normal' && check2.status === 'normal') return 'trend-better'
  const ref1 = CbcUtils.getForSpecies(rec1.animalType)[param]
  const ref2 = CbcUtils.getForSpecies(rec2.animalType)[param]
  if (!ref1 || !ref2) return 'trend-stable'
  const target1 = check1.status === 'low' ? ref1.min : ref1.max
  const target2 = check2.status === 'low' ? ref2.min : ref2.max
  const dev1 = Math.abs(val1 - target1)
  const dev2 = Math.abs(val2 - target2)
  if (dev2 < dev1) return 'trend-better'
  if (dev2 > dev1) return 'trend-worse'
  return 'trend-stable'
}

const getTrendIcon = (val1, val2, param) => {
  // Упрощённая версия – можно оставить пустым или использовать стрелки
  if (val1 === undefined || val2 === undefined) return ''
  if (val2 > val1) return '↑'
  if (val2 < val1) return '↓'
  return '→'
}

// Краткая текстовая интерпретация общих изменений (можно расширить)
const interpretationSummary = computed(() => {
  if (records.value.length !== 2) return ''
  const from = records.value[0]
  const to = records.value[1]
  const changes = []
  for (const param of commonParameters.value) {
    const val1 = from.cbcValues[param]
    const val2 = to.cbcValues[param]
    if (val1 !== undefined && val2 !== undefined) {
      const check1 = CbcUtils.checkValue(from.animalType, param, val1)
      const check2 = CbcUtils.checkValue(to.animalType, param, val2)
      if (check1.status !== check2.status) {
        changes.push(`${getParameterName(param)}: ${check1.message} → ${check2.message}`)
      }
    }
  }
  if (changes.length === 0) return 'Значимых изменений статуса показателей не обнаружено.'
  return changes.slice(0, 3).join('; ') + (changes.length > 3 ? ' и др.' : '')
})

const exportComparison = () => {
  const data = {
    type: 'cbc',
    records: records.value.map(r => ({ id: r.id, timestamp: r.timestamp, animalType: r.animalType, petName: r.petName, cbcValues: r.cbcValues, cbcResult: r.cbcResult })),
    exportedAt: new Date().toISOString()
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `cbc_comparison_${Date.now()}.json`
  link.click()
}
</script>

<style scoped>
.cbc-comparison-view {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}
.comparison-header {
  display: flex;
  justify-content: space-around;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}
.date-header {
  flex: 1;
  text-align: center;
  background: #f0f0f0;
  padding: 10px;
  border-radius: 8px;
  min-width: 150px;
  font-weight: bold;
}
.animal-name, .pet-name {
  font-size: 0.9rem;
  color: #555;
}
.table-wrapper {
  overflow-x: auto;
}
.comparison-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}
.comparison-table th, .comparison-table td {
  padding: 10px;
  border-bottom: 1px solid #eee;
  text-align: left;
  vertical-align: top;
}
.comparison-table th {
  background: #2c3e50;
  color: white;
  text-align: center;
}
.param-name {
  font-weight: 600;
  background: #f8f9fa;
}
.value-normal { background: #d4edda; }
.value-low { background: #fff3cd; }
.value-high { background: #f8d7da; }
.value-critical { background: #f5c6cb; font-weight: bold; }
.change-up { color: #e74c3c; font-weight: bold; }
.change-down { color: #27ae60; font-weight: bold; }
.change-stable { color: #95a5a6; }
.interpretation-summary {
  margin-top: 20px;
  padding: 15px;
  background: #e8f4fc;
  border-radius: 10px;
}
.comparison-actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
  justify-content: center;
}
.back-btn, .export-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
.back-btn { background: #95a5a6; color: white; }
.export-btn { background: #3498db; color: white; }
.error-message {
  text-align: center;
  padding: 40px;
}
.error-button {
  padding: 10px 20px;
  border-radius: 16px;
  background: rgba(0, 183, 255, 0.762);
  color: white;
  cursor: pointer;
}
@media (max-width: 768px) {
  .comparison-header { flex-direction: column; align-items: stretch; }
}
</style>