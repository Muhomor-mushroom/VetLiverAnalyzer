<template>
  <div class="analysis-results" v-if="store.currentResult && !store.currentResult.error">
    <div class="pet-info-summary" v-if="store.petName || store.petAge || store.petGender">
      <h3>Информация о пациенте</h3>
      <p v-if="store.petName"><strong>Кличка:</strong> {{ store.petName }}</p>
      <p v-if="store.petAge"><strong>Возраст:</strong> {{ store.petAge }}</p>
      <p v-if="store.petGender"><strong>Пол:</strong> {{ store.petGender === 'male' ? '♂ Самец' : store.petGender === 'female' ? '♀ Самка' : '' }}</p>
      <p v-if="store.analysisDate"><strong>Дата анализа:</strong> {{ formatDate(store.analysisDate) }}</p>
    </div>

    <!-- Возрастные предупреждения -->
    <div v-if="ageWarnings.length > 0" class="age-warning-block">
      <div v-for="(warning, idx) in ageWarnings" :key="idx" 
           :class="['age-warning', `age-warning-${warning.type}`]">
        <span class="warning-icon">{{ warning.icon }}</span>
        <div class="warning-content">
          <strong>{{ warning.title }}</strong>
          <p>{{ warning.text }}</p>
        </div>
      </div>
    </div>

    <h2>Результаты анализа</h2>

    <!-- Сводка диагнозов -->
    <div class="diagnosis-summary">
      <div class="diagnosis-header">
        <h3>Предварительные диагнозы</h3>
        <div class="confidence-large" :class="getConfidenceClass(store.currentResult.confidence)">
          <span class="confidence-percent">{{ store.currentResult.confidence }}%</span>
          <span class="confidence-label">общая уверенность</span>
        </div>
      </div>
      <div class="diagnosis-list">
        <div v-for="(diagnosis, index) in store.currentResult.diagnoses" :key="index" class="diagnosis-item">
          <span class="diagnosis-name">{{ diagnosis }}</span>
        </div>
      </div>
    </div>

    <!-- Отклонения показателей -->
    <div class="deviations-section">
      <h3>Отклонения показателей:</h3>
      <div class="deviation-group" v-if="store.currentResult.deviations.elevated.length > 0">
        <h4>Повышены:</h4>
        <div class="deviation-list">
          <div v-for="item in store.currentResult.deviations.elevated" :key="item.parameter"
            class="deviation-item elevated">
            <span class="parameter-name">{{ getParameterName(item.parameter) }}</span>
            <span class="value">{{ item.value }} {{ getParameterUnit(item.parameter) }}</span>
            <span class="deviation">+{{ item.deviation }}%</span>
          </div>
        </div>
      </div>
      <div class="deviation-group" v-if="store.currentResult.deviations.decreased.length > 0">
        <h4>Понижены:</h4>
        <div class="deviation-list">
          <div v-for="item in store.currentResult.deviations.decreased" :key="item.parameter"
            class="deviation-item decreased">
            <span class="parameter-name">{{ getParameterName(item.parameter) }}</span>
            <span class="value">{{ item.value }} {{ getParameterUnit(item.parameter) }}</span>
            <span class="deviation">-{{ item.deviation }}%</span>
          </div>
        </div>
      </div>
      <div class="deviation-group"
        v-if="store.currentResult.deviations.critical && store.currentResult.deviations.critical.length > 0">
        <h4>Критические отклонения:</h4>
        <div class="deviation-list">
          <div v-for="item in store.currentResult.deviations.critical" :key="item.parameter"
            class="deviation-item critical">
            <span class="parameter-name">{{ getParameterName(item.parameter) }}</span>
            <span class="value">{{ item.value }} {{ getParameterUnit(item.parameter) }}</span>
            <span class="deviation">{{ item.status === 'critical-high' ? '↑↑' : '↓↓' }}</span>
          </div>
        </div>
      </div>
      <div class="deviation-group" v-if="store.currentResult.deviations.normal.length > 0">
        <h4>В норме:</h4>
        <div class="normal-list">
          <span v-for="param in store.currentResult.deviations.normal" :key="param" class="normal-item">
            {{ getParameterName(param) }}
          </span>
        </div>
      </div>
    </div>

    <!-- Возможные заболевания -->
    <div class="diseases-section"
      v-if="store.currentResult.possibleDiseases && store.currentResult.possibleDiseases.length > 0">
      <h3>🔍 Возможные заболевания (причины):</h3>
      <p class="section-subtitle">На основе выявленных синдромов и отклонений показателей</p>
      <div class="diseases-group" v-for="(group, etiology) in groupedDiseases" :key="etiology">
        <h4>{{ getEtiologyTitle(etiology) }}</h4>
        <ul class="disease-list">
          <li v-for="disease in group" :key="disease.name" class="disease-item">
            <span class="disease-name">{{ disease.name }}</span>
            <span class="disease-type">{{ disease.type || disease.etiology }}</span>
          </li>
        </ul>
      </div>
      <div class="disclaimer-box">
        <p class="disclaimer">
          ⚠️ <strong>Важно:</strong> Данный список является вспомогательным и не заменяет полноценной диагностики.
          Окончательный диагноз устанавливается ветеринарным врачом на основании полного клинического обследования,
          анамнеза и дополнительных методов диагностики.
        </p>
      </div>
    </div>

    <!-- БЛОК IIPN (Интегральный индекс повреждения печени) -->
    <div class="iipn-section" v-if="store.iipnResult && store.iipnResult.index !== undefined">
      <h3>📊 Интегральный индекс повреждения печени (ИИПП)</h3>
      <div class="iipn-main">
        <div class="iipn-index" :class="getIIPNSeverityClass(store.iipnResult.severity)">
          <span class="index-value">{{ store.iipnResult.index }} %</span>
          <span class="index-label">{{ store.iipnResult.severity }}</span>
        </div>
        <div class="iipn-details">
          <p><strong>Коэффициент динамики:</strong> {{ store.iipnResult.trendCoefficient }}</p>
          <p v-if="store.iipnResult.dynamicApplied">
            ✅ <strong>Динамика учтена</strong> (использовано {{ store.iipnResult.previousCount }} предыдущих анализов
            этого животного)
          </p>
          <p v-else-if="store.iipnResult.previousCount === 1">
            ⚠️ <strong>Недостаточно данных для динамики</strong> (найден только 1 предыдущий анализ; нужно минимум 2)
          </p>
          <p v-else-if="store.iipnResult.previousCount === 0">
            ℹ️ <strong>Расчёт без учёта динамики</strong> (нет предыдущих анализов для этого животного)
          </p>
          <p><strong>Формула:</strong> {{ store.iipnResult.formula }}</p>
        </div>
        <details class="formula-details">
          <summary>📖 Расшифровка формулы и весовых коэффициентов</summary>
          <div class="formula-explanation">
            <p><strong>Формула ИИПП:</strong> Σ(|Pi - Ni|/Ni × Wi) × Kdynamics × 100</p>
            <ul>
              <li><strong>Pi</strong> – измеренное значение показателя</li>
              <li><strong>Ni</strong> – ближайшая граница референсного интервала (min или max)</li>
              <li><strong>Wi</strong> – весовой коэффициент важности показателя</li>
              <li><strong>Kdynamics</strong> – коэффициент динамики (1.0 по умолчанию, корректируется при наличии
                истории)</li>
            </ul>
            <table class="weight-table">
              <thead>
                <tr>
                  <th>Важность</th>
                  <th>Вес (Wi)</th>
                  <th>Какие показатели</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Высокая (high)</td>
                  <td>1.5</td>
                  <td>ALT, AST, GGT, билирубин, желчные кислоты, аммиак (и видоспецифичные)</td>
                </tr>
                <tr>
                  <td>Средняя (medium)</td>
                  <td>1.0</td>
                  <td>ALP, общий белок, альбумин, холестерин, глюкоза, мочевина</td>
                </tr>
                <tr>
                  <td>Низкая (low)</td>
                  <td>0.7</td>
                  <td>Остальные показатели (LDH, CPK, триглицериды, минералы и др.)</td>
                </tr>
              </tbody>
            </table>
            <p class="note">* Веса определены на основе диагностической значимости показателей для оценки функции
              печени.</p>
          </div>
        </details>
      </div>
      <div v-if="store.iipnResult.contributions && store.iipnResult.contributions.length" class="iipn-contributions">
        <h4>Вклад показателей в индекс:</h4>
        <div class="contributions-grid">
          <div v-for="contrib in store.iipnResult.contributions" :key="contrib.parameter" class="contribution-item"
            :class="contrib.direction">
            <span class="contrib-name">{{ contrib.name }}</span>
            <span class="contrib-value">{{ contrib.value }} {{ contrib.unit || '' }}</span>
            <span class="contrib-deviation">{{ contrib.deviation }}</span>
            <span class="contrib-weight">вес {{ contrib.weight }}</span>
            <div class="contrib-bar">
              <div class="contrib-fill" :style="{ width: contrib.contribution + '%' }"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Рекомендации -->
    <div class="recommendations-section">
      <h3>Рекомендации для дальнейшей диагностики:</h3>
      <ul class="recommendations-list">
        <li v-for="(rec, index) in store.currentResult.recommendations" :key="index" class="recommendation-item">
          {{ rec }}
        </li>
      </ul>
    </div>

    <!-- Дополнительные расчеты -->
    <div class="calculations-section" v-if="hasCalculations()">
      <h3>Дополнительные расчеты:</h3>
      <div class="calculations-grid">
        <div class="calculation-item" v-if="showDeRitis()">
          <h4>Коэффициент де Ритиса (AST/ALT)</h4>
          <p>{{ deRitisRatio.value.toFixed(2) }} - {{ deRitisRatio.interpretation }}</p>
        </div>
        <div class="calculation-item" v-if="showAlpGgt()">
          <h4>Соотношение ALP/GGT</h4>
          <p>{{ alpGgtRatio.value.toFixed(2) }} - {{ alpGgtRatio.interpretation }}</p>
        </div>
        <div class="calculation-item" v-if="showBilirubinFraction()">
          <h4>Фракция прямого билирубина</h4>
          <p>{{ bilirubinFraction.value.toFixed(1) }}% - {{ bilirubinFraction.interpretation }}</p>
        </div>
      </div>
    </div>

    <!-- Действия с результатом -->
    <div class="result-actions">
      <button @click="printResults" class="action-btn">
        🖨️ Распечатать
      </button>
      <button @click="saveAsPDF" class="action-btn">
        📄 Сохранить PDF
      </button>
      <button @click="copyToClipboard" class="action-btn">
        📋 Копировать
      </button>
    </div>
  </div>

  <div v-else-if="store.currentResult?.error" class="error-message">
    <h3>Ошибка анализа</h3>
    <p>{{ store.currentResult.error }}</p>
    <p>{{ store.currentResult.details }}</p>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAnalysisStore } from '../stores/analysis'
