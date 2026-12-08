// ============================================================================
// ФАЙЛ: referenceRanges.js
// Ветеринарные референсные значения биохимических показателей печени + ОАК
// Обновлено: 2026
// ============================================================================

import { getCbcDiseases } from "../../utils/cbcDiseaseMapping";

/**
 * ПОЛНЫЙ НАБОР РЕФЕРЕНСНЫХ ЗНАЧЕНИЙ ДЛЯ 11 ВИДОВ ЖИВОТНЫХ (БИОХИМИЯ)
 *
 * ВНИМАНИЕ:
 * - Значения могут варьировать в зависимости от лаборатории, методики, возраста, породы
 * - Все значения ориентировочные, требуется клиническая интерпретация
 * - Для КРС/МРС значения даны для взрослых животных в состоянии здоровья
 */

// Основной объект с референсными значениями
export const REFERENCE_RANGES = {
  dog: {
    ALT: {
      min: 10,
      max: 100,
      unit: "Ед/л",
      criticalHigh: 1000,
      note: "Значительное повышение (>10x) указывает на острый гепатит или токсическое поражение",
    },
    AST: {
      min: 15,
      max: 50,
      unit: "Ед/л",
      criticalHigh: 500,
      note: "Неспецифичен, повышается при мышечных повреждениях. У щенков может быть выше",
    },
    ALP: {
      min: 20,
      max: 150,
      unit: "Ед/л",
      criticalHigh: 5000,
      note: "Повышается при холестазе, применении кортикостероидов, болезнях костей",
    },
    GGT: {
      min: 0,
      max: 10,
      unit: "Ед/л",
      criticalHigh: 100,
      note: "Более специфичен для печени, чем ALP. Повышается при холестазе",
    },
    totalBilirubin: {
      min: 0.1,
      max: 0.5,
      unit: "мг/дл",
      criticalHigh: 10,
      note: "При гемолизе может повышаться до 10 мг/дл. Желтуха визуально заметна >2.0 мг/дл",
    },
    directBilirubin: {
      min: 0,
      max: 0.1,
      unit: "мг/дл",
      criticalHigh: 5,
      note: ">50% от общего билирубина при обструкции желчных путей",
    },
    totalProtein: {
      min: 5.5,
      max: 7.5,
      unit: "г/дл",
      criticalLow: 4.0,
      criticalHigh: 10.0,
      note: "Гиперпротеинемия при обезвоживании или воспалении",
    },
    albumin: {
      min: 2.5,
      max: 4.0,
      unit: "г/дл",
      criticalLow: 1.5,
      note: "Период полураспада 8-10 дней. Снижение при хронических заболеваниях печени",
    },
    globulin: {
      min: 2.0,
      max: 3.5,
      unit: "г/дл",
      note: "Рассчитывается: Общий белок - Альбумин",
    },
    cholesterol: {
      min: 130,
      max: 270,
      unit: "мг/дл",
      criticalLow: 80,
      criticalHigh: 400,
      note: "Снижение при тяжелой печеночной недостаточности или портосистемных шунтах",
    },
    bileAcids: {
      min: 0,
      max: 15,
      unit: "мкмоль/л",
      criticalHigh: 100,
      note: "После еды могут повышаться до 25 мкмоль/л. >100 - портосистемный шунт",
    },
    ammonia: {
      min: 0,
      max: 100,
      unit: "мкг/дл",
      criticalHigh: 200,
      note: "Требует немедленного анализа образца. Важен при гепатоэнцефалопатии",
    },
    urea: {
      min: 20,
      max: 40,
      unit: "мг/дл",
      criticalLow: 10,
      note: "Снижается при недостаточности цикла мочевины (портокавальные шунты)",
    },
    glucose: {
      min: 70,
      max: 120,
      unit: "мг/дл",
      criticalLow: 50,
      criticalHigh: 250,
      note: "Гипогликемия при тяжелых заболеваниях печени (особенно у игрушечных пород)",
    },
    LDH: {
      min: 20,
      max: 200,
      unit: "Ед/л",
      criticalHigh: 1000,
      note: "Неспецифичен, повышается при гемолизе, мышечных повреждениях",
    },
    CPK: {
      min: 10,
      max: 200,
      unit: "Ед/л",
      note: "Для дифференциации с мышечными повреждениями",
    },
    SDH: {
      min: 2,
      max: 10,
      unit: "Ед/л",
      note: "Полупериод ~4 часа — фермент лабилен в пробе. Измерять в течение 4 часов после взятия крови. Быстро возвращается к норме после однократного инсульта (~4 дней), поэтому не повышена при хронических заболеваниях.",
    },
  },
  cat: {
    ALT: {
      min: 20,
      max: 100,
      unit: "Ед/л",
      criticalHigh: 500,
      note: "Менее специфичен, чем у собак. Может повышаться при гипертиреозе",
    },
    AST: {
      min: 10,
      max: 50,
      unit: "Ед/л",
      criticalHigh: 200,
      note: "Повышается при липидозе печени и сердечных заболеваниях",
    },
    ALP: {
      min: 10,
      max: 100,
      unit: "Ед/л",
      criticalHigh: 1000,
      note: "Значительное повышение (>10x) характерно для печеночного липидоза",
    },
    GGT: {
      min: 0,
      max: 5,
      unit: "Ед/л",
      criticalHigh: 50,
      note: "Более специфичен, чем ALP у кошек. Повышается при холангите",
    },
    totalBilirubin: {
      min: 0.1,
      max: 0.4,
      unit: "мг/дл",
      criticalHigh: 5,
      note: "Кошки склонны к желтухе при анорексии. Гепатит у кошек часто безжелтушный",
    },
    directBilirubin: { min: 0, max: 0.1, unit: "мг/дл" },
    totalProtein: { min: 5.5, max: 7.8, unit: "г/дл", criticalLow: 4.5 },
    albumin: { min: 2.5, max: 3.9, unit: "г/дл", criticalLow: 2.0 },
    globulin: { min: 2.0, max: 4.0, unit: "г/дл" },
    cholesterol: {
      min: 70,
      max: 200,
      unit: "мг/дл",
      criticalHigh: 300,
      note: "Повышение при холангиогепатите, гипотиреозе",
    },
    bileAcids: {
      min: 0,
      max: 10,
      unit: "мкмоль/л",
      criticalHigh: 50,
      note: "Менее чувствительны, чем у собак",
    },
    ammonia: { min: 0, max: 90, unit: "мкг/дл" },
    urea: { min: 30, max: 50, unit: "мг/дл" },
    glucose: {
      min: 70,
      max: 140,
      unit: "мг/дл",
      criticalHigh: 300,
      note: "Часто стрессовая гипергликемия. Диабет требует исключения",
    },
    triglycerides: {
      min: 20,
      max: 100,
      unit: "мг/дл",
      criticalHigh: 500,
      note: "Ключевой показатель при печеночном липидозе",
    },
    phosphate: {
      min: 3.0,
      max: 6.0,
      unit: "мг/дл",
      note: "Гипофосфатемия может осложнять липидоз печени",
    },
    SDH: {
      min: 2,
      max: 10,
      unit: "Ед/л",
      note: "Полупериод ~4 часа — фермент лабилен в пробе. Измерять в течение 4 часов после взятия крови. Быстро возвращается к норме после однократного инсульта (~4 дней), поэтому не повышена при хронических заболеваниях.",
    },
  },
  guineaPig: {
    ALT: {
      min: 25,
      max: 58,
      unit: "Ед/л",
      note: "Выше, чем у других грызунов. Чувствительный показатель",
    },
    AST: {
      min: 35,
      max: 70,
      unit: "Ед/л",
      note: "Менее специфичен. Повышается при стрессе",
    },
    ALP: {
      min: 30,
      max: 120,
      unit: "Ед/л",
      note: "Высокие значения нормальны у молодых животных",
    },
    GGT: { min: 2, max: 8, unit: "Ед/л" },
    totalBilirubin: { min: 0.1, max: 0.4, unit: "мг/дл" },
    totalProtein: { min: 4.5, max: 6.0, unit: "г/дл" },
    albumin: { min: 2.0, max: 3.5, unit: "г/дл" },
    cholesterol: {
      min: 20,
      max: 50,
      unit: "мг/дл",
      note: "Очень низкие значения нормальны",
    },
    glucose: {
      min: 60,
      max: 120,
      unit: "мг/дл",
      criticalHigh: 200,
      note: "Склонны к диабету при ожирении",
    },
    calcium: {
      min: 8.0,
      max: 12.0,
      unit: "мг/дл",
      note: "Высокие значения нормальны. Регулируется витамином C",
    },
    vitaminC: {
      min: 0.5,
      max: 2.0,
      unit: "мг/дл",
      note: "Критически важный витамин. Дефицит вызывает цингу",
    },
  },
  rabbit: {
    ALT: {
      min: 30,
      max: 80,
      unit: "Ед/л",
      note: "Сравнительно низкая активность. Менее информативен",
    },
    AST: {
      min: 15,
      max: 70,
      unit: "Ед/л",
      note: "Основной печеночный фермент у кроликов",
    },
    ALP: {
      min: 10,
      max: 70,
      unit: "Ед/л",
      note: "Низкие значения нормальны. Незначительно повышается при заболеваниях",
    },
    GGT: { min: 0, max: 5, unit: "Ед/л" },
    totalBilirubin: { min: 0.1, max: 0.5, unit: "мг/дл" },
    totalProtein: { min: 5.0, max: 7.5, unit: "г/дл" },
    albumin: { min: 2.5, max: 4.0, unit: "г/дл" },
    cholesterol: {
      min: 20,
      max: 80,
      unit: "мг/дл",
      note: "Очень низкие значения",
    },
    glucose: {
      min: 80,
      max: 150,
      unit: "мг/дл",
      criticalHigh: 300,
      note: "Сильный стрессовый ответ может повышать до 300 мг/дл",
    },
    urea: { min: 15, max: 40, unit: "мг/дл" },
    calcium: {
      min: 12.0,
      max: 16.0,
      unit: "мг/дл",
      note: "Высокие значения нормальны (активное всасывание)",
    },
  },
  rat: {
    ALT: { min: 20, max: 60, unit: "Ед/л" },
    AST: {
      min: 50,
      max: 150,
      unit: "Ед/л",
      note: "Высокие значения нормальны",
    },
    ALP: {
      min: 50,
      max: 200,
      unit: "Ед/л",
      note: "Высокие значения нормальны, особенно у молодых",
    },
    GGT: {
      min: 0,
      max: 2,
      unit: "Ед/л",
      note: "Очень низкая активность. Повышение специфично",
    },
    totalBilirubin: { min: 0.1, max: 0.3, unit: "мг/дл" },
    totalProtein: { min: 5.0, max: 7.0, unit: "г/дл" },
    albumin: { min: 2.5, max: 4.0, unit: "г/дл" },
    globulin: { min: 2.0, max: 3.5, unit: "г/дл" },
    cholesterol: { min: 30, max: 70, unit: "мг/дл" },
    glucose: { min: 70, max: 130, unit: "мг/дл", criticalHigh: 180 },
    creatinine: {
      min: 0.2,
      max: 0.6,
      unit: "мг/дл",
      note: "Низкие значения из-за мышечной массы",
    },
    totalCalcium: { min: 8.0, max: 12.0, unit: "мг/дл" },
  },
  chinchilla: {
    ALT: { min: 10, max: 40, unit: "Ед/л" },
    AST: { min: 20, max: 60, unit: "Ед/л" },
    ALP: { min: 10, max: 50, unit: "Ед/л" },
    totalBilirubin: { min: 0.1, max: 0.3, unit: "мг/дл" },
    totalProtein: { min: 4.0, max: 6.0, unit: "г/дл" },
    albumin: { min: 2.0, max: 3.5, unit: "г/дл" },
    glucose: {
      min: 80,
      max: 140,
      unit: "мг/дл",
      criticalHigh: 200,
      note: "Чувствительны к стрессу",
    },
    calcium: { min: 8.0, max: 12.0, unit: "мг/дл" },
    phosphorus: {
      min: 4.0,
      max: 8.0,
      unit: "мг/дл",
      note: "Важен баланс Ca:P (1.5:1 - 2:1)",
    },
  },
  hamster: {
    ALT: { min: 25, max: 65, unit: "Ед/л" },
    AST: { min: 40, max: 120, unit: "Ед/л" },
    ALP: { min: 30, max: 100, unit: "Ед/л" },
    totalBilirubin: { min: 0.1, max: 0.4, unit: "мг/дл" },
    totalProtein: { min: 4.5, max: 6.5, unit: "г/дл" },
    albumin: { min: 2.0, max: 3.5, unit: "г/дл" },
    glucose: {
      min: 60,
      max: 120,
      unit: "мг/дл",
      criticalHigh: 250,
      note: "Склонны к диабету, особенно карликовые виды",
    },
    cholesterol: { min: 40, max: 100, unit: "мг/дл" },
    triglycerides: {
      min: 50,
      max: 150,
      unit: "мг/дл",
      note: "Могут быть высокие значения при ожирении",
    },
  },
  cattle: {
    ALT: {
      min: 10,
      max: 40,
      unit: "Ед/л",
      note: "Низкая активность у жвачных. Менее информативен",
    },
    AST: {
      min: 50,
      max: 150,
      unit: "Ед/л",
      note: "Высокочувствителен, но неспецифичен: повышается при мышечном повреждении, гемолизе, поражении сердца и кишечника. При интерпретации у жвачных обязательно измерение КФК для исключения мышечного генеза — это критический «фильтр»: если АСТ и КФК повышены, вклад АСТ в ИИПН должен снижаться.",
    },
    ALP: {
      min: 20,
      max: 150,
      unit: "Ед/л",
      note: "Низкая чувствительность у жвачных, широкий референсный интервал. У молодняка (телята до 6 недель) физиологически повышена за счёт костной активности: до 1000 МЕ/л при рождении и около 500 МЕ/л в несколько недель — это норма, а не патология.",
    },
    GLDH: {
      min: 5,
      max: 20,
      unit: "Ед/л",
      criticalHigh: 100,
      note: "Специфичен для печени у КРС. Золотой стандарт",
    },
    GGT: {
      min: 10,
      max: 30,
      unit: "Ед/л",
      criticalHigh: 200,
      note: "Хороший показатель холестаза. Повышается при фасциолезе",
    },
    SDH: {
      min: 2,
      max: 10,
      unit: "Ед/л",
      note: "Полупериод ~4 часа — фермент лабилен в пробе. Измерять в течение 4 часов после взятия крови. Быстро возвращается к норме после однократного инсульта (~4 дней), поэтому не повышена при хронических заболеваниях.",
    },
    totalBilirubin: { min: 0.1, max: 0.5, unit: "мг/дл", criticalHigh: 2.0 },
    totalProtein: { min: 6.0, max: 8.5, unit: "г/дл" },
    albumin: { min: 3.0, max: 4.0, unit: "г/дл" },
    urea: { min: 20, max: 40, unit: "мг/дл" },
    betaHydroxybutyrate: {
      min: 0,
      max: 1.0,
      unit: "ммоль/л",
      criticalHigh: 3.0,
      note: "Основной показатель кетоза. >1.5 ммоль/л - субклинический кетоз",
    },
    NEFA: {
      min: 0,
      max: 0.4,
      unit: "ммоль/л",
      criticalHigh: 0.7,
      note: "Неэстерифицированные жирные кислоты. Маркер отрицательного энергетического баланса",
    },
    calcium: {
      min: 8.0,
      max: 10.0,
      unit: "мг/дл",
      criticalLow: 6.0,
      note: "Важен при молочной лихорадке",
    },
    magnesium: {
      min: 1.8,
      max: 2.4,
      unit: "мг/дл",
      criticalLow: 1.2,
      note: "Дефицит вызывает травяную тетанию",
    },
    bileAcids: {
      min: 0,
      max: 90,
      unit: "мкмоль/л",
      note: "Желчные кислоты у жвачных: норма < 90 мкмоль/л. При жировом гепатозе — повышение в 1,5–2 раза. Высокая индивидуальная вариабельность, пре- и постпрандиальные уровни не имеют значения (в отличие от собак и кошек).",
    },
  },
  sheepGoat: {
    ALT: { min: 10, max: 35, unit: "Ед/л" },
    AST: {
      min: 60,
      max: 200,
      unit: "Ед/л",
      note: "Высокочувствителен, но неспецифичен: повышается при мышечном повреждении, гемолизе, поражении сердца и кишечника. При интерпретации у жвачных обязательно измерение КФК для исключения мышечного генеза — это критический «фильтр»: если АСТ и КФК повышены, вклад АСТ в ИИПН должен снижаться.",
    },
    ALP: {
      min: 20,
      max: 150,
      unit: "Ед/л",
      note: "Низкая чувствительность у жвачных, широкий референсный интервал. У молодняка (телята до 6 недель) физиологически повышена за счёт костной активности: до 1000 МЕ/л при рождении и около 500 МЕ/л в несколько недель — это норма, а не патология.",
    },
    GLDH: { min: 5, max: 25, unit: "Ед/л" },
    GGT: {
      min: 20,
      max: 50,
      unit: "Ед/л",
      note: "Высокие значения у козлов нормальны",
    },
    totalBilirubin: { min: 0.1, max: 0.4, unit: "мг/дл" },
    totalProtein: { min: 5.5, max: 7.5, unit: "г/дл" },
    albumin: { min: 2.5, max: 3.5, unit: "г/дл" },
    urea: { min: 20, max: 45, unit: "мг/дл" },
    glucose: {
      min: 50,
      max: 80,
      unit: "мг/дл",
      note: "Низкие значения нормальны для жвачных",
    },
    calcium: { min: 8.5, max: 11.5, unit: "мг/дл" },
    phosphorus: { min: 4.0, max: 7.0, unit: "мг/дл" },
    copper: {
      min: 0.7,
      max: 1.5,
      unit: "мкг/мл",
      criticalHigh: 2.0,
      note: "Важен! Овцы чувствительны к токсикозу меди",
    },
    betaHydroxybutyrate: {
      min: 0,
      max: 1.0,
      unit: "ммоль/л",
      criticalHigh: 3.0,
      note: "Основной показатель кетоза. >1.5 ммоль/л - субклинический кетоз",
    },
    bileAcids: {
      min: 0,
      max: 90,
      unit: "мкмоль/л",
      note: "Желчные кислоты у жвачных: норма < 90 мкмоль/л. При жировом гепатозе — повышение в 1,5–2 раза. Высокая индивидуальная вариабельность, пре- и постпрандиальные уровни не имеют значения (в отличие от собак и кошек).",
    },
  },
  horse: {
    AST: {
      min: 150,
      max: 400,
      unit: "Ед/л",
      criticalHigh: 2000,
      note: "Основной печеночный фермент у лошадей. Неспецифичен - повышается при мышечных повреждениях",
    },
    GGT: {
      min: 10,
      max: 50,
      unit: "Ед/л",
      criticalHigh: 500,
      note: "Специфичен для холестаза у лошадей. Более чувствителен, чем ALP",
    },
    SDH: {
      min: 2,
      max: 8,
      unit: "Ед/л",
      criticalHigh: 100,
      note: "Полупериод ~4 часа — фермент лабилен в пробе. Измерять в течение 4 часов после взятия крови. Быстро возвращается к норме после однократного инсульта (~4 дней), поэтому не повышена при хронических заболеваниях.",
    },
    ALP: {
      min: 100,
      max: 400,
      unit: "Ед/л",
      note: "Высокие значения нормальны. Менее специфичен, чем GGT",
    },
    LDH: {
      min: 200,
      max: 600,
      unit: "Ед/л",
      note: "Неспецифичен. Высокие значения нормальны",
    },
    totalBilirubin: {
      min: 0.5,
      max: 2.5,
      unit: "мг/дл",
      criticalHigh: 15,
      note: "Высокие нормальные значения характерны для лошадей. Желтуха при >5 мг/дл",
    },
    directBilirubin: { min: 0, max: 0.5, unit: "мг/дл" },
    totalProtein: { min: 5.5, max: 7.5, unit: "г/дл" },
    albumin: { min: 2.5, max: 3.8, unit: "г/дл", criticalLow: 2.0 },
    globulin: { min: 2.5, max: 4.5, unit: "г/дл" },
    bileAcids: {
      min: 0,
      max: 20,
      unit: "мкмоль/л",
      criticalHigh: 50,
      note: ">30 мкмоль/л указывает на значительное поражение печени",
    },
    ammonia: { min: 0, max: 80, unit: "мкг/дл", criticalHigh: 150 },
    glucose: {
      min: 70,
      max: 120,
      unit: "мг/дл",
      criticalLow: 50,
      note: "Гипогликемия редко, но может быть при тяжелой печеночной недостаточности",
    },
    sorbitolDehydrogenase: {
      min: 0,
      max: 8,
      unit: "Ед/л",
      note: "Полупериод ~4 часа — фермент лабилен в пробе. Измерять в течение 4 часов после взятия крови. Быстро возвращается к норме после однократного инсульта (~4 дней), поэтому не повышена при хронических заболеваниях.",
    },
    glutamateDehydrogenase: {
      min: 0,
      max: 10,
      unit: "Ед/л",
      note: "Специфичен для печени. Используется в комбинации с GGT",
    },
    gammaGlutamylTransferase: {
      min: 10,
      max: 50,
      unit: "Ед/л",
      note: "Дублирует GGT для ясности",
    },
  },
  pig: {
    ALT: {
      min: 30,
      max: 70,
      unit: "Ед/л",
      criticalHigh: 300,
      note: "Умеренно чувствительный показатель повреждения гепатоцитов",
    },
    AST: {
      min: 40,
      max: 100,
      unit: "Ед/л",
      criticalHigh: 500,
      note: "Основной показатель. Повышается при поражении печени и мышц",
    },
    ALP: {
      min: 90,
      max: 300,
      unit: "Ед/л",
      criticalHigh: 1000,
      note: "Высокие значения нормальны, особенно у растущих животных",
    },
    GGT: {
      min: 20,
      max: 60,
      unit: "Ед/л",
      criticalHigh: 200,
      note: "Специфичен для холестаза. Хороший маркер заболеваний желчных путей",
    },
    totalBilirubin: { min: 0.1, max: 0.5, unit: "мг/дл", criticalHigh: 3.0 },
    directBilirubin: { min: 0, max: 0.2, unit: "мг/дл" },
    totalProtein: { min: 5.5, max: 8.0, unit: "г/дл" },
    albumin: { min: 2.5, max: 4.0, unit: "г/дл" },
    globulin: { min: 2.5, max: 4.5, unit: "г/дл" },
    cholesterol: {
      min: 60,
      max: 120,
      unit: "мг/дл",
      criticalHigh: 200,
      note: "Снижение при тяжелой печеночной недостаточности",
    },
    glucose: {
      min: 70,
      max: 110,
      unit: "мг/дл",
      criticalLow: 40,
      note: "Гипогликемия может быть при сепсисе, токсикозах",
    },
    urea: { min: 15, max: 35, unit: "мг/дл" },
    creatinine: { min: 1.0, max: 2.5, unit: "мг/дл" },
    calcium: {
      min: 9.0,
      max: 12.0,
      unit: "мг/дл",
      criticalLow: 7.0,
      note: "Важен при послеродовой гипокальциемии (молочная лихорадка свиноматок)",
    },
    phosphorus: { min: 5.0, max: 9.0, unit: "мг/дл" },
    LDH: {
      min: 300,
      max: 700,
      unit: "Ед/л",
      note: "Высокие значения нормальны. Неспецифичен",
    },
    CPK: {
      min: 100,
      max: 500,
      unit: "Ед/л",
      note: "Для дифференциации с мышечными повреждениями (синдром PSS)",
    },
    selenium: {
      min: 0.08,
      max: 0.3,
      unit: "мкг/мл",
      criticalLow: 0.05,
      note: "Дефицит вызывает гепатоз (болезнь мускульной белости)",
    },
    vitaminE: {
      min: 1.0,
      max: 3.0,
      unit: "мкг/мл",
      criticalLow: 0.5,
      note: "Дефицит с селеном вызывает гепатодистрофию",
    },
  },
};

