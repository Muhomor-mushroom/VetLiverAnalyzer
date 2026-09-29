// src/utils/diseaseMapping.js

/**
 * Карта возможных заболеваний для каждого синдрома и вида животного
 * @typedef {Object} Disease
 * @property {string} name - название заболевания
 * @property {string} etiology - этиология (паразитарная, вирусная, бактериальная, токсическая, метаболическая, неопластическая, врожденная, медикаментозная, идиопатическая)
 * @property {string} type - краткий тип (для группировки)
 * @property {number} [probability] - примерная вероятность (0-100) – опционально
 */

export const DISEASE_MAPPING = {
  // ----- ХОЛЕСТАЗ -----
  cholestasis: {
    // Общие для всех видов
    common: [
      { name: "Желчнокаменная болезнь (холелитиаз)", etiology: "механическая", type: "механическая" },
      { name: "Холангит / холангиогепатит", etiology: "бактериальная", type: "бактериальная" },
      { name: "Новообразования желчных путей (аденома, карцинома)", etiology: "неопластическая", type: "неопластическая" },
      { name: "Панкреатит (компрессия общего желчного протока)", etiology: "воспалительная", type: "воспалительная" },
      { name: "Стеноз или атрезия желчных протоков", etiology: "врожденная", type: "врожденная" }
    ],
    // Видоспецифичные
    dog: [
      { name: "Стероид-индуцированная гепатопатия", etiology: "медикаментозная", type: "медикаментозная" },
      { name: "Портосистемный шунт (функциональный холестаз)", etiology: "врожденная", type: "врожденная" },
      { name: "Мукоцеле желчного пузыря", etiology: "идиопатическая", type: "идиопатическая" }
    ],
    cat: [
      { name: "Печеночный липидоз", etiology: "метаболическая", type: "метаболическая" },
      { name: "Триадит (панкреатит + холангит + энтерит)", etiology: "воспалительная", type: "воспалительная" },
      { name: "Холангит нейтрофильный / лимфоцитарный", etiology: "бактериальная", type: "бактериальная" }
    ],
    cattle: [
      { name: "Фасциолез (Fasciola hepatica)", etiology: "паразитарная", type: "паразитарная" },
      { name: "Дикроцелиоз (Dicrocoelium lanceatum)", etiology: "паразитарная", type: "паразитарная" },
      { name: "Паратуберкулез (болезнь Йоне)", etiology: "бактериальная", type: "бактериальная" }
    ],
    horse: [
      { name: "Холангит лошадей", etiology: "бактериальная", type: "бактериальная" },
      { name: "Паразитарный холангит (личинки Strongylus, Parascaris)", etiology: "паразитарная", type: "паразитарная" },
      { name: "Хроническая гранулематозная болезнь", etiology: "идиопатическая", type: "идиопатическая" }
    ],
    pig: [
      { name: "Афлатоксикоз", etiology: "токсическая", type: "токсическая" },
      { name: "Цирковирусная инфекция (PCV-2)", etiology: "вирусная", type: "вирусная" }
    ],
    sheepGoat: [
      { name: "Фасциолез", etiology: "паразитарная", type: "паразитарная" },
      { name: "Токсикоз меди", etiology: "токсическая", type: "токсическая" }
    ]
  },

  // ----- ГЕПАТОЦЕЛЛЮЛЯРНОЕ ПОВРЕЖДЕНИЕ (цитолиз) -----
  hepatocellular: {
    common: [
      { name: "Острый вирусный гепатит", etiology: "вирусная", type: "вирусная" },
      { name: "Токсический гепатит (лекарства, яды, микотоксины)", etiology: "токсическая", type: "токсическая" },
      { name: "Ишемия печени (шок, гиповолемия)", etiology: "сосудистая", type: "сосудистая" },
      { name: "Травма печени (разрыв, ушиб)", etiology: "травматическая", type: "травматическая" }
    ],
    dog: [
      { name: "Инфекционный гепатит собак (аденовирус 1 типа)", etiology: "вирусная", type: "вирусная" },
      { name: "Медь-ассоциированный гепатит (породы: бедлингтон-терьер и др.)", etiology: "метаболическая", type: "метаболическая" },
      { name: "Лептоспироз (Leptospira spp.)", etiology: "бактериальная", type: "бактериальная" },
      { name: "Хронический гепатит собак", etiology: "иммунная", type: "иммунная" }
    ],
    cat: [
      { name: "Вирусный перитонит кошек (FIP)", etiology: "вирусная", type: "вирусная" },
      { name: "Токсоплазмоз (Toxoplasma gondii)", etiology: "паразитарная", type: "паразитарная" },
      { name: "Гепатопатия при гипертиреозе", etiology: "эндокринная", type: "эндокринная" }
    ],
    horse: [
      { name: "Токсический гепатит (пирролизидиновые алкалоиды, люпин)", etiology: "токсическая", type: "токсическая" },
      { name: "Гепатит лошадей (Theiler's disease – сывороточный гепатит)", etiology: "иммунная", type: "иммунная" },
      { name: "Лептоспироз", etiology: "бактериальная", type: "бактериальная" }
    ],
    cattle: [
      { name: "Бациллярный гемоглобинурий (Clostridium haemolyticum)", etiology: "бактериальная", type: "бактериальная" },
      { name: "Кетоз / жировая дистрофия печени", etiology: "метаболическая", type: "метаболическая" },
      { name: "Отравление папоротником орляком (Pteridium aquilinum)", etiology: "токсическая", type: "токсическая" }
    ],
    pig: [
      { name: "Болезнь мускульной белости (дефицит селена/витамина E)", etiology: "метаболическая", type: "метаболическая" },
      { name: "Рожа свиней (Erysipelothrix rhusiopathiae)", etiology: "бактериальная", type: "бактериальная" }
    ],
    sheepGoat: [
      { name: "Беломышечная болезнь (дефицит селена/витамина E)", etiology: "метаболическая", type: "метаболическая" },
      { name: "Токсикоз меди (хронический гепатит)", etiology: "токсическая", type: "токсическая" }
    ]
  },

  // ----- НАРУШЕНИЕ СИНТЕТИЧЕСКОЙ ФУНКЦИИ -----
  syntheticFailure: {
    common: [
      { name: "Цирроз печени (конечная стадия)", etiology: "дегенеративная", type: "дегенеративная" },
      { name: "Печеночная недостаточность", etiology: "функциональная", type: "функциональная" }
    ],
    dog: [
      { name: "Портосистемный шунт (синтетическая недостаточность)", etiology: "врожденная", type: "врожденная" }
    ],
    cat: [
      { name: "Печеночный липидоз (терминальная стадия)", etiology: "метаболическая", type: "метаболическая" }
    ]
  },

  // ----- ГЕМОЛИТИЧЕСКАЯ ЖЕЛТУХА -----
  hemolytic: {
    common: [
      { name: "Гемолитическая анемия (аутоиммунная)", etiology: "иммунная", type: "иммунная" },
      { name: "Бабезиоз (пироплазмоз)", etiology: "паразитарная", type: "паразитарная" },
      { name: "Отравление гемолитическими ядами (лук, парацетамол, медь)", etiology: "токсическая", type: "токсическая" },
      { name: "Гипоспления", etiology: "функциональная", type: "функциональная" }
    ],
    dog: [
      { name: "Гемобартонеллез (Mycoplasma haemocanis)", etiology: "паразитарная", type: "паразитарная" }
    ],
    cat: [
      { name: "Гемобартонеллез (Mycoplasma haemofelis)", etiology: "паразитарная", type: "паразитарная" }
    ],
    cattle: [
      { name: "Анаплазмоз (Anaplasma marginale)", etiology: "паразитарная", type: "паразитарная" }
    ],
    horse: [
      { name: "Инфекционная анемия лошадей (EIA)", etiology: "вирусная", type: "вирусная" }
    ]
  },

  // ----- ГЕПАТОЭНЦЕФАЛОПАТИЯ -----
  hepaticEncephalopathy: {
    common: [
      { name: "Портосистемный шунт (врожденный/приобретенный)", etiology: "сосудистая", type: "сосудистая" },
      { name: "Цирроз печени с портальной гипертензией", etiology: "дегенеративная", type: "дегенеративная" }
    ],
    dog: [
      { name: "Микрососудистая дисплазия печени", etiology: "врожденная", type: "врожденная" }
    ]
  },

  // ----- ЛИПИДОЗ (для кошек) -----
  lipidosis: {
    cat: [
      { name: "Идиопатический печеночный липидоз кошек", etiology: "метаболическая", type: "метаболическая" },
      { name: "Вторичный липидоз при сахарном диабете", etiology: "эндокринная", type: "эндокринная" }
    ]
  },

  // ----- КЕТОЗ (для жвачных) -----
  ketosis: {
    cattle: [
      { name: "Первичный кетоз (алиментарный)", etiology: "метаболическая", type: "метаболическая" },
      { name: "Вторичный кетоз (при ацидозе, родильном парезе)", etiology: "метаболическая", type: "метаболическая" }
    ],
    sheepGoat: [
      { name: "Токсемия беременных (кетоз овец)", etiology: "метаболическая", type: "метаболическая" }
    ]
  },

  // ----- ТОКСИКОЗ МЕДИ (для овец) -----
  copperToxicosis: {
    sheepGoat: [
      { name: "Хронический токсикоз меди (энзоотическая желтуха)", etiology: "токсическая", type: "токсическая" }
    ]
  },

  // ----- СПЕЦИФИЧЕСКИЕ КОМБИНАЦИИ (правила на основе точных показателей) -----
  specificRules: [
    {
      // Фасциолез у КРС: повышение ГГТ и ГЛДГ
      condition: (values, species, deviations) =>
        species === 'cattle' &&
        (values.GGT > 150 || values.GGT > 100) &&
        (values.GLDH > 50 || deviations.elevated.some(d => d.parameter === 'GGT')),
      diseases: [
        { name: "Фасциолез (Fasciola hepatica)", etiology: "паразитарная", type: "паразитарная" }
      ]
    },
    {
      // Лептоспироз у собак и лошадей: повышение АЛТ, АСТ, билирубина, возможно азотемия
      condition: (values, species, deviations) =>
        (species === 'dog' || species === 'horse') &&
        deviations.elevated.some(d => d.parameter === 'ALT' && d.deviation > 50) &&
        deviations.elevated.some(d => d.parameter === 'AST') &&
        (deviations.elevated.some(d => d.parameter === 'totalBilirubin') || values.totalBilirubin > 1.5),
      diseases: [
        { name: "Лептоспироз (Leptospira interrogans)", etiology: "бактериальная", type: "бактериальная" }
      ]
    },
    {
      // Медь-ассоциированный гепатит у собак (породы предрасположены)
      condition: (values, species, deviations) =>
        species === 'dog' &&
        deviations.elevated.some(d => d.parameter === 'ALT' && d.deviation > 100) &&
        deviations.elevated.some(d => d.parameter === 'ALP'),
      diseases: [
        { name: "Медь-ассоциированный гепатит (породы: бедлингтон-терьер, вест-хайленд-уайт-терьер и др.)", etiology: "метаболическая", type: "метаболическая" }
      ]
    },
    {
      // Афлатоксикоз у свиней: повышение АСТ, ГГТ
      condition: (values, species, deviations) =>
        species === 'pig' &&
        deviations.elevated.some(d => d.parameter === 'AST') &&
        deviations.elevated.some(d => d.parameter === 'GGT'),
      diseases: [
        { name: "Афлатоксикоз (микотоксины Aspergillus)", etiology: "токсическая", type: "токсическая" }
      ]
    },
    {
      // Токсикоз меди у овец: повышение АСТ, ГГТ, билирубина
      condition: (values, species, deviations) =>
        species === 'sheepGoat' &&
        (deviations.elevated.some(d => d.parameter === 'AST') && deviations.elevated.some(d => d.parameter === 'GGT')),
      diseases: [
        { name: "Токсикоз меди", etiology: "токсическая", type: "токсическая" }
      ]
    }
  ]
};