import { ReferenceUtils } from '../assets/data/referenceRanges'
import { LiverCalculators } from '../utils/liverAnalyzer'

const store = useAnalysisStore()

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('ru-RU')
}

// Возрастные предупреждения
const ageWarnings = computed(() => {
  const warnings = []
  const animalType = store.selectedAnimal
  const totalMonths = (store.petAgeYears || 0) * 12 + (store.petAgeMonths || 0)

  // КРС — телята до 6 недель (~1.5 месяца)
  /* if (animalType === 'cattle' && totalMonths <= 1.5) {
    warnings.push({
      type: 'danger',
      icon: '⚠️',
      title: 'Возрастное ограничение для ЩФ (ALP)',
      text: 'Это телёнок (до 1.5 мес.). ЩФ физиологически повышена за счёт костной активности: до 1000 МЕ/л при рождении и около 500 МЕ/л в несколько недель — это норма, а не патология. ЩФ не имеет диагностического веса для оценки печени у молодняка.'
    })
  } */

  // МРС — ягнята/козлята до 6 недель (~1.5 месяца)
  /* if (animalType === 'sheepGoat' && totalMonths <= 1.5) {
    warnings.push({
      type: 'danger',
      icon: '⚠️',
      title: 'Возрастное ограничение для ЩФ (ALP)',
      text: 'Это ягнёнок/козлёнок (до 1.5 мес.). ЩФ физиологически повышена за счёт костной активности: до 1000 МЕ/л при рождении — это норма. ЩФ не имеет диагностического веса для оценки печени у молодняка.'
    })
  } */

  return warnings
})