// ============================================================================
// УТИЛИТЫ ДЛЯ РАБОТЫ С РЕФЕРЕНСНЫМИ ЗНАЧЕНИЯМИ (БИОХИМИЯ)
// ============================================================================

export const ReferenceUtils = {
  getForSpecies(species) {
    return REFERENCE_RANGES[species] || REFERENCE_RANGES.dog;
  },
  hasParameter(species, parameter) {
    return REFERENCE_RANGES[species] && REFERENCE_RANGES[species][parameter];
  },
  getAllSpecies() {
    return Object.keys(REFERENCE_RANGES).map((species) => ({
      id: species,
      name: this.getSpeciesName(species),
      icon: this.getSpeciesIcon(species),
      description: this.getSpeciesDescription(species),
      parametersCount: Object.keys(REFERENCE_RANGES[species] || {}).length,
      category: this.getSpeciesCategory(species),
    }));
  },
  getSpeciesName(speciesId) {
    const names = {
      dog: "Собака",
      cat: "Кошка",
      guineaPig: "Морская свинка",
      rabbit: "Кролик",
      rat: "Крыса",
      chinchilla: "Шиншилла",
      hamster: "Хомяк",
      cattle: "КРС (Корова)",
      sheepGoat: "МРС (Овца/Коза)",
      horse: "Лошадь",
      pig: "Свинья",
    };
    return names[speciesId] || speciesId;
  },
  getSpeciesIcon(speciesId) {
    const icons = {
      dog: "🐕",
      cat: "🐈",
      guineaPig: "🐹",
      rabbit: "🐇",
      rat: "🐀",
      chinchilla: "🐭",
      hamster: "🐹",
      cattle: "🐄",
      sheepGoat: "🐑",
      horse: "🐴",
      pig: "🐷",
    };
    return icons[speciesId] || "🐾";
  },
  getSpeciesDescription(speciesId) {
    const descriptions = {
      dog: "Домашние и служебные собаки всех пород",
      cat: "Домашние кошки, включая породистых",
      guineaPig: "Декоративные морские свинки",
      rabbit: "Декоративные и карликовые кролики",
      rat: "Декоративные (лабораторные) крысы",
      chinchilla: "Домашние шиншиллы",
      hamster: "Сирийские и карликовые хомяки",
      cattle: "Крупный рогатый скот (молочные и мясные породы)",
      sheepGoat: "Овцы и козы (мелкий рогатый скот)",
      horse: "Лошади, пони, спортивные и рабочие лошади",
      pig: "Свиньи (поросята, свиноматки, хряки)",
    };
    return descriptions[speciesId] || "Домашнее животное";
  },
  getSpeciesCategory(speciesId) {
    const categories = {
      dog: "Домашние животные",
      cat: "Домашние животные",
      guineaPig: "Мелкие животные",
      rabbit: "Мелкие животные",
      rat: "Мелкие животные",
      chinchilla: "Мелкие животные",
      hamster: "Мелкие животные",
      cattle: "Сельскохозяйственные",
      sheepGoat: "Сельскохозяйственные",
      horse: "Сельскохозяйственные",
      pig: "Сельскохозяйственные",
    };
    return categories[speciesId] || "Прочие";
  },
  getAllParameters(species) {
    const refs = this.getForSpecies(species);
    return Object.keys(refs).map((key) => ({
      id: key,
      name: this.getParameterName(key),
      unit: refs[key].unit,
      min: refs[key].min,
      max: refs[key].max,
      criticalLow: refs[key].criticalLow,
      criticalHigh: refs[key].criticalHigh,
      note: refs[key].note || "",
      importance: this.getParameterImportance(key, species),
    }));
  },
  getParameterName(paramId) {
    const names = {
      ALT: "АЛТ (Аланинаминотрансфераза)",
      AST: "АСТ (Аспартатаминотрансфераза)",
      ALP: "ЩФ (Щелочная фосфатаза)",
      GGT: "ГГТ (Гамма-глутамилтрансфераза)",
      GLDH: "ГЛДГ (Глутаматдегидрогеназа)",
      SDH: "СДГ (Сорбитолдегидрогеназа)",
      LDH: "ЛДГ (Лактатдегидрогеназа)",
      sorbitolDehydrogenase: "СДГ (Сорбитолдегидрогеназа)",
      glutamateDehydrogenase: "ГлДГ (Глутаматдегидрогеназа)",
      gammaGlutamylTransferase: "ГГТ (Гамма-глутамилтрансфераза)",
      totalBilirubin: "Общий билирубин",
      directBilirubin: "Прямой (конъюгированный) билирубин",
      indirectBilirubin: "Непрямой билирубин",
      totalProtein: "Общий белок",
      albumin: "Альбумин",
      globulin: "Глобулин",
      cholesterol: "Холестерин общий",
      triglycerides: "Триглицериды",
      bileAcids: "Желчные кислоты",
      ammonia: "Аммиак",
      urea: "Мочевина",
      glucose: "Глюкоза",
      calcium: "Кальций общий",
      phosphorus: "Фосфор неорганический",
      phosphate: "Фосфат",
      magnesium: "Магний",
      copper: "Медь",
      selenium: "Селен",
      betaHydroxybutyrate: "Бета-гидроксибутират",
      NEFA: "НЭЖК (Неэстерифицированные жирные кислоты)",
      vitaminC: "Витамин C",
      vitaminE: "Витамин E",
      CPK: "КФК (Креатинфосфокиназа)",
      creatinine: "Креатинин",
      totalCalcium: "Кальций общий",
    };
    return names[paramId] || paramId;
  },
  getParameterImportance(paramId, species) {
    const commonHigh = ["AST", "GGT", "totalBilirubin"];
    const speciesHigh = {
      dog: ["ALT", "ALP", "bileAcids", "ammonia"],
      cat: ["ALT", "ALP", "triglycerides"],
      horse: ["SDH", "GGT", "bileAcids", "sorbitolDehydrogenase"],
      cattle: ["GLDH", "GGT", "betaHydroxybutyrate", "NEFA"],
      pig: ["AST", "GGT", "selenium", "vitaminE"],
      sheepGoat: ["AST", "GGT", "copper"],
      rabbit: ["AST"],
      guineaPig: ["ALT", "vitaminC"],
      rat: ["AST"],
      chinchilla: ["AST"],
      hamster: ["AST", "glucose"],
    };
    if (
      commonHigh.includes(paramId) ||
      (speciesHigh[species] && speciesHigh[species].includes(paramId))
    )
      return "high";
    const medium = [
      "ALT",
      "ALP",
      "totalProtein",
      "albumin",
      "cholesterol",
      "glucose",
      "urea",
    ];
    return medium.includes(paramId) ? "medium" : "low";
  },
  checkValue(species, parameter, value) {
    const ref = this.getForSpecies(species)[parameter];
    if (!ref)
      return { valid: false, status: "error", message: "Параметр не найден" };
    if (typeof value !== "number" || isNaN(value))
      return {
        valid: false,
        status: "error",
        message: "Некорректное значение",
      };
    if (ref.criticalLow !== undefined && value < ref.criticalLow)
      return {
        valid: false,
        status: "critical-low",
        deviation: (
          ((ref.criticalLow - value) / ref.criticalLow) *
          100
        ).toFixed(1),
        message: "КРИТИЧЕСКИ НИЗКОЕ!",
      };
    if (ref.criticalHigh !== undefined && value > ref.criticalHigh)
      return {
        valid: false,
        status: "critical-high",
        deviation: (
          ((value - ref.criticalHigh) / ref.criticalHigh) *
          100
        ).toFixed(1),
        message: "КРИТИЧЕСКИ ВЫСОКОЕ!",
      };
    if (value < ref.min)
      return {
        valid: false,
        status: "low",
        deviation: (((ref.min - value) / ref.min) * 100).toFixed(1),
        message: `Ниже нормы на ${(((ref.min - value) / ref.min) * 100).toFixed(1)}%`,
      };
    if (value > ref.max)
      return {
        valid: false,
        status: "high",
        deviation: (((value - ref.max) / ref.max) * 100).toFixed(1),
        message: `Выше нормы на ${(((value - ref.max) / ref.max) * 100).toFixed(1)}%`,
      };
    return {
      valid: true,
      status: "normal",
      deviation: 0,
      message: "В пределах нормы",
    };
  },
  getInterpretationTips(species, parameter, status, value) {
    return "Интерпретируйте в комплексе с другими показателями.";
  },
  getEssentialParameters(species) {
    const essentialMap = {
      dog: [
        "ALT",
        "AST",
        "ALP",
        "GGT",
        "totalBilirubin",
        "bileAcids",
        "ammonia",
        "totalProtein",
        "albumin",
      ],
      cat: [
        "ALT",
        "AST",
        "ALP",
        "GGT",
        "totalBilirubin",
        "cholesterol",
        "triglycerides",
        "totalProtein",
      ],
      horse: [
        "AST",
        "GGT",
        "SDH",
        "totalBilirubin",
        "bileAcids",
        "totalProtein",
        "albumin",
      ],
      cattle: [
        "AST",
        "GGT",
        "GLDH",
        "totalBilirubin",
        "betaHydroxybutyrate",
        "NEFA",
        "calcium",
      ],
      pig: [
        "AST",
        "ALT",
        "GGT",
        "totalBilirubin",
        "selenium",
        "vitaminE",
        "calcium",
      ],
      sheepGoat: ["AST", "GGT", "GLDH", "totalBilirubin", "copper", "calcium"],
      rabbit: ["AST", "ALT", "totalBilirubin", "glucose", "calcium"],
      guineaPig: ["ALT", "AST", "totalBilirubin", "vitaminC", "calcium"],
      rat: ["AST", "ALT", "totalBilirubin", "totalProtein"],
      chinchilla: ["AST", "ALT", "totalBilirubin", "glucose"],
      hamster: ["AST", "ALT", "glucose", "cholesterol"],
    };
    const ids = essentialMap[species] || [
      "AST",
      "ALT",
      "ALP",
      "totalBilirubin",
    ];
    const all = this.getAllParameters(species);
    return all.filter((p) => ids.includes(p.id));
  },
  calculateRatios(values, species) {
    return {};
  },
  interpretDeRitis(ratio, species) {
    return ratio < 1 ? "Преобладание цитолиза" : ratio > 2 ? "Фиброз" : "Норма";
  },
  interpretAlpGgt(ratio, species) {
    return ratio < 5
      ? "Печеночный генез"
      : ratio > 20
        ? "Костный генез"
        : "Смешанный";
  },
  interpretBilirubinFraction(percentage) {
    return percentage < 20
      ? "Гемолиз"
      : percentage > 50
        ? "Холестаз"
        : "Смешанная";
  },
  interpretAlbuminGlobulin(ratio) {
    return ratio < 0.8
      ? "Гиперальбумин/гиперглобулин"
      : ratio > 2
        ? "Гипоальбумин/гипоглобулин"
        : "Норма";
  },
};

