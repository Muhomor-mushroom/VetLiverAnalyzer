// ============================================================================
// ФАЙЛ: liverAnalyzer.js
// Алгоритм анализа биохимических показателей печени
// ============================================================================

import {
  REFERENCE_RANGES,
  ReferenceUtils,
} from "../assets/data/referenceRanges.js";
import { getDiseasesForPatterns } from "./diseaseMapping.js";
/**
 * Класс для анализа биохимических показателей печени
 */
export class LiverBiochemistryAnalyzer {
  constructor(species) {
    this.species = species;
    this.referenceRanges = REFERENCE_RANGES[species];
    this.analyzerLogic = new LiverAnalyzerLogic(species);
  }
  /**
   * Анализировать введенные значения
   * @param {Object} values - объект с значениями показателей
   * @returns {Object} Результаты анализа
   */
  analyze(values) {
    if (!this.referenceRanges) {
      return this.createErrorResult("Не найден вид животного");
    }
    if (!values || Object.keys(values).length === 0) {
      return this.createErrorResult("Нет данных для анализа");
    }
    try {
      // 1. Проверяем каждое значение
      const deviations = this.checkAllValues(values);
      // 2. Анализируем паттерны
      const patterns = this.analyzePatterns(values, deviations);
      // 3. Формируем диагнозы
      const diagnoses = this.analyzerLogic.generateDiagnoses(
        values,
        deviations,
        patterns,
      );
      // 4. Рассчитываем уверенность
      const confidence = this.calculateConfidence(
        deviations,
        patterns,
        diagnoses,
      );
      // 5. Формируем рекомендации
      const recommendations = this.generateRecommendations(
        diagnoses,
        deviations,
        patterns,
      );
      // 6. Дополнительные расчеты
      const calculations = this.calculateAdditionalValues(values);
      return {
        species: this.species, 
        success: true,
        diagnoses,
        confidence,
        deviations,
        patterns,
        recommendations,
        calculations,
        timestamp: new Date().toISOString(),
        summary: this.generateSummary(diagnoses, confidence, deviations),
        possibleDiseases: getDiseasesForPatterns(
          patterns,
          values,
          deviations,
          this.species,
        ),
      };
    } catch (error) {
      console.error("Ошибка анализа:", error);
      return this.createErrorResult("Ошибка при анализе данных", error.message);
    }
  }
  /**
   * Проверить все значения
   */
  checkAllValues(values) {
    const deviations = {
      elevated: [], // Повышены
      decreased: [], // Понижены
      normal: [], // В норме
      critical: [], // Критические
    };
    for (const [param, value] of Object.entries(values)) {
      const check = ReferenceUtils.checkValue(this.species, param, value);
      if (check.status === "error") {
        continue; // Пропускаем параметры с ошибками
      }
      if (check.status === "normal") {
        deviations.normal.push(param);
      } else if (check.status === "low") {
        deviations.decreased.push({
          parameter: param,
          value: value,
          deviation: check.deviation || 0,
          message: check.message,
        });
      } else if (check.status === "high") {
        deviations.elevated.push({
          parameter: param,
          value: value,
          deviation: check.deviation || 0,
          message: check.message,
        });
      } else if (check.status.includes("critical")) {
        deviations.critical.push({
          parameter: param,
          value: value,
          deviation: check.deviation || 0,
          status: check.status,
          message: check.message,
        });
        // Дублируем в elevated/decreased для совместимости с условиями в diseaseMapping
        // Без этого критические значения не попадают в elevated/decreased и диагнозы не срабатывают
        if (check.status === "critical-high") {
          deviations.elevated.push({
            parameter: param,
            value: value,
            deviation: check.deviation || 0,
            message: check.message,
          });
        } else if (check.status === "critical-low") {
          deviations.decreased.push({
            parameter: param,
            value: value,
            deviation: check.deviation || 0,
            message: check.message,
          });
        }
      }
    }
    return deviations;
  }
  /**
   * Анализировать паттерны отклонений
   */
  analyzePatterns(values, deviations) {
    const patterns = {
      cholestasis: { present: false, confidence: 0 }, // Холестаз
      hepatocellular: { present: false, confidence: 0 }, // Гепатоцеллюлярное повреждение
      syntheticFailure: { present: false, confidence: 0 }, // Нарушение синтетической функции
      hemolytic: { present: false, confidence: 0 }, // Гемолитический синдром
      hepaticEncephalopathy: { present: false, confidence: 0 }, // Гепатоэнцефалопатия
      lipidosis: { present: false, confidence: 0 }, // Липидоз
      portosystemicShunt: { present: false, confidence: 0 }, // Портосистемный шунт
      ketosis: { present: false, confidence: 0 }, // Кетоз
      copperToxicosis: { present: false, confidence: 0 }, // Токсикоз меди
    };
    // Паттерн 1: Холестаз (повышение ALP, GGT, билирубина)
    const cholestasisParams = [
      "ALP",
      "GGT",
      "totalBilirubin",
      "directBilirubin",
    ];
    let cholestasisScore = 0;
    cholestasisParams.forEach((param) => {
      if (deviations.elevated.some((d) => d.parameter === param)) {
        cholestasisScore += 25;
      } else if (deviations.critical.some((d) => d.parameter === param)) {
        cholestasisScore += 50;
      }
    });
    if (cholestasisScore >= 50) {
      patterns.cholestasis = {
        present: true,
        confidence: Math.min(cholestasisScore, 100),
      };
    }
    // Паттерн 2: Гепатоцеллюлярное повреждение (ALT, AST, LDH)
    const hepatocellularParams = ["ALT", "AST", "LDH", "GLDH", "SDH"];
    let hepatocellularScore = 0;
    hepatocellularParams.forEach((param) => {
      if (deviations.elevated.some((d) => d.parameter === param)) {
        hepatocellularScore += 20;
      } else if (deviations.critical.some((d) => d.parameter === param)) {
        hepatocellularScore += 40;
      }
    });
    if (hepatocellularScore >= 40) {
      patterns.hepatocellular = {
        present: true,
        confidence: Math.min(hepatocellularScore, 100),
      };
    }
    // Паттерн 3: Нарушение синтетической функции (альбумин, холестерин, мочевина, белки)
    const syntheticParams = ["albumin", "cholesterol", "urea", "totalProtein"];
    let syntheticScore = 0;
    syntheticParams.forEach((param) => {
      if (deviations.decreased.some((d) => d.parameter === param)) {
        syntheticScore += 25;
      }
    });
    if (syntheticScore >= 50) {
      patterns.syntheticFailure = {
        present: true,
        confidence: Math.min(syntheticScore, 100),
      };
    }
    // Паттерн 4: Гемолитический синдром
    if (
      deviations.elevated.some((d) => d.parameter === "totalBilirubin") &&
      values.directBilirubin !== undefined &&
      values.totalBilirubin > 0
    ) {
      const directFraction =
        (values.directBilirubin / values.totalBilirubin) * 100;
      if (directFraction < 20) {
        patterns.hemolytic = { present: true, confidence: 80 };
      }
    }
    // Паттерн 5: Гепатоэнцефалопатия (аммиак)
    if (
      deviations.elevated.some((d) => d.parameter === "ammonia") ||
      deviations.critical.some((d) => d.parameter === "ammonia")
    ) {
      patterns.hepaticEncephalopathy = { present: true, confidence: 90 };
    }
    // Паттерн 6: Портосистемный шунт (желчные кислоты, аммиак, мочевина)
    if (
      (deviations.elevated.some((d) => d.parameter === "bileAcids") &&
        deviations.elevated.some((d) => d.parameter === "ammonia")) ||
      deviations.critical.some((d) => d.parameter === "bileAcids") ||
      deviations.critical.some((d) => d.parameter === "ammonia")
    ) {
      patterns.portosystemicShunt = { present: true, confidence: 70 };
    }
    // Видоспецифичные паттерны
    if (this.species === "cat") {
      // Липидоз у кошек
      const lipidosisParams = ["triglycerides", "ALP", "cholesterol"];
      let lipidosisScore = 0;
      lipidosisParams.forEach((param) => {
        if (deviations.elevated.some((d) => d.parameter === param)) {
          lipidosisScore += 33;
        }
      });
      if (lipidosisScore >= 66) {
        patterns.lipidosis = {
          present: true,
          confidence: Math.min(lipidosisScore, 100),
        };
      }
    }
    if (this.species === "horse") {
      // Специфичные паттерны для лошадей
      const sdh = values.SDH || values.sorbitolDehydrogenase || 0;
      const ggt = values.GGT || 0;
      if (sdh > 50 || (ggt > 100 && sdh < 20)) {
        patterns.hepatocellular.confidence += 30;
      }
    }
    if (this.species === "cattle" || this.species === "sheepGoat") {
      // Кетоз у жвачных
      if (
        deviations.elevated.some((d) => d.parameter === "betaHydroxybutyrate")
      ) {
        patterns.ketosis = { present: true, confidence: 85 };
      }
      // Токсикоз меди у овец
      if (
        this.species === "sheepGoat" &&
        deviations.elevated.some((d) => d.parameter === "copper")
      ) {
        patterns.copperToxicosis = { present: true, confidence: 90 };
      }
    }
    return patterns;
  }
  /**
   * Рассчитать уверенность в диагнозе (0-100%)
   */
  calculateConfidence(deviations, patterns, diagnoses) {
    let confidence = 0;
    // Базовый уровень уверенности
    if (
      diagnoses.length > 0 &&
      diagnoses[0] !== "Биохимические показатели печени в пределах нормы"
    ) {
      confidence = 30;
    }
    // Увеличиваем уверенность за критические отклонения
    confidence += deviations.critical.length * 15;
    // Увеличиваем уверенность за подтвержденные паттерны
    const activePatterns = Object.values(patterns).filter((p) => p.present);
    confidence += activePatterns.length * 10;
    // Увеличиваем уверенность за количество отклонений
    // Вычитаем critical, т.к. они дублируются в elevated/decreased (см. checkAllValues)
    const totalDeviations =
      deviations.elevated.length + deviations.decreased.length - deviations.critical.length;
    confidence += Math.min(totalDeviations * 8, 40);
    // Увеличиваем уверенность за значительные отклонения (>50%)
    const significantDeviations = [
      ...deviations.elevated.filter((d) => d.deviation > 50),
      ...deviations.decreased.filter((d) => d.deviation > 50),
    ];
    confidence += significantDeviations.length * 5;
    // Ограничиваем 0-100%
    confidence = Math.min(Math.max(Math.round(confidence), 0), 100);
    // Если все в норме, уверенность 100%
    if (
      diagnoses.length === 1 &&
      diagnoses[0] === "Биохимические показатели печени в пределах нормы"
    ) {
      confidence = 100;
    }
    return confidence;
  }
  /**
   * Сгенерировать рекомендации
   */
  generateRecommendations(diagnoses, deviations, patterns) {
    const recommendations = [];
    // Общие рекомендации
    recommendations.push(
      "Повторить анализ через 7-14 дней для оценки динамики",
    );
    recommendations.push("Провести УЗИ печени и желчевыводящих путей");
    recommendations.push("Выполнить общий клинический анализ крови");
    // Рекомендации по критическим отклонениям
    if (deviations.critical.length > 0) {
      recommendations.push(
        "НЕОБХОДИМА СРОЧНАЯ ГОСПИТАЛИЗАЦИЯ И ИНТЕНСИВНАЯ ТЕРАПИЯ!",
      );
      deviations.critical.forEach((item) => {
        recommendations.push(
          `Срочно скорректировать: ${ReferenceUtils.getParameterName(item.parameter)}`,
        );
      });
    }
    // Рекомендации по паттернам
    if (patterns.cholestasis.present) {
      recommendations.push(
        "Исследовать желчные кислоты натощак и после кормления",
      );
      recommendations.push("Рассмотреть возможность холангиографии");
      if (this.species === "dog" || this.species === "cat") {
        recommendations.push("Исключить панкреатит как причину холестаза");
      }
    }
    if (patterns.hepatocellular.present) {
      recommendations.push(
        "Провести серологическое исследование на инфекционные заболевания (лептоспироз, инфекционный гепатит)",
      );
      recommendations.push(
        "Рассмотреть возможность биопсии печени для определения степени фиброза",
      );
      recommendations.push(
        "Исключить токсические поражения (отравления, лекарственные гепатиты)",
      );
    }
    if (patterns.syntheticFailure.present) {
      recommendations.push("Определить уровень факторов свертывания крови");
      recommendations.push(
        "Оценить необходимость инфузии альбумина или плазмы",
      );
    }
    if (patterns.hepaticEncephalopathy.present) {
      recommendations.push("Ограничить белковое питание");
      recommendations.push(
        "Назначить лактулозу и антибиотики (неомицин, метронидазол) для снижения продукции аммиака",
      );
      recommendations.push(
        "Контролировать неврологический статус каждые 4-6 часов",
      );
    }
    if (patterns.portosystemicShunt.present) {
      recommendations.push(
        "Провести портографию или КТ-ангиографию для визуализации шунта",
      );
      recommendations.push(
        "Рассмотреть хирургическую коррекцию портосистемного шунта",
      );
    }
    if (patterns.hemolytic.present) {
      recommendations.push(
        "Исключить аутоиммунную гемолитическую анемию (тест Кумбса)",
      );
      recommendations.push(
        "Проверить на инфекционные заболевания (бабезиоз, гемобартонеллез)",
      );
    }
    // Видоспецифичные рекомендации
    if (this.species === "cat" && patterns.lipidosis.present) {
      recommendations.push(
        "Немедленно начать нутритивную поддержку через назогастральный или эзофагостомический зонд",
      );
      recommendations.push(
        "Контролировать уровень фосфора и калия при возобновлении кормления",
      );
    }
    if (this.species === "horse") {
      recommendations.push("Провести тест на лептоспироз (MAT)");
      recommendations.push(
        "Исключить токсические растения (крестовник, пирролизидиновые алкалоиды)",
      );
    }
    if (this.species === "cattle" && patterns.ketosis.present) {
      recommendations.push(
        "Корректировать рацион: увеличить энергию, добавить пропиленгликоль",
      );
      recommendations.push("Ввести декстрозу внутривенно 500 мл 50% раствора");
    }
    if (this.species === "sheepGoat" && patterns.copperToxicosis.present) {
      recommendations.push(
        "Немедленно ввести аммония тетратиомолибдат и D-пеницилламин",
      );
      recommendations.push(
        "Исключить из рациона добавки меди, проверить корма",
      );
    }
    // Если все в норме
    if (
      deviations.elevated.length === 0 &&
      deviations.decreased.length === 0 &&
      deviations.critical.length === 0
    ) {
      recommendations.push(
        "Дальнейшие исследования печени не требуются при отсутствии клинических симптомов",
      );
      recommendations.push(
        "Рекомендуется профилактический осмотр через 6-12 месяцев",
      );
    }
    // Убираем дубликаты и ограничиваем количество
    return [...new Set(recommendations)].slice(0, 10);
  }
  /**
   * Рассчитать дополнительные значения и коэффициенты
   */
  calculateAdditionalValues(values) {
    const calculations = {};
    // Коэффициент де Ритиса (AST/ALT)
    if (values.AST && values.ALT && values.ALT > 0) {
      const deRitis = values.AST / values.ALT;
      calculations.deRitis = {
        value: parseFloat(deRitis.toFixed(2)),
        interpretation: this.interpretDeRitis(deRitis),
      };
    }
    // Соотношение ALP/GGT
    if (values.ALP && values.GGT && values.GGT > 0) {
      const alpGgtRatio = values.ALP / values.GGT;
      calculations.alpGgtRatio = {
        value: parseFloat(alpGgtRatio.toFixed(2)),
        interpretation: this.interpretAlpGgtRatio(alpGgtRatio),
      };
    }
    // Фракция прямого билирубина
    if (
      values.directBilirubin !== undefined &&
      values.totalBilirubin !== undefined &&
      values.totalBilirubin > 0
    ) {
      const directFraction =
        (values.directBilirubin / values.totalBilirubin) * 100;
      calculations.directBilirubinFraction = {
        value: parseFloat(directFraction.toFixed(1)),
        interpretation: this.interpretBilirubinFraction(directFraction),
      };
    }
    // Соотношение альбумин/глобулин
    if (
      values.albumin !== undefined &&
      values.globulin !== undefined &&
      values.globulin > 0
    ) {
      const aGratio = values.albumin / values.globulin;
      calculations.albuminGlobulinRatio = {
        value: parseFloat(aGratio.toFixed(2)),
        interpretation: this.interpretAlbuminGlobulinRatio(aGratio),
      };
    }
    // BUN/Creatinine ratio (если есть)
    if (values.urea && values.creatinine && values.creatinine > 0) {
      const bunCrRatio = values.urea / values.creatinine;
      calculations.bunCreatinineRatio = {
        value: parseFloat(bunCrRatio.toFixed(1)),
        interpretation: this.interpretBunCreatinineRatio(bunCrRatio),
      };
    }
    return calculations;
  }
  /**
   * Создать сводку анализа
   */
  generateSummary(diagnoses, confidence, deviations) {
    let summary = "";
    if (
      diagnoses.length === 1 &&
      diagnoses[0] === "Биохимические показатели печени в пределах нормы"
    ) {
      summary =
        "Все показатели в пределах референсных значений. Печеночная функция сохранена.";
    } else if (deviations.critical.length > 0) {
      summary = "КРИТИЧЕСКИЕ ОТКЛОНЕНИЯ! Требуется неотложная помощь. ";
      summary += `Обнаружено ${deviations.critical.length} критических отклонений.`;
    } else if (deviations.elevated.length + deviations.decreased.length > 5) {
      summary =
        "Множественные отклонения показателей. Вероятно значительное поражение печени.";
    } else if (deviations.elevated.length + deviations.decreased.length > 0) {
      summary =
        "Умеренные отклонения показателей. Требуется дополнительная диагностика.";
    } else {
      summary = "Нет значимых отклонений от нормы.";
    }
    return summary;
  }
  /**
   * Интерпретация коэффициента де Ритиса
   */
  interpretDeRitis(ratio) {
    if (this.species === "horse") {
      if (ratio < 1.5) return "Возможно преобладание цитолиза";
      if (ratio > 4) return "Возможен фиброз или хроническое заболевание";
      return "В пределах нормы для лошадей";
    }
    if (ratio < 1) return "Преобладание цитолиза (повреждение гепатоцитов)";
    if (ratio > 2) return "Возможен фиброз или миогенное происхождение АСТ";
    return "В пределах нормы";
  }
  /**
   * Интерпретация соотношения ALP/GGT
   */
  interpretAlpGgtRatio(ratio) {
    if (this.species === "horse") {
      if (ratio < 2) return "Печеночный генез более вероятен";
      if (ratio > 10) return "Возможно костное происхождение ALP";
      return "Смешанный или неопределенный генез";
    }
    if (ratio < 5) return "Печеночный генез ALP";
    if (ratio > 20) return "Вероятно костное происхождение ALP";
    return "Смешанный генез";
  }
  /**
   * Интерпретация фракции билирубина
   */
  interpretBilirubinFraction(percentage) {
    if (percentage < 20) return "Непрямая гипербилирубинемия (гемолиз)";
    if (percentage > 50) return "Прямая гипербилирубинемия (холестаз)";
    return "Смешанная гипербилирубинемия (паренхиматозное поражение)";
  }
  /**
   * Интерпретация соотношения альбумин/глобулин
   */
  interpretAlbuminGlobulinRatio(ratio) {
    if (ratio < 0.8) return "Гипоальбуминемия или гиперглобулинемия";
    if (ratio > 2.0) return "Гиперальбуминемия или гипоглобулинемия";
    return "В пределах нормы";
  }
  /**
   * Интерпретация соотношения BUN/креатинин
   */
  interpretBunCreatinineRatio(ratio) {
    if (ratio < 10) return "Возможна печеночная недостаточность";
    if (ratio > 20) return "Возможно преренальная азотемия";
    return "В пределах нормы";
  }
  /**
   * Создать результат с ошибкой
   */
  createErrorResult(message, details = "") {
    return {
      success: false,
      error: message,
      details: details,
      diagnoses: [],
      confidence: 0,
      deviations: {
        elevated: [],
        decreased: [],
        normal: [],
        critical: [],
      },
      patterns: {},
      recommendations: [
        "Проверьте правильность введенных данных",
        "Убедитесь, что выбран правильный вид животного",
        "Введите хотя бы 3 показателя для анализа",
      ],
      calculations: {},
      timestamp: new Date().toISOString(),
      summary: "Ошибка анализа данных",
    };
  }
}