const getParameterName = (paramId) => ReferenceUtils.getParameterName(paramId)
const getParameterUnit = (paramId) => {
  const param = store.availableParameters.find(p => p.id === paramId)
  return param ? param.unit : ''
}
const getConfidenceClass = (confidence) => {
  // Сначала определяем, есть ли диагноз "норма"
  const hasNormalDiagnosis = store.currentResult?.diagnoses?.some(d =>
    d.toLowerCase().includes('пределах нормы') ||
    d.toLowerCase().includes('норма')
  );

  // Если есть диагноз "норма" и уверенность высокая – зелёный
  if (hasNormalDiagnosis && confidence >= 80) return 'confidence-normal';

  // Если патологические диагнозы
  if (confidence >= 80) return 'confidence-high';
  if (confidence >= 60) return 'confidence-medium';
  return 'confidence-low';
}

// IIPN вспомогательные функции
const getIIPNSeverityClass = (severity) => {
  const map = {
    'норма': 'severity-normal',
    'лёгкая степень': 'severity-mild',
    'умеренная степень': 'severity-moderate',
    'тяжёлая степень': 'severity-severe',
    'критическая степень': 'severity-critical'
  }
  return map[severity] || 'severity-normal'
}

// Группировка заболеваний
const groupedDiseases = computed(() => {
  const diseases = store.currentResult?.possibleDiseases || [];
  const groups = {};
  for (const disease of diseases) {
    // Нормализуем ключ: нижний регистр, убираем пробелы
    let key = (disease.etiology || disease.type || 'other').toLowerCase().trim();
    if (!groups[key]) groups[key] = [];
    groups[key].push(disease);
  }
  // Порядок группировки (все ключи должны быть в нижнем регистре)
  const order = [
    'паразитарная', 'вирусная', 'бактериальная', 'токсическая',
    'метаболическая', 'эндокринная', 'иммунная', 'медикаментозная',
    'врожденная', 'сосудистая', 'травматическая', 'неопластическая',
    'воспалительная', 'дегенеративная', 'функциональная',
    'идиопатическая', 'механическая', 'other'
  ];
  const sortedGroups = {};
  for (const key of order) if (groups[key]) sortedGroups[key] = groups[key];
  for (const key in groups) if (!order.includes(key)) sortedGroups[key] = groups[key];
  return sortedGroups;
});

