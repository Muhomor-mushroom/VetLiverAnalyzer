<template>
  <div class="history-view">
    <div class="history-header">
      <h1>История анализов</h1>
      <ImportExportPanel class="mb-4" />
      <div class="history-stats">
        <span class="stat-item">
          <span class="stat-icon">📊</span>
          <span class="stat-value">{{ totalRecords }}</span>
          <span class="stat-label">всего анализов</span>
        </span>
        <span class="stat-item">
          <span class="stat-icon">📅</span>
          <span class="stat-value">{{ last30Days }}</span>
          <span class="stat-label">за 30 дней</span>
        </span>
        <span class="stat-item">
          <span class="stat-icon">🐕</span>
          <span class="stat-value">{{ animalStats.dog || 0 }}</span>
          <span class="stat-label">собак</span>
        </span>
        <span class="stat-item">
          <span class="stat-icon">🐈</span>
          <span class="stat-value">{{ animalStats.cat || 0 }}</span>
          <span class="stat-label">кошек</span>
        </span>
      </div>
      <div class="history-tabs">
        <button :class="{ active: historyType === 'biochemistry' }" @click="historyType = 'biochemistry'">
          🧪 Биохимия печени
        </button>
        <button :class="{ active: historyType === 'cbc' }" @click="historyType = 'cbc'">
          🩸 Общий анализ крови
        </button>
      </div>
    </div>

    <div class="history-controls">
      <div class="search-filter-container">
        <div class="search-box">
          <input v-model="searchQuery" type="text" placeholder="Поиск по диагнозам, животным..." class="search-input" />
          <span class="search-icon">🔍</span>
        </div>

        <div class="filter-controls">
          <select v-model="filterAnimal" class="filter-select">
            <option value="">Все животные</option>
            <option v-for="animal in availableAnimals" :key="animal.id" :value="animal.id">
              {{ animal.icon }} {{ animal.name }}
            </option>
          </select>

          <select v-model="filterDate" class="filter-select">
            <option value="">Вся история</option>
            <option value="today">Сегодня</option>
            <option value="week">Эта неделя</option>
            <option value="month">Этот месяц</option>
            <option value="year">Этот год</option>
          </select>

          <select v-model="sortBy" class="filter-select">
            <option value="date-desc">Сначала новые</option>
            <option value="date-asc">Сначала старые</option>
            <option value="animal">По животным</option>
            <option value="diagnosis">По диагнозам</option>
          </select>
        </div>
      </div>

      <div class="action-buttons">
        <button @click="goToComparison" class="action-btn compare-btn"
          :disabled="selectedForComparison.length !== 2 && selectedForComparison.length !== 3">
          📊 Сравнить по ИИПП ({{ selectedForComparison.length }})
        </button>
        <button @click="exportHistory" class="action-btn export-btn">📄 Экспорт</button>
        <button @click="printHistory" class="action-btn print-btn">🖨️ Печать</button>
        <button @click="clearAllHistory" class="action-btn clear-btn" :disabled="filteredHistory.length === 0">
          🗑️ Очистить
        </button>
      </div>
    </div>

    <div v-if="isLoading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Загрузка истории...</p>
    </div>

    <div v-else-if="filteredHistory.length === 0" class="empty-history">
      <div class="empty-icon">📭</div>
      <h3>История анализов пуста</h3>
      <p v-if="searchQuery || filterAnimal || filterDate">Попробуйте изменить параметры поиска</p>
      <p v-else>Проведите первый анализ на вкладке "Анализ"</p>
      <button @click="goToAnalysis" class="empty-action-btn">Перейти к анализу →</button>
    </div>

    <div v-else class="history-content">
      <!-- Десктопная таблица -->
      <div class="history-table desktop-view">
        <table class="history-table">
          <thead>
            <tr>
              <th>Выбрать</th>
              <th>Дата и время</th>
              <th>Животное</th>
              <th>Кличка / Возраст</th>
              <th>Показатели</th>
              <th>Результаты</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="record in paginatedHistory" :key="record.id">
              <td class="select-cell">
                <input v-if="record.result" class="select-checkbox" type="checkbox" :value="record.id"
                  v-model="selectedForComparison" />
              </td>
              <td class="datetime-cell">
                <div class="date">{{ formatDate(record.timestamp) }}</div>
                <div class="time">{{ formatTime(record.timestamp) }}</div>
              </td>
              <td class="animal-cell">
                <div class="animal-icon">{{ getAnimalIcon(record.animalType) }}</div>
                <div class="animal-info">
                  <div class="animal-name">{{ record.animalName || getAnimalName(record.animalType) }}</div>
                  <div class="animal-type">{{ getAnimalType(record.animalType) }}</div>
                </div>
              </td>
              <td class="pet-info-cell">
                <div v-if="record.petName" class="pet-name">{{ record.petName }}</div>
                <div v-if="formatPetAge(record.petAge)" class="pet-age">{{ formatPetAge(record.petAge) }}</div>
                <div v-if="formatPetGender(record.petGender)" class="pet-gender">{{ formatPetGender(record.petGender) }}</div>
                <div v-else-if="!record.petName && !formatPetAge(record.petAge)" class="no-pet">—</div>
              </td>
              <td class="parameters-cell">
                <div class="parameters-summary">
                  <span class="parameter-count">
                    {{ getParametersCount(record) }} показателей
                  </span>
                  <div class="parameter-preview">
                    <span v-for="(value, param) in getPreviewParameters(getValuesObject(record), 2)" :key="param"
                      class="parameter-tag">
                      {{ getShortParamName(param) }}: {{ value }}
                    </span>
                    <span v-if="getParametersCount(record) > 2" class="more-tag">
                      +{{ getParametersCount(record) - 2 }} ещё
                    </span>
                  </div>
                </div>
              </td>
              <td class="diagnosis-cell">
                <!-- БИОХИМИЯ -->
                <template v-if="record.result">
                  <div class="diagnosis-list">
                    <span v-for="(diagnosis, index) in (record.result.diagnoses || []).slice(0, 2)" :key="index"
                      class="diagnosis-tag" :class="getDiagnosisClass(record.result.confidence)">
                      {{ diagnosis }}
                    </span>
                    <span v-if="record.result.diagnoses?.length > 2" class="more-tag">
                      +{{ record.result.diagnoses.length - 2 }} ещё
                    </span>
                  </div>
                  <div class="confidence-large"
                    :class="getConfidenceClass(record.result.confidence, record.result.diagnoses)">
                    <span class="confidence-percent">{{ record.result.confidence || 0 }}%</span>
                    <span class="confidence-label">вероятность</span>
                  </div>
                  <div v-if="record.iipn" class="iipn-badge" :class="getIIPNSeverityClass(record.iipn.severity)">
                    {{ record.iipn.index }}% - индекс повреждения
                  </div>
                </template>

                <!-- ОАК -->
                <template v-else-if="record.cbcResult">
                  <div class="cbc-badge">🩸 Общий анализ крови</div>
                  <div class="cbc-interpretation-preview">
                    <div v-for="(line, idx) in (record.cbcResult.interpretation || []).slice(0, 2)" :key="idx"
                      class="interpretation-line">
                      • {{ line }}
                    </div>
                    <span v-if="record.cbcResult.interpretation?.length > 2" class="more-tag">
                      +{{ record.cbcResult.interpretation.length - 2 }} ещё
                    </span>
                  </div>
                  <div v-if="record.cbcResult.diseases?.length" class="cbc-diseases-preview">
                    <span class="badge info">🔍 {{ record.cbcResult.diseases.length }} возможн. причины</span>
                  </div>
                  <div
                    v-if="record.cbcResult.deviations?.elevated?.length || record.cbcResult.deviations?.decreased?.length"
                    class="cbc-deviations-preview">
                    <span v-if="record.cbcResult.deviations.elevated?.length" class="badge elevated">
                      ↑ {{ record.cbcResult.deviations.elevated.length }} повыш.
                    </span>
                    <span v-if="record.cbcResult.deviations.decreased?.length" class="badge decreased">
                      ↓ {{ record.cbcResult.deviations.decreased.length }} пониж.
                    </span>
                  </div>
                </template>

                <template v-else>
                  <span class="no-data">—</span>
                </template>
              </td>
              <td class="actions-cell">
                <div class="action-buttons-small">
                  <button @click="viewDetails(record)" class="action-icon view-btn" title="Просмотр">👁️</button>
                  <button @click="reuseAnalysis(record)" class="action-icon reuse-btn" title="Повторить">🔄</button>
                  <button @click="deleteRecord(record.id)" class="action-icon delete-btn" title="Удалить">🗑️</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Мобильные карточки -->
      <div class="history-cards mobile-view">
        <div v-for="record in paginatedHistory" :key="record.id" class="history-card">
          <div v-if="record.result" class="card-select">
            <input type="checkbox" :value="record.id" v-model="selectedForComparison" />
          </div>
          <div class="card-header">
            <div class="card-animal">
              <span class="card-icon">{{ getAnimalIcon(record.animalType) }}</span>
              <span class="card-animal-name">{{ record.animalName || getAnimalName(record.animalType) }}</span>
            </div>
            <div class="card-date">{{ formatDate(record.timestamp) }}</div>
          </div>
          <div class="card-subheader" v-if="record.petName || formatPetAge(record.petAge) || formatPetGender(record.petGender)">
            <span v-if="record.petName">🐾 </span>
            <span v-if="record.petName">{{ record.petName }}</span>
            <span v-if="formatPetAge(record.petAge)">📅 {{ formatPetAge(record.petAge) }}</span>
            <span v-if="formatPetGender(record.petGender)"> {{ formatPetGender(record.petGender) }}</span>
          </div>
          <div class="card-body">
            <div class="card-section">
              <h4>Показатели ({{ getParametersCount(record) }})</h4>
              <div class="parameter-tags">
                <span v-for="(value, param) in getPreviewParameters(getValuesObject(record), 4)" :key="param"
                  class="parameter-tag-small">
                  {{ getShortParamName(param) }}: {{ value }}
                </span>
              </div>
            </div>
            <div v-if="record.result" class="card-section">
              <h4>Диагнозы</h4>
              <div class="diagnosis-tags">
                <span v-for="(diag, idx) in (record.result.diagnoses || []).slice(0, 2)" :key="idx"
                  class="diagnosis-tag-small" :class="getDiagnosisClass(record.result.confidence)">
                  {{ diag }}
                </span>
              </div>
              <div class="confidence-large"
                :class="getConfidenceClass(record.result.confidence, record.result.diagnoses)">
                <span class="confidence-percent">{{ record.result.confidence || 0 }}%</span>
              </div>
            </div>
            <div v-if="record.cbcResult" class="card-section">
              <h4>🩸 ОАК</h4>
              <ul class="cbc-list">
                <li v-for="(line, idx) in (record.cbcResult.interpretation || []).slice(0, 3)" :key="idx">{{ line }}
                </li>
              </ul>
              <div v-if="record.cbcResult.diseases?.length" class="diseases-mobile">
                <strong>🔍 Возможные причины:</strong> {{record.cbcResult.diseases.map(d => d.name).join(', ')}}
              </div>
            </div>
          </div>
          <div class="card-footer">
            <button @click="viewDetails(record)" class="card-action-btn">👁️ Подробнее</button>
            <button @click="reuseAnalysis(record)" class="card-action-btn">🔄 Повторить</button>
            <button @click="deleteRecord(record.id)" class="card-action-btn delete">🗑️ Удалить</button>
          </div>
        </div>
      </div>

      <!-- Пагинация -->
      <div v-if="totalPages > 1" class="pagination">
        <button @click="prevPage" :disabled="currentPage === 1" class="pagination-btn">← Назад</button>
        <div class="page-numbers">
          <button v-for="page in displayedPages" :key="page" @click="goToPage(page)"
            :class="{ active: currentPage === page }" class="page-btn">{{ page }}</button>
          <span v-if="showEllipsis" class="ellipsis">...</span>
        </div>
        <button @click="nextPage" :disabled="currentPage === totalPages" class="pagination-btn">Вперед →</button>
      </div>
      <div class="pagination-info">Показано {{ startItem }}-{{ endItem }} из {{ filteredHistory.length }} записей</div>
    </div>

    <!-- Модальное окно деталей -->
    <div v-if="selectedRecord" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>{{ selectedRecord.result ? 'Детали биохимического анализа' : 'Детали общего анализа крови' }}</h2>
          <button @click="closeModal" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <!-- Общая информация -->
          <div class="detail-section">
            <h3>Информация</h3>
            <div class="detail-grid">
              <div class="detail-item"><span class="detail-label">Дата:</span><span class="detail-value">{{
                formatDateTime(selectedRecord.timestamp) }}</span></div>
              <div class="detail-item"><span class="detail-label">Животное:</span><span class="detail-value">{{
                getAnimalIcon(selectedRecord.animalType) }} {{ getAnimalName(selectedRecord.animalType) }}</span>
              </div>
              <div class="detail-item" v-if="selectedRecord.petName"><span class="detail-label">Кличка:</span><span
                  class="detail-value">{{ selectedRecord.petName }}</span></div>
              <div class="detail-item" v-if="formatPetAge(selectedRecord.petAge)"><span class="detail-label">Возраст:</span><span
                  class="detail-value">{{ formatPetAge(selectedRecord.petAge) }}</span></div>
              <div class="detail-item" v-if="formatPetGender(selectedRecord.petGender)"><span class="detail-label">Пол:</span><span
                  class="detail-value">{{ formatPetGender(selectedRecord.petGender) }}</span></div>
            </div>
          </div>

          <!-- БИОХИМИЯ -->
          <template v-if="selectedRecord.result">
            <div class="detail-section">
              <h3>Введённые показатели биохимии</h3>
              <div class="parameters-detail">
                <div v-for="(value, param) in selectedRecord.inputValues" :key="param" class="parameter-detail-row">
                  <span class="param-name">{{ getParameterName(param) }}</span>
                  <span class="param-value">{{ value }}</span>
                  <span class="param-unit">{{ getParameterUnit(selectedRecord.animalType, param) }}</span>
                  <span :class="getValueStatusClass(selectedRecord.animalType, param, value)" class="param-status">
                    {{ getValueStatus(selectedRecord.animalType, param, value) }}
                  </span>
                </div>
              </div>
            </div>
            <div class="detail-section">
  <h3>Результаты анализа</h3>

  <!-- Диагнозы -->
  <div class="diagnoses-list">
    <h4>Диагнозы (синдромы):</h4>
    <div class="confidence-large"
         :class="getConfidenceClass(selectedRecord.result.confidence, selectedRecord.result.diagnoses)">
      <span class="confidence-percent">{{ selectedRecord.result.confidence }}%</span>
      <span class="confidence-label">общая уверенность</span>
    </div>
    <ul>
      <li v-for="(diag, idx) in selectedRecord.result.diagnoses" :key="idx" class="diagnosis-item">
        {{ diag }}
      </li>
    </ul>
  </div>

  <!-- Возможные заболевания -->
  <div v-if="selectedRecord.result.possibleDiseases && selectedRecord.result.possibleDiseases.length"
       class="possible-diseases-modal">
    <h4>Возможные заболевания (причины):</h4>
    <div v-for="(group, etiology) in groupDiseasesForModal(selectedRecord.result.possibleDiseases)"
         :key="etiology" class="diseases-group-modal">
      <h5>{{ getEtiologyTitle(etiology) }}</h5>
      <ul class="disease-list-modal">
        <li v-for="disease in group" :key="disease.name">{{ disease.name }}</li>
      </ul>
    </div>
    <p class="disclaimer-modal">⚠️ Список не является исчерпывающим. Окончательный диагноз устанавливается ветеринарным врачом.</p>
  </div>

  <!-- Отклонения -->
  <div class="deviations-list">
    <h4>Отклонения:</h4>
    <div v-if="selectedRecord.result.deviations.elevated.length" class="deviation-group">
      <h5>Повышены:</h5>
      <div class="deviation-items">
        <div v-for="item in selectedRecord.result.deviations.elevated" :key="item.parameter"
             class="deviation-item elevated">
          <span>{{ getParameterName(item.parameter) }}:</span>
          <strong>{{ item.value }} {{ getParameterUnit(selectedRecord.animalType, item.parameter) }}</strong>
          <span>(+{{ item.deviation }}%)</span>
        </div>
      </div>
    </div>
    <div v-if="selectedRecord.result.deviations.decreased.length" class="deviation-group">
      <h5>Понижены:</h5>
      <div class="deviation-items">
        <div v-for="item in selectedRecord.result.deviations.decreased" :key="item.parameter"
             class="deviation-item decreased">
          <span>{{ getParameterName(item.parameter) }}:</span>
          <strong>{{ item.value }} {{ getParameterUnit(selectedRecord.animalType, item.parameter) }}</strong>
          <span>(-{{ item.deviation }}%)</span>
        </div>
      </div>
    </div>
  </div>

  <!-- Рекомендации -->
  <div class="recommendations-list">
    <h4>Рекомендации:</h4>
    <ul>
      <li v-for="(rec, idx) in selectedRecord.result.recommendations" :key="idx" class="recommendation-item">
        {{ rec }}
      </li>
    </ul>
  </div>

  <!-- ИИПП -->
  <div v-if="selectedRecord.iipn && selectedRecord.iipn.index !== undefined" class="iipn-detail-card">
    <h4>📊 Интегральный индекс повреждения печени (ИИПП)</h4>
    <div class="iipn-index" :class="getIIPNSeverityClass(selectedRecord.iipn.severity)">
      <span class="index-value">{{ selectedRecord.iipn.index }} %</span>
      <span class="index-label">{{ selectedRecord.iipn.severity }}</span>
    </div>
    <p><strong>Коэффициент динамики:</strong> {{ selectedRecord.iipn.trendCoefficient }}</p>
    <p><strong>Формула:</strong> {{ selectedRecord.iipn.formula }}</p>
    <div v-if="selectedRecord.iipn.contributions && selectedRecord.iipn.contributions.length">
      <h5>Вклад показателей:</h5>
      <div class="contributions-list">
        <div v-for="contrib in selectedRecord.iipn.contributions" :key="contrib.parameter" class="contrib-row">
          <span class="contrib-name">{{ contrib.name }}</span>
          <span class="contrib-value">{{ contrib.value }} {{ contrib.unit || '' }}</span>
          <span class="contrib-deviation">{{ contrib.deviation }}</span>
        </div>
      </div>
    </div>
  </div>