// ============================================================================
// ОБЩИЙ АНАЛИЗ КРОВИ – РЕФЕРЕНСНЫЕ ЗНАЧЕНИЯ
// ============================================================================

export const CBC_REFERENCE_RANGES = {
  dog: {
    RBC: {
      min: 5.5,
      max: 8.5,
      unit: "×10¹²/л",
      criticalLow: 2.5,
      criticalHigh: 12.0,
    },
    HGB: {
      min: 120,
      max: 180,
      unit: "г/л",
      criticalLow: 60,
      criticalHigh: 250,
    },
    HCT: {
      min: 0.37,
      max: 0.55,
      unit: "л/л",
      criticalLow: 0.2,
      criticalHigh: 0.7,
    },
    MCV: { min: 60, max: 77, unit: "фл" },
    MCH: { min: 19, max: 28, unit: "пг" },
    MCHC: { min: 320, max: 360, unit: "г/л" },
    PLT: {
      min: 150,
      max: 500,
      unit: "×10⁹/л",
      criticalLow: 30,
      criticalHigh: 800,
    },
    WBC: {
      min: 6,
      max: 17,
      unit: "×10⁹/л",
      criticalLow: 1.5,
      criticalHigh: 50,
    },
    NEUT: { min: 3.0, max: 11.5, unit: "×10⁹/л" },
    LYMPH: { min: 1.0, max: 4.8, unit: "×10⁹/л" },
    MONO: { min: 0.1, max: 1.4, unit: "×10⁹/л" },
    EO: { min: 0.1, max: 1.2, unit: "×10⁹/л" },
    BASO: { min: 0, max: 0.1, unit: "×10⁹/л" },
  },
  cat: {
    RBC: { min: 5.0, max: 10.0, unit: "×10¹²/л", criticalLow: 3.0 },
    HGB: { min: 80, max: 150, unit: "г/л", criticalLow: 50 },
    HCT: { min: 0.24, max: 0.45, unit: "л/л", criticalLow: 0.15 },
    MCV: { min: 39, max: 55, unit: "фл" },
    MCH: { min: 13, max: 17, unit: "пг" },
    MCHC: { min: 300, max: 360, unit: "г/л" },
    PLT: { min: 150, max: 500, unit: "×10⁹/л", criticalLow: 30 },
    WBC: {
      min: 5.5,
      max: 19.5,
      unit: "×10⁹/л",
      criticalLow: 2.0,
      criticalHigh: 40,
    },
    NEUT: { min: 2.5, max: 12.5, unit: "×10⁹/л" },
    LYMPH: { min: 1.5, max: 7.0, unit: "×10⁹/л" },
    MONO: { min: 0.0, max: 0.8, unit: "×10⁹/л" },
    EO: { min: 0.0, max: 1.5, unit: "×10⁹/л" },
    BASO: { min: 0, max: 0.1, unit: "×10⁹/л" },
  },
  guineaPig: {
    RBC: {
      min: 4.5,
      max: 7.5,
      unit: "×10¹²/л",
      criticalLow: 3.0,
      criticalHigh: 9.0,
    },
    HGB: {
      min: 110,
      max: 165,
      unit: "г/л",
      criticalLow: 80,
      criticalHigh: 200,
    },
    HCT: {
      min: 0.37,
      max: 0.49,
      unit: "л/л",
      criticalLow: 0.25,
      criticalHigh: 0.6,
    },
    MCV: { min: 70, max: 90, unit: "фл" },
    MCH: { min: 20, max: 28, unit: "пг" },
    MCHC: { min: 300, max: 340, unit: "г/л" },
    PLT: { min: 250, max: 850, unit: "×10⁹/л", criticalLow: 100 },
    WBC: {
      min: 7.0,
      max: 18.0,
      unit: "×10⁹/л",
      criticalLow: 3.0,
      criticalHigh: 30.0,
    },
    NEUT: { min: 2.0, max: 6.0, unit: "×10⁹/л" },
    LYMPH: { min: 2.0, max: 8.0, unit: "×10⁹/л" },
    MONO: { min: 0.0, max: 0.5, unit: "×10⁹/л" },
    EO: { min: 0.0, max: 1.0, unit: "×10⁹/л" },
    BASO: { min: 0.0, max: 0.1, unit: "×10⁹/л" },
  },
  rabbit: {
    RBC: { min: 4.0, max: 7.5, unit: "×10¹²/л", criticalLow: 3.0 },
    HGB: { min: 100, max: 170, unit: "г/л", criticalLow: 80 },
    HCT: { min: 0.3, max: 0.5, unit: "л/л", criticalLow: 0.2 },
    MCV: { min: 55, max: 70, unit: "фл" },
    MCH: { min: 18, max: 24, unit: "пг" },
    MCHC: { min: 310, max: 360, unit: "г/л" },
    PLT: { min: 200, max: 1000, unit: "×10⁹/л", criticalLow: 100 },
    WBC: {
      min: 5.0,
      max: 12.0,
      unit: "×10⁹/л",
      criticalLow: 3.0,
      criticalHigh: 20.0,
    },
    NEUT: { min: 1.5, max: 5.0, unit: "×10⁹/л" },
    LYMPH: { min: 2.0, max: 8.0, unit: "×10⁹/л" },
    MONO: { min: 0.0, max: 0.5, unit: "×10⁹/л" },
    EO: { min: 0.0, max: 1.0, unit: "×10⁹/л" },
    BASO: { min: 0.0, max: 0.1, unit: "×10⁹/л" },
  },
  rat: {
    RBC: { min: 6.0, max: 9.5, unit: "×10¹²/л", criticalLow: 4.0 },
    HGB: { min: 120, max: 170, unit: "г/л", criticalLow: 90 },
    HCT: { min: 0.4, max: 0.55, unit: "л/л", criticalLow: 0.3 },
    MCV: { min: 50, max: 65, unit: "фл" },
    MCH: { min: 17, max: 22, unit: "пг" },
    MCHC: { min: 320, max: 360, unit: "г/л" },
    PLT: { min: 500, max: 1300, unit: "×10⁹/л", criticalLow: 200 },
    WBC: {
      min: 6.0,
      max: 17.0,
      unit: "×10⁹/л",
      criticalLow: 3.0,
      criticalHigh: 25.0,
    },
    NEUT: { min: 1.5, max: 5.0, unit: "×10⁹/л" },
    LYMPH: { min: 3.0, max: 10.0, unit: "×10⁹/л" },
    MONO: { min: 0.0, max: 0.5, unit: "×10⁹/л" },
    EO: { min: 0.0, max: 1.0, unit: "×10⁹/л" },
    BASO: { min: 0.0, max: 0.1, unit: "×10⁹/л" },
  },
  chinchilla: {
    RBC: { min: 5.0, max: 8.0, unit: "×10¹²/л", criticalLow: 3.5 },
    HGB: { min: 100, max: 150, unit: "г/л", criticalLow: 80 },
    HCT: { min: 0.3, max: 0.45, unit: "л/л", criticalLow: 0.22 },
    MCV: { min: 55, max: 70, unit: "фл" },
    MCH: { min: 18, max: 24, unit: "пг" },
    MCHC: { min: 310, max: 350, unit: "г/л" },
    PLT: { min: 300, max: 800, unit: "×10⁹/л", criticalLow: 150 },
    WBC: {
      min: 8.0,
      max: 15.0,
      unit: "×10⁹/л",
      criticalLow: 4.0,
      criticalHigh: 22.0,
    },
    NEUT: { min: 2.0, max: 5.0, unit: "×10⁹/л" },
    LYMPH: { min: 2.0, max: 8.0, unit: "×10⁹/л" },
    MONO: { min: 0.0, max: 0.5, unit: "×10⁹/л" },
    EO: { min: 0.0, max: 1.0, unit: "×10⁹/л" },
    BASO: { min: 0.0, max: 0.1, unit: "×10⁹/л" },
  },
  hamster: {
    RBC: { min: 5.0, max: 9.0, unit: "×10¹²/л", criticalLow: 3.5 },
    HGB: { min: 120, max: 170, unit: "г/л", criticalLow: 90 },
    HCT: { min: 0.35, max: 0.55, unit: "л/л", criticalLow: 0.25 },
    MCV: { min: 60, max: 75, unit: "фл" },
    MCH: { min: 19, max: 25, unit: "пг" },
    MCHC: { min: 310, max: 360, unit: "г/л" },
    PLT: { min: 200, max: 800, unit: "×10⁹/л", criticalLow: 100 },
    WBC: {
      min: 5.0,
      max: 15.0,
      unit: "×10⁹/л",
      criticalLow: 3.0,
      criticalHigh: 20.0,
    },
    NEUT: { min: 1.5, max: 5.0, unit: "×10⁹/л" },
    LYMPH: { min: 2.0, max: 8.0, unit: "×10⁹/л" },
    MONO: { min: 0.0, max: 0.5, unit: "×10⁹/л" },
    EO: { min: 0.0, max: 1.0, unit: "×10⁹/л" },
    BASO: { min: 0.0, max: 0.1, unit: "×10⁹/л" },
  },
  cattle: {
    RBC: { min: 5.0, max: 10.0, unit: "×10¹²/л", criticalLow: 3.0 },
    HGB: { min: 80, max: 150, unit: "г/л", criticalLow: 60 },
    HCT: { min: 0.24, max: 0.46, unit: "л/л", criticalLow: 0.18 },
    MCV: { min: 40, max: 60, unit: "фл" },
    MCH: { min: 12, max: 18, unit: "пг" },
    MCHC: { min: 300, max: 340, unit: "г/л" },
    PLT: { min: 100, max: 800, unit: "×10⁹/л", criticalLow: 50 },
    WBC: {
      min: 4.0,
      max: 12.0,
      unit: "×10⁹/л",
      criticalLow: 2.0,
      criticalHigh: 18.0,
    },
    NEUT: { min: 1.0, max: 4.5, unit: "×10⁹/л" },
    LYMPH: { min: 2.0, max: 6.0, unit: "×10⁹/л" },
    MONO: { min: 0.0, max: 0.8, unit: "×10⁹/л" },
    EO: { min: 0.0, max: 1.5, unit: "×10⁹/л" },
    BASO: { min: 0.0, max: 0.2, unit: "×10⁹/л" },
  },
  sheepGoat: {
    RBC: { min: 8.0, max: 15.0, unit: "×10¹²/л", criticalLow: 5.0 },
    HGB: { min: 80, max: 140, unit: "г/л", criticalLow: 60 },
    HCT: { min: 0.27, max: 0.45, unit: "л/л", criticalLow: 0.2 },
    MCV: { min: 28, max: 40, unit: "фл" },
    MCH: { min: 8, max: 12, unit: "пг" },
    MCHC: { min: 300, max: 340, unit: "г/л" },
    PLT: { min: 200, max: 800, unit: "×10⁹/л", criticalLow: 100 },
    WBC: {
      min: 4.0,
      max: 12.0,
      unit: "×10⁹/л",
      criticalLow: 2.0,
      criticalHigh: 18.0,
    },
    NEUT: { min: 1.0, max: 4.0, unit: "×10⁹/л" },
    LYMPH: { min: 2.0, max: 7.0, unit: "×10⁹/л" },
    MONO: { min: 0.0, max: 0.6, unit: "×10⁹/л" },
    EO: { min: 0.0, max: 1.0, unit: "×10⁹/л" },
    BASO: { min: 0.0, max: 0.1, unit: "×10⁹/л" },
  },
  horse: {
    RBC: { min: 6.5, max: 12.5, unit: "×10¹²/л" },
    HGB: { min: 100, max: 170, unit: "г/л" },
    HCT: { min: 0.3, max: 0.5, unit: "л/л" },
    MCV: { min: 37, max: 58, unit: "фл" },
    MCH: { min: 12, max: 18, unit: "пг" },
    MCHC: { min: 310, max: 360, unit: "г/л" },
    PLT: { min: 100, max: 400, unit: "×10⁹/л" },
    WBC: { min: 5.0, max: 12.0, unit: "×10⁹/л" },
    NEUT: {
      min: 2.5,
      max: 7.5,
      unit: "×10⁹/л",
      criticalLow: 1.0,
      criticalHigh: 15.0,
    },
    LYMPH: { min: 1.5, max: 5.5, unit: "×10⁹/л" },
    MONO: { min: 0.1, max: 0.8, unit: "×10⁹/л" },
    EO: { min: 0.0, max: 0.5, unit: "×10⁹/л" },
    BASO: { min: 0.0, max: 0.2, unit: "×10⁹/л" },
  },
  pig: {
    RBC: { min: 5.0, max: 8.0, unit: "×10¹²/л", criticalLow: 3.0 },
    HGB: { min: 100, max: 140, unit: "г/л", criticalLow: 70 },
    HCT: { min: 0.3, max: 0.45, unit: "л/л", criticalLow: 0.22 },
    MCV: { min: 50, max: 68, unit: "фл" },
    MCH: { min: 16, max: 22, unit: "пг" },
    MCHC: { min: 300, max: 340, unit: "г/л" },
    PLT: { min: 200, max: 800, unit: "×10⁹/л", criticalLow: 100 },
    WBC: {
      min: 11.0,
      max: 22.0,
      unit: "×10⁹/л",
      criticalLow: 5.0,
      criticalHigh: 30.0,
    },
    NEUT: { min: 3.0, max: 8.0, unit: "×10⁹/л" },
    LYMPH: { min: 4.0, max: 10.0, unit: "×10⁹/л" },
    MONO: { min: 0.0, max: 1.0, unit: "×10⁹/л" },
    EO: { min: 0.0, max: 2.0, unit: "×10⁹/л" },
    BASO: { min: 0.0, max: 0.2, unit: "×10⁹/л" },
  },
};