const getEtiologyTitle = (etiology) => {
  const key = (etiology || '').toLowerCase().trim();
  const titles = {
    'паразитарная': '🐛 Паразитарные заболевания',
    'вирусная': '🦠 Вирусные заболевания',
    'бактериальная': '🦷 Бактериальные инфекции',
    'токсическая': '☠️ Токсические поражения',
    'метаболическая': '⚙️ Метаболические нарушения',
    'эндокринная': '🏥 Эндокринные заболевания',
    'иммунная': '🛡️ Иммуноопосредованные',
    'медикаментозная': '💊 Лекарственные поражения',
    'врожденная': '🧬 Врожденные аномалии',
    'сосудистая': '🩸 Сосудистые нарушения',
    'травматическая': '🤕 Травмы',
    'неопластическая': '🎗️ Новообразования',
    'воспалительная': '🔥 Воспалительные процессы',
    'дегенеративная': '🌀 Дегенеративные изменения',
    'функциональная': '⚙️ Функциональные расстройства',
    'идиопатическая': '❓ Идиопатические (неясной этиологии)',
    'механическая': '⛓️ Механическая обструкция',
    'other': '📌 Другие причины'
  };
  return titles[key] || titles.other;
};


const hasCalculations = () => {
  const values = store.inputValues
  return !!(values.ALT && values.AST) || !!(values.ALP && values.GGT) || !!(values.directBilirubin && values.totalBilirubin)
}
const showDeRitis = () => !!(store.inputValues.ALT && store.inputValues.AST && store.inputValues.ALT > 0)
const showAlpGgt = () => !!(store.inputValues.ALP && store.inputValues.GGT && store.inputValues.GGT > 0)
const showBilirubinFraction = () => !!(store.inputValues.directBilirubin && store.inputValues.totalBilirubin && store.inputValues.totalBilirubin > 0)