</div>
          </template>

          <!-- ОАК (отдельный анализ) -->
          <template v-else-if="selectedRecord.cbcResult">
            <div class="detail-section">
              <h3>Введённые показатели ОАК</h3>
              <div class="parameters-detail">
                <div v-for="(value, param) in selectedRecord.cbcValues" :key="param" class="parameter-detail-row">
                  <span class="param-name">{{ getCbcParameterName(param) }}</span>
                  <span class="param-value">{{ value }}</span>
                  <span class="param-unit">{{ getCbcUnit(selectedRecord.animalType, param) }}</span>
                  <span :class="getCbcStatusClass(selectedRecord.animalType, param, value)" class="param-status">
                    {{ getCbcStatus(selectedRecord.animalType, param, value) }}
                  </span>
                </div>
              </div>
            </div>
            <div class="detail-section">
              <h3>Результаты анализа ОАК</h3>
              <CbcResult :result="selectedRecord.cbcResult" />
            </div>
          </template>
        </div>
        <div class="modal-footer">
          <button @click="exportSingleRecord(selectedRecord)" class="modal-btn">📄 Экспорт записи</button>
          <button @click="reuseAnalysis(selectedRecord)" class="modal-btn">🔄 Использовать для нового анализа</button>
          <button @click="deleteRecord(selectedRecord.id)" class="modal-btn delete">🗑️ Удалить</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAnalysisStore } from '../stores/analysis'