/**
 * Получить список возможных заболеваний на основе выявленных паттернов и вида животного
 * @param {Object} patterns - объект с паттернами (cholestasis, hepatocellular и т.д.)
 * @param {Object} values - введенные значения показателей
 * @param {Object} deviations - отклонения (elevated, decreased)
 * @param {string} species - вид животного
 * @returns {Array<Disease>} массив заболеваний (уникальный, без дубликатов)
 */
export function getDiseasesForPatterns(patterns, values, deviations, species) {
  const diseasesMap = new Map(); // key = название заболевания

  // 1. Проходим по активным паттернам
  for (const [patternName, patternData] of Object.entries(patterns)) {
    if (!patternData.present) continue;

    const mapping = DISEASE_MAPPING[patternName];
    if (!mapping) continue;

    // Общие заболевания
    if (mapping.common) {
      mapping.common.forEach(disease => {
        diseasesMap.set(disease.name, disease);
      });
    }
    // Видоспецифичные
    if (mapping[species]) {
      mapping[species].forEach(disease => {
        diseasesMap.set(disease.name, disease);
      });
    }
  }

  // 2. Применяем специфические правила
  if (DISEASE_MAPPING.specificRules) {
    for (const rule of DISEASE_MAPPING.specificRules) {
      if (rule.condition(values, species, deviations)) {
        rule.diseases.forEach(disease => {
          diseasesMap.set(disease.name, disease);
        });
      }
    }
  }

  // Преобразуем в массив
  return Array.from(diseasesMap.values());
}