const deRitisRatio = computed(() => {
  if (!showDeRitis()) return { value: 0, interpretation: '' }
  return LiverCalculators.deRitisRatio(store.inputValues.AST, store.inputValues.ALT)
})
const alpGgtRatio = computed(() => {
  if (!showAlpGgt()) return { value: 0, interpretation: '' }
  const ratio = store.inputValues.ALP / store.inputValues.GGT
  let interpretation = ratio < 5 ? 'Печеночный генез ALP' : (ratio > 20 ? 'Вероятно костное происхождение ALP' : 'Смешанный генез')
  return { value: ratio, interpretation }
})
const bilirubinFraction = computed(() => {
  if (!showBilirubinFraction()) return { value: 0, interpretation: '' }
  const fraction = (store.inputValues.directBilirubin / store.inputValues.totalBilirubin) * 100
  let interpretation = fraction < 20 ? 'Непрямая гипербилирубинемия (гемолиз)' : (fraction > 50 ? 'Прямая гипербилирубинемия (холестаз)' : 'Смешанная гипербилирубинемия (паренхиматозное поражение)')
  return { value: fraction, interpretation }
})

const printResults = () => window.print()
const saveAsPDF = () => alert('Функция сохранения PDF в разработке')
const copyToClipboard = async () => {
  const text = generateResultText()
  try {
    await navigator.clipboard.writeText(text)
    alert('Результаты скопированы в буфер обмена')
  } catch (err) {
    console.error('Ошибка копирования:', err)
  }
}