/**
 * Логика формирования диагнозов для разных видов животных
 */
class LiverAnalyzerLogic {
  constructor(species) {
    this.species = species;
  }
  /**
   * Сгенерировать диагнозы на основе значений и отклонений
   */
  generateDiagnoses(values, deviations, patterns) {
    const diagnoses = new Set(); // Используем Set для избежания дубликатов
    // 1. Проверяем критические состояния
    if (deviations.critical.length > 0) {
      diagnoses.add("КРИТИЧЕСКОЕ СОСТОЯНИЕ! Требуется неотложная помощь");
      // Добавляем специфичные критические диагнозы
      deviations.critical.forEach((item) => {
        if (item.parameter === "ammonia" && item.value > 200) {
          diagnoses.add("Острая гепатоэнцефалопатия с гипераммониемией");
        }
        if (item.parameter === "totalBilirubin" && item.value > 10) {
          diagnoses.add("Тяжелая желтуха с гипербилирубинемией");
        }
        if (item.parameter === "glucose" && item.value < 40) {
          diagnoses.add("Тяжелая гипогликемия при печеночной недостаточности");
        }
      });
    }
    // 2. Анализируем паттерны
    if (patterns.cholestasis.present) {
      diagnoses.add(this.getCholestasisDiagnosis(values, patterns));
    }
    if (patterns.hepatocellular.present) {
      diagnoses.add(this.getHepatocellularDiagnosis(values, patterns));
    }
    if (patterns.syntheticFailure.present) {
      diagnoses.add(
        "Хроническая печеночная недостаточность с нарушением синтетической функции",
      );
    }
    if (patterns.hepaticEncephalopathy.present) {
      diagnoses.add("Гепатоэнцефалопатия (печеночная недостаточность)");
    }
    if (patterns.hemolytic.present) {
      diagnoses.add("Гемолитическая желтуха (надпеченочная)");
    }
    if (patterns.portosystemicShunt.present) {
      diagnoses.add("Портосистемный шунт (врожденный или приобретенный)");
    }
    if (patterns.lipidosis.present) {
      diagnoses.add("Печеночный липидоз");
    }
    if (patterns.ketosis.present) {
      diagnoses.add("Кетоз (ацетонемия)");
    }
    if (patterns.copperToxicosis.present) {
      diagnoses.add("Токсикоз меди");
    }
    // 3. Видоспецифичные диагнозы
    this.addSpeciesSpecificDiagnoses(diagnoses, values, deviations, patterns);
    // 4. Если нет диагнозов, но есть отклонения
    if (diagnoses.size === 0) {
      const totalDeviations =
        deviations.elevated.length + deviations.decreased.length;
      if (totalDeviations > 3) {
        diagnoses.add("Полиорганная дисфункция с вовлечением печени");
      } else if (totalDeviations > 0) {
        diagnoses.add("Умеренное нарушение функции печени");
      } else {
        diagnoses.add("Биохимические показатели печени в пределах нормы");
      }
    }
    // Преобразуем Set в массив
    return Array.from(diagnoses);
  }
  /**
   * Диагноз холестаза
   */
  getCholestasisDiagnosis(values, patterns) {
    const ggt = values.GGT || 0;
    const alp = values.ALP || 0;
    // Определяем тип холестаза по соотношению ALP/GGT (общепринятый подход)
    if (ggt > 0 && alp > 0) {
      const ratio = alp / ggt; // ALP/GGT, а не GGT/ALP
      if (ratio > 20) {
        return "Холестаз с преимущественно индукционным ALP (низкий GGT)";
      } else if (ratio > 5) {
        return "Смешанный холестаз (ALP и GGT повышены)";
      } else {
        return "Холестаз с печёночным генезом ALP (высокий GGT)";
      }
    }
    return "Холестаз неуточненного генеза";
  }
  /**
   * Диагноз гепатоцеллюлярного повреждения
   */
  getHepatocellularDiagnosis(values, patterns) {
    const alt = values.ALT || 0;
    const ast = values.AST || 0;
    
    // Для КРС/МРС ALT не является диагностически значимым маркером
    // (см. литературный обзор: у жвачных ALT малоинформативен для диагностики гепатопатий)
    if (this.species === 'cattle' || this.species === 'sheepGoat') {
      if (alt > 0 && alt < 500) {
        // ALT у жвачных малоинформативен — не используем для градации тяжести
        return "Гепатоцеллюлярное повреждение (ALT малоинформативен для данного вида)";
      }
      // Используем AST и другие маркеры (GLDH, GGT)
      if (ast > 500) return "Выраженное гепатоцеллюлярное повреждение (по AST/GLDH)";
      return "Гепатоцеллюлярное повреждение";
    }
    
    if (alt === 0) return "Гепатоцеллюлярное повреждение";
    const deRitis = ast / alt;
    if (deRitis > 3) {
      return "Хронический активный гепатит/цирроз печени";
    } else if (deRitis > 2) {
      return "Хронический гепатит с фиброзом";
    } else if (deRitis > 1.5) {
      return "Подострый гепатит";
    } else if (deRitis < 1) {
      if (alt > 1000) {
        return "Острый массивный некроз гепатоцитов";
      } else if (alt > 500) {
        return "Острый гепатит";
      } else {
        return "Острое гепатоцеллюлярное повреждение";
      }
    }
    return "Гепатоцеллюлярное повреждение";
  }
  /**
   * Добавить видоспецифичные диагнозы
   */
  addSpeciesSpecificDiagnoses(diagnoses, values, deviations, patterns) {
    switch (this.species) {
      case "dog":
        this.addDogDiagnoses(diagnoses, values, deviations, patterns);
        break;
      case "cat":
        this.addCatDiagnoses(diagnoses, values, deviations, patterns);
        break;
      case "horse":
        this.addHorseDiagnoses(diagnoses, values, deviations, patterns);
        break;
      case "cattle":
        this.addCattleDiagnoses(diagnoses, values, deviations, patterns);
        break;
      case "sheepGoat":
        this.addSheepGoatDiagnoses(diagnoses, values, deviations, patterns);
        break;
      case "pig":
        this.addPigDiagnoses(diagnoses, values, deviations, patterns);
        break;
      default:
        // Для других видов используем общие диагнозы
        break;
    }
  }
  /**
   * Диагнозы для собак
   */
  addDogDiagnoses(diagnoses, values, deviations, patterns) {
    // Идиопатический хронический гепатит
    if (patterns.hepatocellular.present && !patterns.cholestasis.present) {
      if (values.ALT > 300 && values.ALP > 500) {
        diagnoses.add("Идиопатический хронический гепатит собак");
      }
    }
    // Вакуолярная гепатопатия (стероид-индуцированная)
    if (
      deviations.elevated.some(
        (d) => d.parameter === "ALP" && d.deviation > 500,
      ) &&
      deviations.elevated.some((d) => d.parameter === "cholesterol")
    ) {
      diagnoses.add(
        "Вакуолярная гепатопатия (возможно стероид-индуцированная)",
      );
    }
    // Медь-ассоциированный гепатит
    // Повышение ALT+ALP — неспецифично; для подозрения на медь нужен анализ меди
    if (
      deviations.elevated.some(d => d.parameter === "ALT" && d.deviation > 100) && // >2x от нормы
      deviations.elevated.some((d) => d.parameter === "ALP") &&
      values.copper !== undefined && values.copper > 500 // если медь измерена — обязательное повышение
    ) {
      diagnoses.add("Медь-ассоциированный гепатит (подозрение: требуется биопсия для подтверждения)");
    } else if (
      deviations.elevated.some(d => d.parameter === "ALT" && d.deviation > 100) && // >2x от нормы
      deviations.elevated.some((d) => d.parameter === "ALP")
    ) {
      // Без измерения меди — только общее подозрение
      diagnoses.add("Медь-ассоциированный гепатит (подозрение, требует проверки породы и уровня меди)");
    }
  }
  /**
   * Диагнозы для кошек
   */
  addCatDiagnoses(diagnoses, values, deviations, patterns) {
    // Холангит/холангиогепатит
    if (patterns.cholestasis.present && patterns.hepatocellular.present) {
      diagnoses.add(
        "Холангиогепатит (воспалительное заболевание печени и желчных путей)",
      );
    }
    // Триадит (панкреатит + холангит + энтерит)
    if (patterns.cholestasis.present && values.glucose > 180) {
      diagnoses.add(
        "Триадит (панкреатит + холангит + воспалительное заболевание кишечника)",
      );
    }
    // Гипертиреоз-ассоциированная гепатопатия
    if (
      deviations.elevated.some((d) => d.parameter === "ALT") &&
      deviations.elevated.some((d) => d.parameter === "ALP") &&
      values.cholesterol > 300
    ) {
      diagnoses.add(
        "Гипертиреоз-ассоциированная гепатопатия (исключить гипертиреоз)",
      );
    }
  }
  /**
   * Диагнозы для лошадей
   */
  addHorseDiagnoses(diagnoses, values, deviations, patterns) {
    const sdh = values.SDH || values.sorbitolDehydrogenase || 0;
    const ggt = values.GGT || 0;
    // Острый токсический гепатит
    if (sdh > 100) {
      diagnoses.add("Острый токсический гепатит лошадей");
    }
    // Хронический активный гепатит
    if (ggt > 100 && sdh < 50) {
      diagnoses.add("Хронический активный гепатит/фиброз у лошадей");
    }
    // Гипербилирубинемия голодания
    if (
      deviations.elevated.some((d) => d.parameter === "totalBilirubin") &&
      (!values.directBilirubin ||
        values.directBilirubin / values.totalBilirubin < 0.25)
    ) {
      diagnoses.add("Гипербилирубинемия голодания/анорексии у лошадей");
    }
    // Синдром гиперлипемии пони
    if (values.triglycerides > 500 && values.cholesterol > 300) {
      diagnoses.add("Синдром гиперлипемии пони");
    }
  }
  /**
   * Диагнозы для КРС
   */
  addCattleDiagnoses(diagnoses, values, deviations, patterns) {
    const gldh = values.GLDH || 0;
    const ggt = values.GGT || 0;
    // Фасциолез
    if (ggt > 150 && gldh > 100) {
      diagnoses.add("Фасциолез (печеночная двуустка)");
    }
    // Бациллярный гемоглобинурий (Clostridium haemolyticum)
    // При массивном внутрисосудистом гемолизе: падение RBC/HGB/HCT + повышение билирубина
    if (
      deviations.elevated.some((d) => d.parameter === "totalBilirubin") &&
      (deviations.decreased.some((d) => d.parameter === "hemoglobin") ||
       deviations.decreased.some((d) => d.parameter === "RBC") ||
       deviations.decreased.some((d) => d.parameter === "HCT"))
    ) {
      diagnoses.add("Бациллярный гемоглобинурий (Clostridium haemolyticum) — массивный гемолиз");
    }
    // Жировая дистрофия печени
    if (values.NEFA > 0.7 && values.betaHydroxybutyrate > 1.2) {
      diagnoses.add("Жировая дистрофия печени (липидоз)");
    }
  }
  /**
   * Диагнозы для МРС
   */
  addSheepGoatDiagnoses(diagnoses, values, deviations, patterns) {
    // Энзоотическая атаксия (дефицит меди)
    if (deviations.decreased.some((d) => d.parameter === "copper")) {
      diagnoses.add("Энзоотическая атаксия (дефицит меди) у ягнят");
    }
    // Беломышечная болезнь (дефицит селена/витамина E)
    // AST при этом — мышечного генеза, не печёночного
    if (
      deviations.elevated.some((d) => d.parameter === "AST") &&
      deviations.decreased.some((d) => d.parameter === "selenium")
    ) {
      diagnoses.add("⚠️ Беломышечная болезнь (дефицит Se/Vit E) — AST мышечного генеза, не печёночного");
    }
  }
  /**
   * Диагнозы для свиней
   */
  addPigDiagnoses(diagnoses, values, deviations, patterns) {
    // Гепатоз / болезнь мускульной белости (дефицит селена/витамина E)
    // AST при этом — мышечного генеза, не печёночного
    if (
      deviations.elevated.some((d) => d.parameter === "AST") &&
      deviations.decreased.some((d) => d.parameter === "selenium")
    ) {
      diagnoses.add(
        "⚠️ Болезнь мускульной белости (дефицит Se/Vit E) — AST мышечного генеза, не печёночного",
      );
    }
    // Отравление афлатоксинами
    if (
      patterns.hepatocellular.present &&
      deviations.elevated.some((d) => d.parameter === "ALP")
    ) {
      diagnoses.add("Подозрение на афлатоксикоз (проверить корма)");
    }
    // Цирковирусная инфекция
    if (
      deviations.elevated.some((d) => d.parameter === "AST") &&
      deviations.elevated.some((d) => d.parameter === "GGT") &&
      values.albumin < 2.5
    ) {
      diagnoses.add("Цирковирусный гепатит свиней (PCV2-ассоциированный)");
    }
  }
}

