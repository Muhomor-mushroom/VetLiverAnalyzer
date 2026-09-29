<template>
    <div class="cbc-input">
        <div class="cbc-header">
            <h3>🩸 Общий анализ крови</h3>
            <p class="subtitle">Введите показатели для выбранного вида животного</p>
        </div>

        <!-- Эритроцитарные показатели -->
        <div class="param-group">
            <div class="group-title">🔴 Эритроцитарные показатели</div>
            <div class="parameters-grid">
                <div v-for="param in erythrocyteParams" :key="param.id" class="param-card">
                    <div class="param-header">
                        <label :for="param.id" class="param-label">
                            {{ param.name }}
                            <span class="unit">({{ param.unit }})</span>
                        </label>
                        <span class="reference-range">{{ param.min }} – {{ param.max }}</span>
                    </div>
                    <div class="param-input-wrapper">
                        <input :id="param.id" type="number" :step="getStep(param.unit)"
                               :value="localValues[param.id] ?? ''"
                               @input="updateValue(param.id, $event.target.value)"
                               placeholder="Введите значение"
                               class="param-input" />
                        <div class="param-status" v-if="statuses[param.id]">
                            <span :class="statusClass(param.id)" class="status-badge">
                                {{ statuses[param.id] }}
                            </span>
                        </div>
                    </div>
                    <div class="quick-buttons">
                        <button type="button" class="quick-btn" @click="setValue(param.id, param.min)">min</button>
                        <button type="button" class="quick-btn" @click="setValue(param.id, (param.min + param.max) / 2)">mid</button>
                        <button type="button" class="quick-btn" @click="setValue(param.id, param.max)">max</button>
                    </div>
                    <div v-if="param.criticalLow || param.criticalHigh" class="crit-note">
                        <span v-if="param.criticalLow">⚠️ крит.низк: {{ param.criticalLow }}</span>
                        <span v-if="param.criticalHigh">⚠️ крит.выс: {{ param.criticalHigh }}</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Тромбоциты и лейкоциты -->
        <div class="param-group">
            <div class="group-title">🩸 Тромбоциты и лейкоциты</div>
            <div class="parameters-grid">
                <div v-for="param in plateletWbcParams" :key="param.id" class="param-card">
                    <!-- аналогичная структура -->
                    <div class="param-header">
                        <label :for="param.id" class="param-label">
                            {{ param.name }}
                            <span class="unit">({{ param.unit }})</span>
                        </label>
                        <span class="reference-range">{{ param.min }} – {{ param.max }}</span>
                    </div>
                    <div class="param-input-wrapper">
                        <input :id="param.id" type="number" :step="getStep(param.unit)"
                               :value="localValues[param.id] ?? ''"
                               @input="updateValue(param.id, $event.target.value)"
                               class="param-input" />
                        <div class="param-status" v-if="statuses[param.id]">
                            <span :class="statusClass(param.id)" class="status-badge">{{ statuses[param.id] }}</span>
                        </div>
                    </div>
                    <div class="quick-buttons">
                        <button class="quick-btn" @click="setValue(param.id, param.min)">min</button>
                        <button class="quick-btn" @click="setValue(param.id, (param.min + param.max) / 2)">mid</button>
                        <button class="quick-btn" @click="setValue(param.id, param.max)">max</button>
                    </div>
                    <div v-if="param.criticalLow || param.criticalHigh" class="crit-note">
                        <span v-if="param.criticalLow">⚠️ крит.низк: {{ param.criticalLow }}</span>
                        <span v-if="param.criticalHigh">⚠️ крит.выс: {{ param.criticalHigh }}</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Лейкоцитарная формула -->
        <div class="param-group">
            <div class="group-title">🦠 Лейкоцитарная формула</div>
            <div class="parameters-grid">
                <div v-for="param in diffParams" :key="param.id" class="param-card">
                    <!-- аналогично -->
                    <div class="param-header">
                        <label :for="param.id" class="param-label">
                            {{ param.name }}
                            <span class="unit">({{ param.unit }})</span>
                        </label>
                        <span class="reference-range">{{ param.min }} – {{ param.max }}</span>
                    </div>
                    <div class="param-input-wrapper">
                        <input :id="param.id" type="number" :step="getStep(param.unit)"
                               :value="localValues[param.id] ?? ''"
                               @input="updateValue(param.id, $event.target.value)"
                               class="param-input" />
                        <div class="param-status" v-if="statuses[param.id]">
                            <span :class="statusClass(param.id)" class="status-badge">{{ statuses[param.id] }}</span>
                        </div>
                    </div>
                    <div class="quick-buttons">
                        <button class="quick-btn" @click="setValue(param.id, param.min)">min</button>
                        <button class="quick-btn" @click="setValue(param.id, (param.min + param.max) / 2)">mid</button>
                        <button class="quick-btn" @click="setValue(param.id, param.max)">max</button>
                    </div>
                    <div v-if="param.criticalLow || param.criticalHigh" class="crit-note">
                        <span v-if="param.criticalLow">⚠️ крит.низк: {{ param.criticalLow }}</span>
                        <span v-if="param.criticalHigh">⚠️ крит.выс: {{ param.criticalHigh }}</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- <div class="actions">
            <button @click="fillTypical" class="btn-secondary">📋 Заполнить средними</button>
            <button @click="fillWithMinValues" class="btn-secondary">📊 Заполнить референсными (min)</button>
            <button @click="clearAll" class="btn-secondary">🗑️ Очистить все</button>
            <button @click="analyzeCbc" class="btn-primary" :disabled="!hasAnyValue">🔍 Анализировать ОАК</button>
        </div> -->

        <CbcResult v-if="cbcResult" :result="cbcResult" />
    </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { CbcUtils } from '../assets/data/referenceRanges'