const generateResultText = () => {
  const result = store.currentResult
  const animal = store.animalName
  const date = new Date().toLocaleString()
  let text = `РЕЗУЛЬТАТЫ АНАЛИЗА ПЕЧЕНИ\n================================\n\nЖивотное: ${animal}\n`
  if (store.petName) text += `Кличка: ${store.petName}\n`
  if (store.petAge) text += `Возраст: ${store.petAge}\n`
  text += `Дата: ${date}\n\n`
  if (result.error) {
    text += `ОШИБКА: ${result.error}\n${result.details}\n`
    return text
  }
  text += `ПРЕДВАРИТЕЛЬНЫЕ ДИАГНОЗЫ:\n--------------------------------\n`
  result.diagnoses.forEach((d, i) => { text += `${i + 1}. ${d}\n` })
  text += `\nУверенность в диагнозе: ${result.confidence}%\n\n`

  // IIPN блок в тексте
  if (store.iipnResult && store.iipnResult.index !== undefined) {
    text += `ИНТЕГРАЛЬНЫЙ ИНДЕКС ПОВРЕЖДЕНИЯ ПЕЧЕНИ (ИИПП):\n--------------------------------\n`
    text += `Индекс: ${store.iipnResult.index}%\nСтепень: ${store.iipnResult.severity}\nКоэф. динамики: ${store.iipnResult.trendCoefficient}\n\n`
  }

  text += `ОТКЛОНЕНИЯ ПОКАЗАТЕЛЕЙ:\n--------------------------------\n`
  if (result.deviations.elevated.length) {
    text += `Повышены:\n`
    result.deviations.elevated.forEach(item => {
      text += ` • ${getParameterName(item.parameter)}: ${item.value} ${getParameterUnit(item.parameter)} (+${item.deviation}%)\n`
    })
    text += `\n`
  }
  if (result.deviations.decreased.length) {
    text += `Понижены:\n`
    result.deviations.decreased.forEach(item => {
      text += ` • ${getParameterName(item.parameter)}: ${item.value} ${getParameterUnit(item.parameter)} (-${item.deviation}%)\n`
    })
    text += `\n`
  }
  if (result.deviations.critical && result.deviations.critical.length) {
    text += `КРИТИЧЕСКИЕ ОТКЛОНЕНИЯ:\n`
    result.deviations.critical.forEach(item => {
      text += ` • ${getParameterName(item.parameter)}: ${item.value} ${getParameterUnit(item.parameter)} (${item.status === 'critical-high' ? '↑↑' : '↓↓'})\n`
    })
    text += `\n`
  }
  if (result.possibleDiseases && result.possibleDiseases.length) {
    text += `ВОЗМОЖНЫЕ ЗАБОЛЕВАНИЯ (ПРИЧИНЫ):\n--------------------------------\n`
    const byEtiology = {}
    for (const d of result.possibleDiseases) {
      const et = d.etiology || d.type || 'other'
      if (!byEtiology[et]) byEtiology[et] = []
      byEtiology[et].push(d.name)
    }
    for (const [et, diseases] of Object.entries(byEtiology)) {
      text += `\n${getEtiologyTitle(et).replace(/[^а-яА-ЯёЁ\s]/g, '').trim()}:\n`
      diseases.forEach(d => text += ` • ${d}\n`)
    }
    text += `\n`
  }
  text += `РЕКОМЕНДАЦИИ ДЛЯ ДАЛЬНЕЙШЕЙ ДИАГНОСТИКИ:\n--------------------------------\n`
  result.recommendations.forEach((rec, i) => { text += `${i + 1}. ${rec}\n` })
  text += `\n================================\n⚠️ Данный анализ носит рекомендательный характер. Окончательный диагноз устанавливается ветеринарным врачом.\n`
  return text
}
</script>

<style scoped>
.analysis-results {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  margin-top: 2rem;
}

/* ===== ВОЗРАСТНЫЕ ПРЕДУПРЕЖДЕНИЯ ===== */
.age-warning-block {
  margin-bottom: 1.5rem;
}

.age-warning-danger {
  background: #f8d7da;
  border: 1px solid #f5c6cb;
  border-left: 4px solid #dc3545;
  color: #721c24;
  padding: 1rem;
  border-radius: 8px;
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
  margin-bottom: 0.5rem;
}

.warning-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
  margin-top: 2px;
}

.warning-content {
  flex: 1;
}

.warning-content strong {
  display: block;
  margin-bottom: 0.25rem;
  font-size: 1rem;
  color: #721c24;
}

.warning-content p {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.4;
  color: #721c24;
}

/* ===== БЛОК УВЕРЕННОСТИ (НОВЫЙ) ===== */
.diagnosis-summary {
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #eee;
}

.diagnosis-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 1rem;
}

.confidence-large {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  background: #f8f9fa;
  border-radius: 12px;
  padding: 8px 16px;
  min-width: 140px;
  border-left: 5px solid;
}

.confidence-percent {
  font-size: 1.8rem;
  font-weight: bold;
}

.confidence-label {
  font-size: 0.8rem;
  color: #6c757d;
  margin-left: 8px;
}

.confidence-large.confidence-normal {
  border-left-color: #28a745;
  background: #d4edda;
}

.confidence-large.confidence-normal .confidence-percent {
  color: #155724;
}

.confidence-large.confidence-high {
  border-left-color: #dc3545;
  background: #f8d7da;
}

.confidence-large.confidence-high .confidence-percent {
  color: #721c24;
}

.confidence-large.confidence-medium {
  border-left-color: #ffc107;
  background: #fff3cd;
  color: #856404;
}

