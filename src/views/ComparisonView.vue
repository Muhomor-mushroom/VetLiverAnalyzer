<template>
  <div class="comparison-view">
    <h1>Сравнение анализов</h1>

    <div v-if="records.length >= 2" class="comparison-container">
      <!-- Заголовки с датами и ИИПП -->
      <div class="comparison-header">
        <div v-for="(rec, idx) in records" :key="rec.id" class="date-header">
          <div>{{ formatDate(rec.timestamp) }}</div>
          <div v-if="rec.iipn" class="iipn-header" :class="getIIPNSeverityClass(rec.iipn.severity)">
            ИИПП: {{ rec.iipn.index }}%
          </div>
          <div v-else class="iipn-header no-iipn">ИИПП: —</div>
        </div>
      </div>

      <!-- Динамика ИИПП -->
      <div v-if="hasIIPN" class="iipn-comparison">
        <h3>📊 Динамика ИИПП</h3>

        <!-- Для 2 анализов -->
        <div v-if="records.length === 2" class="iipn-cards">
          <div class="iipn-card" :class="getIIPNSeverityClass(records[0].iipn.severity)">
            <div class="iipn-date">{{ formatDate(records[0].timestamp) }}</div>
            <div class="iipn-value">{{ records[0].iipn.index }}%</div>
            <div class="iipn-label">{{ records[0].iipn.severity }}</div>
          </div>
          <div class="iipn-arrow">{{ getIIPNChangeIcon(records[0].iipn.index, records[1].iipn.index) }}</div>
          <div class="iipn-card" :class="getIIPNSeverityClass(records[1].iipn.severity)">
            <div class="iipn-date">{{ formatDate(records[1].timestamp) }}</div>
            <div class="iipn-value">{{ records[1].iipn.index }}%</div>
            <div class="iipn-label">{{ records[1].iipn.severity }}</div>
          </div>
        </div>

        <!-- Для 3 анализов -->
        <div v-if="records.length === 3" class="iipn-timeline">
          <div class="timeline-items">
            <span class="iipn-value-small">{{ records[0].iipn.index }}%</span>
            <span class="arrow">{{ getIIPNChangeIcon(records[0].iipn.index, records[1].iipn.index) }}</span>
            <span class="iipn-value-small">{{ records[1].iipn.index }}%</span>
            <span class="arrow">{{ getIIPNChangeIcon(records[1].iipn.index, records[2].iipn.index) }}</span>
            <span class="iipn-value-small">{{ records[2].iipn.index }}%</span>
          </div>
          <div class="timeline-deltas">
            <span>1→2: {{ getIIPNChange(records[0].iipn.index, records[1].iipn.index) }}</span>
            <span>2→3: {{ getIIPNChange(records[1].iipn.index, records[2].iipn.index) }}</span>
            <span>1→3: {{ getIIPNChange(records[0].iipn.index, records[2].iipn.index) }}</span>
          </div>
        </div>

        <div class="iipn-total-change" v-if="records.length === 3">
          <strong>Общее изменение:</strong>
          <span :class="getIIPNChangeClass(records[0].iipn.index, records[2].iipn.index)">
            {{ getIIPNChange(records[0].iipn.index, records[2].iipn.index) }}
          </span>
        </div>
      </div>

      <!-- Таблица общих показателей -->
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
                  :class="getValueClass(rec.inputValues[param], param, rec.animalType)">
                {{ formatValue(rec.inputValues[param]) }} {{ getUnit(param, rec.animalType) }}
              </td>
              <td v-if="records.length === 2"
                  :class="getChangeClass(records[0].inputValues[param], records[1].inputValues[param])">
                {{ getChange(records[0].inputValues[param], records[1].inputValues[param]) }}
              </td>
              <td v-if="records.length === 2">
                <span :class="getTrendClass(records[0].inputValues[param], records[1].inputValues[param], param)">
                  {{ getTrendIcon(records[0].inputValues[param], records[1].inputValues[param], param) }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="comparison-actions">
        <button @click="router.push('/history')" class="back-btn">← Назад к истории</button>
        <button @click="exportComparison" class="export-btn">📄 Экспорт сравнения</button>
      </div>
    </div>

    <div v-else class="error-message">
      <p>Не удалось загрузить данные для сравнения (нужно минимум 2 записи)</p>
      <button class="error-button" @click="router.push('/history')">Вернуться к истории</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAnalysisStore } from '../stores/analysis'
