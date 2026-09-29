// ============================================================================
// ФАЙЛ: cbcDiseaseMapping.js
// Карта заболеваний/синдромов для общего анализа крови (ОАК)
// Связь с патологиями печени и другими системами
// ============================================================================

/**
 * Структура записи:
 * {
 *   id: 'string',
 *   name: 'Название синдрома/заболевания',
 *   etiology: 'категория (воспалительная, токсическая, онкологическая, метаболическая, инфекционная, гематологическая, сосудистая, идиопатическая)',
 *   description: 'краткое описание',
 *   conditions: массив условий для срабатывания (см. ниже),
 *   liverRelated: boolean,
 *   recommendation: 'строка с рекомендацией по диагностике',
 *   additionalTests: массив строк (какие анализы назначить)
 * }
 */

export const CBC_DISEASE_MAPPING = [
  // ========== ЭРИТРОЦИТОЗ (повышение RBC, HGB, HCT) ==========
  {
    id: 'erythrocytosis_relative',
    name: 'Относительный эритроцитоз (гемоконцентрация)',
    etiology: 'метаболическая',
    description: 'Сгущение крови вследствие потери жидкости (рвота, диарея, недостаток питья, ожоги). Общее количество эритроцитов в норме, но объём плазмы снижен.',
    conditions: (deviations) => {
      const crit = deviations.critical || [];
      const elevated = deviations.elevated || [];
      return (crit.some(p => p.parameter === 'RBC') || elevated.some(p => p.parameter === 'RBC')) &&
             (crit.some(p => p.parameter === 'HGB') || elevated.some(p => p.parameter === 'HGB')) &&
             (crit.some(p => p.parameter === 'HCT') || elevated.some(p => p.parameter === 'HCT'));
    },
    liverRelated: false,
    recommendation: 'Оценить степень гидратации, провести инфузионную терапию. Контроль диуреза, электролитов.',
    additionalTests: ['Общий белок', 'Альбумин', 'Мочевина', 'Электролиты', 'Газовый состав крови']
  },
  {
    id: 'erythrocytosis_secondary_hypoxia',
    name: 'Вторичный эритроцитоз (гипоксический)',
    etiology: 'респираторная / кардиальная',
    description: 'Компенсаторное увеличение эритроцитов в ответ на хроническую гипоксию. Возможно при заболеваниях лёгких, сердца, а также при анатомических шунтах.',
    conditions: (deviations) => {
      const crit = deviations.critical || [];
      const elevated = deviations.elevated || [];
      return (crit.some(p => p.parameter === 'RBC') || elevated.some(p => p.parameter === 'RBC')) &&
             (crit.some(p => p.parameter === 'HGB') || elevated.some(p => p.parameter === 'HGB')) &&
             (crit.some(p => p.parameter === 'HCT') || elevated.some(p => p.parameter === 'HCT'));
    },
    liverRelated: false,
    recommendation: 'Провести пульсоксиметрию, рентген грудной клетки, ЭхоКГ. Исключить портосистемные шунты (у собак).',
    additionalTests: ['SaO2', 'Рентген грудной клетки', 'Эхокардиография', 'КТ ангиография']
  },
  {
    id: 'erythrocytosis_secondary_neoplasm',
    name: 'Вторичный эритроцитоз (паранеопластический)',
    etiology: 'онкологическая',
    description: 'Опухоли, продуцирующие эритропоэтин или эритропоэтин‑подобные вещества. Чаще: почечно-клеточный рак, гепатоцеллюлярная карцинома, гемангиосаркома, феохромоцитома.',
    conditions: (deviations) => {
      const crit = deviations.critical || [];
      const elevated = deviations.elevated || [];
      return (crit.some(p => p.parameter === 'RBC') || elevated.some(p => p.parameter === 'RBC')) &&
             (crit.some(p => p.parameter === 'HGB') || elevated.some(p => p.parameter === 'HGB'));
    },
    liverRelated: true,
    recommendation: 'Провести УЗИ брюшной полости (почки, печень). Измерить уровень эритропоэтина в сыворотке.',
    additionalTests: ['УЗИ брюшной полости', 'Эритропоэтин', 'Биопсия печени/почки при подозрении на опухоль']
  },
  {
    id: 'erythrocytosis_primary',
    name: 'Истинная полицитемия (первичный эритроцитоз)',
    etiology: 'гематологическая',
    description: 'Миелопролиферативное заболевание с автономной продукцией эритроцитов. Редко у животных.',
    conditions: (deviations) => {
      const crit = deviations.critical || [];
      const elevated = deviations.elevated || [];
      return (crit.some(p => p.parameter === 'RBC') || elevated.some(p => p.parameter === 'RBC')) &&
             (crit.some(p => p.parameter === 'HGB') || elevated.some(p => p.parameter === 'HGB')) &&
             (deviations.elevated?.some(p => p.parameter === 'PLT') || deviations.elevated?.some(p => p.parameter === 'WBC')); // возможен панмиелоз
    },
    liverRelated: false,
    recommendation: 'Выполнить биохимический анализ, УЗИ брюшной полости (исключить вторичные причины). При отсутствии – биопсия костного мозга.',
    additionalTests: ['Биопсия костного мозга', 'JAK2-мутация (если доступно)']
  },

  // ========== АНЕМИЯ (снижение RBC, HGB, HCT) ==========
  {
    id: 'anemia_regenerative_hemolysis',
    name: 'Регенераторная анемия – гемолитическая',
    etiology: 'иммунная / инфекционная / токсическая',
    description: 'Ускоренное разрушение эритроцитов (аутоиммунный, инфекционный, химический гемолиз). Лабораторно: ретикулоцитоз, гипербилирубинемия, гемоглобинурия.',
    conditions: (deviations) => deviations.decreased?.some(p => p.parameter === 'RBC') &&
                deviations.decreased?.some(p => p.parameter === 'HGB') &&
                deviations.decreased?.some(p => p.parameter === 'HCT'),
    liverRelated: true,
    recommendation: 'Выполнить тест Кумбса, исключить гемобартонеллёз, бабезиоз, отравление луком/парацетамолом. При положительной пробе – иммуносупрессивная терапия.',
    additionalTests: ['Ретикулоциты', 'Билирубин общий/прямой', 'Тест Кумбса', 'ПЦР на гемопаразитов']
  },
  {
    id: 'anemia_nonregenerative_chronic_inflammation',
    name: 'Не регенераторная анемия – хроническое воспаление / болезнь печени',
    etiology: 'метаболическая / воспалительная',
    description: 'Анемия при хронических заболеваниях (в т.ч. печени, почек). Снижен синтез эритропоэтина, нарушен обмен железа.',
    conditions: (deviations) => deviations.decreased?.some(p => p.parameter === 'RBC') &&
                deviations.decreased?.some(p => p.parameter === 'HGB') &&
                deviations.decreased?.some(p => p.parameter === 'HCT') &&
                (deviations.elevated?.some(p => p.parameter === 'PLT') || deviations.normal?.includes('MCV')), // MCV обычно нормальный/микроцитарный
    liverRelated: true,
    recommendation: 'Оценить функцию печени (АЛТ, АСТ, альбумин, желчные кислоты). Профиль железа (сывороточное железо, ферритин, ОЖСС).',
    additionalTests: ['Биохимия печени', 'Железо сыворотки', 'Ферритин', 'Ретикулоциты']
  },
  {
    id: 'anemia_iron_deficiency',
    name: 'Железодефицитная анемия (микроцитарная, гипохромная)',
    etiology: 'метаболическая',
    description: 'Дефицит железа из-за хронической кровопотери (ЖКТ, мочевые пути) или недостатка в корме.',
    conditions: (deviations) => deviations.decreased?.some(p => p.parameter === 'RBC') &&
                deviations.decreased?.some(p => p.parameter === 'HGB') &&
                (deviations.decreased?.some(p => p.parameter === 'MCV') || deviations.decreased?.some(p => p.parameter === 'MCH')),
    liverRelated: false,
    recommendation: 'Исследовать кал на скрытую кровь, провести УЗИ брюшной полости, эндоскопию. Коррекция рациона.',
    additionalTests: ['Ферритин', 'ОЖСС', 'Сывороточное железо', 'Кал на скрытую кровь']
  },

  // ========== ТРОМБОЦИТОПЕНИЯ ==========
  {
    id: 'thrombocytopenia_portal_hypertension',
    name: 'Тромбоцитопения при портальной гипертензии',
    etiology: 'сосудистая',
    description: 'Секвестрация тромбоцитов в увеличенной селезёнке при портальной гипертензии (цирроз, портосистемный шунт).',
    conditions: (deviations) => deviations.decreased?.some(p => p.parameter === 'PLT') ||
                deviations.critical?.some(p => p.parameter === 'PLT'),
    liverRelated: true,
    recommendation: 'Провести УЗИ печени и селезёнки, допплерографию портальной вены. Измерить желчные кислоты (для исключения шунта).',
    additionalTests: ['УЗИ брюшной полости', 'Желчные кислоты (натощак и после кормления)', 'Аммиак сыворотки']
  },
  {
    id: 'thrombocytopenia_dic',
    name: 'Тромбоцитопения при ДВС-синдроме',
    etiology: 'коагулопатическая',
    description: 'Потребление тромбоцитов при внутрисосудистом свёртывании. Ассоциировано с сепсисом, травмой, новообразованиями, печёночной недостаточностью.',
    conditions: (deviations) => (deviations.decreased?.some(p => p.parameter === 'PLT') || deviations.critical?.some(p => p.parameter === 'PLT')) &&
                (deviations.elevated?.some(p => p.parameter === 'PTT') || deviations.elevated?.some(p => p.parameter === 'PT')), // гипотетические параметры
    liverRelated: true,
    recommendation: 'Оценить коагулограмму (ПТВ, АЧТВ, D-димер, фибриноген). Лечение основного заболевания, заместительная терапия.',
    additionalTests: ['Коагулограмма', 'D-димер', 'Фибриноген', 'Антитромбин III']
  },

  // ========== ЛЕЙКОЦИТОЗ ==========
  {
    id: 'leukocytosis_inflammation',
    name: 'Лейкоцитоз (воспалительный)',
    etiology: 'воспалительная / инфекционная',
    description: 'Повышение лейкоцитов при бактериальных/вирусных инфекциях, воспалении, стрессе, некрозе тканей.',
    conditions: (deviations) => deviations.elevated?.some(p => p.parameter === 'WBC') ||
                deviations.critical?.some(p => p.parameter === 'WBC'),
    liverRelated: true,
    recommendation: 'Оценить клинические признаки. Выполнить лейкоцитарную формулу, СРБ, прокальцитонин. При подозрении на холангит/гепатит – УЗИ печени.',
    additionalTests: ['Лейкоцитарная формула', 'СРБ', 'Прокальцитонин', 'УЗИ печени и желчного пузыря']
  },
  {
    id: 'leukocytosis_neutrophilia',
    name: 'Нейтрофилия (бактериальная инфекция, стресс, стероиды)',
    etiology: 'воспалительная / эндокринная',
    description: 'Увеличение нейтрофилов. Может быть при стероид-индуцированной гепатопатии (у собак), пиометре, пневмонии, перитоните.',
    conditions: (deviations) => deviations.elevated?.some(p => p.parameter === 'NEUT'),
    liverRelated: true,
    recommendation: 'Исключить очаги инфекции. При стероид-индуцированной гепатопатии – оценить ЩФ и АЛТ, кортизол.',
    additionalTests: ['Биохимия (ЩФ, АЛТ)', 'АКТГ стимуляционный тест (при подозрении на гиперкортицизм)']
  },
  {
    id: 'leukocytosis_lymphocytosis',
    name: 'Лимфоцитоз (хроническая инфекция, стресс, лимфопролиферация)',
    etiology: 'вирусная / онкологическая',
    description: 'Повышение лимфоцитов часто при вирусных инфекциях (чумка, инфекционный перитонит кошек), хроническом воспалении, лимфолейкозе.',
    conditions: (deviations) => deviations.elevated?.some(p => p.parameter === 'LYMPH'),
    liverRelated: false,
    recommendation: 'Выполнить лейкоцитарную формулу с морфологией. При стойком лимфоцитозе – иммунофенотипирование.',
    additionalTests: ['Иммунофенотипирование лимфоцитов', 'ПЦР на вирусы']
  },
  {
    id: 'eosinophilia',
    name: 'Эозинофилия (паразитозы, аллергия, гиперадренокортицизм)',
    etiology: 'паразитарная / эндокринная',
    description: 'Эозинофилия характерна для паразитарных заболеваний, аллергических реакции, а также при хронической печёночной недостаточности (неспецифически).',
    conditions: (deviations) => deviations.elevated?.some(p => p.parameter === 'EO'),
    liverRelated: true,
    recommendation: 'Провести копрологию, исключить паразитов. Оценить кортизол. При отрицательных результатах – морфология крови.',
    additionalTests: ['АКТГ-стимуляционный тест', 'Копрологическое исследование', 'Серология на паразитов (токсокары, дирофилярии)']
  },

  // ========== ПАНЦИТОПЕНИЯ ==========
  {
    id: 'pancytopenia_liver_failure',
    name: 'Панцитопения (терминальная стадия болезни печени)',
    etiology: 'функциональная',
    description: 'Снижение всех трёх ростков кроветворения при декомпенсированном циррозе печени, портосистемном шунте, гипоплазии костного мозга.',
    conditions: (deviations) => deviations.decreased?.some(p => p.parameter === 'RBC') &&
                deviations.decreased?.some(p => p.parameter === 'WBC') &&
                deviations.decreased?.some(p => p.parameter === 'PLT'),
    liverRelated: true,
    recommendation: 'Срочная комплексная оценка печени (билирубин, альбумин, аммиак, УЗИ с допплером). Лечение основного заболевания.',
    additionalTests: ['Биохимия печени', 'Аммиак', 'Желчные кислоты', 'УЗИ', 'Биопсия печени']
  }
];

/**
 * Получить возможные заболевания на основе отклонений
 * @param {Object} deviations - объект с elevated, decreased, critical
 * @param {string} species - вид животного
 * @returns {Array} массив объектов diseases с дополнительной информацией
 */
export function getCbcDiseases(deviations, species) {
  const diseases = [];

  for (const disease of CBC_DISEASE_MAPPING) {
    if (disease.conditions && typeof disease.conditions === 'function') {
      if (disease.conditions(deviations)) {
        diseases.push({
          name: disease.name,
          etiology: disease.etiology,
          description: disease.description,
          liverRelated: disease.liverRelated,
          recommendation: disease.recommendation,
          additionalTests: disease.additionalTests
        });
      }
    }
  }
  // Удаляем дубликаты по имени (если несколько условий дают одно заболевание)
  const unique = [];
  const names = new Set();
  for (const d of diseases) {
    if (!names.has(d.name)) {
      names.add(d.name);
      unique.push(d);
    }
  }
  return unique;
}