export const CbcUtils = {
  getForSpecies(species) {
    return CBC_REFERENCE_RANGES[species] || CBC_REFERENCE_RANGES.dog;
  },
  getAllParameters(species) {
    const refs = this.getForSpecies(species);
    return Object.keys(refs).map((key) => ({
      id: key,
      name: this.getParameterName(key),
      unit: refs[key].unit,
      min: refs[key].min,
      max: refs[key].max,
      criticalLow: refs[key].criticalLow,
      criticalHigh: refs[key].criticalHigh,
      note: refs[key].note || "",
    }));
  },
  getParameterName(paramId) {
    const names = {
      RBC: "Эритроциты (RBC)",
      HGB: "Гемоглобин (HGB)",
      HCT: "Гематокрит (HCT)",
      MCV: "Средний объем эритроцита (MCV)",
      MCH: "Среднее содержание Hb (MCH)",
      MCHC: "Средняя конц. Hb (MCHC)",
      PLT: "Тромбоциты (PLT)",
      WBC: "Лейкоциты (WBC)",
      NEUT: "Нейтрофилы",
      LYMPH: "Лимфоциты",
      MONO: "Моноциты",
      EO: "Эозинофилы",
      BASO: "Базофилы",
    };
    return names[paramId] || paramId;
  },
  checkValue(species, parameter, value) {
    const ref = this.getForSpecies(species)[parameter];
    if (!ref)
      return { valid: false, status: "error", message: "Неизвестный параметр" };
    if (typeof value !== "number")
      return {
        valid: false,
        status: "error",
        message: "Некорректное значение",
      };
    if (ref.criticalLow !== undefined && value < ref.criticalLow)
      return {
        valid: false,
        status: "critical-low",
        deviation: (
          ((ref.criticalLow - value) / ref.criticalLow) *
          100
        ).toFixed(1),
        message: "КРИТИЧЕСКИ НИЗКОЕ!",
      };
    if (ref.criticalHigh !== undefined && value > ref.criticalHigh)
      return {
        valid: false,
        status: "critical-high",
        deviation: (
          ((value - ref.criticalHigh) / ref.criticalHigh) *
          100
        ).toFixed(1),
        message: "КРИТИЧЕСКИ ВЫСОКОЕ!",
      };
    if (value < ref.min)
      return {
        valid: false,
        status: "low",
        deviation: (((ref.min - value) / ref.min) * 100).toFixed(1),
        message: `Понижено на ${(((ref.min - value) / ref.min) * 100).toFixed(1)}%`,
      };
    if (value > ref.max)
      return {
        valid: false,
        status: "high",
        deviation: (((value - ref.max) / ref.max) * 100).toFixed(1),
        message: `Повышено на ${(((value - ref.max) / ref.max) * 100).toFixed(1)}%`,
      };
    return { valid: true, status: "normal", deviation: 0, message: "В норме" };
  },
  interpretCBC(deviations) {
    const summary = [];

    // 1. Критические отклонения
    if (deviations.critical && deviations.critical.length) {
      summary.push("⚠️ Критические отклонения, требуется неотложное внимание");
      const critNames = deviations.critical
        .map((c) => this.getParameterName(c.parameter))
        .join(", ");
      summary.push(`Критические: ${critNames}`);
    }

    // 2. Специфические синдромы
    const lowRBC = deviations.decreased?.some((d) => d.parameter === "RBC");
    const lowHGB = deviations.decreased?.some((d) => d.parameter === "HGB");
    if (lowRBC && lowHGB)
      summary.push("🩸 Анемия (снижение эритроцитов и гемоглобина)");

    if (deviations.elevated?.some((d) => d.parameter === "WBC"))
      summary.push("🦠 Лейкоцитоз – возможен воспалительный процесс");
    if (deviations.decreased?.some((d) => d.parameter === "WBC"))
      summary.push("🦠 Лейкопения – вирусная инфекция или иммуносупрессия");
    if (deviations.decreased?.some((d) => d.parameter === "PLT"))
      summary.push("🩸 Тромбоцитопения – риск кровотечения");
    if (deviations.elevated?.some((d) => d.parameter === "NEUT"))
      summary.push("🦠 Нейтрофилия – бактериальная инфекция, стресс");
    if (deviations.elevated?.some((d) => d.parameter === "LYMPH"))
      summary.push("🦠 Лимфоцитоз – вирусная инфекция или лимфопролиферация");
    if (deviations.elevated?.some((d) => d.parameter === "EO"))
      summary.push("🐛 Эозинофилия – паразитозы, аллергия");

    // 3. Общие повышенные/пониженные (исключаем уже учтённые)
    const alreadyHandledElevated = ["WBC", "NEUT", "LYMPH", "EO"];
    const alreadyHandledDecreased = ["RBC", "HGB", "WBC", "PLT"];

    const otherElevated = (deviations.elevated || []).filter(
      (d) => !alreadyHandledElevated.includes(d.parameter),
    );
    const otherDecreased = (deviations.decreased || []).filter(
      (d) => !alreadyHandledDecreased.includes(d.parameter),
    );

    if (otherElevated.length) {
      const names = otherElevated
        .map((d) => `${this.getParameterName(d.parameter)} (+${d.deviation}%)`)
        .join(", ");
      summary.push(`📈 Повышены: ${names}`);
    }
    if (otherDecreased.length) {
      const names = otherDecreased
        .map((d) => `${this.getParameterName(d.parameter)} (${d.deviation}%)`)
        .join(", ");
      summary.push(`📉 Понижены: ${names}`);
    }

    // 4. Если ничего не найдено
    if (summary.length === 0) {
      summary.push("✅ Отклонений по ОАК не выявлено");
    }

    return summary;
  },
  interpretCbcFull(deviations, species) {
    const baseInterpretation = this.interpretCBC(deviations);
    const diseases = getCbcDiseases(deviations, species);
    const recommendations = new Set();
    for (const d of diseases) {
      if (d.recommendation) recommendations.add(d.recommendation);
      if (d.additionalTests)
        d.additionalTests.forEach((t) => recommendations.add(t));
    }
    if (
      recommendations.size === 0 &&
      baseInterpretation.length === 1 &&
      baseInterpretation[0].includes("не выявлено")
    ) {
      recommendations.add("Повторить анализ через 6 месяцев для контроля");
    }
    if (deviations.critical?.length) {
      recommendations.add(
        "НЕОТЛОЖНАЯ ГОСПИТАЛИЗАЦИЯ И КОМПЛЕКСНАЯ ДИАГНОСТИКА!",
      );
    }
    return {
      interpretation: baseInterpretation,
      diseases: diseases,
      recommendations: Array.from(recommendations),
    };
  },
};

export default {
  REFERENCE_RANGES,
  ReferenceUtils,
  CBC_REFERENCE_RANGES,
  CbcUtils,
};