import { ReferenceUtils, CbcUtils } from '../assets/data/referenceRanges'
import ImportExportPanel from '../components/ImportExportPanel.vue'
import AnalysisResult from '../components/AnalysisResult.vue'     // для биохимии в модалке
import CbcResult from '../components/CbcResult.vue'             // для ОАК в модалке

const router = useRouter()


const store = useAnalysisStore()

const isLoading = ref(false)
const searchQuery = ref('')
const filterAnimal = ref('')
const filterDate = ref('')
const sortBy = ref('date-desc')
const currentPage = ref(1)
const pageSize = ref(10)
const selectedRecord = ref(null)
const selectedForComparison = ref([])
const historyType = ref('biochemistry')

// ========== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ==========
const getParametersCount = (record) => {
  if (record.inputValues) return Object.keys(record.inputValues).length
  if (record.cbcValues) return Object.keys(record.cbcValues).length
  return 0
}
const getValuesObject = (record) => record.inputValues || record.cbcValues || {}
const formatPetAge = (petAge) => {
  if (!petAge) return ''
  if (typeof petAge === 'object' && petAge !== null) {
    const { years, months } = petAge
    if (years === 0 && months === 0) return ''
    const decl = (n, forms) => n % 10 === 1 && n % 100 !== 11 ? forms[0] : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? forms[1] : forms[2]
    if (years > 0 && months > 0) return `${years} ${decl(years, ['год', 'года', 'лет'])}, ${months} ${decl(months, ['месяц', 'месяца', 'месяцев'])}`
    if (years > 0) return `${years} ${decl(years, ['год', 'года', 'лет'])}`
    return `${months} ${decl(months, ['месяц', 'месяца', 'месяцев'])}`
  }
  return String(petAge)
}
const formatPetGender = (gender) => {
  if (!gender) return ''
  if (gender === 'male') return '♂ Самец'
  if (gender === 'female') return '♀ Самка'
  return ''
}
const getShortParamName = (param) => {
  if (param === 'totalBilirubin') return 'Билирубин'
  if (param === 'directBilirubin') return 'Прямой билирубин'
  if (param === 'totalProtein') return 'Белок'
  return param.toUpperCase()
}
const getPreviewParameters = (values, limit) => {
  if (!values || typeof values !== 'object') return {}
  const preview = {}
  const keys = Object.keys(values)
  for (let i = 0; i < Math.min(limit, keys.length); i++) {
    preview[keys[i]] = values[keys[i]]
  }
  return preview
}

