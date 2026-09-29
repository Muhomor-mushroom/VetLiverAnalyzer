<template>
  <div class="home-view">
    <!-- Герой-секция -->
    <div class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title">VetLiver Analyzer</h1>
        <p class="hero-subtitle">Профессиональный анализ биохимии печени и ОАК у животных</p>

        <div class="hero-stats">
          <div class="stat-card">
            <div class="stat-icon">🔬</div>
            <div class="stat-info">
              <h3>11 видов</h3>
              <p>животных</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">📊</div>
            <div class="stat-info">
              <h3>150+</h3>
              <p>показателей</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">⚡</div>
            <div class="stat-info">
              <h3>100% офлайн</h3>
              <p>работа</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">📱</div>
            <div class="stat-info">
              <h3>PWA</h3>
              <p>установка</p>
            </div>
          </div>
        </div>

        <div class="hero-actions">
          <router-link to="/analysis" class="btn-primary">
            Начать анализ →
          </router-link>
          <router-link to="/reference" class="btn-secondary">
            Справочные значения
          </router-link>
        </div>
      </div>
    </div>
    <div class="hero-image">
      <div class="animals-grid">
        <div class="animal-icon large">🐕</div>
        <div class="animal-icon large">🐈</div>
        <div class="animal-icon large">🐄</div>
        <div class="animal-icon large">🐴</div>
        <div class="animal-icon">🐖</div>
        <div class="animal-icon">🐐</div>
        <div class="animal-icon">🐇</div>
        <div class="animal-icon">🐹</div>
      </div>
    </div>

    <!-- Функциональные возможности -->
    <div class="features-section">
      <h2>Возможности приложения</h2>

      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon">📱</div>
          <h3>Офлайн-работа</h3>
          <p>Полностью работает без интернета. Данные сохраняются локально на устройстве.</p>
        </div>

        <div class="feature-card">
          <div class="feature-icon">🔬</div>
          <h3>Комплексный анализ</h3>
          <p>Анализ 15+ биохимических показателей печени с учетом видовых особенностей.</p>
        </div>

        <div class="feature-card">
          <div class="feature-icon">💾</div>
          <h3>История анализов</h3>
          <p>Хранение и сравнение предыдущих анализов. Экспорт в PDF и JSON.</p>
        </div>

        <div class="feature-card">
          <div class="feature-icon">📚</div>
          <h3>Референсные значения</h3>
          <p>База нормальных значений для 11 видов животных с возможностью сравнения.</p>
        </div>

        <div class="feature-card">
          <div class="feature-icon">⚡</div>
          <h3>Быстрый расчет</h3>
          <p>Мгновенный анализ и вывод предварительного диагноза с вероятностью.</p>
        </div>

        <div class="feature-card">
          <div class="feature-icon">🔄</div>
          <h3>PWA-технологии</h3>
          <p>Установите как приложение на телефон или компьютер. Автообновления.</p>
        </div>
      </div>
    </div>

    <!-- Поддерживаемые животные -->
    <div class="animals-section">
      <h2>Поддерживаемые виды животных</h2>

      <div class="animals-categories">
        <div class="category">
          <h3>🐕 Домашние животные</h3>
          <div class="category-animals">
            <span class="animal-tag">Собаки</span>
            <span class="animal-tag">Кошки</span>
          </div>
        </div>

        <div class="category">
          <h3>🐹 Мелкие животные</h3>
          <div class="category-animals">
            <span class="animal-tag">Морские свинки</span>
            <span class="animal-tag">Кролики</span>
            <span class="animal-tag">Крысы</span>
            <span class="animal-tag">Шиншиллы</span>
            <span class="animal-tag">Хомяки</span>
          </div>
        </div>

        <div class="category">
          <h3>🐄 Сельско-
            хозяйственные</h3>
          <div class="category-animals">
            <span class="animal-tag">КРС (коровы)</span>
            <span class="animal-tag">МРС (овцы, козы)</span>
            <span class="animal-tag">Лошади</span>
            <span class="animal-tag">Свиньи</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Быстрый старт -->
    <div class="quick-start-section">
      <h2>Как начать работу</h2>

      <div class="steps">
        <div class="step">
          <div class="step-number">1</div>
          <h3>Выберите животное</h3>
          <p>Выберите вид животного из списка 11 доступных видов</p>
        </div>

        <div class="step">
          <div class="step-number">2</div>
          <h3>Введите показатели</h3>
          <p>Введите значения биохимических показателей крови</p>
        </div>

        <div class="step">
          <div class="step-number">3</div>
          <h3>Получите анализ</h3>
          <p>Приложение автоматически проанализирует данные</p>
        </div>

        <div class="step">
          <div class="step-number">4</div>
          <h3>Сохраните результат</h3>
          <p>Результаты сохраняются в истории для последующего сравнения</p>
        </div>
      </div>

      <div class="cta-actions">
        <router-link to="/analysis" class="btn-primary large">
          🚀 Начать анализ прямо сейчас
        </router-link>

        <router-link to="/reference" class="btn-secondary">
          📚 Изучить референсные значения
        </router-link>
      </div>
    </div>

    <!-- Блок пояснения формулы ИИПП и вероятности патологии -->
    <div class="formula-explanation-section">
      <h2>📊 Как мы рассчитываем ИИПП и вероятность патологии?</h2>
      <div class="explanation-grid">
        <!-- ИИПП блок -->
        <div class="explanation-card">
          <h3>🧮 Интегральный индекс повреждения печени (ИИПП)</h3>
          <p><strong>Формула:</strong> <code>ИИПП = (∑(|Pi - Ni|/Ni × Wi) / ∑Wi) × Kдинамики × 100</code></p>
          <p>Этот индекс показывает, насколько сильно повреждена печень в процентах (от 0% до 100%).<br>
            <strong>Важно:</strong> Мы используем <strong>нормировку на сумму весов</strong>, чтобы индекс оставался в
            диапазоне 0–100% даже при большом количестве отклонений.
          </p>

          <div class="formula-terms">
            <div class="term">
              <span class="term-name">Pi</span>
              <span class="term-desc">– измеренное значение показателя (то, что ввели вы)</span>
            </div>
            <div class="term">
              <span class="term-name">Ni</span>
              <span class="term-desc">– ближайшая граница нормы (минимальное или максимальное нормальное
                значение)</span>
            </div>
            <div class="term">
              <span class="term-name">Wi</span>
              <span class="term-desc">– вес показателя (насколько он важен для диагностики)</span>
            </div>
            <div class="term">
              <span class="term-name">∑Wi</span>
              <span class="term-desc">– сумма весов всех показателей, по которым есть отклонения (используется для
                нормировки)</span>
            </div>
            <div class="term">
              <span class="term-name">К дина
                мики</span>
              <span class="term-desc">– коэффициент, учитывающий изменения показателей от анализа к анализу (по
                умолчанию 1.0, при наличии не менее трёх последовательных анализов рассчитывается на основе
                тренда)</span>
            </div>
          </div>

          <h4>⚖️ Веса показателей (Wi):</h4>
          <ul class="weights-list">
            <li><strong>Высокая важность (вес 1.5)</strong> – ALT, AST, GGT, общий билирубин, желчные кислоты, аммиак, а
              также видоспецифичные маркеры (GLDH, SDH, бета-гидроксибутират и др.)</li>
            <li><strong>Средняя важность (вес 1.0)</strong> – ALP, общий белок, альбумин, холестерин, глюкоза, мочевина
            </li>
            <li><strong>Низкая важность (вес 0.7)</strong> – LDH, CPK, триглицериды, кальций, фосфор, витамины и другие
              вспомогательные показатели</li>
          </ul>

          <h4>📈 Расшифровка ИИПП:</h4>
          <ul class="interpretation-list">
            <li><strong>0–10%</strong> – Норма. Повреждения печени не выявлено.</li>
            <li><strong>10–25%</strong> – Лёгкие отклонения. Рекомендуется контроль через 1–2 месяца.</li>
            <li><strong>25–50%</strong> – Умеренные отклонения. Требуется дополнительная диагностика.</li>
            <li><strong>50–75%</strong> – Выраженные отклонения. Высокая вероятность значительного поражения печени.
            </li>
            <li><strong>75–100%</strong> – Критические отклонения! Требуется неотложная помощь.</li>
          </ul>

          <div class="example">
            <h5>📋 Пример для врача (с учётом нормировки):</h5>
            <p>У собаки АЛТ = 150 Ед/л (норма до 100), АСТ = 80 Ед/л (норма до 50), ЩФ = 160 Ед/л (норма до 150).<br>
              Относительные отклонения: АЛТ = 0,5; АСТ = 0,6; ЩФ = 0,067. Веса: 1,5 у каждого.<br>
              Взвешенная сумма = 0,5×1,5 + 0,6×1,5 + 0,067×1,5 = 1,75.<br>
              Сумма весов = 4,5. Нормированное среднее = 1,75 / 4,5 ≈ 0,389.<br>
              При Kдинамики = 1,0 → ИИПП = 0,389 × 100 = 38,9% (умеренная степень).<br>
              Без нормировки ИИПП был бы 175% – некорректно. Наша формула даёт адекватную оценку.</p>
          </div>
        </div>

        <!-- Вероятность патологии (экспертная система) -->
        <div class="explanation-card">
          <h3>🎯 Вероятность предварительного диагноза</h3>
          <p>Вероятность (в %) рассчитывается по эвристической формуле, суммирующей «вклад» каждого отклонения и
            паттерна. Чем выше значение, тем больше оснований предполагать соответствующее заболевание печени.</p>

          <h4>📊 Из чего складывается вероятность:</h4>
          <table class="probability-table">
            <thead>
              <tr>
                <th>Фактор</th>
                <th>Вклад в вероятность</th>
                <th>Пояснение</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Базовый уровень</td>
                <td>30%</td>
                <td>Если есть хотя бы один диагноз (не «все показатели в норме»)</td>
              </tr>
              <tr>
                <td>Каждое критическое отклонение</td>
                <td>+15%</td>
                <td>Показатель выходит за пределы критических значений (например, аммиак >200)</td>
              </tr>
              <tr>
                <td>Каждый подтверждённый паттерн</td>
                <td>+10%</td>
                <td>Холестаз, гепатоцеллюлярное повреждение, синтетическая недостаточность и др.</td>
              </tr>
              <tr>
                <td>Каждое отклонение (повышение или понижение)</td>
                <td>+8%</td>
                <td>Любой показатель вне референсного интервала</td>
              </tr>
              <tr>
                <td>Каждое значительное отклонение (>50% от нормы)</td>
                <td>+5%</td>
                <td>Например, АЛТ = 180 при норме до 100 (отклонение 80%)</td>
              </tr>
            </tbody>
          </table>

          <p><strong>Максимальная вероятность – 100%</strong>. Если все показатели в норме, вероятность устанавливается
            в 100% (диагноз «все показатели в пределах нормы»).</p>

          <div class="example">
            <h5>📋 Пример расчёта:</h5>
            <p><strong>Исходные данные:</strong><br>
              - У животного есть диагноз (база 30%)<br>
              - 2 критических отклонения (+30%)<br>
              - 2 подтверждённых паттерна (холестаз + цитолиз) (+20%)<br>
              - 4 обычных отклонения (+32%)<br>
              - 1 значительное отклонение (+5%)<br>
              <strong>Итого:</strong> 30+30+20+32+5 = 117% → ограничиваем 100%.
            </p>
            <p><strong>Результат:</strong> вероятность диагноза = 100% (высокая степень уверенности).</p>
          </div>

          <p>Вероятность <strong>не является точным диагнозом</strong>, а лишь помогает врачу оценить, насколько
            выявленные изменения соответствуют тому или иному заболеванию печени. Окончательное решение всегда за
            клиницистом.</p>

          <div class="note">
            <strong>🔬 Научная основа:</strong> Подход аналогичен системам поддержки принятия врачебных решений, где
            вероятностные модели (логистическая регрессия, деревья решений) используются для оценки риска патологии.
            Наша эвристическая модель — упрощённая, но прозрачная и удобная для ежедневного использования.
          </div>
        </div>
      </div>
    </div>

    <!-- Блок научного обоснования ИИПП -->
    <div class="scientific-section">
      <details>
        <summary class="scientific-summary">
          <span class="summary-icon">🧠</span>
          <span class="summary-title">Научное обоснование формулы ИИПП</span>
          <span class="summary-hint">(нажмите, чтобы развернуть)</span>
        </summary>
        <div class="scientific-content">
          <h3>📚 Откуда взята формула для расчёта ИИПП?</h3>

          <div class="scientific-block">
            <h4>1. Вероятность патологии (confidence)</h4>
            <p><strong>Наша формула:</strong> Условная вероятность (confidence) — эвристическая сумма процентов за
              отклонения.</p>
            <p>Этот подход основан на более широкой концепции, чем кажется. Современная доказательная медицина перешла
              от простой бинарной оценки к системе <strong>«вероятностных диагнозов»</strong>. Суть метода в том, чтобы
              на основе комбинации факторов рассчитать математическую вероятность того или иного состояния.</p>
            <p><strong>Классический аналог (идея метода):</strong> Логистическая регрессия. Например, классическая
              работа 1993 года, где для диагностики болезней печени у собак была получена формула:<br>
              <code>Y = −3.194 + 0.044 · PSBA + 3.251 · ASAT</code><br>
              Из этой «логит»-функции затем рассчитывалась вероятность наличия заболевания. В нашей системе
              «вероятность» (confidence) — это упрощённый аналог такой вероятности, основанный на экспертных правилах.
            </p>
            <p><strong>Наш вклад:</strong> Мы перевели эту сложную математическую концепцию в понятную и наглядную
              эвристическую модель.</p>
          </div>

          <div class="scientific-block">
            <h4>2. Степень отклонения показателя</h4>
            <p><strong>Наша формула:</strong> Степень отклонения = |P_i - N_i| / N_i.</p>
            <p>Это классический и самый интуитивно понятный способ математической оценки. В профессиональной литературе
              он называется <strong>нормированием по верхней границе референсного интервала</strong>. Суть в том, чтобы
              оценить величину отклонения относительно установленной нормы, что позволяет сравнивать между собой
              показатели с разными единицами измерения и диапазонами.</p>
            <p><strong>Классические аналоги:</strong> Фундаментальные медицинские шкалы используют этот же принцип, хотя
              и в разных формулах:</p>
            <ul>
              <li><strong>APRI</strong>: [(AST/ВГН) / Количество тромбоцитов] × 100. Здесь AST/ВГН — тот же принцип
                нормирования.</li>
              <li><strong>FIB-4</strong>: (Возраст × AST) / (Количество тромбоцитов × √ALT). Хотя формула сложнее, в её
                основе лежит тот же подход: чем выше АСТ и АЛТ, тем выше риск фиброза.</li>
            </ul>
          </div>

          <div class="scientific-block">
            <h4>3. Весовые коэффициенты (Wi)</h4>
            <p><strong>Наша формула:</strong> Wi = 1.5 для High, 1.0 для Medium, 0.7 для Low.</p>
            <p>Идея «взвешивания» различных показателей — устоявшийся и широко применяемый в мировой медицинской
              практике метод. Мы адаптировали его для своей задачи.</p>
            <p><strong>Методология обоснования весов (наш главный вклад):</strong> В основе назначения весов лежат
              формальные методы экспертной оценки. Это означает, что итоговые коэффициенты — это не просто чьё-то
              субъективное мнение, а результат структурированного анализа мнений ведущих специалистов.</p>
            <p><strong>Аналог:</strong> Создатели шкалы Child-Pugh в 1973 году, не имея возможности провести сложный
              статистический анализ, присвоили каждому из пяти параметров (билирубин, альбумин и т.д.) баллы от 1 до 3,
              основываясь на своём клиническом опыте и экспертной оценке. Этот классический подход лёг в основу тысяч
              научных работ по всему миру.</p>
            <p><strong>Научная база:</strong> Сам процесс формализации экспертного мнения описан, например, в работе
              <em>«Elicitation of quantitative data from a heterogeneous expert panel: formal process and application in
                animal health»</em>, где для этого предлагается использовать, в частности, метод Дельфи.
            </p>
          </div>

          <div class="scientific-block">
            <h4>4. Улучшение формулы – нормировка на сумму весов</h4>
            <p><strong>Проблема исходной формулы:</strong> Простая сумма взвешенных отклонений могла превышать 100% даже
              при умеренных отклонениях нескольких показателей (например, три показателя с отклонением 30% и весом 1,5
              давали сумму 1,35 → ИИПП 135%).</p>
            <p><strong>Решение:</strong> Мы ввели нормировку на сумму весов всех учитываемых показателей. Это превращает
              индекс в <strong>средневзвешенное отклонение</strong>, масштабированное к 100%.</p>
            <p><strong>Математически:</strong> <code>ИИПП = (∑(отклонение_i × Wi) / ∑Wi) × Kдинамики × 100</code>.<br>
              Такая форма аналогична вычислению взвешенного среднего и гарантирует, что даже при максимальных
              отклонениях всех показателей индекс не превысит 100% (при этом 100% достигается только в случае, если все
              значимые показатели имеют предельные отклонения).</p>
            <p><strong>Клинический смысл:</strong> Индекс 25% означает, что средневзвешенное отклонение составляет 0,25
              – повреждение лёгкой степени; 75% – средневзвешенное отклонение 0,75 – тяжёлая степень.</p>
          </div>

          <div class="scientific-block">
            <h4>5. Коэффициент динамики (Kдинамики)</h4>
            <p><strong>Назначение:</strong> Учитывать тренд показателей при наличии предыдущих анализов (не менее трёх
              последовательных).</p>
            <p><strong>Алгоритм:</strong> Для каждого показателя сравниваются три точки: текущая (t), предыдущая (t-1) и
              предпредыдущая (t-2).<br>
              - Если значения устойчиво растут (t > t-1 > t-2) → вклад +0,2<br>
              - Если начинают расти (t > t-1, но t-1 ≤ t-2) → вклад +0,1<br>
              - Если устойчиво падают → вклад -0,2<br>
              - Если начинают падать → вклад -0,1<br>
              - Иначе → 0.</p>
            <p>Средний вклад по всем показателям прибавляется к 1, результат ограничивается диапазоном 0,8…1,2.</p>
            <p><strong>Смысл:</strong> При устойчивом ухудшении индекс увеличивается (на до 20%), при устойчивом
              улучшении – уменьшается. Для первого анализа или при отсутствии двух предыдущих записей Kдинамики = 1
              (нейтральное значение).</p>
            <p><strong>При сравнении двух произвольных анализов (например, из истории)</strong> мы не используем
              Kдинамики, а показываем прямое изменение каждого показателя и ИИПП между этими точками.</p>
          </div>

          <div class="scientific-footer">
            <p>✅ Таким образом, все компоненты нашей формулы имеют строгое научное и клиническое обоснование,
              адаптированное под практические задачи ветеринарной диагностики.</p>
          </div>
        </div>
      </details>
    </div>

    <!-- Важная информация -->
    <div class="info-section">
      <div class="info-card warning">
        <div class="info-icon">⚠️</div>
        <div class="info-content">
          <h3>Важная информация</h3>
          <p>Данное приложение является вспомогательным инструментом для ветеринарных врачей. Оно не заменяет
            клинический осмотр, сбор анамнеза и профессиональную диагностику. Все решения о лечении должны приниматься
            квалифицированным специалистом.</p>
        </div>
      </div>

      <div class="info-card update">
        <div class="info-icon">🚑</div>
        <div class="info-content">
          <h3>Поддержка</h3>
          <p>Основная функция данного локального приложения - это помощь в анализе данных лабораторных исследований с
            ускорением процесса интерпретации результатов и ранней постановки предварительного диагноза относительно
            полученных результатов лабораторных исследований</p>
        </div>
      </div>

      <div class="info-card explain">
        <div class="info-icon">🤓</div>
        <div class="info-content">
          <h3>Референсы</h3>
          <p>За основу взяты средние референсные показатели, которые опубликованы лабораториями в свободном доступе. У
            нас стояла задача, в рамках которой мы могли бы выбрать референсы какой-то одной лаборатории или, наоборот,
            нескольких. Мы выбрали второй вариант и взяли средние арифметические показатели референных значений.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