.confidence-large.confidence-low {
  border-left-color: #6c757d;
  background: #e9ecef;
  color: #495057;
}

.diagnosis-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.diagnosis-item {
  padding: 0.5rem 0.75rem;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 3px solid #3498db;
}

.diagnosis-name {
  font-size: 0.95rem;
  color: #2c3e50;
}

/* ===== IIPN ИНДЕКС ===== */
.iipn-section {
  margin-top: 2rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, #f0f4ff, #e8eeff);
  border-radius: 12px;
  border-left: 5px solid #9b59b6;
}

.iipn-main {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
  align-items: center;
  margin-bottom: 1.5rem;
}

.iipn-index {
  text-align: center;
  padding: 1rem;
  border-radius: 12px;
  min-width: 150px;
}

.index-value {
  font-size: 2.5rem;
  font-weight: bold;
  display: block;
}

.index-label {
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.severity-normal {
  background: #d4edda;
  color: #155724;
}

.severity-mild {
  background: #fff3cd;
  color: #856404;
}

.severity-moderate {
  background: #ffe0b3;
  color: #cc7a00;
}

.severity-severe {
  background: #f8d7da;
  color: #721c24;
}

.severity-critical {
  background: #dc3545;
  color: white;
}

.iipn-details p {
  margin: 0.25rem 0;
}

.formula-details {
  margin-top: 0.5rem;
  background: #f8f9fa;
  border-radius: 8px;
  padding: 0.5rem;
}

.formula-details summary {
  cursor: pointer;
  font-weight: 500;
  color: #2c3e50;
}

.formula-explanation {
  margin-top: 0.5rem;
  padding-left: 1rem;
  font-size: 0.9rem;
}

.weight-table {
  width: 100%;
  border-collapse: collapse;
  margin: 0.5rem 0;
}

.weight-table th,
.weight-table td {
  border: 1px solid #ddd;
  padding: 6px 8px;
  text-align: left;
}

.weight-table th {
  background: #e9ecef;
}

.note {
  font-size: 0.8rem;
  color: #6c757d;
  margin-top: 0.5rem;
}

.contributions-grid {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-top: 1rem;
}

.contribution-item {
  background: white;
  border-radius: 8px;
  padding: 0.75rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  border-left: 4px solid;
}

.contribution-item.high {
  border-left-color: #e74c3c;
}

.contribution-item.low {
  border-left-color: #f39c12;
}

.contrib-name {
  font-weight: 600;
  max-width: 140px;
  word-wrap: break-word;
}

.contrib-value {
  font-family: monospace;
  font-weight: bold;
}

.contrib-deviation {
  background: #f0f0f0;
  padding: 0.2rem 0.5rem;
  border-radius: 12px;
  font-size: 0.8rem;
}

.contrib-weight {
  font-size: 0.75rem;
  color: #7f8c8d;
}

.contrib-bar {
  flex: 1;
  height: 6px;
  background: #ecf0f1;
  border-radius: 3px;
  overflow: hidden;
}

.contrib-fill {
  height: 100%;
  background: #9b59b6;
  width: 0%;
  transition: width 0.5s ease;
}

/* ===== ОТКЛОНЕНИЯ ПОКАЗАТЕЛЕЙ ===== */
.deviations-section {
  margin-bottom: 2rem;
}

.deviation-group {
  margin-bottom: 1.5rem;
}

.deviation-group h4 {
  color: #34495e;
  margin-bottom: 0.5rem;
}

.deviation-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.deviation-item {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 0.75rem;
  border-radius: 6px;
  font-size: 0.95rem;
}

.deviation-item.elevated {
  background: #ffeaea;
  color: #c0392b;
}

.deviation-item.decreased {
  background: #fff5e6;
  color: #d35400;
}

.deviation-item.critical {
  background: #ffcccc;
  color: #8b0000;
  border: 1px solid #ff0000;
  font-weight: bold;
}

.parameter-name {
  font-weight: 500;
  flex: 1;
}

.value {
  margin: 0 1rem;
  font-family: monospace;
}

.deviation {
  font-weight: bold;
  min-width: 80px;
  text-align: right;
}

.normal-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.normal-item {
  background: #e8f8f5;
  color: #1a5276;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
}

/* ===== ВОЗМОЖНЫЕ ЗАБОЛЕВАНИЯ ===== */
.diseases-section {
  margin: 2rem 0;
  padding: 1.5rem;
  background: linear-gradient(135deg, #f0f7ff 0%, #e8f4fc 100%);
  border-radius: 12px;
  border-left: 5px solid #3498db;
}

.diseases-section h3 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-size: 1.3rem;
}

.section-subtitle {
  color: #7f8c8d;
  font-size: 0.9rem;
  margin-bottom: 1.5rem;
  font-style: italic;
}

.diseases-group {
  margin-bottom: 1.5rem;
}

.diseases-group h4 {
  margin: 0 0 0.75rem 0;
  color: #2c3e50;
  font-size: 1rem;
  font-weight: 600;
  border-bottom: 2px solid #3498db;
  display: inline-block;
  padding-bottom: 0.25rem;
}

.disease-list {
  margin: 0;
  padding-left: 1.5rem;
  list-style-type: none;
}

.disease-item {
  margin-bottom: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: white;
  border-radius: 6px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.disease-name {
  font-weight: 500;
  color: #2c3e50;
  flex: 1;
}

.disease-type {
  font-size: 0.75rem;
  color: #7f8c8d;
  background: #f0f0f0;
  padding: 0.2rem 0.5rem;
  border-radius: 12px;
  white-space: nowrap;
}

.disclaimer-box {
  margin-top: 1.5rem;
  padding: 1rem;
  background: #fff9e6;
  border-radius: 8px;
  border-left: 3px solid #f39c12;
}

.disclaimer {
  margin: 0;
  font-size: 0.85rem;
  color: #856404;
  line-height: 1.4;
}

/* ===== РЕКОМЕНДАЦИИ ===== */
.recommendations-section {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
  margin-bottom: 2rem;
}

.recommendations-list {
  margin: 0;
  padding-left: 1.5rem;
}

.recommendation-item {
  margin-bottom: 0.5rem;
  color: #2c3e50;
  line-height: 1.5;
}

/* ===== ДОПОЛНИТЕЛЬНЫЕ РАСЧЁТЫ ===== */
.calculations-section {
  margin-bottom: 2rem;
}

.calculations-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.calculation-item {
  flex: 1;
  min-width: 200px;
  background: #f0f7ff;
  padding: 1rem;
  border-radius: 8px;
  border-left: 4px solid #3498db;
}

.calculation-item h4 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-size: 0.95rem;
}

.calculation-item p {
  margin: 0;
  color: #7f8c8d;
  font-size: 0.9rem;
}

/* ===== КНОПКИ ===== */
.result-actions {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  justify-content: center;
  padding-top: 1rem;
  border-top: 1px solid #eee;
}

.action-btn {
  padding: 0.75rem 1.5rem;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: background 0.3s;
}

.action-btn:hover {
  background: #2980b9;
}

/* ===== ОШИБКА ===== */
.error-message {
  background: #f8d7da;
  color: #721c24;
  padding: 2rem;
  border-radius: 8px;
  margin-top: 2rem;
  text-align: center;
}

/* ===== АДАПТИВНОСТЬ ===== */
@media (max-width: 768px) {
  .analysis-results {
    padding: 1rem;
  }

  .disease-item {
    flex-direction: column;
    align-items: flex-start;
  }

  .disease-type {
    align-self: flex-start;
  }

  .calculations-grid {
    flex-direction: column;
  }

  .calculation-item {
    min-width: auto;
  }

  .contrib-name {
    min-width: 120px;
  }

  .contribution-item {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media print {
  .result-actions {
    display: none;
  }

  .analysis-results {
    box-shadow: none;
    padding: 0;
  }
}
</style>