// БИОХИМИЯ
const getParameterName = (param) => ReferenceUtils.getParameterName(param) || param
const getParameterUnit = (animalType, param) => ReferenceUtils.getForSpecies(animalType)[param]?.unit || ''
const getValueStatus = (animalType, param, value) => ReferenceUtils.checkValue(animalType, param, value).message
const getValueStatusClass = (animalType, param, value) => {
  const status = ReferenceUtils.checkValue(animalType, param, value).status
  return status === 'normal' ? 'status-normal' : 'status-abnormal'
}
const getDiagnosisClass = (confidence) => confidence >= 80 ? 'diagnosis-high' : confidence >= 60 ? 'diagnosis-medium' : 'diagnosis-low'
const groupDiseasesForModal = (diseases) => {
  const groups = {}
  for (const d of diseases) {
    let key = (d.etiology || d.type || 'other').toLowerCase().trim()
    if (!groups[key]) groups[key] = []
    groups[key].push(d)
  }
  return groups
}

// Получение заголовка для этиологии
const getEtiologyTitle = (etiology) => {
  const key = (etiology || '').toLowerCase().trim()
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
  }
  return titles[key] || titles.other
}
const getConfidenceClass = (confidence, diagnoses) => {
  if (!diagnoses) return 'confidence-low'
  const hasNormalDiagnosis = diagnoses.some(d => d && (d.toLowerCase().includes('пределах нормы') || d.toLowerCase().includes('норма')))
  if (hasNormalDiagnosis && confidence >= 80) return 'confidence-normal'
  if (confidence >= 80) return 'confidence-high'
  if (confidence >= 60) return 'confidence-medium'
  return 'confidence-low'
}
const getIIPNSeverityClass = (severity) => {
  const map = { 'норма': 'severity-normal', 'лёгкая степень': 'severity-mild', 'умеренная степень': 'severity-moderate', 'тяжёлая степень': 'severity-severe', 'критическая степень': 'severity-critical' }
  return map[severity] || 'severity-normal'
}