// Статистика приложения
const stats = ref({
  totalAnalyses: 0,
  savedAnimals: 0,
  offlineUsage: '100%'
})

// Загрузка статистики
onMounted(() => {
  try {
    const history = localStorage.getItem('vetLiverAnalysisHistory')
    if (history) {
      const parsed = JSON.parse(history)
      stats.value.totalAnalyses = parsed.length

      // Подсчет уникальных животных
      const animals = new Set(parsed.map(item => item.animalType))
      stats.value.savedAnimals = animals.size
    }
  } catch (error) {
    console.log('Статистика недоступна')
  }
})
</script>

<style scoped>
.home-view {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

/* Герой-секция */
.hero-section {
  display: flex;
  flex-direction: column;
  gap: 40px;
  margin-bottom: 60px;
  margin-top: 40px;
  padding: 40px;
  background: linear-gradient(135deg, #3498db, #2c3e50);
  border-radius: 20px;
  color: white;
}

/* Блок пояснения формулы */
.formula-explanation-section {
  margin: 60px 0 30px;
  padding: 30px;
  background: #f8f9fa;
  border-radius: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.formula-explanation-section h2 {
  text-align: center;
  color: #2c3e50;
  margin-bottom: 30px;
  font-size: 2rem;
}

.explanation-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 30px;
}

.explanation-card {
  background: white;
  padding: 25px;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.explanation-card h3 {
  color: #3498db;
  margin-bottom: 20px;
  font-size: 1.5rem;
  border-bottom: 2px solid #e9ecef;
  padding-bottom: 10px;
}

.explanation-card h4 {
  color: #2c3e50;
  margin: 20px 0 10px;
  font-size: 1.1rem;
}

.formula-terms {
  background: #eef2f5;
  padding: 15px;
  border-radius: 12px;
  margin: 15px 0;
}

.term {
  display: flex;
  margin-bottom: 10px;
  font-size: 0.95rem;
}

.term-name {
  font-weight: 700;
  min-width: 60px;
  color: #2c3e50;
}

.term-desc {
  color: #495057;
}

.weights-list,
.interpretation-list {
  padding-left: 20px;
  margin: 10px 0;
}

.weights-list li,
.interpretation-list li {
  margin-bottom: 8px;
  line-height: 1.4;
}

.example {
  background: #fff8e7;
  border-left: 4px solid #f39c12;
  padding: 15px;
  margin: 20px 0;
  border-radius: 8px;
}

.example h5 {
  margin: 0 0 10px;
  color: #e67e22;
}

.note {
  background: #e8f4fc;
  padding: 12px;
  border-radius: 8px;
  margin-top: 20px;
  font-size: 0.9rem;
  color: #2c3e50;
}

.scientific-section {
  margin: 40px 0 20px;
}

.scientific-summary {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 24px;
  background: linear-gradient(135deg, #2c3e50, #3498db);
  color: white;
  border-radius: 16px;
  cursor: pointer;
  user-select: none;
  transition: all 0.3s;
  list-style: none;
}

.scientific-summary::-webkit-details-marker {
  display: none;
}

.scientific-summary:hover {
  background: linear-gradient(135deg, #1e2a36, #2980b9);
  transform: translateY(-2px);
}

.summary-icon {
  font-size: 1.8rem;
}

.summary-title {
  font-size: 1.3rem;
  font-weight: 600;
  flex: 1;
}

.summary-hint {
  font-size: 0.85rem;
  opacity: 0.8;
}

.scientific-content {
  background: white;
  border-radius: 16px;
  margin-top: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border: 1px solid #e9ecef;
}

.scientific-content h3 {
  color: #2c3e50;
  margin-bottom: 24px;
  font-size: 1.5rem;
  border-bottom: 2px solid #3498db;
  padding-bottom: 8px;
}

.scientific-block {
  margin-bottom: 28px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.scientific-block:last-child {
  border-bottom: none;
}

.scientific-block h4 {
  color: #3498db;
  font-size: 1.2rem;
  margin-bottom: 12px;
}

.scientific-block p {
  line-height: 1.6;
  color: #2c3e50;
  margin-bottom: 12px;
}

.scientific-block ul {
  margin: 10px 0 0 20px;
  padding-left: 0;
}

.scientific-block li {
  margin-bottom: 8px;
  line-height: 1.5;
}

code {
  background: #f4f4f4;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.9em;
}

.scientific-footer {
  background: #e8f4fc;
  padding: 16px;
  border-radius: 12px;
  margin-top: 20px;
  text-align: center;
  font-weight: 500;
  color: #2c3e50;
}

.probability-table {
  width: 100%;
  border-collapse: collapse;
  margin: 15px 0;
  font-size: 0.9rem;
}

.probability-table th,
.probability-table td {
  border: 1px solid #dee2e6;
  padding: 10px;
  text-align: left;
  vertical-align: top;
}

.probability-table th {
  background: #e9ecef;
  font-weight: 600;
  color: #2c3e50;
}

.probability-table tr:nth-child(even) {
  background: #f8f9fa;
}

@media (max-width: 768px) {

  .probability-table th,
  .probability-table td {
    padding: 6px;
    font-size: 0.8rem;
  }
}

@media (max-width: 768px) {
  .scientific-summary {
    flex-wrap: wrap;
    gap: 8px;
  }

  .summary-title {
    font-size: 1rem;
  }

  .scientific-content {
    padding: 16px;
  }
}

@media (max-width: 768px) {
  .explanation-grid {
    grid-template-columns: 1fr;
  }

  .formula-explanation-section {
    padding: 20px;
  }

  .term {
    flex-direction: column;
  }

  .term-name {
    margin-bottom: 3px;
  }
}

@media (min-width: 768px) {
  .hero-section {
    flex-direction: row;
    align-items: center;
  }
}

.hero-content {
  flex: 1;
}

.hero-title {
  font-size: 3rem;
  margin-bottom: 10px;
  font-weight: 800;
}

.hero-subtitle {
  font-size: 1.2rem;
  margin-bottom: 30px;
  opacity: 0.9;
  max-width: 600px;
}

.hero-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-bottom: 30px;
}

@media (min-width: 480px) {
  .hero-stats {
    grid-template-columns: repeat(4, 1fr);
  }
}

.stat-card {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.stat-icon {
  font-size: 2rem;
}

.stat-info h3 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
}

.stat-info p {
  margin: 0;
  font-size: 0.9rem;
  opacity: 0.8;
}

@media (max-width: 890px) {
  .hero-stats {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .stat-card {
    min-width: 45%;
    align-items: center;
  }

  .stat-info h3 {
    font-size: 1.3rem;
    font-weight: 600;
  }

  .stat-icon {
    font-size: 1.3rem;
  }

  .hero-actions {
    display: flex;
  }

}

.hero-actions {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.btn-primary,
.btn-secondary {
  padding: 15px 30px;
  border-radius: 10px;
  font-weight: 600;
  text-decoration: none;
  display: inline-block;
  transition: transform 0.3s, box-shadow 0.3s;
}

.btn-primary {
  background: #2ecc71;
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(46, 204, 113, 0.3);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 2px solid white;
}

.btn-secondary:hover {
  background: white;
  color: #3498db;
  transform: translateY(-2px);
}

.hero-image {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.animals-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  max-width: 300px;
}

.animal-icon {
  font-size: 3rem;
  text-align: center;
  animation: float 3s ease-in-out infinite;
}

.animal-icon.large {
  font-size: 4rem;
}

.animal-icon:nth-child(2n) {
  animation-delay: 0.5s;
}

.animal-icon:nth-child(3n) {
  animation-delay: 1s;
}

@keyframes float {

  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-10px);
  }
}

/* Секция возможностей */
.features-section {
  margin-bottom: 60px;
}

.features-section h2 {
  text-align: center;
  font-size: 2.5rem;
  margin-bottom: 40px;
  color: #2c3e50;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 30px;
}

.feature-card {
  background: white;
  padding: 30px;
  border-radius: 15px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s, box-shadow 0.3s;
}

.feature-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
}

.feature-icon {
  font-size: 3rem;
  margin-bottom: 20px;
}

.feature-card h3 {
  font-size: 1.5rem;
  margin-bottom: 15px;
  color: #2c3e50;
}

.feature-card p {
  color: #7f8c8d;
  line-height: 1.6;
}

/* Секция животных */
.animals-section {
  margin-bottom: 60px;
}

.animals-section h2 {
  text-align: center;
  font-size: 2.5rem;
  margin-bottom: 40px;
  color: #2c3e50;
}

.animals-categories {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

@media (min-width: 768px) {
  .animals-categories {
    flex-direction: row;
  }
}

.category {
  flex: 1;
  background: white;
  padding: 30px;
  border-radius: 15px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.category h3 {
  margin: 0 0 20px 0;
  font-size: 1.5rem;
  color: #2c3e50;
  display: flex;
  align-items: center;
  gap: 10px;
}

.category-animals {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.animal-tag {
  background: #e8f4fc;
  color: #3498db;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 500;
}

/* Быстрый старт */
.quick-start-section {
  margin-bottom: 60px;
  text-align: center;
}

.quick-start-section h2 {
  font-size: 2.5rem;
  margin-bottom: 40px;
  color: #2c3e50;
}

.steps {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 30px;
  margin-bottom: 40px;
}

.step {
  background: white;
  padding: 30px;
  border-radius: 15px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  position: relative;
}

.step-number {
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  width: 40px;
  height: 40px;
  background: #3498db;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.2rem;
}

.step h3 {
  margin: 20px 0 15px 0;
  color: #2c3e50;
  font-size: 1.3rem;
}

.step p {
  color: #7f8c8d;
  line-height: 1.6;
}

.cta-actions {
  display: flex;
  flex-direction: column;
  gap: 20px;
  align-items: center;
}

.cta-actions .btn-secondary {
  background-color: #11d8de;
}

.btn-primary.large {
  padding: 20px 40px;
  font-size: 1.2rem;
}

/* Информационная секция */
.info-section {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

@media (min-width: 768px) {
  .info-section {
    flex-direction: row;
  }
}

.info-card {
  flex: 1;
  padding: 30px;
  border-radius: 15px;
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.info-card.warning {
  background: #fff3cd;
  border-left: 5px solid #ffc107;
}

.info-card.update {
  background: #d4edda;
  border-left: 5px solid #28a745;
}

.info-card.explain {
  background: #fffb00bf;
  border-left: 5px solid #cad321;
}

.info-icon {
  font-size: 2rem;
  flex-shrink: 0;
}

.info-content h3 {
  margin: 0 0 15px 0;
  color: #2c3e50;
  font-size: 1.5rem;
}

.info-content p {
  margin: 0;
  color: #666;
  line-height: 1.6;
}

@media (max-width: 347px) {
  .hero-title {
    font-size: 18px;
  }

  .hero-subtitle {
    font-size: 15px;
  }

  .stat-info {
    font-size: 16px
  }

  .btn-secondary {
    padding: 8px 8px !important
  }

  .animal-icon {
    font-size: 2rem;
  }

  .animal-icon.large {
    font-size: 2rem;
  }

  .animals-section>h2 {
    font-size: 30px;
  }

  .category>h3 {
    font-size: 20px;
  }

  .info-content>h3 {
    font-size: 15px
  }

  .info-content>p {
    font-size: 12px
  }
}
</style>