import { ReferenceUtils } from '../assets/data/referenceRanges'

const route = useRoute()
const router = useRouter()
const store = useAnalysisStore()

const records = ref([])

// Наблюдаем за параметром ids (например, ?ids=123,456,789)
watch(
  [() => store.analysisHistory, () => route.query.ids],
  ([history, idsParam]) => {
    if (history.length && idsParam) {
      const ids = idsParam.split(',').map(id => parseInt(id))
      if (ids.length >= 2 && ids.length <= 3) {
        const loaded = ids.map(id => history.find(r => r.id === id)).filter(r => r)
        if (loaded.length === ids.length) {
          records.value = loaded
        } else {
          records.value = []
        }
      } else {
        records.value = []
      }
    }
  },
  { immediate: true }
)

const commonParameters = computed(() => {
  if (records.value.length < 2) return []
  const allKeys = records.value.map(r => Object.keys(r.inputValues))
  return allKeys.reduce((common, keys) => common.filter(k => keys.includes(k)), [...allKeys[0]])
})

const hasIIPN = computed(() => {
  return records.value.length && records.value.every(r => r.iipn && r.iipn.index !== undefined)
})

// Helper functions
const getParameterName = (param) => ReferenceUtils.getParameterName(param) || param
const getUnit = (param, animalType) => {
  const ref = ReferenceUtils.getForSpecies(animalType)[param]
  return ref ? ref.unit : ''
}
const formatValue = (val) => val !== undefined ? val : '—'
const formatDate = (ts) => new Date(ts).toLocaleDateString('ru-RU')
const formatTime = (ts) => new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })

const getValueClass = (value, param, animalType) => {
  if (value === undefined) return ''
  const check = ReferenceUtils.checkValue(animalType, param, value)
  switch (check.status) {
    case 'normal': return 'value-normal'
    case 'low': return 'value-low'
    case 'high': return 'value-high'
    default: return check.status.includes('critical') ? 'value-critical' : ''
  }
}

// Только для двух анализов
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
const getTrendClass = (val1, val2, param) => {
  if (val1 === undefined || val2 === undefined || records.value.length !== 2) return ''
  const check1 = ReferenceUtils.checkValue(records.value[0].animalType, param, val1)
  const check2 = ReferenceUtils.checkValue(records.value[1].animalType, param, val2)
  if (check1.status === 'normal' && check2.status === 'normal') return 'trend-stable'
  if (check1.status === 'normal' && check2.status !== 'normal') return 'trend-worse'
  if (check1.status !== 'normal' && check2.status === 'normal') return 'trend-better'
  const ref1 = ReferenceUtils.getForSpecies(records.value[0].animalType)[param]
  const ref2 = ReferenceUtils.getForSpecies(records.value[1].animalType)[param]
  if (!ref1 || !ref2) return 'trend-stable'
  const target1 = check1.status.includes('low') ? ref1.min : ref1.max
  const target2 = check2.status.includes('low') ? ref2.min : ref2.max
  const dev1 = Math.abs(val1 - target1)
  const dev2 = Math.abs(val2 - target2)
  if (dev2 < dev1) return 'trend-better'
  if (dev2 > dev1) return 'trend-worse'
  return 'trend-stable'
}
const getTrendIcon = (val1, val2, param) => {
  const trendClass = getTrendClass(val1, val2, param)
  if (trendClass === 'trend-better') return '📈 улучшение'
  if (trendClass === 'trend-worse') return '📉 ухудшение'
  return '➡️ стабильно'
}