// ОАК
const getCbcParameterName = (param) => CbcUtils.getParameterName(param) || param
const getCbcUnit = (animalType, param) => CbcUtils.getForSpecies(animalType)[param]?.unit || ''
const getCbcStatus = (animalType, param, value) => CbcUtils.checkValue(animalType, param, value).message
const getCbcStatusClass = (animalType, param, value) => {
  const status = CbcUtils.checkValue(animalType, param, value).status
  return status === 'normal' ? 'status-normal' : 'status-abnormal'
}

// Общие
const getAnimalIcon = (type) => ReferenceUtils.getSpeciesIcon(type) || '🐾'
const getAnimalName = (type) => ReferenceUtils.getSpeciesName(type)
const getAnimalType = (type) => {
  const types = { dog: 'Собака', cat: 'Кошка', horse: 'Лошадь', pig: 'Свинья', cattle: 'КРС', sheepGoat: 'МРС', rabbit: 'Кролик', guineaPig: 'Морская свинка', rat: 'Крыса', chinchilla: 'Шиншилла', hamster: 'Хомяк' }
  return types[type] || type
}
const formatDate = (ts) => new Date(ts).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' })
const formatTime = (ts) => new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
const formatDateTime = (ts) => new Date(ts).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })

// Данные и фильтрация
const availableAnimals = computed(() => ReferenceUtils.getAllSpecies())
const history = computed(() => store.analysisHistory || [])

const filteredHistory = computed(() => {
  let filtered = [...history.value]
  // Фильтр по типу анализа (биохимия / ОАК)
  if (historyType.value === 'biochemistry') {
    filtered = filtered.filter(record => record.result)
  } else if (historyType.value === 'cbc') {
    filtered = filtered.filter(record => record.cbcResult)
  }
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(record => {
      const animalName = (record.animalName || getAnimalName(record.animalType))?.toLowerCase() || ''
      const petName = record.petName?.toLowerCase() || ''
      const petAge = formatPetAge(record.petAge)?.toLowerCase() || ''
      return animalName.includes(query) || petName.includes(query) || petAge.includes(query)
    })
  }
  if (filterAnimal.value) filtered = filtered.filter(record => record.animalType === filterAnimal.value)
  if (filterDate.value) {
    const now = new Date()
    filtered = filtered.filter(record => {
      const recordDate = new Date(record.timestamp)
      switch (filterDate.value) {
        case 'today': return recordDate.toDateString() === now.toDateString()
        case 'week': return recordDate >= new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        case 'month': return recordDate >= new Date(now.getFullYear(), now.getMonth(), 1)
        case 'year': return recordDate >= new Date(now.getFullYear(), 0, 1)
        default: return true
      }
    })
  }
  filtered.sort((a, b) => {
    const dateA = new Date(a.timestamp), dateB = new Date(b.timestamp)
    if (sortBy.value === 'date-desc') return dateB - dateA
    if (sortBy.value === 'date-asc') return dateA - dateB
    if (sortBy.value === 'animal') return (a.animalName || getAnimalName(a.animalType)).localeCompare(b.animalName || getAnimalName(b.animalType))
    return dateB - dateA
  })
  return filtered
})

const totalRecords = computed(() => history.value.length)
const last30Days = computed(() => {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  return history.value.filter(record => new Date(record.timestamp) >= thirtyDaysAgo).length
})
const animalStats = computed(() => {
  const stats = {}
  history.value.forEach(record => { stats[record.animalType] = (stats[record.animalType] || 0) + 1 })
  return stats
})

// Пагинация
const totalPages = computed(() => Math.ceil(filteredHistory.value.length / pageSize.value))
const paginatedHistory = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredHistory.value.slice(start, start + pageSize.value)
})
const startItem = computed(() => (currentPage.value - 1) * pageSize.value + 1)
const endItem = computed(() => Math.min(currentPage.value * pageSize.value, filteredHistory.value.length))
const displayedPages = computed(() => {
  const pages = [], maxPages = 5
  if (totalPages.value <= maxPages) for (let i = 1; i <= totalPages.value; i++) pages.push(i)
  else {
    if (currentPage.value <= 3) for (let i = 1; i <= 5; i++) pages.push(i)
    else if (currentPage.value >= totalPages.value - 2) for (let i = totalPages.value - 4; i <= totalPages.value; i++) pages.push(i)
    else for (let i = currentPage.value - 2; i <= currentPage.value + 2; i++) pages.push(i)
  }
  return pages
})
const showEllipsis = computed(() => totalPages.value > 5 && !displayedPages.value.includes(totalPages.value) && currentPage.value <= totalPages.value - 3)

const goToPage = (page) => { currentPage.value = page; window.scrollTo({ top: 0, behavior: 'smooth' }) }
const prevPage = () => { if (currentPage.value > 1) { currentPage.value--; window.scrollTo({ top: 0, behavior: 'smooth' }) } }
const nextPage = () => { if (currentPage.value < totalPages.value) { currentPage.value++; window.scrollTo({ top: 0, behavior: 'smooth' }) } }
const viewDetails = (record) => { selectedRecord.value = record }
const closeModal = () => { selectedRecord.value = null }

