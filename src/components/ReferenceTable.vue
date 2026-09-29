<template>
  <div class="reference-table-view">
    <!-- Заголовок с поиском и фильтрами -->
    <div class="reference-header">
      <h1>Референсные значения</h1>
      <p class="header-subtitle">Биохимические показатели и общий анализ крови для разных видов животных</p>

      <!-- Переключатель типа референсов -->
      <div class="reference-type-switch">
        <button @click="refType = 'biochemistry'" :class="{ active: refType === 'biochemistry' }">
          🧪 Биохимия печени
        </button>
        <button @click="refType = 'cbc'" :class="{ active: refType === 'cbc' }">
          🩸 Общий анализ крови
        </button>
      </div>

      <div class="control-panel">
        <!-- Выбор вида животного -->
        <div class="species-selector">
          <label for="species-select" class="selector-label">
            <span class="label-icon">🐾</span>
            Выберите вид животного:
          </label>
          <select id="species-select" v-model="selectedSpecies" class="species-select"
            @change="updateDisplayedParameters">
            <option v-for="species in availableSpecies" :key="species.id" :value="species.id">
              {{ species.icon }} {{ species.name }}
            </option>
          </select>

          <!-- Быстрый выбор категорий -->
          <div class="category-buttons">
            <button v-for="category in categories" :key="category.id" @click="selectCategory(category.id)"
              :class="{ active: selectedCategory === category.id }" class="category-btn">
              {{ category.icon }} {{ category.name }}
            </button>
          </div>
        </div>

        <!-- Панель поиска и фильтров -->
        <div class="search-filter-panel">
          <div class="search-container">
            <input v-model="searchQuery" type="text" placeholder="Поиск по названию показателя..." class="search-input"
              @input="debouncedSearch" />
            <span class="search-icon">🔍</span>
            <button v-if="searchQuery" @click="searchQuery = ''; updateDisplayedParameters()" class="clear-search-btn">
              ✕
            </button>
          </div>

          <div class="filter-controls">
            <div class="filter-group">
              <label class="filter-label">
                <input type="checkbox" v-model="showOnlyEssential" @change="updateDisplayedParameters" />
                Только важные показатели
              </label>
            </div>

            <div class="filter-group">
              <select v-model="sortBy" class="filter-select" @change="updateDisplayedParameters">
                <option value="name">По названию (А-Я)</option>
                <option value="name-desc">По названию (Я-А)</option>
                <option value="importance">По важности</option>
                <option value="min-value">По минимальному значению</option>
                <option value="max-value">По максимальному значению</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Информация о выбранном виде -->
    <div class="species-info">
      <div class="species-card">
        <div class="species-icon">{{ selectedSpeciesInfo.icon }}</div>
        <div class="species-details">
          <h3>{{ selectedSpeciesInfo.name }}</h3>
          <p>{{ selectedSpeciesInfo.description }}</p>
          <div class="species-stats">
            <span class="stat">
              <strong>{{ displayedParameters.length }}</strong> показателей
            </span>
            <span class="stat">
              <strong>{{ essentialCount }}</strong> важных
            </span>
            <span class="stat">
              Категория: <strong>{{ selectedSpeciesInfo.category }}</strong>
            </span>
          </div>
        </div>
        <button @click="copyAllValues" class="copy-all-btn" title="Копировать все значения">
          📋 Копировать таблицу
        </button>
      </div>
    </div>

    <!-- Таблица референсных значений -->
    <div class="table-container">
      <div v-if="isLoading" class="loading-table">
        <div class="loading-spinner"></div>
        <p>Загрузка референсных значений...</p>
      </div>

      <div v-else-if="displayedParameters.length === 0" class="empty-table">
        <div class="empty-icon">📊</div>
        <h3>Показатели не найдены</h3>
        <p>Попробуйте изменить поисковый запрос или фильтры</p>
      </div>

      <div v-else class="reference-table-wrapper">
        <!-- Десктопная таблица -->
        <div class="desktop-table">
          <table class="reference-table">
            <thead>
              <tr>
                <th v-for="column in columns" :key="column.id" :class="column.class" @click="sortByColumn(column.id)">
                  <div class="column-header">
                    <span>{{ column.label }}</span>
                    <span v-if="sortBy === column.id || sortBy === column.id + '-desc'" class="sort-icon">
                      {{ sortBy.includes('desc') ? '↓' : '↑' }}
                    </span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="param in displayedParameters" :key="param.id" :class="{
                'essential-row': param.importance === 'high',
                'hover-row': true
              }" @click="showParameterDetails(param)">
                <td class="parameter-name-cell">
                  <div class="parameter-name-wrapper">
                    <span class="parameter-name">{{ param.name }}</span>
                  </div>
                  <span class="parameter-id">{{ param.id }}</span>
                  <div>
                    <span v-if="param.importance === 'high'" class="importance-badge" title="Важный показатель">
                      ⭐
                    </span>
                  </div>
                </td>

                <td class="range-cell">
                  <div class="range-display">
                    <span class="min-value">минимально {{ formatValue(param.min) }}</span>
                    <span class="range-separator">—</span>
                    <span class="max-value">Максимально {{ formatValue(param.max) }}</span>
                  </div>
                </td>

                <td class="unit-cell">
                  <span class="unit-badge">{{ param.unit }}</span>
                </td>

                <td class="critical-values-cell">
                  <div v-if="param.criticalLow || param.criticalHigh" class="critical-values">
                    <span v-if="param.criticalLow" class="critical-low" title="Критически низкое значение">
                      ↓ {{ formatValue(param.criticalLow) }}
                    </span>
                    <span v-if="param.criticalHigh" class="critical-high" title="Критически высокое значение">
                      ↑ {{ formatValue(param.criticalHigh) }}
                    </span>
                  </div>
                  <span v-else class="no-critical">—</span>
                </td>

                <td class="note-cell">
                  <div class="note-content">
                    {{ param.note || 'Нет примечаний' }}
                  </div>
                </td>

                <td class="actions-cell">
                  <div class="action-buttons">
                    <button @click.stop="copyParameter(param)" class="action-btn copy-btn" title="Копировать значение">
                      📋
                    </button>
                    <button @click.stop="addToCalculator(param)" class="action-btn calculator-btn"
                      title="Добавить в калькулятор">
                      ➕
                    </button>
                    <button @click.stop="compareWithOther(param)" class="action-btn compare-btn"
                      title="Сравнить с другими видами">
                      ↔️
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Мобильные карточки -->
        <div class="mobile-cards">
          <div v-for="param in displayedParameters" :key="param.id" class="parameter-card"
            :class="{ 'essential-card': param.importance === 'high' }" @click="showParameterDetails(param)">
            <div class="card-header">
              <div class="parameter-info">
                <h4 class="parameter-name">{{ param.name }}</h4>
                <div class="parameter-meta">
                  <span class="parameter-id">{{ param.id }}</span>
                  <span v-if="param.importance === 'high'" class="importance-badge-mobile">
                    ⭐ Важный
                  </span>
                </div>
              </div>
              <span class="unit-badge-mobile">{{ param.unit }}</span>
            </div>

            <div class="card-body">
              <div class="value-range">
                <div class="range-values">
                  <span class="min-label">Мин:</span>
                  <span class="min-value">{{ formatValue(param.min) }}</span>
                  <span class="range-separator">—</span>
                  <span class="max-label">Макс:</span>
                  <span class="max-value">{{ formatValue(param.max) }}</span>
                </div>

                <div class="mobile-range-bar">
                  <div class="mobile-bar-background"></div>
                  <div class="mobile-bar-fill" :style="getMobileRangeBarStyle(param)"></div>
                </div>
              </div>

              <div v-if="param.criticalLow || param.criticalHigh" class="critical-values-mobile">
                <div v-if="param.criticalLow" class="critical-item">
                  <span class="critical-icon">⚠️</span>
                  <span class="critical-text">Критически низко: {{ formatValue(param.criticalLow) }}</span>
                </div>
                <div v-if="param.criticalHigh" class="critical-item">
                  <span class="critical-icon">⚠️</span>
                  <span class="critical-text">Критически высоко: {{ formatValue(param.criticalHigh) }}</span>
                </div>
              </div>

              <div v-if="param.note" class="note-mobile">
                <p class="note-text">{{ param.note }}</p>
              </div>
            </div>

            <div class="card-footer">
              <button @click.stop="copyParameter(param)" class="card-action-btn">
                📋 Копировать
              </button>
              <button @click.stop="addToCalculator(param)" class="card-action-btn">
                ➕ В калькулятор
              </button>
            </div>
          </div>
        </div>

        <!-- Информация о пагинации -->
        <div v-if="totalPages > 1" class="table-footer">
          <div class="pagination-info">
            Показано {{ startItem }}-{{ endItem }} из {{ allParameters.length }} показателей
          </div>

          <div class="pagination-controls">
            <button @click="prevPage" :disabled="currentPage === 1" class="pagination-btn">
              ← Назад
            </button>

            <div class="page-numbers">
              <button v-for="page in displayedPages" :key="page" @click="goToPage(page)"
                :class="{ active: currentPage === page }" class="page-btn">
                {{ page }}
              </button>
              <span v-if="showEllipsis" class="ellipsis">...</span>
            </div>

            <button @click="nextPage" :disabled="currentPage === totalPages" class="pagination-btn">
              Вперед →
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Модальное окно деталей параметра -->
    <div v-if="selectedParameter" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>{{ selectedParameter.name }}</h2>
          <button @click="closeModal" class="modal-close">×</button>
        </div>

        <div class="modal-body">
          <div class="parameter-details">
            <!-- Основная информация -->
            <div class="detail-section">
              <h3>Основная информация</h3>
              <div class="detail-grid">
                <div class="detail-item">
                  <span class="detail-label">ID параметра:</span>
                  <span class="detail-value">{{ selectedParameter.id }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Единица измерения:</span>
                  <span class="detail-value unit-badge">{{ selectedParameter.unit }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Важность:</span>
                  <span class="detail-value importance-badge" :class="selectedParameter.importance">
                    {{ getImportanceText(selectedParameter.importance) }}
                  </span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Вид животного:</span>
                  <span class="detail-value">
                    {{ selectedSpeciesInfo.icon }} {{ selectedSpeciesInfo.name }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Референсные значения -->
            <div class="detail-section">
              <h3>Референсные значения</h3>
              <div class="values-container">
                <div class="value-card normal-range">
                  <div class="value-card-header">
                    <h4>Нормальный диапазон</h4>
                    <span class="value-card-icon">📊</span>
                  </div>
                  <div class="value-card-body">
                    <div class="value-display">
                      <span class="value-label">Минимальное:</span>
                      <span class="value-number">{{ formatValue(selectedParameter.min) }}</span>
                    </div>
                    <div class="value-display">
                      <span class="value-label">Максимальное:</span>
                      <span class="value-number">{{ formatValue(selectedParameter.max) }}</span>
                    </div>
                    <div class="value-display">
                      <span class="value-label">Среднее:</span>
                      <span class="value-number">
                        {{ formatValue((selectedParameter.min + selectedParameter.max) / 2) }}
                      </span>
                    </div>
                  </div>
                </div>

                <div v-if="selectedParameter.criticalLow || selectedParameter.criticalHigh"
                  class="value-card critical-range">
                  <div class="value-card-header">
                    <h4>Критические значения</h4>
                    <span class="value-card-icon">⚠️</span>
                  </div>
                  <div class="value-card-body">
                    <div v-if="selectedParameter.criticalLow" class="value-display">
                      <span class="value-label critical-label">Критически низкое:</span>
                      <span class="value-number critical-low">
                        {{ formatValue(selectedParameter.criticalLow) }}
                      </span>
                    </div>
                    <div v-if="selectedParameter.criticalHigh" class="value-display">
                      <span class="value-label critical-label">Критически высокое:</span>
                      <span class="value-number critical-high">
                        {{ formatValue(selectedParameter.criticalHigh) }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Визуализация диапазона -->
              <div class="range-visualization">
                <div class="range-scale">
                  <div class="scale-min">{{ formatValue(scale.min) }}</div>
                  <div class="scale-container">
                    <div class="scale-bar">
                      <div class="scale-normal-range" :style="getModalRangeStyle(selectedParameter)">
                        <span class="range-label">Норма</span>
                      </div>
                      <div v-if="selectedParameter.criticalLow" class="scale-critical-low"
                        :style="getCriticalLowStyle(selectedParameter)">
                        <span class="critical-label">Критически низко</span>
                      </div>
                      <div v-if="selectedParameter.criticalHigh" class="scale-critical-high"
                        :style="getCriticalHighStyle(selectedParameter)">
                        <span class="critical-label">Критически высоко</span>
                      </div>
                    </div>
                  </div>
                  <div class="scale-max">{{ formatValue(scale.max) }}</div>
                </div>
              </div>
            </div>

            <!-- Примечания и дополнительная информация -->
            <div v-if="selectedParameter.note" class="detail-section">
              <h3>Примечания и интерпретация</h3>
              <div class="notes-container">
                <p class="parameter-note">{{ selectedParameter.note }}</p>

                <div class="interpretation-tips">
                  <h4>Клиническая интерпретация:</h4>
                  <ul class="tips-list">
                    <li v-for="(tip, index) in getInterpretationTips(selectedParameter)" :key="index" class="tip-item">
                      {{ tip }}
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <!-- Сравнение с другими видами -->
            <div class="detail-section">
              <h3>Сравнение с другими видами</h3>
              <div class="comparison-container">
                <select v-model="comparisonSpecies" class="comparison-select">
                  <option value="">Выберите вид для сравнения</option>
                  <option v-for="species in otherSpecies" :key="species.id" :value="species.id">
                    {{ species.icon }} {{ species.name }}
                  </option>
                </select>

                <div v-if="comparisonParameter" class="comparison-result">
                  <div class="comparison-row">
                    <div class="comparison-species">
                      <span class="species-icon">{{ selectedSpeciesInfo.icon }}</span>
                      <span class="species-name">{{ selectedSpeciesInfo.name }}</span>
                    </div>
                    <div class="comparison-values">
                      {{ formatValue(selectedParameter.min) }} — {{ formatValue(selectedParameter.max) }}
                    </div>
                    <div class="comparison-unit">{{ selectedParameter.unit }}</div>
                  </div>

                  <div class="comparison-row">
                    <div class="comparison-species">
                      <span class="species-icon">{{ getSpeciesIcon(comparisonSpecies) }}</span>
                      <span class="species-name">{{ getSpeciesName(comparisonSpecies) }}</span>
                    </div>
                    <div class="comparison-values">
                      <span v-if="comparisonParameter.min !== undefined">
                        {{ formatValue(comparisonParameter.min) }} — {{ formatValue(comparisonParameter.max) }}
                      </span>
                      <span v-else class="no-data">Нет данных</span>
                    </div>
                    <div class="comparison-unit">
                      {{ comparisonParameter.unit || selectedParameter.unit }}
                    </div>
                  </div>

                  <div v-if="comparisonParameter.min !== undefined" class="comparison-difference">
                    <h4>Разница:</h4>
                    <div class="difference-stats">
                      <div class="diff-item">
                        <span class="diff-label">Разница в минимуме:</span>
                        <span :class="getDiffClass(selectedParameter.min, comparisonParameter.min)">
                          {{ getDiffValue(selectedParameter.min, comparisonParameter.min) }}
                        </span>
                      </div>
                      <div class="diff-item">
                        <span class="diff-label">Разница в максимуме:</span>
                        <span :class="getDiffClass(selectedParameter.max, comparisonParameter.max)">
                          {{ getDiffValue(selectedParameter.max, comparisonParameter.max) }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button @click="copyParameterDetails(selectedParameter)" class="modal-btn">
            📋 Копировать детали
          </button>
          <button @click="addToCalculator(selectedParameter)" class="modal-btn">
            ➕ Добавить в калькулятор
          </button>
          <button @click="printParameter(selectedParameter)" class="modal-btn">
            🖨️ Распечатать
          </button>
        </div>
      </div>
    </div>

    <!-- Быстрый доступ к калькулятору -->
    <div v-if="calculatorParams.length > 0" class="calculator-floating">
      <div class="calculator-floating-header">
        <h4>Быстрый калькулятор ({{ calculatorParams.length }})</h4>
        <button @click="clearCalculator" class="clear-calc-btn">Очистить</button>
      </div>
      <div class="calculator-params">
        <span v-for="param in calculatorParams" :key="param.id" class="calc-param-tag">
          {{ param.name }}
          <button @click="removeFromCalculator(param.id)" class="remove-param-btn">×</button>
        </span>
      </div>
      <button @click="goToCalculator" class="go-to-calc-btn">
        🧮 Перейти к калькулятору
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAnalysisStore } from '../stores/analysis'
import { REFERENCE_RANGES, ReferenceUtils, CBC_REFERENCE_RANGES, CbcUtils } from '../assets/data/referenceRanges'
import { debounce } from 'lodash-es'

const router = useRouter()
const store = useAnalysisStore()

// Состояние компонента
const refType = ref('biochemistry')
const selectedSpecies = ref('dog')
const searchQuery = ref('')
const sortBy = ref('name')
const showOnlyEssential = ref(false)
const selectedCategory = ref('all')
const currentPage = ref(1)
const pageSize = ref(20)
const isLoading = ref(false)
const selectedParameter = ref(null)
const comparisonSpecies = ref('')
const calculatorParams = ref([])

// Текущие утилиты и референсы в зависимости от типа
const currentUtils = computed(() => refType.value === 'biochemistry' ? ReferenceUtils : CbcUtils)
const currentRanges = computed(() => refType.value === 'biochemistry' ? REFERENCE_RANGES : CBC_REFERENCE_RANGES)

// Колонки таблицы
const columns = ref([
  { id: 'name', label: 'Показатель', class: 'name-column' },
  { id: 'range', label: 'Референсный диапазон', class: 'range-column' },
  { id: 'unit', label: 'Единица измерения', class: 'unit-column' },
  { id: 'critical', label: 'Критические значения', class: 'critical-column' },
  { id: 'note', label: 'Примечания', class: 'note-column' },
  { id: 'actions', label: 'Действия', class: 'actions-column' }
])

// Категории животных
const categories = ref([
  { id: 'all', name: 'Все', icon: '🐾' },
  { id: 'pets', name: 'Домашние', icon: '🐕' },
  { id: 'small', name: 'Мелкие животные', icon: '🐹' },
  { id: 'farm', name: 'Сельскохозяйственные', icon: '🐄' }
])

// Доступные виды животных
const availableSpecies = computed(() => {
  const allSpecies = ReferenceUtils.getAllSpecies()

  if (selectedCategory.value === 'all') return allSpecies

  const categoryMap = {
    'pets': ['dog', 'cat'],
    'small': ['guineaPig', 'rabbit', 'rat', 'chinchilla', 'hamster'],
    'farm': ['cattle', 'sheepGoat', 'horse', 'pig']
  }

  return allSpecies.filter(species =>
    categoryMap[selectedCategory.value]?.includes(species.id)
  )
})

const scale = computed(() => {
  if (!selectedParameter.value) return { min: 0, max: 100 };
  return getParameterScale(selectedParameter.value);
});

// Методы для модального окна
const getModalRangeStyle = (param) => {
  const scale = getParameterScale(param);
  const start = ((param.min - scale.min) / (scale.max - scale.min)) * 100;
  const width = ((param.max - param.min) / (scale.max - scale.min)) * 100;

  return {
    left: `${start}%`,
    width: `${width}%`
  };
};

const getCriticalLowStyle = (param) => {
  const scale = getParameterScale(param);
  const start = ((param.criticalLow - scale.min) / (scale.max - scale.min)) * 100;
  const end = ((param.min - scale.min) / (scale.max - scale.min)) * 100;

  return {
    left: `${start}%`,
    width: `${end - start}%`
  };
};

const getCriticalHighStyle = (param) => {
  const scale = getParameterScale(param);
  const start = ((param.max - scale.min) / (scale.max - scale.min)) * 100;
  const end = ((param.criticalHigh - scale.min) / (scale.max - scale.min)) * 100;

  return {
    left: `${start}%`,
    width: `${end - start}%`
  };
};

// Информация о выбранном виде
const selectedSpeciesInfo = computed(() => {
  const species = availableSpecies.value.find(s => s.id === selectedSpecies.value)
  return species || availableSpecies.value[0]
})

// Все параметры для выбранного вида
const allParameters = computed(() => {
  const params = currentUtils.value.getAllParameters(selectedSpecies.value)

  // Фильтрация по важности (только для биохимии, у ОАК нет важности)
  if (showOnlyEssential.value && refType.value === 'biochemistry') {
    return params.filter(param => param.importance === 'high')
  }

  // Поиск
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    return params.filter(param =>
      param.name.toLowerCase().includes(query) ||
      param.id.toLowerCase().includes(query) ||
      (param.note && param.note.toLowerCase().includes(query))
    )
  }

  return params
})

// Количество важных показателей (только для биохимии)
const essentialCount = computed(() => {
  if (refType.value === 'biochemistry') {
    return allParameters.value.filter(param => param.importance === 'high').length
  }
  return 0
})

const getParameterScale = (param) => {
  if (!param) return { min: 0, max: 100 };

  let min = param.min;
  let max = param.max;

  // Учитываем критические значения
  if (param.criticalLow !== undefined && param.criticalLow < min) {
    min = param.criticalLow;
  }
  if (param.criticalHigh !== undefined && param.criticalHigh > max) {
    max = param.criticalHigh;
  }

  // Добавляем отступы для лучшей визуализации
  const range = max - min;
  if (range === 0) {
    min -= Math.abs(min) * 0.1;
    max += Math.abs(max) * 0.1;
  } else {
    const padding = range * 0.1;
    min -= padding;
    max += padding;
  }

  return { min, max };
};

const getRangeBarStyle = (param) => {
  const scale = getParameterScale(param);
  const min = param.min;
  const max = param.max;

  const start = ((min - scale.min) / (scale.max - scale.min)) * 100;
  const width = ((max - min) / (scale.max - scale.min)) * 100;

  return {
    left: `${start}%`,
    width: `${width}%`
  };
};

const getMobileRangeBarStyle = (param) => {
  return getRangeBarStyle(param);
};

// Сортировка параметров
const sortedParameters = computed(() => {
  const params = [...allParameters.value]

  switch (sortBy.value) {
    case 'name':
      return params.sort((a, b) => a.name.localeCompare(b.name))
    case 'name-desc':
      return params.sort((a, b) => b.name.localeCompare(a.name))
    case 'importance':
      if (refType.value === 'biochemistry') {
        const importanceOrder = { high: 0, medium: 1, low: 2 }
        return params.sort((a, b) =>
          importanceOrder[a.importance] - importanceOrder[b.importance] ||
          a.name.localeCompare(b.name)
        )
      }
      return params.sort((a, b) => a.name.localeCompare(b.name))
    case 'min-value':
      return params.sort((a, b) => a.min - b.min)
    case 'max-value':
      return params.sort((a, b) => b.max - a.max)
    default:
      return params
  }
})

// Пагинация
const totalPages = computed(() => {
  return Math.ceil(sortedParameters.value.length / pageSize.value)
})

const displayedParameters = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return sortedParameters.value.slice(start, end)
})

const startItem = computed(() => (currentPage.value - 1) * pageSize.value + 1)
const endItem = computed(() => {
  const end = currentPage.value * pageSize.value
  return end > sortedParameters.value.length ? sortedParameters.value.length : end
})

const displayedPages = computed(() => {
  const pages = []
  const maxPages = 5

  if (totalPages.value <= maxPages) {
    for (let i = 1; i <= totalPages.value; i++) {
      pages.push(i)
    }
  } else {
    if (currentPage.value <= 3) {
      for (let i = 1; i <= 5; i++) {
        pages.push(i)
      }
    } else if (currentPage.value >= totalPages.value - 2) {
      for (let i = totalPages.value - 4; i <= totalPages.value; i++) {
        pages.push(i)
      }
    } else {
      for (let i = currentPage.value - 2; i <= currentPage.value + 2; i++) {
        pages.push(i)
      }
    }
  }

  return pages
})

const showEllipsis = computed(() => {
  return totalPages.value > 5 &&
    !displayedPages.value.includes(totalPages.value) &&
    currentPage.value <= totalPages.value - 3
})

// Другие виды для сравнения
const otherSpecies = computed(() => {
  return availableSpecies.value.filter(species => species.id !== selectedSpecies.value)
})

// Параметр для сравнения
const comparisonParameter = computed(() => {
  if (!comparisonSpecies.value || !selectedParameter.value) return null

  const refs = currentRanges.value[comparisonSpecies.value]
  if (!refs || !refs[selectedParameter.value.id]) return { min: undefined, max: undefined }

  const param = refs[selectedParameter.value.id]
  return {
    min: param.min,
    max: param.max,
    unit: param.unit
  }
})

// Методы
const updateDisplayedParameters = () => {
  currentPage.value = 1
}

const debouncedSearch = debounce(() => {
  updateDisplayedParameters()
}, 300)

const selectCategory = (categoryId) => {
  selectedCategory.value = categoryId

  if (availableSpecies.value.length > 0) {
    selectedSpecies.value = availableSpecies.value[0].id
  }

  updateDisplayedParameters()
}

const sortByColumn = (columnId) => {
  if (sortBy.value === columnId) {
    sortBy.value = columnId + '-desc'
  } else if (sortBy.value === columnId + '-desc') {
    sortBy.value = 'name'
  } else {
    sortBy.value = columnId
  }
}

const goToPage = (page) => {
  currentPage.value = page
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const formatValue = (value) => {
  if (value === undefined || value === null) return '—'

  if (Math.abs(value) >= 10000 || (Math.abs(value) < 0.001 && value !== 0)) {
    return value.toExponential(2)
  }

  if (Math.abs(value) < 100 && value % 1 !== 0) {
    return value.toFixed(2)
  }

  return Math.round(value)
}

const getImportanceText = (importance) => {
  const texts = {
    high: 'Высокая',
    medium: 'Средняя',
    low: 'Низкая'
  }
  return texts[importance] || importance
}

const getSpeciesIcon = (speciesId) => {
  return ReferenceUtils.getSpeciesIcon(speciesId)
}

const getSpeciesName = (speciesId) => {
  return ReferenceUtils.getSpeciesName(speciesId)
}

const getInterpretationTips = (parameter) => {
  const tips = []

  if (parameter.importance === 'high') {
    tips.push('Этот показатель имеет высокую диагностическую ценность')
  }

  if (parameter.criticalLow || parameter.criticalHigh) {
    tips.push('Имеет критические значения, требующие срочного вмешательства')
  }

  if (parameter.note && parameter.note.includes('повышается')) {
    tips.push('Повышение может указывать на несколько патологических состояний')
  }

  if (tips.length === 0) {
    tips.push('Интерпретируйте в комплексе с другими показателями')
  }

  return tips
}

const getDiffValue = (value1, value2) => {
  if (value1 === undefined || value2 === undefined) return '—'
  const diff = ((value1 - value2) / value2 * 100).toFixed(1)
  return `${diff}%`
}

const getDiffClass = (value1, value2) => {
  if (value1 === undefined || value2 === undefined) return ''
  const diffPercent = ((value1 - value2) / value2 * 100)

  if (Math.abs(diffPercent) > 50) return 'diff-high'
  if (Math.abs(diffPercent) > 20) return 'diff-medium'
  return 'diff-low'
}

// Действия с параметрами
const showParameterDetails = (parameter) => {
  selectedParameter.value = parameter
  comparisonSpecies.value = ''
}

const closeModal = () => {
  selectedParameter.value = null
  comparisonSpecies.value = ''
}

const copyParameter = async (parameter) => {
  const text = `${parameter.name}: ${formatValue(parameter.min)}-${formatValue(parameter.max)} ${parameter.unit}`

  try {
    await navigator.clipboard.writeText(text)
    showToast('Значение скопировано в буфер обмена')
  } catch (err) {
    console.error('Ошибка копирования:', err)
    showToast('Ошибка при копировании', 'error')
  }
}

const copyParameterDetails = async (parameter) => {
  const text = `
Показатель: ${parameter.name} (${parameter.id})
Вид животного: ${selectedSpeciesInfo.value.name}
Референсный диапазон: ${formatValue(parameter.min)}-${formatValue(parameter.max)} ${parameter.unit}
Единица измерения: ${parameter.unit}
Важность: ${getImportanceText(parameter.importance)}
${parameter.criticalLow ? `Критически низкое: ${formatValue(parameter.criticalLow)} ${parameter.unit}` : ''}
${parameter.criticalHigh ? `Критически высокое: ${formatValue(parameter.criticalHigh)} ${parameter.unit}` : ''}
${parameter.note ? `Примечание: ${parameter.note}` : ''}
  `.trim()

  try {
    await navigator.clipboard.writeText(text)
    showToast('Детали параметра скопированы')
  } catch (err) {
    console.error('Ошибка копирования:', err)
    showToast('Ошибка при копировании', 'error')
  }
}

const copyAllValues = async () => {
  const header = `Референсные значения ${refType.value === 'biochemistry' ? 'биохимии печени' : 'общего анализа крови'} для ${selectedSpeciesInfo.value.name}\n\n`
  const rows = allParameters.value.map(param =>
    `${param.name}: ${formatValue(param.min)}-${formatValue(param.max)} ${param.unit}`
  ).join('\n')

  const text = header + rows

  try {
    await navigator.clipboard.writeText(text)
    showToast('Все значения скопированы в буфер обмена')
  } catch (err) {
    console.error('Ошибка копирования:', err)
    showToast('Ошибка при копировании', 'error')
  }
}

const addToCalculator = (parameter) => {
  if (!calculatorParams.value.find(p => p.id === parameter.id)) {
    calculatorParams.value.push({
      id: parameter.id,
      name: parameter.name,
      unit: parameter.unit,
      min: parameter.min,
      max: parameter.max
    })
    showToast('Показатель добавлен в калькулятор')
  }
}

const removeFromCalculator = (paramId) => {
  calculatorParams.value = calculatorParams.value.filter(p => p.id !== paramId)
}

const clearCalculator = () => {
  calculatorParams.value = []
}

const goToCalculator = () => {
  store.selectedParameters = calculatorParams.value
  router.push('/analysis')
}

const compareWithOther = (parameter) => {
  selectedParameter.value = parameter
  comparisonSpecies.value = otherSpecies.value[0]?.id || ''
}

const printParameter = (parameter) => {
  const printWindow = window.open('', '_blank')
  const content = `
    <html>
      <head>
        <title>${parameter.name} - Референсные значения</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { color: #2c3e50; }
          .info { margin: 20px 0; }
          .value { font-weight: bold; color: #3498db; }
          .critical { color: #e74c3c; font-weight: bold; }
        </style>
      </head>
      <body>
        <h1>${parameter.name}</h1>
        <div class="info">
          <p><strong>Вид животного:</strong> ${selectedSpeciesInfo.value.name}</p>
          <p><strong>Референсный диапазон:</strong> 
            <span class="value">${formatValue(parameter.min)}-${formatValue(parameter.max)} ${parameter.unit}</span>
          </p>
          ${parameter.criticalLow ? `<p><strong>Критически низкое:</strong> 
            <span class="critical">${formatValue(parameter.criticalLow)} ${parameter.unit}</span></p>` : ''}
          ${parameter.criticalHigh ? `<p><strong>Критически высокое:</strong> 
            <span class="critical">${formatValue(parameter.criticalHigh)} ${parameter.unit}</span></p>` : ''}
          ${parameter.note ? `<p><strong>Примечание:</strong> ${parameter.note}</p>` : ''}
        </div>
      </body>
    </html>
  `

  printWindow.document.write(content)
  printWindow.document.close()
  printWindow.print()
}

const showToast = (message, type = 'success') => {
  console.log(`${type}: ${message}`)
}

// Инициализация
onMounted(() => {
  isLoading.value = true
  setTimeout(() => {
    isLoading.value = false
  }, 500)
})

// Наблюдатели
watch([selectedSpecies, searchQuery, sortBy, showOnlyEssential, selectedCategory, refType], () => {
  updateDisplayedParameters()
})
</script>

<style scoped>
.reference-table-view {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

/* Заголовок */
.reference-header {
  margin-bottom: 30px;
}

.reference-header h1 {
  color: #2c3e50;
  margin-bottom: 10px;
  font-size: 2.5rem;
}

.header-subtitle {
  color: #7f8c8d;
  margin-bottom: 20px;
  font-size: 1.1rem;
}

/* Переключатель типа референсов */
.reference-type-switch {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.reference-type-switch button {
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

.reference-type-switch button:hover {
  background: #e0e0e0;
}

.reference-type-switch button.active {
  background: #3498db;
  color: white;
}

.control-panel {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

/* Выбор вида животного */
.species-selector {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-bottom: 20px;
}

.selector-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #2c3e50;
  font-size: 1.1rem;
}

.label-icon {
  font-size: 1.2rem;
}

.species-select {
  padding: 12px 15px;
  border: 2px solid #3498db;
  border-radius: 8px;
  font-size: 1rem;
  background: white;
  cursor: pointer;
  max-width: 300px;
}

.species-select:focus {
  outline: none;
  border-color: #2980b9;
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.2);
}

.category-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 10px;
}

.category-btn {
  padding: 8px 16px;
  border: 2px solid #ddd;
  border-radius: 20px;
  background: white;
  color: #7f8c8d;
  font-size: 0.9rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  transition: all 0.3s;
}

.category-btn:hover {
  border-color: #3498db;
  color: #3498db;
}

.category-btn.active {
  background: #3498db;
  color: white;
  border-color: #3498db;
}

/* Панель поиска и фильтров */
.search-filter-panel {
  display: flex;
  flex-direction: column;
  gap: 15px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.search-container {
  position: relative;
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

.clear-search-btn {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #95a5a6;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background 0.3s;
}

.clear-search-btn:hover {
  background: #f0f0f0;
  color: #e74c3c;
}

.filter-controls {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  align-items: center;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: #2c3e50;
  font-size: 0.95rem;
}

.filter-select {
  padding: 8px 12px;
  border: 2px solid #ddd;
  border-radius: 6px;
  background: white;
  font-size: 0.9rem;
  cursor: pointer;
  min-width: 200px;
}

.filter-select:focus {
  outline: none;
  border-color: #3498db;
}

/* Информация о виде животного */
.species-info {
  margin-bottom: 30px;
}

.species-card {
  display: flex;
  align-items: center;
  gap: 20px;
  background: linear-gradient(135deg, #3498db, #2980b9);
  color: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.species-icon {
  font-size: 3rem;
}

.species-details {
  flex: 1;
}

.species-details h3 {
  margin: 0 0 10px 0;
  font-size: 1.5rem;
}

.species-details p {
  margin: 0 0 15px 0;
  opacity: 0.9;
  font-size: 0.95rem;
}

.species-stats {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.stat {
  background: rgba(255, 255, 255, 0.2);
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 0.9rem;
}

.stat strong {
  font-weight: 600;
}

.copy-all-btn {
  background: rgba(255, 255, 255, 0.2);
  border: 2px solid white;
  color: white;
  padding: 10px 20px;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s;
  white-space: nowrap;
}

.copy-all-btn:hover {
  background: white;
  color: #3498db;
}

/* Контейнер таблицы */
.table-container {
  overflow-x: auto;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  margin-bottom: 30px;
  max-width: 100%;
}

.reference-table-wrapper {
  min-width: 1000px;
  overflow-x: auto;
}

@media (max-width: 1200px) {
  .reference-table-wrapper {
    min-width: 800px;
  }
}

@media (max-width: 768px) {
  .reference-table-wrapper {
    min-width: auto;
    overflow-x: visible;
  }
}

/* Загрузка */
.loading-table {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px;
  min-height: 300px;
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

.empty-table {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 20px;
  opacity: 0.5;
  color: #95a5a6;
}

.empty-table h3 {
  color: #7f8c8d;
  margin-bottom: 10px;
}

.empty-table p {
  color: #bdc3c7;
}

/* Десктопная таблица */
.desktop-table {
  overflow-x: auto;
}

.mobile-cards {
  display: none;
}

@media (max-width: 768px) {
  .desktop-table {
    display: none;
  }

  .mobile-cards {
    display: block;
  }
}

.reference-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.reference-table th,
.reference-table td {
  padding: 12px 8px;
  text-align: left;
  vertical-align: top;
  border-bottom: 1px solid #eee;
}

/* Оптимизируем ширину колонок */
.name-column {
  min-width: 180px;
  max-width: 220px;
}

.range-column {
  min-width: 140px;
  max-width: 180px;
}

.unit-column {
  min-width: 80px;
  max-width: 100px;
}

.critical-column {
  min-width: 120px;
  max-width: 160px;
}

.note-column {
  min-width: 150px;
  max-width: 250px;
}

.actions-column {
  min-width: 100px;
  max-width: 120px;
}

.reference-table th:hover {
  background: rgb(31, 129, 226);
  color: white;
}

.column-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sort-icon {
  font-size: 0.8rem;
  opacity: 0.8;
}

.reference-table td {
  padding: 15px;
  border-bottom: 1px solid #eee;
  vertical-align: top;
}

.reference-table tr:hover {
  background: #f8f9fa;
}

.essential-row {
  background: #f0fff4 !important;
}

.essential-row:hover {
  background: #e8f8f5 !important;
}

.hover-row {
  cursor: pointer;
}

/* Ячейки таблицы */
.parameter-name-cell {
  max-width: 220px;
}

.parameter-name-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 5px;
}

.parameter-name {
  font-weight: 600;
  color: #2c3e50;
  font-size: 0.9rem;
  line-height: 1.3;
}

.importance-badge {
  color: #f39c12;
  font-size: 0.9rem;
}

.parameter-id {
  font-size: 0.75rem;
  color: #95a5a6;
  display: block;
  margin-top: 3px;
  word-break: break-all;
}

.range-cell {
  min-width: 150px;
}

.range-display {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 0.85rem;
}

.min-value,
.max-value {
  font-family: monospace;
  font-size: 0.85rem;
}

.range-separator {
  color: #95a5a6;
  margin: 0 2px;
}

.unit-cell {
  min-width: 100px;
}

.unit-badge {
  background: #e8f4fc;
  color: #3498db;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.85rem;
  font-weight: 600;
}

.critical-values-cell {
  min-width: 150px;
}

.critical-values {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.critical-low,
.critical-high {
  font-size: 0.8rem;
  padding: 2px 6px;
  border-radius: 3px;
  white-space: nowrap;
}

.critical-low {
  background: #ffeaea;
  color: #c0392b;
}

.critical-high {
  background: #fff5e6;
  color: #d35400;
}

.no-critical {
  color: #95a5a6;
  font-style: italic;
}

.note-cell {
  min-width: 250px;
  max-width: 300px;
}

.note-content {
  font-size: 0.85rem;
  color: #7f8c8d;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.actions-cell {
  min-width: 120px;
}

.action-buttons {
  display: flex;
  gap: 5px;
}

.action-btn {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.copy-btn {
  background: #3498db;
  color: white;
}

.copy-btn:hover {
  background: #2980b9;
}

.calculator-btn {
  background: #2ecc71;
  color: white;
}

.calculator-btn:hover {
  background: #27ae60;
}

.compare-btn {
  background: #9b59b6;
  color: white;
}

.compare-btn:hover {
  background: #8e44ad;
}

/* Мобильные карточки */
.mobile-cards {
  padding: 15px;
}

.parameter-card {
  background: white;
  border: 1px solid #eee;
  border-radius: 10px;
  padding: 15px;
  margin-bottom: 15px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s, box-shadow 0.2s;
}

.parameter-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.essential-card {
  border-left: 4px solid #2ecc71;
  background: #f9fffb;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
}

.parameter-info {
  flex: 1;
}

.parameter-info h4 {
  margin: 0 0 5px 0;
  color: #2c3e50;
  font-size: 1rem;
}

.parameter-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.parameter-id {
  font-size: 0.75rem;
  color: #95a5a6;
  font-family: monospace;
}

.importance-badge-mobile {
  background: #fff3cd;
  color: #856404;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 0.75rem;
  font-weight: 600;
}

.unit-badge-mobile {
  background: #e8f4fc;
  color: #3498db;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 600;
}

.card-body {
  margin-bottom: 15px;
}

.value-range {
  margin-bottom: 15px;
}

.range-values {
  display: grid;
  grid-template-columns: auto 1fr auto 1fr;
  gap: 5px;
  align-items: center;
  margin-bottom: 8px;
  font-size: 0.9rem;
}

.min-label,
.max-label {
  color: #7f8c8d;
  font-size: 0.8rem;
}

.min-value,
.max-value {
  font-weight: 600;
  font-family: monospace;
}

.mobile-range-bar {
  position: relative;
  height: 6px;
  background: #f0f0f0;
  border-radius: 3px;
  overflow: hidden;
}

.mobile-bar-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #f0f0f0;
}

.mobile-bar-fill {
  position: absolute;
  top: 0;
  bottom: 0;
  background: linear-gradient(90deg, #27ae60, #e74c3c);
  border-radius: 3px;
}

.bar-fill[style*="width: 0%"],
.mobile-bar-fill[style*="width: 0%"] {
  min-width: 2px;
  background: #e74c3c;
}

.critical-values-mobile {
  margin-bottom: 15px;
}

.critical-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  padding: 8px;
  border-radius: 6px;
  font-size: 0.85rem;
}

.critical-item:nth-child(1) {
  background: #ffeaea;
  color: #c0392b;
}

.critical-item:nth-child(2) {
  background: #fff5e6;
  color: #d35400;
}

.critical-icon {
  font-size: 1rem;
}

.note-mobile {
  background: #f8f9fa;
  padding: 10px;
  border-radius: 6px;
  border-left: 3px solid #3498db;
}

.note-text {
  margin: 0;
  font-size: 0.85rem;
  color: #666;
  line-height: 1.4;
}

.card-footer {
  display: flex;
  gap: 10px;
}

.card-action-btn {
  flex: 1;
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  transition: all 0.3s;
}

.card-action-btn:first-child {
  background: #3498db;
  color: white;
}

.card-action-btn:first-child:hover {
  background: #2980b9;
}

.card-action-btn:last-child {
  background: #2ecc71;
  color: white;
}

.card-action-btn:last-child:hover {
  background: #27ae60;
}

/* Футер таблицы */
.table-footer {
  padding: 20px;
  border-top: 1px solid #eee;
  background: #f8f9fa;
}

.pagination-info {
  text-align: center;
  color: #7f8c8d;
  font-size: 0.9rem;
  margin-bottom: 15px;
}

.pagination-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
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

.page-btn:hover {
  border-color: #3498db;
  color: #3498db;
}

.page-btn.active {
  background: #3498db;
  color: white;
  border-color: #3498db;
}

.ellipsis {
  padding: 0 10px;
  color: #95a5a6;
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
  border-bottom: 1px solid #eee;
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
  margin-bottom: 30px;
}

.detail-section h3 {
  color: #2c3e50;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 2px solid #eee;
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
  font-size: 1.1rem;
}

.importance-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
}

.importance-badge.high {
  background: #d4edda;
  color: #155724;
}

.importance-badge.medium {
  background: #fff3cd;
  color: #856404;
}

.importance-badge.low {
  background: #f8d7da;
  color: #721c24;
}

/* Значения параметра */
.values-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.value-card {
  border: 1px solid #eee;
  border-radius: 10px;
  padding: 20px;
  background: white;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.value-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.value-card-header h4 {
  margin: 0;
  color: #2c3e50;
  font-size: 1.1rem;
}

.value-card-icon {
  font-size: 1.5rem;
}

.value-card-body {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.value-display {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.value-label {
  color: #7f8c8d;
  font-size: 0.95rem;
}

.value-number {
  font-family: monospace;
  font-weight: bold;
  font-size: 1.2rem;
}

.critical-label {
  color: #e74c3c;
  font-weight: 600;
}

.critical-low,
.critical-high {
  font-weight: bold;
}

.critical-low {
  color: #c0392b;
}

.critical-high {
  color: #d35400;
}

/* Визуализация диапазона */
.range-visualization {
  margin: 30px 0;
}

.range-scale {
  display: flex;
  align-items: center;
  gap: 10px;
}

.scale-min,
.scale-max {
  font-family: monospace;
  font-weight: bold;
  color: #2c3e50;
  font-size: 0.9rem;
  min-width: 60px;
  text-align: center;
}

.scale-container {
  flex: 1;
}

.scale-bar {
  position: relative;
  height: 40px;
  background: linear-gradient(90deg,
      #e74c3c 0%,
      #f39c12 10%,
      #27ae60 20%,
      #27ae60 80%,
      #f39c12 90%,
      #e74c3c 100%);
  border-radius: 20px;
}

.scale-normal-range {
  position: absolute;
  top: 5px;
  bottom: 5px;
  background: rgba(255, 255, 255, 0.9);
  border: 2px solid #2c3e50;
  display: flex;
  align-items: center;
  justify-content: center;
}

.range-label {
  color: white;
  font-weight: 600;
  font-size: 0.8rem;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.scale-critical-low {
  position: absolute;
  top: 0;
  bottom: 0;
  background: linear-gradient(90deg, #e74c3c, #c0392b);
  display: flex;
  align-items: center;
  justify-content: center;
}

.scale-critical-high {
  position: absolute;
  top: 0;
  bottom: 0;
  background: linear-gradient(90deg, #f39c12, #e67e22);
  display: flex;
  align-items: center;
  justify-content: center;
}

.critical-label {
  color: black;
  font-weight: 600;
  font-size: 0.75rem;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

/* Примечания */
.notes-container {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 10px;
  border-left: 4px solid #3498db;
}

.parameter-note {
  margin: 0 0 20px 0;
  color: #2c3e50;
  line-height: 1.6;
}

.interpretation-tips h4 {
  margin: 0 0 10px 0;
  color: #2c3e50;
  font-size: 1rem;
}

.tips-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.tip-item {
  padding: 8px 0 8px 20px;
  border-bottom: 1px solid #eee;
  color: #666;
  position: relative;
}

.tip-item:last-child {
  border-bottom: none;
}

.tip-item:before {
  content: "💡";
  position: absolute;
  left: 0;
  top: 8px;
}

/* Сравнение */
.comparison-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.comparison-select {
  padding: 10px 15px;
  border: 2px solid #3498db;
  border-radius: 8px;
  font-size: 1rem;
  background: white;
  cursor: pointer;
  max-width: 300px;
}

.comparison-select:focus {
  outline: none;
  border-color: #2980b9;
}

.comparison-result {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 10px;
}

.comparison-row {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 15px;
  background: white;
  border-radius: 8px;
  margin-bottom: 10px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
}

.comparison-species {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 150px;
}

.species-icon {
  font-size: 1.5rem;
}

.species-name {
  font-weight: 600;
  color: #2c3e50;
}

.comparison-values {
  flex: 1;
  font-family: monospace;
  font-weight: bold;
  color: #3498db;
  font-size: 1.1rem;
}

.no-data {
  color: #95a5a6;
  font-style: italic;
}

.comparison-unit {
  min-width: 80px;
  text-align: right;
  color: #7f8c8d;
  font-size: 0.9rem;
}

.comparison-difference {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.comparison-difference h4 {
  margin: 0 0 15px 0;
  color: #2c3e50;
}

.difference-stats {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.diff-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  background: white;
  border-radius: 6px;
}

.diff-label {
  color: #7f8c8d;
  font-size: 0.95rem;
}

.diff-high {
  color: #e74c3c;
  font-weight: bold;
}

.diff-medium {
  color: #f39c12;
  font-weight: bold;
}

.diff-low {
  color: #27ae60;
  font-weight: bold;
}

/* Футер модального окна */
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
}

.modal-btn:nth-child(1) {
  background: #3498db;
  color: white;
}

.modal-btn:nth-child(1):hover {
  background: #2980b9;
}

.modal-btn:nth-child(2) {
  background: #2ecc71;
  color: white;
}

.modal-btn:nth-child(2):hover {
  background: #27ae60;
}

.modal-btn:nth-child(3) {
  background: #95a5a6;
  color: white;
}

.modal-btn:nth-child(3):hover {
  background: #7f8c8d;
}

/* Плавающий калькулятор */
.calculator-floating {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  padding: 15px;
  z-index: 999;
  width: 300px;
  max-height: 400px;
  overflow-y: auto;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
    opacity: 0;
  }

  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.calculator-floating-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.calculator-floating-header h4 {
  margin: 0;
  color: #2c3e50;
  font-size: 1rem;
}

.clear-calc-btn {
  background: #e74c3c;
  color: white;
  border: none;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 0.8rem;
  cursor: pointer;
  transition: background 0.3s;
}

.clear-calc-btn:hover {
  background: #c0392b;
}

.calculator-params {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 15px;
  max-height: 200px;
  overflow-y: auto;
}

.calc-param-tag {
  background: #e8f4fc;
  color: #3498db;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  display: flex;
  align-items: center;
  gap: 5px;
}

.remove-param-btn {
  background: none;
  border: none;
  color: #3498db;
  font-size: 1rem;
  cursor: pointer;
  padding: 0;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background 0.3s;
}

.remove-param-btn:hover {
  background: rgba(52, 152, 219, 0.2);
}

.go-to-calc-btn {
  width: 100%;
  padding: 10px;
  background: linear-gradient(135deg, #2ecc71, #27ae60);
  color: white;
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

.go-to-calc-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(46, 204, 113, 0.3);
}

/* Адаптивность */
@media (max-width: 768px) {
  .reference-header h1 {
    font-size: 2rem;
  }

  .reference-type-switch button {
    font-size: 0.9rem;
    padding: 10px 15px;
  }

  .species-card {
    flex-direction: column;
    text-align: center;
    gap: 15px;
  }

  .species-stats {
    justify-content: center;
  }

  .filter-controls {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-select {
    width: 100%;
  }

  .modal-footer {
    flex-direction: column;
  }

  .modal-btn {
    width: 100%;
    min-width: unset;
  }

  .calculator-floating {
    width: calc(100% - 40px);
    right: 10px;
    left: 10px;
    bottom: 10px;
  }
}

@media (max-width: 480px) {
  .reference-table-view {
    padding: 10px;
  }

  .reference-header h1 {
    font-size: 1.5rem;
  }

  .reference-type-switch {
    flex-direction: column;
  }

  .reference-type-switch button {
    width: 100%;
  }

  .control-panel {
    padding: 15px;
  }

  .category-buttons {
    flex-direction: column;
  }

  .category-btn {
    width: 100%;
    justify-content: center;
  }
}

/* Для планшетов и небольших ноутбуков */
@media (max-width: 1200px) {
  .reference-table {
    font-size: 0.85rem;
  }

  .reference-table th,
  .reference-table td {
    padding: 10px 6px;
  }

  .name-column {
    min-width: 160px;
  }

  .range-column {
    min-width: 120px;
  }

  .critical-column {
    min-width: 100px;
  }

  .note-column {
    min-width: 130px;
  }

  .actions-column {
    min-width: 90px;
  }

  .parameter-id {
    display: none;
  }

  .critical-low,
  .critical-high {
    font-size: 0.75rem;
    padding: 1px 4px;
  }
}

/* Для планшетов */
@media (max-width: 992px) {
  .note-column {
    display: none;
  }

  .name-column {
    min-width: 140px;
  }

  .range-column {
    min-width: 110px;
  }

  .critical-column {
    min-width: 90px;
  }

  .action-btn {
    width: 30px;
    height: 30px;
    font-size: 0.9rem;
  }
}

/* Для мобильных устройств */
@media (max-width: 768px) {
  .desktop-table {
    display: none;
  }

  .mobile-cards {
    display: block;
  }

  .table-container {
    overflow-x: visible;
    min-width: auto;
  }
}

/* Для очень маленьких экранов */
@media (max-width: 576px) {
  .mobile-cards {
    padding: 10px;
  }

  .parameter-card {
    padding: 12px;
  }

  .parameter-name {
    font-size: 0.9rem;
  }
}

/* Кастомный скроллбар для лучшего UX */
.table-container::-webkit-scrollbar {
  height: 8px;
}

.table-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.table-container::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 4px;
}

.table-container::-webkit-scrollbar-thumb:hover {
  background: #555;
}

.table-container {
  scrollbar-width: thin;
  scrollbar-color: #888 #f1f1f1;
}

@media (max-width: 347px) {
  .card-header {
    display: flex;
    flex-direction: column;
  }
  .card-footer {
    display: flex;
    flex-direction: column;
  }

  .parameter-name {
    font-size: 12px !important;
  }
}
</style>