import CbcResult from './CbcResult.vue'

const props = defineProps({
    species: { type: String, required: true },
    initialValues: { type: Object, default: () => ({}) },
    autoAnalyze: { type: Boolean, default: false }
})

const emit = defineEmits(['update:values', 'update:result'])

const allParameters = computed(() => CbcUtils.getAllParameters(props.species))

// Группировка параметров
const erythrocyteParams = computed(() => allParameters.value.filter(p => ['RBC', 'HGB', 'HCT', 'MCV', 'MCH', 'MCHC'].includes(p.id)))
const plateletWbcParams = computed(() => allParameters.value.filter(p => ['PLT', 'WBC'].includes(p.id)))
const diffParams = computed(() => allParameters.value.filter(p => ['NEUT', 'LYMPH', 'MONO', 'EO', 'BASO'].includes(p.id)))

const localValues = ref({ ...props.initialValues })
const statuses = ref({})
const cbcResult = ref(null)

const getStep = (unit) => {
    if (unit.includes('×10¹²') || unit.includes('×10⁹')) return '0.1'
    if (unit.includes('г/л')) return '1'
    return '0.01'
}

const updateStatuses = () => {
    const newStatuses = {}
    for (const param of allParameters.value) {
        const val = localValues.value[param.id]
        if (val !== undefined) {
            const check = CbcUtils.checkValue(props.species, param.id, val)
            newStatuses[param.id] = check.message
        }
    }
    statuses.value = newStatuses
}

const updateValue = (paramId, rawValue) => {
    const value = rawValue === '' ? undefined : parseFloat(rawValue)
    if (value === undefined || isNaN(value)) {
        delete localValues.value[paramId]
    } else {
        localValues.value[paramId] = value
    }
    emit('update:values', { ...localValues.value })
    updateStatuses()
    if (props.autoAnalyze) analyzeCbc()
}

const setValue = (paramId, value) => {
    localValues.value[paramId] = parseFloat(value.toFixed(2))
    emit('update:values', { ...localValues.value })
    updateStatuses()
    if (props.autoAnalyze) analyzeCbc()
}

const statusClass = (paramId) => {
    const val = localValues.value[paramId]
    if (val === undefined) return ''
    const check = CbcUtils.checkValue(props.species, paramId, val)
    if (check.status === 'normal') return 'status-normal'
    if (check.status === 'low') return 'status-low'
    if (check.status === 'high') return 'status-high'
    if (check.status === 'critical-low') return 'status-critical-low'
    if (check.status === 'critical-high') return 'status-critical-high'
    return ''
}

const analyzeCbc = () => {
    const deviations = { elevated: [], decreased: [], critical: [], normal: [] }
    for (const param of allParameters.value) {
        const val = localValues.value[param.id]
        if (val !== undefined) {
            const check = CbcUtils.checkValue(props.species, param.id, val)
            if (check.status === 'normal') deviations.normal.push(param.id)
            else if (check.status === 'low') deviations.decreased.push({ parameter: param.id, value: val, deviation: check.deviation, message: check.message })
            else if (check.status === 'high') deviations.elevated.push({ parameter: param.id, value: val, deviation: check.deviation, message: check.message })
            else if (check.status.includes('critical')) deviations.critical.push({ parameter: param.id, value: val, deviation: check.deviation, status: check.status, message: check.message })
        }
    }
    const fullInterpretation = CbcUtils.interpretCbcFull(deviations, props.species)
    const result = {
        deviations,
        interpretation: fullInterpretation.interpretation,
        diseases: fullInterpretation.diseases,
        recommendations: fullInterpretation.recommendations,
        timestamp: new Date().toISOString()
    }
    cbcResult.value = result
    emit('update:result', result)
    updateStatuses()
}

const fillTypical = () => {
    const typical = {}
    for (const param of allParameters.value) {
        typical[param.id] = (param.min + param.max) / 2
    }
    localValues.value = typical
    emit('update:values', { ...typical })
    updateStatuses()
    if (props.autoAnalyze) analyzeCbc()
}