const reuseAnalysis = (record) => {
  store.setAnimalType(record.animalType)
  if (record.inputValues) store.inputValues = { ...record.inputValues }
  if (record.cbcValues) store.setCbcValues(record.cbcValues)
  store.petName = record.petName || ''
  if (typeof record.petAge === 'object' && record.petAge) {
    store.setPetAge(record.petAge.years || 0, record.petAge.months || 0)
  } else if (typeof record.petAge === 'string' && record.petAge) {
    const yearsMatch = record.petAge.match(/(\d+)\s*год/)
    const monthsMatch = record.petAge.match(/(\d+)\s*месяц/)
    store.setPetAge(yearsMatch ? parseInt(yearsMatch[1]) : 0, monthsMatch ? parseInt(monthsMatch[1]) : 0)
  }
  // Восстанавливаем пол
  store.petGender = record.petGender || ''
  router.push('/analysis')
}
const deleteRecord = (id) => {
  if (confirm('Удалить эту запись из истории?')) {
    store.deleteHistoryItem(id)
    if (selectedRecord.value && selectedRecord.value.id === id) closeModal()
  }
}
const clearAllHistory = () => {
  if (confirm('ВЫ УВЕРЕНЫ? Это удалит ВСЮ историю анализов без возможности восстановления.')) {
    store.clearHistory()
    currentPage.value = 1
  }
}
const exportHistory = () => store.exportHistory()
const printHistory = () => window.print()
const exportSingleRecord = (record) => {
  const dataStr = JSON.stringify(record, null, 2)
  const blob = new Blob([dataStr], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `vetliver_analysis_${record.id}_${record.timestamp.split('T')[0]}.json`
  link.click()
}
const goToAnalysis = () => router.push('/analysis')
const goToComparison = () => {
  const selected = selectedForComparison.value
  if (selected.length === 2 || selected.length === 3) router.push({ path: '/comparison', query: { ids: selected.join(',') } })
  else alert('Выберите 2 или 3 анализа для сравнения')
}

onMounted(() => {
  isLoading.value = true
  setTimeout(() => { isLoading.value = false }, 300)
  store.loadCbcHistory()
})
watch([searchQuery, filterAnimal, filterDate, sortBy], () => { currentPage.value = 1 })
</script>

<style scoped>
/* Основные стили (остаются как были, но удаляем старые confidence и добавляем новые) */
.possible-diseases-modal {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 8px;
  margin: 15px 0;
}

.cbc-badge {
  display: inline-block;
  background: #e3f2fd;
  color: #1565c0;
  padding: 2px 10px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: bold;
  margin-bottom: 6px;
}

.cbc-interpretation-preview {
  font-size: 0.8rem;
  color: #2c3e50;
}

.cbc-deviations-preview {
  margin-top: 5px;
}

.cbc-line {
  margin-bottom: 3px;
}

.badge {
  display: inline-block;
  padding: 0.2rem 0.5rem;
  border-radius: 12px;
  font-size: 0.7rem;
  font-weight: bold;
  margin-right: 5px;
}

.badge.elevated {
  background: #f8d7da;
  color: #721c24;
}

.badge.decreased {
  background: #fff3cd;
  color: #856404;
}

.diseases-group-modal {
  margin-bottom: 12px;
}

.diseases-group-modal h5 {
  margin: 0 0 5px 0;
  color: #3498db;
  font-size: 0.9rem;
}

.disease-list-modal {
  margin: 0 0 5px 20px;
  padding: 0;
}

.disease-list-modal li {
  font-size: 0.9rem;
  margin-top: 5px;
  padding: 3px;
  background: rgba(197, 193, 193, 0.332);
  border-radius: 5px;
}

.parameter-detail-row {
  margin-top: 5px;
  padding: 3px;
  background: rgba(197, 193, 193, 0.332);
  border-radius: 5px;
}

.deviation-item {
  margin-top: 5px;
  padding: 3px;
  background: rgba(197, 193, 193, 0.332);
  border-radius: 5px;
}

.disclaimer-modal {
  font-size: 0.75rem;
  color: #7f8c8d;
  font-style: italic;
  margin-top: 10px;
}

.cbc-interpretation {
  margin-top: 15px;
  padding: 10px;
  background: #e8f4fc;
  border-radius: 8px;
}

.cbc-interpretation strong {
  color: #2c3e50;
}

.cbc-interpretation ul {
  margin: 5px 0 0 20px;
  padding: 0;
}

.cbc-interpretation li {
  font-size: 0.85rem;
  color: #555;
}

.history-view {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.history-header {
  margin-bottom: 30px;
  text-align: center;
}

.history-header h1 {
  color: #2c3e50;
  margin-bottom: 20px;
  font-size: 2.5rem;
}

.history-stats {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 30px;
  margin-top: 20px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px 25px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  min-width: 120px;
}

.stat-icon {
  font-size: 2rem;
  margin-bottom: 10px;
}

.stat-value {
  font-size: 1.8rem;
  font-weight: bold;
  color: #3498db;
}

.stat-label {
  font-size: 0.9rem;
  color: #7f8c8d;
  margin-top: 5px;
}

.history-controls {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 30px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.search-filter-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 20px;
}

.search-box {
  position: relative;
  flex: 1;
}

.search-input {
  width: 100%;
  padding: 12px 20px 12px 45px;
  border: 2px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s;
}

.search-input:focus {
  outline: none;
  border-color: #3498db;
}

.search-icon {
  position: absolute;
  left: 15px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 1.2rem;
  color: #95a5a6;
}

.filter-controls {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.filter-select {
  padding: 10px 15px;
  border: 2px solid #ddd;
  border-radius: 6px;
  background: white;
  font-size: 0.95rem;
  min-width: 150px;
  cursor: pointer;
}

.filter-select:focus {
  outline: none;
  border-color: #3498db;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.action-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s;
}

.export-btn {
  background: #3498db;
  color: white;
}

.export-btn:hover {
  background: #2980b9;
}

.print-btn {
  background: #95a5a6;
  color: white;
}

.print-btn:hover {
  background: #7f8c8d;
}

.clear-btn {
  background: #e74c3c;
  color: white;
}

.clear-btn:hover:not(:disabled) {
  background: #c0392b;
}

.clear-btn:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 5px solid #f3f3f3;
  border-top: 5px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

.empty-history {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 20px;
  opacity: 0.5;
}

.empty-history h3 {
  color: #7f8c8d;
  margin-bottom: 10px;
}

.empty-history p {
  color: #95a5a6;
  margin-bottom: 20px;
}

.empty-action-btn {
  padding: 12px 30px;
  background: #2ecc71;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s;
}

.empty-action-btn:hover {
  background: #27ae60;
}

/* Таблица истории */
.desktop-view {
  display: block;
}

.mobile-view {
  display: none;
}

@media (max-width: 768px) {
  .desktop-view {
    display: none;
  }

  .mobile-view {
    display: block;
  }
}

.history-table {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  margin-bottom: 30px;
}

.history-table table {
  width: 100%;
  border-collapse: collapse;
}

.history-table th {
  background: #2c3e50;
  color: white;
  padding: 15px;
  text-align: left;
  font-weight: 600;
}

.history-table td {
  padding: 15px;
  border-bottom: 1px solid #eee;
}

.history-table tr:hover {
  background: #f8f9fa;
}

.datetime-cell {
  min-width: 120px;
}

.date {
  font-weight: 600;
  color: #2c3e50;
}

.time {
  font-size: 0.9rem;
  color: #7f8c8d;
}

.animal-cell {
  align-items: center;
  gap: 10px;
  min-width: 150px;
}

.animal-icon {
  font-size: 1.5rem;
}

.animal-name {
  font-weight: 600;
  color: #2c3e50;
}

.animal-type {
  font-size: 0.9rem;
  color: #7f8c8d;
}

.parameters-cell {
  min-width: 200px;
}

.parameters-summary {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.parameter-count {
  font-size: 0.9rem;
  color: #95a5a6;
}

.parameter-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.parameter-tag {
  background: #e8f4fc;
  color: #3498db;
  padding: 3px 8px;
  border-radius: 4px;
  font-size: 0.85rem;
  white-space: nowrap;
}

.more-tag {
  background: #f8f9fa;
  color: #95a5a6;
  padding: 3px 8px;
  border-radius: 4px;
  font-size: 0.85rem;
  font-style: italic;
}

.diagnosis-cell {
  max-width: 300px;
}

.diagnosis-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 10px;
}

.diagnosis-tag {
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 0.9rem;
  white-space: normal;
  overflow: hidden;
  text-overflow: ellipsis;
  display: inline-block;
  margin-right: 5px;
}

.diagnosis-high {
  background: #d4edda;
  color: #155724;
  border-left: 4px solid #28a745;
}

.diagnosis-medium {
  background: #fff3cd;
  color: #856404;
  border-left: 4px solid #ffc107;
}

.diagnosis-low {
  background: #f8d7da;
  color: #721c24;
  border-left: 4px solid #dc3545;
}

/* НОВЫЙ БЛОК УВЕРЕННОСТИ (крупный, цветной) */
.confidence-large {
  display: inline-flex;
  align-items: baseline;
  justify-content: center;
  gap: 8px;
  background: #f8f9fa;
  border-radius: 20px;
  padding: 6px 12px;
  min-width: 100px;
  margin-top: 8px;
  font-weight: bold;
  border-left: 4px solid;
}

.confidence-percent {
  font-size: 1.4rem;
  font-weight: bold;
}

.confidence-label {
  font-size: 0.75rem;
  color: #6c757d;
  text-transform: uppercase;
}

.confidence-large.confidence-normal {
  background: #d4edda;
  border-left-color: #28a745;
}

.confidence-large.confidence-normal .confidence-percent {
  color: #155724;
}

.confidence-large.confidence-high {
  background: #f8d7da;
  border-left-color: #dc3545;
}

.confidence-large.confidence-high .confidence-percent {
  color: #721c24;
}

.confidence-large.confidence-critical {
  background: #f8d7da;
  border-left-color: #dc3545;
}

.confidence-large.confidence-critical .confidence-percent {
  color: #721c24;
}

.confidence-large.confidence-medium {
  background: #fff3cd;
  border-left-color: #ffc107;
  color: #856404;
}

.confidence-large.confidence-low {
  background: #e9ecef;
  border-left-color: #6c757d;
  color: #495057;
}

/* IIPN бейдж */
.iipn-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 20px;
  font-weight: bold;
  font-size: 0.9rem;
  margin-top: 8px;
}

.no-iipn {
  color: #95a5a6;
  font-style: italic;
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

.actions-cell {
  min-width: 150px;
}

.action-buttons-small {
  display: flex;
  gap: 10px;
}

.action-icon {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  transition: transform 0.2s;
}

.action-icon:hover {
  transform: scale(1.1);
}

.view-btn {
  background: #3498db;
  color: white;
}

.reuse-btn {
  background: #2ecc71;
  color: white;
}

.delete-btn {
  background: #e74c3c;
  color: white;
}

/* Карточки для мобильных */
.history-cards {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-bottom: 30px;
}

.history-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.card-animal {
  display: flex;
  align-items: center;
  gap: 10px;
}

.card-icon {
  font-size: 1.5rem;
}

.card-animal-name {
  font-weight: 600;
  color: #2c3e50;
}

.card-date {
  font-size: 0.9rem;
  color: #7f8c8d;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-bottom: 15px;
}

.card-section h4 {
  margin-bottom: 8px;
  color: #2c3e50;
  font-size: 1rem;
}

.parameter-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.parameter-tag-small {
  background: #e8f4fc;
  color: #3498db;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.75rem;
}

.diagnosis-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 5px;
}

.diagnosis-tag-small {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
}

.diseases-mobile-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 5px;
}

.disease-mobile-tag {
  background: #e8f4fc;
  color: #2c3e50;
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
}

.card-footer {
  display: flex;
  gap: 9px;
}

.card-action-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s;
  background: white;
  border: black 1px solid;
}

