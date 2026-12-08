// ============================================================================
// ФАЙЛ: iipnCalculator.js
// Реализация Интегрального Индекса Повреждения Печени (ИИПП)
// Версия 2.1 – с индикацией использования динамики
// ============================================================================

import { ReferenceUtils } from '../assets/data/referenceRanges.js'

export class IIPNCalculator {
  constructor(species) {
    this.species = species;
    this.referenceRanges = ReferenceUtils.getForSpecies(species);
  }

  calculateIIPN(values, history = []) {
    if (!values || Object.keys(values).length === 0) {
      return {
        index: 0,
        contributions: [],
        trendCoefficient: 1.0,
        severity: 'нет данных',
        formula: 'ИИПП = (Σ(|Pi - Ni|/Ni × Wi) / ΣWi) × Kdynamics × 100',
        previousCount: 0,
        dynamicApplied: false
      };
    }

    const contributions = [];
    let sum = 0;
    let totalWeight = 0;

    for (const [param, value] of Object.entries(values)) {
      const ref = this.referenceRanges[param];
      if (!ref) continue;

      let Ni, deviation, direction;
      if (value < ref.min) {
        Ni = ref.min;
        deviation = (ref.min - value) / ref.min;
        direction = 'low';
      } else if (value > ref.max) {
        Ni = ref.max;
        deviation = (value - ref.max) / ref.max;
        direction = 'high';
      } else {
        continue;
      }

      const importance = ReferenceUtils.getParameterImportance(param, this.species);
      const Wi = this.getWeightCoefficient(importance);
      const contribution = deviation * Wi;

      contributions.push({
        parameter: param,
        name: ReferenceUtils.getParameterName(param),
        value: value,
        norm: Ni,
        deviation: (deviation * 100).toFixed(1) + '%',
        weight: Wi,
        contribution: (contribution * 100).toFixed(2),
        direction: direction,
        unit: ref.unit
      });

      sum += contribution;
      totalWeight += Wi;
    }

    if (totalWeight === 0) {
      return {
        index: 0,
        contributions: [],
        trendCoefficient: 1.0,
        severity: 'норма',
        formula: 'ИИПП = (Σ(|Pi - Ni|/Ni × Wi) / ΣWi) × Kdynamics × 100',
        previousCount: history.length,
        dynamicApplied: false
      };
    }

    const Kdynamics = this.calculateTrendCoefficient(values, history);
    const previousCount = history.length;
    const dynamicApplied = previousCount >= 2;
    let rawMean = sum / totalWeight;
    let iipn = rawMean * Kdynamics * 100;
    iipn = Math.min(Math.max(iipn, 0), 100);
    const severity = this.getSeverityLevel(iipn);

    return {
      index: parseFloat(iipn.toFixed(1)),
      contributions: contributions,
      trendCoefficient: parseFloat(Kdynamics.toFixed(2)),
      severity: severity,
      formula: 'ИИПП = (Σ(|Pi - Ni|/Ni × Wi) / ΣWi) × Kdynamics × 100',
      previousCount: previousCount,
      dynamicApplied: dynamicApplied
    };
  }

  getWeightCoefficient(importance) {
    const weights = { 'high': 1.5, 'medium': 1.0, 'low': 0.7 };
    return weights[importance] || 1.0;
  }

  calculateTrendCoefficient(currentValues, history) {
    // Если нет двух предыдущих записей – динамику не применяем
    if (!history || history.length < 2) return 1.0;
    
    // Сортируем историю по возрастанию даты (от самой старой к самой новой)
    const sortedHistory = [...history].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    // Берём две последние записи (самые новые)
    const last = sortedHistory[sortedHistory.length - 1];
    const prev = sortedHistory[sortedHistory.length - 2];
    if (!last || !prev) return 1.0;

    // Вспомогательная функция: расчёт нормированного отклонения от референса
    // absDev – величина отклонения от ближайшей границы (0 если в норме)
    // sign – знак: +1 если выше нормы, -1 если ниже, 0 если в пределах нормы
    const getDeviation = (param, value) => {
      const ref = this.referenceRanges[param];
      if (!ref) return { absDev: 0, sign: 0 };
      
      if (value < ref.min) {
        const dev = (ref.min - value) / ref.min;
        return { absDev: dev, sign: -1 }; // ниже нормы
      } else if (value > ref.max) {
        const dev = (value - ref.max) / ref.max;
        return { absDev: dev, sign: 1 }; // выше нормы
      } else {
        return { absDev: 0, sign: 0 }; // в пределах нормы
      }
    };

    let trendSum = 0, count = 0;
    for (const param in currentValues) {
      const current = currentValues[param];
      const lastValue = last.inputValues?.[param];
      const prevValue = prev.inputValues?.[param];
      if (current !== undefined && lastValue !== undefined && prevValue !== undefined) {
        const curDev = getDeviation(param, current);
        const lastDev = getDeviation(param, lastValue);
        const prevDev = getDeviation(param, prevValue);

        // Ухудшение = рост абсолютного отклонения от нормы
        // Улучшение = падение абсолютного отклонения от нормы
        if (curDev.absDev > lastDev.absDev && lastDev.absDev > prevDev.absDev) {
          trendSum += 0.2; count++;
        } else if (curDev.absDev < lastDev.absDev && lastDev.absDev < prevDev.absDev) {
          trendSum -= 0.2; count++;
        } else if (curDev.absDev > lastDev.absDev && lastDev.absDev <= prevDev.absDev) {
          trendSum += 0.1; count++;
        } else if (curDev.absDev < lastDev.absDev && lastDev.absDev >= prevDev.absDev) {
          trendSum -= 0.1; count++;
        }
      }
    }
    if (count === 0) return 1.0;
    const avgTrend = trendSum / count;
    return Math.min(Math.max(1.0 + avgTrend, 0.8), 1.2);
  }

  getSeverityLevel(index) {
    if (index < 10) return 'норма';
    if (index < 25) return 'лёгкая степень';
    if (index < 50) return 'умеренная степень';
    if (index < 75) return 'тяжёлая степень';
    return 'критическая степень';
  }

  getInterpretation(index) {
    if (index < 10) return 'Показатели в пределах нормы. Повреждения печени не выявлено.';
    if (index < 25) return 'Лёгкие отклонения. Рекомендуется контроль через 1-2 месяца.';
    if (index < 50) return 'Умеренные отклонения. Требуется дополнительная диагностика.';
    if (index < 75) return 'Выраженные отклонения. Высокая вероятность значительного поражения печени.';
    return 'КРИТИЧЕСКИЕ ОТКЛОНЕНИЯ! Требуется неотложная помощь.';
  }
}

export default IIPNCalculator;