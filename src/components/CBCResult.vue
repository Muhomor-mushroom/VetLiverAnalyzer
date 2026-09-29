<template>
  <div class="cbc-result" v-if="result">
    <h4>Результаты анализа ОАК</h4>

    <!-- Блок интерпретации -->
    <div class="interpretation">
      <ul>
        <li v-for="(item, idx) in result.interpretation" :key="idx">{{ item }}</li>
      </ul>
    </div>

    <!-- Блок возможных заболеваний -->
    <div v-if="result.diseases && result.diseases.length" class="cbc-diseases">
      <h5>🔍 Возможные причины выявленных отклонений:</h5>
      <div v-for="disease in result.diseases" :key="disease.name" class="disease-card">
        <div class="disease-name" :class="{ 'liver-related': disease.liverRelated }">
          {{ disease.name }}
          <span v-if="disease.liverRelated" class="liver-tag">(связано с печенью)</span>
        </div>
        <div class="disease-description">{{ disease.description }}</div>
        <div class="disease-recommendation" v-if="disease.recommendation">
          <strong>Рекомендация:</strong> {{ disease.recommendation }}
        </div>
        <div class="disease-tests" v-if="disease.additionalTests && disease.additionalTests.length">
          <strong>Дополнительные исследования:</strong>
          <ul>
            <li v-for="test in disease.additionalTests" :key="test">{{ test }}</li>
          </ul>
        </div>
      </div>
      <p class="disclaimer">⚠️ Список возможных причин не является окончательным диагнозом. Требуется клиническая интерпретация.</p>
    </div>

    <!-- Отдельный блок рекомендаций -->
    <div v-if="result.recommendations && result.recommendations.length" class="recommendations-box">
      <h5>📋 Рекомендации по дальнейшей диагностике:</h5>
      <ul>
        <li v-for="rec in result.recommendations" :key="rec">{{ rec }}</li>
      </ul>
    </div>

    <!-- Отклонения (критические, повышенные, пониженные) -->
    <div class="deviations" v-if="result.deviations.critical.length">
      <strong>Критические отклонения:</strong>
      <div v-for="crit in result.deviations.critical" :key="crit.parameter" class="critical-item">
        {{ CbcUtils.getParameterName(crit.parameter) }} = {{ crit.value }} ({{ crit.message }})
      </div>
    </div>
    <div class="deviations" v-if="result.deviations.elevated.length">
      <strong>Повышены:</strong>
      <span v-for="item in result.deviations.elevated" :key="item.parameter" class="badge elevated">
        {{ CbcUtils.getParameterName(item.parameter) }} (+{{ item.deviation }}%)
      </span>
    </div>
    <div class="deviations" v-if="result.deviations.decreased.length">
      <strong>Понижены:</strong>
      <span v-for="item in result.deviations.decreased" :key="item.parameter" class="badge decreased">
        {{ CbcUtils.getParameterName(item.parameter) }} ({{ item.deviation }}%)
      </span>
    </div>
  </div>
</template>

<script setup>
import { CbcUtils } from '../assets/data/referenceRanges'

defineProps(['result'])
</script>

<style scoped>
.cbc-result {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 1rem;
  margin-top: 1rem;
}
.interpretation ul {
  margin: 0.5rem 0;
  padding-left: 1.5rem;
}
.badge {
  display: inline-block;
  background: #e9ecef;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  margin: 0.25rem;
  font-size: 0.8rem;
}
.badge.elevated { background: #f8d7da; color: #721c24; }
.badge.decreased { background: #fff3cd; color: #856404; }
.critical-item {
  background: #dc3545;
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;
  margin: 0.25rem 0;
  font-size: 0.85rem;
}
.cbc-diseases {
  margin: 15px 0;
  border-top: 1px solid #dee2e6;
  padding-top: 10px;
}
.disease-card {
  background: white;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
  border-left: 4px solid #6c757d;
}
.disease-card .disease-name {
  font-weight: bold;
  font-size: 1rem;
  margin-bottom: 6px;
}
.disease-name.liver-related {
  color: #e67e22;
}
.liver-tag {
  font-size: 0.7rem;
  background: #ffe0b3;
  padding: 2px 6px;
  border-radius: 10px;
  margin-left: 8px;
  font-weight: normal;
}
.disease-description {
  font-size: 0.85rem;
  color: #495057;
  margin-bottom: 8px;
}
.disease-recommendation, .disease-tests {
  font-size: 0.8rem;
  margin-top: 6px;
}
.disease-tests ul {
  margin: 4px 0 0 20px;
  padding: 0;
}
.recommendations-box {
  background: #e9ecef;
  border-radius: 8px;
  padding: 10px;
  margin-top: 10px;
}
.recommendations-box ul {
  margin: 5px 0 0 20px;
}
.disclaimer {
  font-size: 0.7rem;
  color: #6c757d;
  margin-top: 10px;
}
</style>