.card-action-btn:hover {
  background: #30d4d481;
  color: white;
  border: #30d4d481 1px solid;
}

.card-action-btn.delete:hover {
  background: #e74c3c;
  color: white;
}

.card-subheader {
  display: flex;
  flex-direction: row;
  gap: 10px;
}

/* Пагинация */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  margin-top: 20px;
  flex-wrap: wrap;
}

.pagination-btn {
  padding: 8px 16px;
  border: 2px solid #3498db;
  background: white;
  color: #3498db;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
}

.pagination-btn:hover:not(:disabled) {
  background: #3498db;
  color: white;
}

.pagination-btn:disabled {
  border-color: #bdc3c7;
  color: #bdc3c7;
  cursor: not-allowed;
}

.page-numbers {
  display: flex;
  gap: 5px;
  align-items: center;
}

.page-btn {
  width: 36px;
  height: 36px;
  border: 2px solid #ddd;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
}

.page-btn.active {
  background: #3498db;
  color: white;
  border-color: #3498db;
}

.pagination-info {
  text-align: center;
  color: #7f8c8d;
  font-size: 0.9rem;
  margin-top: 15px;
}

/* Стили для верхней пагинации */
.top-pagination {
  margin-bottom: 20px;
}

.top-info {
  margin-bottom: 15px;
  text-align: center;
  color: #7f8c8d;
  font-size: 0.9rem;
}