// Экспорт утилит для использования в других компонентах
export const LiverCalculators = {
  /**
   * Рассчитать коэффициент де Ритиса
   */
  deRitisRatio(ast, alt) {
    if (!ast || !alt || alt === 0)
      return { value: 0, interpretation: "Недостаточно данных" };
    const ratio = ast / alt;
    let interpretation = "";
    if (ratio < 1) interpretation = "Преобладание цитолиза";
    else if (ratio > 2)
      interpretation = "Возможен фиброз или хроническое заболевание";
    else interpretation = "В пределах нормы";
    return {
      value: parseFloat(ratio.toFixed(2)),
      interpretation,
    };
  },
  /**
   * Рассчитать прогностические индексы
   */
  calculatePrognosticIndices(values, species) {
    const indices = {};
    // Композитный балл оценки тяжести печёночной недостаточности
    // (не является адаптацией шкалы Child-Pugh — авторская эвристика, требующая валидации)
    if (values.albumin && values.totalBilirubin && values.ammonia) {
      let score = 0;
      // Альбумин
      if (values.albumin < 2.0) score += 3;
      else if (values.albumin < 2.5) score += 2;
      else if (values.albumin < 3.0) score += 1;
      // Билирубин
      if (values.totalBilirubin > 5.0) score += 3;
      else if (values.totalBilirubin > 2.0) score += 2;
      else if (values.totalBilirubin > 1.0) score += 1;
      // Аммиак
      if (values.ammonia > 200) score += 3;
      else if (values.ammonia > 100) score += 2;
      else if (values.ammonia > 50) score += 1;
      indices.liverCompositeScore = {
        score,
        classification:
          score <= 3
            ? "Лёгкая степень (компенсация)"
            : score <= 6
              ? "Умеренная степень (субкомпенсация)"
              : "Тяжёлая степень (декомпенсация)",
        note: "Иллюстративный композитный балл. Не является адаптацией шкалы Child-Pugh. Требует клинической валидации."
      };
    }
    return indices;
  },
  /**
   * Проверить, все ли значения в пределах нормы
   */
  allValuesNormal(values, species) {
    if (!values || Object.keys(values).length === 0) return false;
    for (const [param, value] of Object.entries(values)) {
      const check = ReferenceUtils.checkValue(species, param, value);
      if (check.status !== "normal") {
        return false;
      }
    }
    return true;
  },
};

// Экспорт класса для использования
export default LiverBiochemistryAnalyzer;