const fillWithMinValues = () => {
    const minValues = {}
    for (const param of allParameters.value) {
        minValues[param.id] = param.min
    }
    localValues.value = minValues
    emit('update:values', { ...minValues })
    updateStatuses()
    if (props.autoAnalyze) analyzeCbc()
}

const clearAll = () => {
    localValues.value = {}
    emit('update:values', {})
    cbcResult.value = null
    statuses.value = {}
}

const hasAnyValue = computed(() => Object.keys(localValues.value).length > 0)

watch(() => props.species, () => clearAll(), { deep: false })
watch(() => props.initialValues, (newVal) => {
    localValues.value = { ...newVal }
    updateStatuses()
    if (props.autoAnalyze) analyzeCbc()
}, { deep: true, immediate: true })

onMounted(() => {
    updateStatuses()
    if (Object.keys(localValues.value).length > 0 && props.autoAnalyze) analyzeCbc()
})

defineExpose({
    analyzeCbc,
    clearAll,
    fillTypical,
    fillWithMinValues
})
</script>

<style scoped>
.cbc-input {
    background: white;
    border-radius: 12px;
    padding: 1.5rem;
    margin-top: 1.5rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.cbc-header {
    margin-bottom: 1.5rem;
}

.cbc-header h3 {
    font-size: 1.3rem;
    color: #2c3e50;
    margin-bottom: 0.25rem;
}

.subtitle {
    color: #7f8c8d;
    font-size: 0.9rem;
}

.param-group {
    margin-bottom: 2rem;
}

.group-title {
    font-weight: 600;
    font-size: 1rem;
    color: #2c3e50;
    margin-bottom: 1rem;
    padding-bottom: 0.5rem;
    border-bottom: 2px solid #e9ecef;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.parameters-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 1rem;
}

.param-card {
    background: #f8f9fa;
    border-radius: 10px;
    padding: 1rem;
    transition: box-shadow 0.2s;
}

.param-card:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.param-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    flex-wrap: wrap;
    margin-bottom: 0.5rem;
}

.param-label {
    font-weight: 600;
    color: #2c3e50;
}

.unit {
    font-weight: normal;
    font-size: 0.8rem;
    color: #6c757d;
}

.reference-range {
    font-size: 0.7rem;
    background: #e9ecef;
    padding: 0.2rem 0.5rem;
    border-radius: 12px;
    color: #495057;
}

.param-input-wrapper {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
}

.param-input {
    flex: 1;
    padding: 0.7rem 1.5rem;
    border: 1px solid #ced4da;
    border-radius: 6px;
    font-family: monospace;
    font-size: 0.9rem;
    transition: border-color 0.2s, box-shadow 0.2s;
}

.param-input:focus {
    outline: none;
    border-color: #3498db;
    box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

.param-status {
    min-width: 110px;
    text-align: right;
}

.status-badge {
    padding: 0.2rem 0.6rem;
    border-radius: 20px;
    font-size: 0.7rem;
    font-weight: 500;
    display: inline-block;
    margin-left: 0.5rem;
}

.status-normal { background: #d4edda; color: #155724; }
.status-low { background: #fff3cd; color: #856404; }
.status-high { background: #f8d7da; color: #721c24; }
.status-critical-low, .status-critical-high { background: #dc3545; color: white; }

.quick-buttons {
    display: flex;
    gap: 0.5rem;
    margin: 0.5rem 0 0.25rem;
}

.quick-btn {
    background: #e9ecef;
    border: none;
    padding: 0.2rem 0.6rem;
    border-radius: 4px;
    font-size: 0.7rem;
    cursor: pointer;
    transition: background 0.2s;
}

.quick-btn:hover {
    background: #ced4da;
}

.crit-note {
    font-size: 0.7rem;
    color: #e74c3c;
    display: flex;
    gap: 0.5rem;
    margin-top: 0.25rem;
}

.actions {
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
    margin-top: 2rem;
    padding-top: 1rem;
    border-top: 1px solid #eee;
    flex-wrap: wrap;
}

.btn-secondary, .btn-primary {
    padding: 0.6rem 1.2rem;
    border: none;
    border-radius: 6px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s;
}

.btn-secondary {
    background: #e9ecef;
    color: #2c3e50;
}

.btn-secondary:hover {
    background: #dee2e6;
}

.btn-primary {
    background: #2ecc71;
    color: white;
}

.btn-primary:hover {
    background: #27ae60;
}

.btn-primary:disabled, .btn-secondary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

@media (max-width: 768px) {
    .parameters-grid {
        grid-template-columns: 1fr;
    }
    .param-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.25rem;
    }
    .param-input-wrapper {
        flex-wrap: wrap;
    }
    .param-status {
        text-align: left;
        margin-top: 0.25rem;
    }
}
</style>