/* Модальное окно */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
  overflow-y: auto;
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 800px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: #2c3e50;
  color: white;
  border-radius: 12px 12px 0 0;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.5rem;
}

.modal-close {
  background: none;
  border: none;
  color: white;
  font-size: 2rem;
  cursor: pointer;
  padding: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background 0.3s;
}

.modal-close:hover {
  background: rgba(255, 255, 255, 0.2);
}

.modal-body {
  padding: 20px;
}

.detail-section {
  margin-bottom: 25px;
}

.detail-section h3 {
  color: #2c3e50;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 2px solid #eee;
  font-size: 1.2rem;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.detail-label {
  font-weight: 600;
  color: #7f8c8d;
  font-size: 0.9rem;
}

.detail-value {
  color: #2c3e50;
  font-size: 1rem;
}

.parameters-detail {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 10px;
}

.parameter-detail-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 8px;
  border-bottom: 1px solid #eee;
  align-items: center;
}

.param-name {
  font-weight: 600;
  min-width: 150px;
  color: #2c3e50;
}

.param-value {
  font-family: monospace;
  font-weight: bold;
  min-width: 80px;
}

.param-unit {
  color: #7f8c8d;
  min-width: 60px;
}

.param-status {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
}

.status-normal {
  background: #d4edda;
  color: #155724;
}

.status-abnormal {
  background: #f8d7da;
  color: #721c24;
}

.iipn-detail-card {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
  align-items: center;
  margin-bottom: 1rem;
}

.iipn-index {
  text-align: center;
  padding: 1rem;
  border-radius: 12px;
  min-width: 150px;
}

.index-value {
  font-size: 2rem;
  font-weight: bold;
  display: block;
}

.index-label {
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.contributions-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 1rem;
}

.contrib-row {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  padding: 0.5rem;
  background: #f8f9fa;
  border-radius: 6px;
  font-size: 0.9rem;
}

.contrib-name {
  font-weight: 600;
  min-width: 150px;
}

.contrib-value {
  font-family: monospace;
}

.contrib-deviation {
  color: #e74c3c;
}

.diagnoses-list ul {
  margin: 10px 0 0 20px;
  padding: 0;
}

.diagnosis-item {
  padding: 8px;
  margin-bottom: 5px;
  background: white;
  border-radius: 6px;
}

.deviation-items {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.deviation-item {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 8px;
  background: white;
  border-radius: 6px;
  font-size: 0.9rem;
}

.deviation-item.elevated {
  border-left: 3px solid #e74c3c;
}

.deviation-item.decreased {
  border-left: 3px solid #f39c12;
}

.calculations-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin-top: 10px;
}

.calculation-item {
  background: #f0f7ff;
  padding: 10px;
  border-radius: 6px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex: 1;
  min-width: 200px;
}

.modal-footer {
  display: flex;
  gap: 10px;
  padding: 20px;
  border-top: 1px solid #eee;
  flex-wrap: wrap;
}

.modal-btn {
  flex: 1;
  padding: 12px 20px;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 200px;
  transition: all 0.3s;
  background: #3498db;
  color: white;
}

.modal-btn:nth-child(2) {
  background: #2ecc71;
}

.modal-btn.delete {
  background: #e74c3c;
}

@media (max-width: 768px) {
  .modal-footer {
    flex-direction: column;
  }

  .modal-btn {
    width: 100%;
    min-width: auto;
  }
}

/* Дополнительные утилиты */
.diseases-preview {
  margin-top: 8px;
  font-size: 0.75rem;
  color: #2c3e50;
  background: #e8f4fc;
  padding: 4px 8px;
  border-radius: 4px;
}

.diseases-label {
  font-weight: bold;
  margin-right: 5px;
}

.diseases-short {
  word-break: break-word;
}

.diseases-mobile-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 5px;
}

.disease-mobile-tag {
  background: #e8f4fc;
  color: #2c3e50;
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
}

.compare-btn {
  background: #9b59b6;
  color: white;
}

.compare-btn:hover:not(:disabled) {
  background: #8e44ad;
}

.compare-btn:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
}

.select-cell {
  width: 70px;
  text-align: center;
}

.select-checkbox {
  transform: scale(2);
  accent-color: green;
}

@media (max-width: 911px) {
  .animal-tr {
    display: flex;
    flex-direction: column;
  }
}

@media (max-width: 347px) {
  .search-input {
    font-size: 10px;
  }

  .filter-select {
    font-size: 10px;
  }

  .action-buttons {
    display: flex;
    flex-direction: column;
  }

  .card-footer {
    display: flex;
    flex-direction: column;
  }
}

.history-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  justify-content: center;
  padding-top: 30px;
}

.history-tabs button {
  padding: 10px 20px;
  background: #f0f0f0;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
}

.history-tabs button.active {
  background: #3498db;
  color: white;
}

.cbc-interpretation-preview {
  font-size: 0.85rem;
  color: #555;
}

.cbc-interpretation-list {
  margin: 0;
  padding-left: 1.2rem;
}

.interpretation-line {
  margin-bottom: 4px;
}
.pet-info-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.pet-name {
  font-weight: 600;
  color: #2c3e50;
}
.pet-age {
  font-size: 0.9rem;
  color: #7f8c8d;
}
.pet-gender {
  font-size: 0.85rem;
  color: #3498db;
  font-weight: 500;
}
.no-pet {
  color: #95a5a6;
  font-style: italic;
}
</style>