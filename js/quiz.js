/* =========================================================
   Quiz — тест из 25 вопросов, по нему собирается ПК
   ========================================================= */

const Quiz = (() => {
  const QUESTIONS = [
    { id: 'usage', q: 'Что вы будете делать на этом ПК?', opts: [
      { t: 'Играть в игры', d: 'Главное — FPS и графика', v: 'games' },
      { t: 'Работа / учёба', d: 'Офис, браузер, документы', v: 'office' },
      { t: 'Монтаж, 3D, стримы', d: 'Тяжёлые прикладные задачи', v: 'creator' },
      { t: 'Всё понемногу', d: 'Игры + работа + учёба', v: 'mixed' } ] },
    { id: 'genre', q: 'В какие игры играете чаще всего?', opts: [
      { t: 'Шутеры и киберспорт', d: 'CS2, Apex, Valorant, Warzone', v: 'esports' },
      { t: 'Большие AAA-проекты', d: 'Cyberpunk, RPG, открытые миры', v: 'aaa' },
      { t: 'Стратегии и симуляторы', d: 'Стратегии, градострой, автосимуляторы', v: 'strategy' },
      { t: 'Не играю', d: 'Игры не приоритет', v: 'none' } ] },
    { id: 'res', q: 'Какое разрешение монитора?', opts: [
      { t: 'FullHD · 1080p', d: 'Обычный игровой монитор', v: '1080p' },
      { t: '2K · 1440p', d: 'Повышенная чёткость', v: '1440p' },
      { t: '4K · 2160p', d: 'Максимум детализации', v: '4k' },
      { t: 'Пока нет / любой', d: 'Монитор позже', v: 'any' } ] },
    { id: 'fps', q: 'Какой FPS вам нужен?', opts: [
      { t: 'Хватит 60 кадров', d: 'Плавно и без переплат', v: '60' },
      { t: 'Хочу 120+ кадров', d: 'Отзывчиво для стрельбы', v: '120' },
      { t: 'Максимум во всём', d: 'Чтобы летело на ультрах', v: 'max' } ] },
    { id: 'graphics', q: 'Какое качество графики предпочитаете?', opts: [
      { t: 'Среднее — лишь бы не лагало', d: 'Экономный вариант', v: 'low' },
      { t: 'Красиво: средне-высокие', d: 'Баланс картинки и FPS', v: 'high' },
      { t: 'Ультра + ray tracing', d: 'Самая красивая картинка', v: 'ultra' } ] },
    { id: 'creator', q: 'Нужны ли монтаж видео, стримы или 3D-рендер?', opts: [
      { t: 'Не нужны', d: '', v: 'none' },
      { t: 'Иногда', d: 'Ролики для себя, редкие стримы', v: 'sometimes' },
      { t: 'Регулярно', d: 'Каналы, работа с видео/3D', v: 'regular' } ] },
    { id: 'ai', q: 'Локальные нейронки и AI-задачи?', opts: [
      { t: 'Не интересна тема', d: '', v: 'none' },
      { t: 'Хочу попробовать', d: 'Stable Diffusion и подобные', v: 'try' },
      { t: 'Серьёзно занимаюсь AI/ML', d: 'Нужна мощная GPU с большой VRAM', v: 'serious' } ] },
    { id: 'workload', q: 'Какая у вас рабочая нагрузка?', opts: [
      { t: 'Офис и браузер', d: 'Документы, таблицы, созвоны', v: 'office' },
      { t: 'Код, много вкладок, виртуалки', d: 'Разработка и мультитаскинг', v: 'code' },
      { t: 'Тяжёлая станция', d: 'Проектирование, рендер, большие проекты', v: 'heavy' } ] },
    { id: 'monitors', q: 'Сколько мониторов подключите?', opts: [
      { t: 'Один', d: '', v: 1 }, { t: 'Два', d: '', v: 2 }, { t: 'Три и больше', d: '', v: 3 } ] },
    { id: 'storage', q: 'Сколько нужно места под игры и файлы?', opts: [
      { t: 'Хватает 500 ГБ', d: 'Пара игр и документы', v: 500 },
      { t: 'Нужно 1 ТБ', d: 'Много игр одновременно', v: 1000 },
      { t: 'Нужно 2 ТБ и больше', d: 'Большая библиотека игр', v: 2000 } ] },
    { id: 'archive', q: 'Нужен ли большой архивный объём?', opts: [
      { t: 'Только быстрый SSD', d: '', v: 'ssd' },
      { t: 'Да, медиатека и проекты', d: 'Возьмём SSD побольше', v: 'big' } ] },
    { id: 'wifi', q: 'Нужен ли Wi-Fi в сборке?', opts: [
      { t: 'Кабель уже есть', d: 'Провод надёжнее', v: 'no' },
      { t: 'Нужен Wi-Fi', d: 'Роутер далеко от ПК', v: 'yes' } ] },
    { id: 'quiet', q: 'Насколько важна тишина?', opts: [
      { t: 'Без разницы', d: 'Главное — мощность', v: 'any' },
      { t: 'Тишина важна', d: 'Не люблю гул под столом', v: 'quiet' },
      { t: 'Очень тихо', d: 'Почти бесшумная система', v: 'silent' } ] },
    { id: 'casesize', q: 'Какой размер корпуса предпочтителен?', opts: [
      { t: 'Компактный', d: 'Занимает мало места', v: 'compact' },
      { t: 'Обычный средний', d: 'Стандартный Midi-Tower', v: 'normal' },
      { t: 'Большой', d: 'С запасом под топовое железо и СЖО', v: 'big' } ] },
    { id: 'look', q: 'Корпус будет на виду?', opts: [
      { t: 'Скрою под столом', d: 'Внешний вид не важен', v: 'hidden' },
      { t: 'Обычный аккуратный', d: 'Ничего лишнего', v: 'normal' },
      { t: 'Витрина', d: 'Стекло, подсветка, красота', v: 'showcase' } ] },
    { id: 'rgb', q: 'Как относитесь к RGB-подсветке?', opts: [
      { t: 'Не нужна', d: 'Строгая система', v: 'no' },
      { t: 'Люблю подсветку', d: 'ARGB везде', v: 'yes' },
      { t: 'Как получится', d: 'Без разницы', v: 'any' } ] },
    { id: 'color', q: 'Цвет корпуса?', opts: [
      { t: 'Чёрный', d: '', v: 'black' }, { t: 'Белый', d: '', v: 'white' }, { t: 'Без разницы', d: '', v: 'any' } ] },
    { id: 'longevity', q: 'На сколько лет соберём ПК?', opts: [
      { t: 'На год-два', d: 'Потом апгрейд', v: 'short' },
      { t: 'На 3–4 года', d: 'Сбалансированный запас', v: 'mid' },
      { t: 'На 5+ лет', d: 'С запасом по всему', v: 'long' } ] },
    { id: 'used', q: 'Допустимы ли б/у комплектующие?', opts: [
      { t: 'Только новые', d: 'Гарантия важнее цены', v: 'new' },
      { t: 'Б/у — ок, если дешевле', d: 'Разумная экономия', v: 'usedok' } ] },
    { id: 'cpubrand', q: 'Предпочтение по процессору?', opts: [
      { t: 'Без разницы', d: 'Смотрю на цену/мощность', v: 'any' },
      { t: 'AMD Ryzen', d: '', v: 'AMD' },
      { t: 'Intel Core', d: '', v: 'Intel' } ] },
    { id: 'gpubrand', q: 'Предпочтение по видеокарте?', opts: [
      { t: 'Без разницы', d: 'Смотрю на цену/мощность', v: 'any' },
      { t: 'NVIDIA GeForce', d: 'DLSS и CUDA', v: 'nvidia' },
      { t: 'AMD Radeon', d: 'Больше VRAM за деньги', v: 'amd' } ] },
    { id: 'oc', q: 'Планируете разгон / высокие нагрузки 24/7?', opts: [
      { t: 'Нет', d: 'Стоки хватит', v: 'no' },
      { t: 'Да', d: 'Запас по охлаждению и БП', v: 'yes' } ] },
    { id: 'priority', q: 'Что важнее при выборе?', opts: [
      { t: 'Максимум мощности за деньги', d: '', v: 'power' },
      { t: 'Тишина и внешний вид', d: '', v: 'looks' },
      { t: 'Компактность и простота', d: '', v: 'compact' } ] },
    { id: 'platform', q: 'Важна ли платформа под будущий апгрейд?', opts: [
      { t: 'Да, хочу запас по платформе', d: 'Актуальный сокет и DDR5', v: 'yes' },
      { t: 'Не важно', d: 'Беру лучшее за деньги сейчас', v: 'no' } ] },
    { id: 'budget', q: 'Какой бюджет за весь ПК?', custom: 'budget', opts: [] },
  ];

  let idx = 0;
  let answers = {};
  let lastBuild = null;
  let lastName = '';
  let varList = [];
  let varIdx = 0;

  function el() { return document.getElementById('quiz-body'); }

  function render() {
    const box = el();
    if (!box) return;
    const q = QUESTIONS[idx];
    const pct = Math.round((idx / QUESTIONS.length) * 100);
    if (q.custom === 'budget') { renderBudgetStep(box, q, pct); return; }
    const opts = optsFor(q, answers);
    let hint = '';
    if (q.id === 'budget') {
      const est = estimateTotal(answers);
      hint = `<div class="quiz-sub" style="margin-top:6px">По вашим ответам (${answers.res === '4k' ? '4K' : answers.res === '1440p' ? '2K' : 'FullHD'}, ${answers.fps === 'max' ? 'максимум FPS' : answers.fps === '120' ? '120+ FPS' : '60 FPS'}) разумный минимум — около <b>${fmtPrice(est)}</b>. Варианты ниже уже учитывают это.</div>`;
    }
    if (q.id === 'res' && answers.genre === 'aaa') {
      hint = `<div class="quiz-sub" style="margin-top:6px">Для больших AAA игр разрешение сильнее всего влияет на бюджет.</div>`;
    }
    box.innerHTML = `
      <div class="quiz-wrap">
        <div class="quiz-top">
          <span>Вопрос ${idx + 1} из ${QUESTIONS.length}</span>
          <span class="dim">${Math.round((idx / QUESTIONS.length) * 100)}%</span>
        </div>
        <div class="quiz-progress"><div class="quiz-bar" style="width:${pct}%"></div></div>
        <div class="quiz-q">${q.q}</div>
        ${hint}
        <div class="quiz-opts">
          ${opts.map((o, i) => `
            <button class="quiz-opt ${answers[q.id] === o.v ? 'sel' : ''}" onclick="Quiz.answer(${i})">
              <b>${o.t}</b>${o.d ? `<span>${o.d}</span>` : ''}
            </button>`).join('')}
        </div>
        <div class="quiz-foot">
          <button class="btn" ${idx === 0 ? 'disabled' : ''} onclick="Quiz.back()">← Назад</button>
          <span class="dim" style="font-size:11.5px">Ответьте на все вопросы — подберём совместимый ПК под бюджет</span>
        </div>
      </div>`;
  }

  function renderBudgetStep(box, q, pct) {
    const min = minBuildPrice();
    const absMin = min.price;
    const est = estimateTotal(answers);
    const cur = answers.budget && answers.budget !== Infinity ? answers.budget
      : Math.max(absMin, Math.round(est * 0.55 / 1000) * 1000);
    const resTxt = answers.res === '4k' ? '4K' : answers.res === '1440p' ? '2K' : 'FullHD';
    const fpsTxt = answers.fps === 'max' ? 'максимум FPS' : answers.fps === '120' ? '120+ FPS' : '60 FPS';
    box.innerHTML = `
      <div class="quiz-wrap">
        <div class="quiz-top">
          <span>Вопрос ${idx + 1} из ${QUESTIONS.length}</span>
          <span class="dim">${pct}%</span>
        </div>
        <div class="quiz-progress"><div class="quiz-bar" style="width:${pct}%"></div></div>
        <div class="quiz-q">${q.q}</div>
        <div class="quiz-sub">Минимум для ПК в каталоге — <b>${fmtPrice(absMin)}</b>. Под ваши ответы (${resTxt}, ${fpsTxt}) разумно от <b>${fmtPrice(est)}</b>.</div>
        <div class="budget-row">
          <input type="number" id="quiz-budget-input" class="budget-input" aria-label="Бюджет в гривнах" min="${absMin}" step="500" value="${cur}"
                 oninput="Quiz.budgetInputChanged(false)" onkeydown="if(event.key==='Enter')Quiz.budgetNext()">
        </div>
        <input type="range" id="quiz-budget-range" class="budget-slider" aria-label="Ползунок бюджета" min="${absMin}" max="400000" step="1000" value="${Math.min(Math.max(cur, absMin), 400000)}" oninput="Quiz.budgetRangeChanged(this.value)">
        <div class="chips" style="margin-top:12px">
          <button class="chip" onclick="Quiz.setBudgetChip('eco')">Экономно</button>
          <button class="chip" onclick="Quiz.setBudgetChip('rec')">Под мой запрос</button>
          <button class="chip" onclick="Quiz.setBudgetChip('plus')">С запасом</button>
          <button class="chip" onclick="Quiz.setBudgetChip('inf')">Без лимита</button>
        </div>
        <div id="quiz-budget-warn" class="quiz-sub" style="margin-top:12px"></div>
        <div class="quiz-foot">
          <button class="btn" onclick="Quiz.back()">← Назад</button>
          <button class="btn primary" onclick="Quiz.budgetNext()">Собрать варианты →</button>
        </div>
      </div>`;
    budgetInputChanged(false);
  }

  function budgetInputChanged(fromRange) {
    const inp = document.getElementById('quiz-budget-input');
    const rng = document.getElementById('quiz-budget-range');
    const warn = document.getElementById('quiz-budget-warn');
    if (!inp) return;
    const min = minBuildPrice().price;
    const est = estimateTotal(answers);
    if (rng && !fromRange) { const v = parseFloat(inp.value); if (!isNaN(v)) rng.value = Math.max(min, Math.min(400000, v)); }
    if (!warn) return;
    const v = parseFloat(inp.value);
    if (isNaN(v) || v <= 0) { warn.textContent = 'Введите сумму, например 60000'; warn.style.color = 'var(--warn)'; }
    else if (v < min) { warn.textContent = `⚠️ Ниже минимума (${fmtPrice(min)}) ПК не собирается — при продолжении поднимем до минимума.`; warn.style.color = 'var(--bad)'; }
    else if (v < est) { warn.textContent = 'За эту сумму соберём честный вариант «в бюджет» (с урезанием разрешения/графики) и вариант точно под ваш запрос — выберете на следующем экране.'; warn.style.color = 'var(--warn)'; }
    else { warn.textContent = '✓ Ваш запрос влезает в бюджет как есть.'; warn.style.color = 'var(--good)'; }
  }

  function budgetRangeChanged(val) {
    const inp = document.getElementById('quiz-budget-input');
    if (inp) inp.value = val;
    budgetInputChanged(true);
  }

  function setBudgetChip(kind) {
    const min = minBuildPrice().price;
    const est = estimateTotal(answers);
    if (kind === 'inf') { answers.budget = Infinity; idx++; showVariants(); return; }
    const v = kind === 'eco' ? Math.max(min, Math.round(est * 0.55 / 1000) * 1000)
      : kind === 'plus' ? Math.round(est * 1.5 / 1000) * 1000
      : Math.round(est * 1.05 / 1000) * 1000;
    const inp = document.getElementById('quiz-budget-input');
    if (inp) inp.value = v;
    budgetInputChanged(false);
  }

  function budgetNext() {
    const min = minBuildPrice().price;
    const inp = document.getElementById('quiz-budget-input');
    let v = inp ? parseFloat(inp.value) : NaN;
    if (isNaN(v) || v <= 0) v = min;
    answers.budget = Math.max(v, min);
    idx++;
    showVariants();
  }

  function start() {
    idx = 0;
    answers = {};
    lastBuild = null;
    render();
  }

  function back() {
    if (idx > 0) { idx--; render(); }
  }

  function answer(i) {
    const q = QUESTIONS[idx];
    if (q.custom === 'budget') return;
    const opts = optsFor(q, answers);
    if (!opts[i]) return;
    answers[q.id] = opts[i].v;
    idx++;
    if (idx >= QUESTIONS.length) showVariants();
    else render();
  }

  function showVariants() {
    const a = answers;
    const defs = [
      { key: 'budget', label: 'В ваш бюджет', budget: a.budget, gpuBoost: 0 },
      { key: 'request', label: 'Под ваш запрос', budget: Infinity, gpuBoost: 0 },
      { key: 'max', label: 'Максимум с запасом', budget: Infinity, gpuBoost: 12 },
    ];
    let vars = defs.map(d => ({ ...d, rec: recommend(a, { budget: d.budget, gpuBoost: d.gpuBoost }) }));
    vars = vars.filter((v, i) => vars.findIndex(x => Math.abs(x.rec.total - v.rec.total) <= Math.max(1500, v.rec.total * 0.025)) === i);
    varList = vars;
    varIdx = 0;
    renderVariant();
  }

  function selectVariant(i) {
    varIdx = i;
    renderVariant();
  }

  function renderVariant() {
    const v = varList[varIdx];
    if (!v) return;
    lastBuild = v.rec.build;
    lastName = v.rec.name;
    showResult(v.rec, v);
  }

  function restart() { start(); }

  function editAnswers() {
    idx = 0;
    render();
  }

  /* ---------- подбор железа ---------- */
  function usedOk(a) { return (a || answers).used === 'usedok'; }
  function fresh(list, a) {
    const l = usedOk(a) ? list : list.filter(p => !p.used);
    return l.length ? l : list;
  }
  function pickByPenalty(list, penaltyFn) {
    let best = null, bestScore = Infinity;
    list.forEach(p => { const s = penaltyFn(p); if (s < bestScore) { bestScore = s; best = p; } });
    return best;
  }

  function desiredScores(a) {
    let gpuScore = a.usage === 'office' ? 20 : a.usage === 'games' ? 48 : a.usage === 'creator' ? 55 : 52;
    if (a.res === '1440p') gpuScore += 8;
    if (a.res === '4k') gpuScore += 20;
    if (a.genre === 'aaa') gpuScore += 5;
    if (a.genre === 'esports') gpuScore += 3;
    if (a.fps === '120') gpuScore += 5;
    if (a.fps === 'max') gpuScore += 10;
    if (a.graphics === 'low') gpuScore -= 6;
    if (a.graphics === 'high') gpuScore += 4;
    if (a.graphics === 'ultra') gpuScore += 10;
    if (a.ai === 'try') gpuScore += 8;
    if (a.ai === 'serious') gpuScore += 22;
    if (a.creator === 'sometimes') gpuScore += 4;
    if (a.creator === 'regular') gpuScore += 10;
    gpuScore = Math.max(15, Math.min(100, gpuScore));

    let cpuScore = a.usage === 'office' ? 45 : a.usage === 'games' ? 68 : a.usage === 'creator' ? 78 : 70;
    if (a.creator === 'regular') cpuScore += 14;
    if (a.creator === 'sometimes') cpuScore += 7;
    if (a.workload === 'code') cpuScore += 10;
    if (a.workload === 'heavy') cpuScore += 20;
    if (a.ai === 'serious') cpuScore += 12;
    if (a.fps === 'max') cpuScore += 8;
    if (a.longevity === 'long') cpuScore += 8;
    cpuScore = Math.max(35, Math.min(100, cpuScore));
    return { gpuScore, cpuScore };
  }

  // примерная цена видеокарты по индексу мощности (якоря рынка UA, дек. 2026)
  function gpuPriceByScore(score) {
    const anchors = [[15, 3490], [28, 8490], [40, 15900], [50, 26500], [60, 38500], [70, 48500], [80, 76500], [90, 110000], [100, 198000]];
    if (score <= anchors[0][0]) return anchors[0][1];
    for (let i = 1; i < anchors.length; i++) {
      if (score <= anchors[i][0]) {
        const [x0, y0] = anchors[i - 1], [x1, y1] = anchors[i];
        return Math.round(y0 + (y1 - y0) * (score - x0) / (x1 - x0));
      }
    }
    return 198000;
  }
  function estimateTotal(a) {
    const { gpuScore } = desiredScores(a);
    return Math.round(gpuPriceByScore(gpuScore) / 0.52 / 1000) * 1000;
  }

  // адаптивные варианты бюджета — зависят от ответов выше (разрешение/FPS/графика)
  function dynamicBudgetOpts(a) {
    const est = estimateTotal(a);
    const eco = Math.max(15000, Math.round(est * 0.55 / 1000) * 1000);
    const rec = Math.round(est * 1.05 / 1000) * 1000;
    const plus = Math.round(est * 1.5 / 1000) * 1000;
    return [
      { t: `Экономно · до ${fmtPrice(eco)}`, d: 'Урежем графику и разрешение под бюджет', v: eco },
      { t: `Под ваш запрос · около ${fmtPrice(rec)}`, d: 'Разумная цена именно под ваши ответы выше', v: rec },
      { t: `С запасом · до ${fmtPrice(plus)}`, d: 'Топовое железо и запас на годы', v: plus },
      { t: 'Без лимита', d: 'Собираем максимум возможного', v: Infinity },
    ];
  }
  function optsFor(q, ans) {
    return q.id === 'budget' ? dynamicBudgetOpts(ans || {}) : q.opts;
  }

  let _minCache = null;
  function minBuildPrice() {
    if (_minCache) return _minCache;
    const byPrice = (a, b) => a.price - b.price;
    let best = null;
    const cpus = [...DB.cpu].sort(byPrice).slice(0, 90);
    for (const cpu of cpus) {
      const mb = [...DB.mb].sort(byPrice).find(m => m.socket === cpu.socket && m.ramType === cpu.ramType);
      if (!mb) continue;
      const ram = [...DB.ram].sort(byPrice).find(r => r.ramType === mb.ramType);
      if (!ram) continue;
      const cooler = [...DB.cooler].sort(byPrice).find(c => c.tdpCap >= cpu.tdp)
        || [...DB.cooler].sort((a, b) => b.tdpCap - a.tdpCap)[0];
      const ssd = [...DB.ssd].sort(byPrice)[0];
      let gpu = null, kase = null;
      for (const g of [...DB.gpu].sort(byPrice).slice(0, 14)) {
        const k = [...DB.case].sort(byPrice).find(c => c.maxGpu >= g.len);
        if (k) { gpu = g; kase = k; break; }
      }
      if (!gpu) continue;
      const build = { cpu: cpu.id, mb: mb.id, ram: ram.id, gpu: gpu.id, ssd: ssd.id, cooler: cooler.id, psu: '', case: kase.id };
      const need = Math.ceil(calcTotalWatt(build) * 1.3 / 50) * 50;
      const psu = [...DB.psu].sort(byPrice).find(p => p.watts >= need) || [...DB.psu].sort(byPrice)[0];
      build.psu = psu.id;
      const total = calcTotalPrice(build);
      if (!best || total < best.price) best = { price: total, build };
    }
    _minCache = best;
    return best;
  }

  function buildForBudget(sum) {
    const min = minBuildPrice();
    const target = Math.max(sum || 0, min.price);
    const low = target < 30000;
    const a = {
      usage: low ? 'office' : 'games', genre: low ? 'none' : 'aaa',
      res: target >= 160000 ? '4k' : target >= 70000 ? '1440p' : '1080p',
      fps: target >= 70000 ? '120' : '60',
      graphics: target >= 100000 ? 'ultra' : low ? 'low' : 'high',
      creator: 'none', ai: 'none', workload: 'office', monitors: 1,
      storage: target >= 120000 ? 2000 : target >= 50000 ? 1000 : 500,
      archive: 'ssd', wifi: 'no', quiet: 'any', casesize: 'normal', look: 'normal',
      rgb: 'any', color: 'any', longevity: 'mid',
      used: target < 100000 ? 'usedok' : 'new',
      cpubrand: 'any', gpubrand: 'any', oc: 'no', priority: 'power', platform: 'no',
      budget: target,
    };
    let want = target < 30000 ? 42 : target < 70000 ? 62 : 92;
    let rec = recommend(a, { budget: target, gpuScore: want });
    for (let i = 0; i < 8 && rec.total > target; i++) {
      want -= 8;
      rec = recommend(a, { budget: target, gpuScore: want });
    }
    // добор мощности: пока влезаем в сумму с запасом — поднимаем уровень GPU
    let guard = 0;
    while (rec.total < target * 0.88 && want < 100 && guard++ < 4) {
      const tryWant = Math.min(100, want + 9);
      const tryRec = recommend(a, { budget: target, gpuScore: tryWant });
      if (tryRec.total <= target) { want = tryWant; rec = tryRec; } else break;
    }
    if (rec.total > target) {
      // гарантия: самая дешёвая совместимая сборка каталога точно влезает в target >= min
      rec = { build: min.build, total: min.price, name: 'Минимальная сборка', gpuScore: 10, cpuScore: 20, over: false, budget: target };
    }
    return { rec, minPrice: min.price, minBuild: min.build, clamped: (sum || 0) < min.price, target };
  }

  function recommend(a, override) {
    const B = override && override.budget !== undefined ? override.budget
      : (a.budget === Infinity ? Infinity : (a.budget || 80000));
    const Bcap = B === Infinity ? 400000 : B;
    const ds = desiredScores(a);
    let gpuScore = Math.min(100, ds.gpuScore + ((override && override.gpuBoost) || 0));
    if (override && override.gpuScore !== undefined) gpuScore = Math.max(10, Math.min(100, override.gpuScore));
    const cpuScore = ds.cpuScore;

    const ramNeed = (a.workload === 'heavy' || a.creator === 'regular' || a.ai === 'serious') ? 64
      : (a.usage === 'office' && a.graphics !== 'ultra') ? 16 : 32;

    function assemble(gpuWant) {
      const cpuAlloc = Bcap * 0.18, gpuAlloc = Bcap * 0.52;
      // CPU
      let cpus = fresh(DB.cpu.filter(p =>
        (a.cpubrand === 'any' || p.name.indexOf(a.cpubrand) === 0) &&
        (a.platform !== 'yes' || /AM5|LGA1851|LGA1700/.test(p.socket))), a);
      let cpu = pickByPenalty(cpus, p => Math.abs(p.score - cpuScore) * 220 + Math.max(0, p.price - cpuAlloc * 1.35) * 0.7);
      // MB
      let mbs = DB.mb.filter(m => m.socket === cpu.socket && m.ramType === cpu.ramType);
      if (!mbs.length) mbs = DB.mb.filter(m => m.socket === cpu.socket);
      const mbAlloc = Bcap * 0.09;
      let mb = pickByPenalty(mbs, p => {
        let s = Math.abs(p.price - mbAlloc) * 0.6;
        if (a.wifi === 'yes' && !/wifi/i.test(p.name)) s += 60000;
        if (a.platform === 'yes' && /^(A|H)/.test(p.chipset || '')) s += 8000;
        return s;
      });
      // RAM
      let rams = DB.ram.filter(r => r.ramType === mb.ramType);
      const ramAlloc = Bcap * 0.075;
      let ram = pickByPenalty(rams, p => {
        const cap = volumeOf('ram', p) || 16;
        let s = Math.abs(cap - ramNeed) * 900 + Math.abs(p.price - ramAlloc) * 0.4;
        if (cap < ramNeed) s += (ramNeed - cap) * 500;
        s -= (p.speed || 0) / 60;
        return s;
      });
      // GPU
      let gpus = fresh(DB.gpu.filter(p =>
        (a.gpubrand === 'any' || p.brand === a.gpubrand) &&
        (a.ai !== 'serious' || volumeOf('gpu', p) >= 16)), a);
      let gpu = pickByPenalty(gpus, p => {
        let s = Math.abs(p.score - gpuWant) * 380 + Math.max(0, p.price - gpuAlloc * 1.35) * 0.8;
        if (p.score > gpuWant) s -= (p.score - gpuWant) * 120;
        return s;
      });
      // Case
      let cases = DB.case.filter(c => c.maxGpu >= gpu.len);
      let kase = pickByPenalty(cases, p => {
        let s = p.price * 0.35;
        if (a.casesize === 'compact' && p.rad > 280) s += 7000;
        if (a.casesize === 'big' && p.rad < 360) s += 5000;
        if (a.priority === 'compact' && p.rad > 240) s += 4000;
        if (a.color === 'white') s += /white/i.test(p.name) ? -2500 : 9000;
        if (a.color === 'black') s += /white/i.test(p.name) ? 9000 : -600;
        if (a.look === 'showcase') s += p.style === 'aquarium' ? -2500 : 4000;
        if (a.rgb === 'yes') s -= (p.fans || 0) * 500;
        return s;
      });
      // Cooler
      let coolers = DB.cooler.filter(c => c.tdpCap >= cpu.tdp * 1.12 &&
        (c.type !== 'aio360' || kase.rad >= 360) && (c.type !== 'aio280' || kase.rad >= 280) && (c.type !== 'aio240' || kase.rad >= 240));
      if (!coolers.length) coolers = DB.cooler.filter(c => c.tdpCap >= cpu.tdp * 1.12);
      if (!coolers.length) coolers = DB.cooler.slice();
      const wantAio = (a.quiet === 'silent' || cpu.tdp >= 180 || a.oc === 'yes') && kase.rad >= 280;
      let cooler = pickByPenalty(coolers, p => {
        let s = Math.abs(p.price - Bcap * 0.04) * 0.4;
        if (wantAio && p.type === 'air') s += 6000;
        if (!wantAio && p.type !== 'air' && a.quiet !== 'silent') s += 2500;
        if (a.quiet === 'silent' && p.type === 'air' && (p.towers || 1) < 2) s += 4000;
        return s;
      });
      // SSD
      let capNeed = a.storage || 1000;
      if (a.archive === 'big') capNeed = Math.max(capNeed, 2000);
      let ssds = DB.ssd.filter(s => !(s.form || '').includes('2.5'));
      let ssd = pickByPenalty(ssds, p => {
        const cap = volumeOf('ssd', p) || 500;
        let s = Math.abs(cap - capNeed) * 4 + p.price * 0.3;
        if (cap < capNeed) s += 30000;
        s -= (p.speed || 0) / 40;
        return s;
      });
      const build = { cpu: cpu.id, mb: mb.id, ram: ram.id, gpu: gpu.id, ssd: ssd.id, cooler: cooler.id, psu: '', case: kase.id };
      // PSU
      const needW = Math.ceil(calcTotalWatt(build) * (a.oc === 'yes' ? 1.5 : 1.35) / 50) * 50;
      let psus = DB.psu.filter(p => p.watts >= needW);
      if (!psus.length) psus = DB.psu.slice(-3);
      let psu = pickByPenalty(psus, p => {
        let s = Math.abs(p.price - Bcap * 0.045) * 0.5 + p.price * 0.1;
        if ((Bcap >= 120000 || a.oc === 'yes') && p.cert === 'Bronze') s += 6000;
        return s;
      });
      build.psu = psu.id;
      return build;
    }

    let build = assemble(gpuScore);
    let total = calcTotalPrice(build);
    for (let i = 0; i < 6 && B !== Infinity && total > B * 1.03; i++) {
      gpuScore = Math.max(18, gpuScore - 8);
      build = assemble(gpuScore);
      total = calcTotalPrice(build);
    }
    lastBuild = build;
    const over = B !== Infinity && total > B * 1.03;
    let name;
    if (gpuScore >= 85) name = 'Флагман';
    else if (a.usage === 'creator' && cpuScore >= 85) name = 'Рабочая станция';
    else if (gpuScore >= 66) name = 'Игровой 2K/4K';
    else if (gpuScore >= 48) name = 'Игровой FullHD+';
    else name = 'Офис и лёгкие игры';
    lastName = name;
    return { build, total, gpuScore, cpuScore, over, budget: B, name };
  }

  function showResult(rec, variant) {
    const box = el();
    if (!box) return;
    const b = rec.build;
    const games = GAMES.filter(g => !g.isScore);
    const avgFps = Math.round(games.reduce((s, g) => s + Bench.calcFps(g, b), 0) / games.length);
    const compat = compatReport(b);
    const rows = BUILD_ORDER.map(cat => {
      const c = CATEGORIES.find(x => x.id === cat);
      const p = getPart(cat, b[cat]);
      return `<div class="quiz-part">
        <div class="slot-visual">${typeof Visual !== 'undefined' ? Visual.partVisual(cat, p) : ''}</div>
        <div style="flex:1;min-width:0">
          <div class="slot-cat">${c.name}</div>
          <div style="font-weight:650;font-size:13px">${p.name}${p.used ? ' <span class="badge warn">б/у</span>' : ''}</div>
          <div class="part-spec">${partSpec(cat, p)}</div>
        </div>
        <div class="part-price">${fmtPrice(p.price)}</div>
      </div>`;
    }).join('');

    const tabs = varList.length > 1 ? `
      <div class="quiz-variants">
        ${varList.map((v, i) => `<button class="quiz-var ${i === varIdx ? 'sel' : ''}" onclick="Quiz.selectVariant(${i})"><b>${v.label}</b><span>${fmtPrice(v.rec.total)}</span></button>`).join('')}
      </div>
      ${variant && variant.key === 'budget' ? `<div class="quiz-sub">Вариант «В ваш бюджет» честно укладывается в лимит — для этого снижено разрешение/графика. Вариант «Под ваш запрос» собирает ровно то, что вы выбрали в начале, без урезания.</div>` : ''}` : '';

    box.innerHTML = `
      <div class="quiz-wrap">
        ${tabs}
        <div class="quiz-q" style="margin-top:0">Ваш ПК: ${rec.name || lastName}</div>
        <div class="quiz-sub">Подобрано по ${QUESTIONS.length} ответам · совместимость ${compat.score}% · средний FPS по нашим тестам: <b>${avgFps}</b></div>
        <div class="quiz-result-total">${fmtPrice(rec.total)}${rec.over ? ` <span class="badge warn">чуть выше бюджета ${fmtPrice(rec.budget)}</span>` : ''}</div>
        <div style="margin-top:8px">${rows}</div>
        <div class="quiz-foot" style="flex-wrap:wrap">
          <button class="btn primary" onclick="Quiz.applyResult()">Собрать этот ПК</button>
          <button class="btn" onclick="Quiz.editAnswers()">Изменить ответы</button>
          <button class="btn" onclick="Quiz.restart()">Пройти заново</button>
          <button class="btn" onclick="UI.setView('3d')">Посмотреть в 3D</button>
        </div>
        <div class="dim" style="font-size:11.5px;margin-top:10px">Цены — рынок UA, декабрь 2026. Сборку можно донастроить в каталоге: кликните по строке.</div>
      </div>`;
    const sp = box.querySelector('.quiz-q');
    if (sp) sp.textContent = 'Ваш ПК: ' + lastName;
  }

  function applyResult() {
    if (!lastBuild) return;
    UI.applyBuild(lastBuild, lastName);
    UI.setView('build');
    if (typeof Toast !== 'undefined') Toast.show('Подобранный ПК теперь в сборке', true);
  }

  return { start, back, answer, restart, editAnswers, applyResult, recommend, selectVariant, minBuildPrice, buildForBudget, budgetNext, budgetInputChanged, budgetRangeChanged, setBudgetChip, get answers() { return answers; } };
})();