// IIPN helpers
const getIIPNSeverityClass = (severity) => {
  const map = {
    'норма': 'severity-normal',
    'лёгкая степень': 'severity-mild',
    'умеренная степень': 'severity-moderate',
    'тяжёлая степень': 'severity-severe',
    'критическая степень': 'severity-critical'
  }
  return map[severity] || ''
}
const getIIPNChange = (index1, index2) => {
  if (index1 === undefined || index2 === undefined) return '—'
  const diff = index2 - index1
  const percent = (diff / index1 * 100).toFixed(1)
  return `${diff > 0 ? '+' : ''}${diff.toFixed(1)}% (${percent}%)`
}
const getIIPNChangeIcon = (index1, index2) => {
  if (index1 === undefined || index2 === undefined) return '?'
  if (index2 > index1) return '📈 ↑'
  if (index2 < index1) return '📉 ↓'
  return '➡️'
}
const getIIPNChangeClass = (index1, index2) => {
  if (index1 === undefined || index2 === undefined) return ''
  if (index2 > index1) return 'change-worse'
  if (index2 < index1) return 'change-better'
  return 'change-stable'
}

const exportComparison = () => {
  const data = {
    records: records.value.map(r => ({ ...r, inputValues: { ...r.inputValues } })),
    comparedAt: new Date().toISOString()
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `comparison_${Date.now()}.json`
  link.click()
}
</script>

<style scoped>
.comparison-view {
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
.iipn-header {
  margin-top: 8px;
  padding: 4px 8px;
  border-radius: 20px;
  font-size: 0.9rem;
}
.iipn-header.no-iipn {
  background: #e9ecef;
  color: #6c757d;
}
.severity-normal { background: #d4edda; color: #155724; }
.severity-mild { background: #fff3cd; color: #856404; }
.severity-moderate { background: #ffe0b3; color: #cc7a00; }
.severity-severe { background: #f8d7da; color: #721c24; }
.severity-critical { background: #dc3545; color: white; }

.iipn-comparison {
  background: #f8f9fa;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 25px;
}
.iipn-cards {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}
.iipn-card {
  flex: 1;
  text-align: center;
  padding: 15px;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  min-width: 120px;
}
.iipn-date {
  font-size: 0.85rem;
  color: #6c757d;
  margin-bottom: 8px;
}
.iipn-value {
  font-size: 2rem;
  font-weight: bold;
}
.iipn-arrow {
  font-size: 2rem;
  font-weight: bold;
}
.iipn-timeline {
  text-align: center;
}
.timeline-items {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  font-size: 1.2rem;
  font-weight: bold;
  flex-wrap: wrap;
}
.timeline-items .arrow {
  font-size: 1.5rem;
  color: #6c757d;
}
.timeline-deltas {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 10px;
  font-size: 0.85rem;
  flex-wrap: wrap;
  color: #495057;
}
.iipn-total-change {
  margin-top: 10px;
  font-size: 0.9rem;
}
.change-better { color: #28a745; font-weight: bold; }
.change-worse { color: #dc3545; font-weight: bold; }
.change-stable { color: #6c757d; }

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
.comparison-table th,
.comparison-table td {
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
    border: 1px solid rgba(128, 128, 128, 0.513);
    background: rgba(0, 183, 255, 0.762);
    border-radius: 16px;
    color: white;
    transition: 0.8s;
}
.error-button:hover {
    background: aquamarine;
    transform: scale(1.5);
}
@media (max-width: 768px) {
  .comparison-header { flex-direction: column; align-items: stretch; }
  .iipn-cards { flex-direction: column; }
  .iipn-arrow { transform: rotate(90deg); }
  .timeline-items { flex-direction: column; gap: 5px; }
  .timeline-items .arrow { transform: rotate(90deg); }
}
</style>