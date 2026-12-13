/* =========================================================
   UI — экраны, каталог, сборка, сравнение
   ========================================================= */

const BUILD_ORDER = ['cpu', 'mb', 'ram', 'gpu', 'ssd', 'cooler', 'psu', 'case'];

const VIEWS = [
  { id: 'build', title: 'Сборка', icon: 'build' },
  { id: '3d', title: '3D-модель', icon: 'cube' },
  { id: 'bench', title: 'Тесты', icon: 'chart' },
  { id: 'compare', title: 'Сравнение', icon: 'compare' }
];

const ESC = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');

const UI = {
  cmpCat: 'gpu',

  /* ---------- общий рендер ---------- */
  renderAll() {
    this.renderTop();
    this.renderSidebar();
    this.renderBuild();
    Bench.render();
    this.renderCompare();
    this.syncThemeButton();
  },

  renderTop() {
    const total = calcTotalPrice();
    const watt = calcTotalWatt();
    const psu = getPart('psu', state.build.psu);
    const tp = document.getElementById('top-price');
    const tw = document.getElementById('top-watt');
    if (tp) tp.textContent = fmtPrice(total);
    if (tw) tw.textContent = watt + ' / ' + psu.watts + ' Вт';
    const cur = document.getElementById('btn-currency');
    if (cur) cur.textContent = state.currency === 'UAH' ? '₴' : '$';
  },

  renderNav() {
    const nav = document.getElementById('nav');
    if (!nav) return;
    nav.innerHTML = '<div class="nav-label">Рабочее пространство</div>' +
      VIEWS.map(v => `<button class="nav-item ${state.view === v.id ? 'active' : ''}" data-view="${v.id}" onclick="UI.setView('${v.id}')">
        ${ICONS[v.icon]}<span>${v.title}</span>
      </button>`).join('') +
      `<div class="nav-label" style="margin-top:10px">Данные</div>
       <button class="nav-item" onclick="UI.openCatalog(state.activeCat)">
         ${ICONS.catalog}<span>Каталог деталей</span>
         <span class="count">${Object.values(DB).reduce((s, a) => s + a.length, 0)}</span>
       </button>`;
  },

  setView(view) {
    state.view = view;
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
    document.querySelectorAll('.nav-item[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === view));
    if (typeof Scene !== 'undefined') Scene.setActive(view === '3d');
    if (view === 'bench') Bench.render();
    if (view === 'compare') this.renderCompare();
    const main = document.getElementById('main');
    if (main) main.scrollTop = 0;
  },

  /* ---------- сайдбар ---------- */
  renderSidebar() {
    const compat = compatReport();
    const el = document.getElementById('side-compat');
    if (el) {
      el.textContent = compat.score + '%';
      el.style.color = compat.errors ? 'var(--bad)' : compat.warns ? 'var(--warn)' : 'var(--good)';
    }
    const parts = document.getElementById('side-parts');
    if (!parts) return;
    parts.innerHTML = BUILD_ORDER.map(cat => {
      const c = CATEGORIES.find(x => x.id === cat);
      const p = getPart(cat, state.build[cat]);
      const st = compat.byCat[cat];
      return `<button class="side-part ${st === 'err' ? 'missing' : ''}" onclick="UI.openCatalog('${cat}')" title="${ESC(p.name)}">
        <span class="dot" style="${st === 'err' ? 'background:var(--bad)' : st === 'warn' ? 'background:var(--warn)' : ''}"></span>
        <span class="sp-name">${c.name}</span>
        <span class="sp-cat">${fmtPrice(p.price)}</span>
      </button>`;
    }).join('');
  },

  /* ---------- экран сборки ---------- */
  renderBuild() {
    const presets = document.getElementById('presets');
    if (presets) {
      presets.innerHTML = PRESETS.map((pr, i) => `
        <button class="preset" onclick="UI.applyPreset(${i})">
          <div class="p-num">СБОРКА 0${i + 1}</div>
          <div class="p-name">${pr.name.replace(/^\d+\.\s*/, '')}</div>
          <div class="p-sub">${pr.sub}</div>
          <div class="p-price">${fmtPrice(calcTotalPrice(pr.build))}</div>
        </button>`).join('');
    }

    const slots = document.getElementById('slots');
    if (slots) {
      const compat = compatReport();
      slots.innerHTML = BUILD_ORDER.map(cat => {
        const c = CATEGORIES.find(x => x.id === cat);
        const p = getPart(cat, state.build[cat]);
        const st = compat.byCat[cat];
        return `<button class="slot ${st === 'err' ? 'warn' : ''}" onclick="UI.openCatalog('${cat}')" title="${ESC(p.name)}">
          <div class="slot-icon">${ICONS[cat]}</div>
          <div class="slot-main">
            <div class="slot-cat">${c.name}</div>
            <div class="slot-name">${p.name}</div>
            <div class="slot-spec">${partSpec(cat, p)}</div>
          </div>
          <div class="slot-price">${fmtPrice(p.price)}</div>
          <div class="slot-chev">${ICONS.chevron}</div>
        </button>`;
      }).join('');
    }

    this.renderRail();
  },

  renderRail() {
    const rail = document.getElementById('rail');
    if (!rail) return;
    const compat = compatReport();
    const total = calcTotalPrice();
    const watts = compat.watts;
    const psu = getPart('psu', state.build.psu);
    const load = Math.round((watts / psu.watts) * 100);
    const ringColor = compat.errors ? 'var(--bad)' : compat.warns ? 'var(--warn)' : 'var(--good)';
    const icon = (ok, level) => ok ? ICONS.check : (level === 'warn' ? ICONS.alert : ICONS.alert);

    const insight = compat.errors
      ? { cls: '', text: 'Есть несовместимые детали — замените отмеченные комплектующие.' }
      : compat.warns
        ? { cls: '', text: 'Сборка рабочая, но есть замечания по запасу мощности.' }
        : { cls: 'ok', text: 'Все проверки пройдены: сокет, память, питание, размеры.' };

    rail.innerHTML = `
      <div class="card total-card">
        <div class="total-label">Итого за сборку</div>
        <div class="total-value" id="rail-total">${fmtPrice(total)}</div>
        <div class="total-sub">${BUILD_ORDER.length} комплектующих · цены UA, декабрь 2026</div>

        <div class="ring-row">
          <div class="ring" style="--pct:${compat.score};background:conic-gradient(${ringColor} ${compat.score}%, var(--surface-3) 0)"><b>${compat.score}%</b></div>
          <div class="rt">
            <b>Совместимость</b>
            <span>${compat.errors ? compat.errors + ' ошибок' : compat.warns ? compat.warns + ' замечаний' : 'без ошибок'}</span>
          </div>
        </div>

        <div class="meter">
          <div class="meter-head"><span>Потребление</span><b>${watts} Вт</b></div>
          <div class="meter-track"><div class="meter-fill ${load < 60 ? 'good' : load < 85 ? 'warn' : 'bad'}" style="width:${Math.min(100, load)}%"></div></div>
          <div class="meter-head" style="margin-top:6px"><span>БП ${psu.watts} Вт</span><b>${load}%</b></div>
        </div>

        <div class="compat-list">
          ${compat.items.map(it => `<div class="compat-item ${it.ok ? 'ok' : it.level}">
            <span class="ci">${icon(it.ok, it.level)}</span><span>${it.text}</span>
          </div>`).join('')}
        </div>
      </div>

      <div class="insight ${insight.cls}">
        ${insight.cls ? ICONS.check : ICONS.info}
        <span>${insight.text}</span>
      </div>

      <div class="card" style="padding:12px;display:flex;flex-direction:column;gap:7px">
        <button class="btn block" onclick="UI.copyBuild()">📋 Скопировать список</button>
        <button class="btn block" onclick="UI.setView('bench')">📊 Прогнать тесты</button>
        <button class="btn block" onclick="UI.exportBuild()">💾 Сохранить в файл</button>
        <button class="btn block" onclick="UI.importBuild()">📂 Загрузить из файла</button>
      </div>`;
  },

  applyPreset(idx) {
    state.prevBuild = { ...state.build };
    state.build = { ...PRESETS[idx].build };
    state.buildName = PRESETS[idx].name.replace(/^\d+\.\s*/, '');
    Store.save();
    this.renderAll();
    Toast.show(`Загружена сборка «${state.buildName}»`, true);
  },

  applyBuild(build, name) {
    state.prevBuild = { ...state.build };
    state.build = { ...build };
    if (name) state.buildName = name;
    Store.save();
    this.renderAll();
  },

  /* ---------- каталог ---------- */
  openCatalog(cat) {
    if (cat) {
      state.activeCat = cat;
      state.activeSeries = 'Все';
      state.search = '';
    }
    const drawer = document.getElementById('drawer');
    const scrim = document.getElementById('scrim');
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    scrim.classList.add('show');
    this.renderCatalog();
    setTimeout(() => document.getElementById('search')?.focus(), 260);
  },

  closeCatalog() {
    document.getElementById('drawer').classList.remove('open');
    document.getElementById('drawer').setAttribute('aria-hidden', 'true');
    document.getElementById('scrim').classList.remove('show');
    this.renderBuild();
  },

  setCat(cat) {
    state.activeCat = cat;
    state.activeSeries = 'Все';
    this.renderCatalog();
  },

  setSeries(s) {
    state.activeSeries = s;
    this.renderCatalog();
  },

  onSearch(v) {
    state.search = v;
    this.renderCatalog();
  },

  setSort(v) {
    state.sort = v;
    this.renderCatalog();
  },

  renderCatalog() {
    const cat = state.activeCat;
    const meta = CATEGORIES.find(c => c.id === cat);

    const title = document.getElementById('drawer-title');
    const sub = document.getElementById('drawer-sub');
    if (title) title.textContent = meta ? meta.name : 'Каталог';
    if (sub) sub.textContent = meta ? `${DB[cat].length} моделей · выберите замену` : '';

    const rail = document.getElementById('cat-rail');
    if (rail) {
      rail.innerHTML = CATEGORIES.map(c => `<button class="${c.id === cat ? 'active' : ''}" onclick="UI.setCat('${c.id}')">
        ${ICONS[c.id]}<span>${c.name}</span>
      </button>`).join('');
    }

    const series = ['Все', ...new Set(DB[cat].map(p => p.series))];
    const chips = document.getElementById('series-chips');
    if (chips) {
      chips.innerHTML = series.map(s => `<button class="chip ${state.activeSeries === s ? 'active' : ''}" onclick="UI.setSeries('${ESC(s)}')">${s}</button>`).join('');
    }

    const search = document.getElementById('search');
    if (search && search.value !== state.search) search.value = state.search;

    const q = normalizeQuery(state.search);
    let list;
    if (q.length >= 2) {
      list = [];
      CATEGORIES.forEach(c => {
        DB[c.id].forEach(item => {
          const hay = normalizeQuery(`${item.name} ${item.series} ${item.socket || ''} ${item.vram || ''} ${item.cores || ''}`);
          if (q.split(/\s+/).every(t => hay.indexOf(t) >= 0)) list.push({ ...item, _cat: c.id });
        });
      });
    } else {
      list = DB[cat]
        .filter(p => state.activeSeries === 'Все' || p.series === state.activeSeries)
        .map(p => ({ ...p, _cat: cat }));
    }

    if (state.sort === 'score_desc') list.sort((a, b) => b.score - a.score);
    if (state.sort === 'price_asc') list.sort((a, b) => a.price - b.price);
    if (state.sort === 'price_desc') list.sort((a, b) => b.price - a.price);

    const box = document.getElementById('cat-list');
    if (!box) return;
    if (!list.length) {
      box.innerHTML = `<div class="empty">Ничего не найдено по запросу «${ESC(state.search)}»</div>`;
      return;
    }

    box.innerHTML = list.map(p => {
      const c = p._cat;
      const selected = state.build[c] === p.id;
      const cName = CATEGORIES.find(x => x.id === c).name;
      const used = p.used ? '<span class="badge warn">б/у</span>' : '';
      return `<div class="part ${selected ? 'selected' : ''}">
        <div class="part-main">
          <div class="part-name">${p.name} ${used}</div>
          <div class="part-spec">${q.length >= 2 ? `<b>${cName}</b> · ` : ''}${partSpec(c, p)}</div>
          <div class="part-score">
            <div class="ps-track"><div class="ps-fill" style="width:${p.score}%"></div></div>
            <span class="ps-num">${p.score}/100</span>
          </div>
        </div>
        <div class="part-right">
          <div class="part-price">${fmtPrice(p.price)}<small>${state.currency === 'UAH' ? 'в магазинах UA' : 'курс ' + state.usdRate + ' ₴'}</small></div>
          <div class="part-actions">
            <button class="btn sm ${selected ? '' : 'primary'}" onclick="UI.select('${c}','${p.id}')">${selected ? 'В сборке' : 'Выбрать'}</button>
            <button class="btn sm ic" title="Сравнить" onclick="UI.comparePart('${c}','${p.id}')">${ICONS.scale}</button>
          </div>
        </div>
      </div>`;
    }).join('');
  },

  select(cat, id) {
    const notes = Store.selectPart(cat, id);
    const p = getPart(cat, id);
    this.renderAll();
    if (notes.length) {
      Toast.show(`<b>${p.name.split('(')[0].trim()}</b> · автозамена: ${notes.join(', ')}`, true);
    } else {
      Toast.show(`<b>${p.name.split('(')[0].trim()}</b> установлен`, true);
    }
    this.closeCatalog();
  },

  comparePart(cat, id) {
    this.cmpCat = cat;
    if (state.compareA.cat !== cat) {
      state.compareA = { cat, id };
      const other = DB[cat].find(p => p.id !== id);
      state.compareB = { cat, id: other.id };
    } else if (state.compareA.id !== id) {
      state.compareB = { ...state.compareA };
      state.compareA = { cat, id };
    }
    this.closeCatalog();
    this.setView('compare');
    this.renderCompare();
  },

  /* ---------- сравнение ---------- */
  renderCompare() {
    const cats = document.getElementById('cmp-cats');
    const cat = this.cmpCat;

    if (cats) {
      cats.innerHTML = CATEGORIES.map(c => `<button class="chip ${c.id === cat ? 'active' : ''}" onclick="UI.setCmpCat('${c.id}')">${c.name}</button>`).join('');
    }

    if (state.compareA.cat !== cat) {
      state.compareA = { cat, id: DB[cat][0].id };
      state.compareB = { cat, id: DB[cat][1].id };
    }
    if (state.compareB.cat !== cat) state.compareB = { cat, id: DB[cat][1].id };

    const opts = DB[cat].map(p => `<option value="${p.id}" ${state.compareA.id === p.id ? 'selected' : ''}>${p.name}</option>`).join('');
    const optsB = DB[cat].map(p => `<option value="${p.id}" ${state.compareB.id === p.id ? 'selected' : ''}>${p.name}</option>`).join('');
    const selA = document.getElementById('cmp-a');
    const selB = document.getElementById('cmp-b');
    if (selA) selA.innerHTML = opts;
    if (selB) selB.innerHTML = optsB;

    const a = getPart(cat, state.compareA.id);
    const b = getPart(cat, state.compareB.id);

    const rows = (p, other) => {
      const priceWin = p.price < other.price;
      const scoreWin = p.score > other.score;
      let extra = '';
      if (p.tdp) extra += `<div class="cmp-stat"><span>TDP</span><b class="${p.tdp < other.tdp ? 'win' : ''}">${p.tdp} Вт</b></div>`;
      if (p.vram) extra += `<div class="cmp-stat"><span>Память GPU</span><b>${p.vram}</b></div>`;
      if (p.cores) extra += `<div class="cmp-stat"><span>Ядра / потоки</span><b>${p.cores}</b></div>`;
      if (p.socket) extra += `<div class="cmp-stat"><span>Сокет</span><b>${p.socket}</b></div>`;
      if (p.watts) extra += `<div class="cmp-stat"><span>Мощность</span><b class="${p.watts > other.watts ? 'win' : ''}">${p.watts} Вт</b></div>`;
      if (p.tdpCap) extra += `<div class="cmp-stat"><span>Рассеивание</span><b class="${p.tdpCap > other.tdpCap ? 'win' : ''}">${p.tdpCap} Вт</b></div>`;
      if (p.maxGpu) extra += `<div class="cmp-stat"><span>Лимит GPU</span><b class="${p.maxGpu > other.maxGpu ? 'win' : ''}">${p.maxGpu} мм</b></div>`;
      return `
        <div class="cmp-name">${p.name}</div>
        <div class="cmp-stat"><span>Цена</span><b class="${priceWin ? 'win' : 'lose'}">${fmtPrice(p.price)}</b></div>
        <div class="cmp-stat"><span>Индекс мощности</span><b class="${scoreWin ? 'win' : 'lose'}">${p.score}/100</b></div>
        ${extra}
        <button class="btn primary block" style="margin-top:12px" onclick="UI.select('${cat}','${p.id}')">Поставить в сборку</button>`;
    };

    const bodyA = document.getElementById('cmp-a-body');
    const bodyB = document.getElementById('cmp-b-body');
    if (bodyA) bodyA.innerHTML = rows(a, b);
    if (bodyB) bodyB.innerHTML = rows(b, a);

    this.renderBuildDiff();
  },

  setCmpCat(cat) {
    this.cmpCat = cat;
    state.compareA = { cat, id: DB[cat][0].id };
    state.compareB = { cat, id: DB[cat][1].id };
    this.renderCompare();
  },

  onCompareSelect(side, id) {
    if (side === 'a') state.compareA = { cat: this.cmpCat, id };
    else state.compareB = { cat: this.cmpCat, id };
    this.renderCompare();
  },

  swapCompare() {
    const t = state.compareA;
    state.compareA = state.compareB;
    state.compareB = t;
    this.renderCompare();
  },

  pinBuildB() {
    state.pinnedB = { ...state.build };
    Store.save();
    this.renderBuildDiff();
    Toast.show('Текущая сборка сохранена как №2');
  },

  renderBuildDiff() {
    const table = document.getElementById('build-diff');
    if (!table) return;
    const b1 = state.build;
    const b2 = state.pinnedB || PRESETS[3].build;

    const price1 = calcTotalPrice(b1), price2 = calcTotalPrice(b2);
    const watt1 = calcTotalWatt(b1), watt2 = calcTotalWatt(b2);
    const fps1 = Bench.avgFps(), fps2 = Math.round(GAMES.filter(g => !g.isScore).reduce((s, g) => s + Bench.calcFps(g, b2), 0) / GAMES.filter(g => !g.isScore).length);

    const cls = (x, y, higher = true) => x === y ? '' : (higher ? x > y : x < y) ? 'win' : '';

    table.innerHTML = `
      <thead><tr><th>Параметр</th><th style="text-align:right">Сборка №1</th><th style="text-align:right">Сборка №2</th></tr></thead>
      <tbody>
        <tr><td>Стоимость</td><td class="num ${cls(price1, price2, false)}">${fmtPrice(price1)}</td><td class="num ${cls(price2, price1, false)}">${fmtPrice(price2)}</td></tr>
        <tr><td>Потребление</td><td class="num ${cls(watt1, watt2, false)}">${watt1} Вт</td><td class="num ${cls(watt2, watt1, false)}">${watt2} Вт</td></tr>
        <tr><td>Средний FPS</td><td class="num ${cls(fps1, fps2)}">${fps1}</td><td class="num ${cls(fps2, fps1)}">${fps2}</td></tr>
        <tr><td>Процессор</td><td>${getPart('cpu', b1.cpu).name}</td><td>${getPart('cpu', b2.cpu).name}</td></tr>
        <tr><td>Видеокарта</td><td>${getPart('gpu', b1.gpu).name}</td><td>${getPart('gpu', b2.gpu).name}</td></tr>
        <tr><td>Совместимость</td><td class="num ${cls(compatReport(b1).score, compatReport(b2).score)}">${compatReport(b1).score}%</td><td class="num ${cls(compatReport(b2).score, compatReport(b1).score)}">${compatReport(b2).score}%</td></tr>
      </tbody>`;
  },

  /* ---------- действия ---------- */
  toggleTheme() {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = state.theme;
    Store.save();
    this.syncThemeButton();
  },

  syncThemeButton() {
    const btn = document.getElementById('btn-theme');
    if (btn) btn.innerHTML = state.theme === 'light' ? ICONS.moon : ICONS.sun;
  },

  toggleCurrency() {
    state.currency = state.currency === 'UAH' ? 'USD' : 'UAH';
    Store.save();
    this.renderAll();
    if (state.view === '3d') Scene.setActive(true);
  },

  randomize() {
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const cpu = pick(DB.cpu);
    const mbs = DB.mb.filter(m => m.socket === cpu.socket && m.ramType === cpu.ramType);
    const mb = mbs.length ? pick(mbs) : DB.mb.find(m => m.socket === cpu.socket) || DB.mb[0];
    const rams = DB.ram.filter(r => r.ramType === mb.ramType);
    const ram = rams.length ? pick(rams) : DB.ram[0];
    const gpu = pick(DB.gpu);
    const cases = DB.case.filter(c => c.maxGpu >= gpu.len);
    const kase = cases.length ? pick(cases) : DB.case[DB.case.length - 1];
    let coolers = DB.cooler.filter(c => c.tdpCap >= cpu.tdp);
    if (!coolers.length) coolers = [DB.cooler[DB.cooler.length - 1]];
    let cooler = pick(coolers);
    if (cooler.type === 'aio360' && kase.rad < 360) cooler = DB.cooler.find(c => c.type !== 'aio360') || cooler;

    const build = {
      cpu: cpu.id, mb: mb.id, ram: ram.id, gpu: gpu.id, ssd: pick(DB.ssd).id,
      cooler: cooler.id, psu: '', case: kase.id
    };
    const watts = calcTotalWatt(build);
    build.psu = (DB.psu.find(p => p.watts >= watts + 100) || DB.psu[DB.psu.length - 1]).id;

    this.applyBuild(build, 'Случайная сборка');
    Toast.show('Собрана случайная совместимая конфигурация', true);
  },

  copyBuild() {
    const lines = [];
    lines.push('PCBuilder UA 2026 — ' + state.buildName);
    BUILD_ORDER.forEach(cat => {
      const p = getPart(cat, state.build[cat]);
      lines.push('• ' + CATEGORIES.find(c => c.id === cat).name + ': ' + p.name + ' — ' + fmtPrice(p.price));
    });
    const compat = compatReport();
    lines.push('');
    lines.push('Итого: ' + fmtPrice(calcTotalPrice()) + ' · ' + compat.watts + ' Вт · совместимость ' + compat.score + '%');
    const text = lines.join('\n');

    const done = () => Toast.show('Список сборки скопирован');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => this.fallbackCopy(text, done));
    } else {
      this.fallbackCopy(text, done);
    }
  },

  fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { Toast.show('Не удалось скопировать'); }
    document.body.removeChild(ta);
  },

  exportBuild() {
    const data = {
      app: 'PCBuilder UA 2026',
      buildName: state.buildName,
      created: new Date().toISOString(),
      build: state.build,
      total: calcTotalPrice(),
      parts: BUILD_ORDER.reduce((o, c) => {
        const p = getPart(c, state.build[c]);
        o[c] = { id: p.id, name: p.name, price: p.price };
        return o;
      }, {})
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'pcbuild-' + Date.now() + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    Toast.show('Сборка сохранена в JSON');
  },

  undo() {
    if (Store.undo()) {
      this.renderAll();
      Toast.hide();
      Toast.show('Изменение отменено');
    }
  },

  importBuild() {
    const input = document.getElementById('import-file');
    if (input) { input.value = ''; input.click(); }
  },

  loadBuildFile(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        const b = data && data.build;
        if (!b || typeof b !== 'object') throw new Error('bad format');
        const next = {};
        let applied = 0;
        CATEGORIES.forEach(c => {
          if (b[c.id] && DB[c.id].some(p => p.id === b[c.id])) {
            next[c.id] = b[c.id];
            applied++;
          }
        });
        if (applied < CATEGORIES.length) throw new Error('incomplete');
        this.applyBuild(next, data.buildName || 'Импортированная сборка');
        Toast.show('Сборка загружена из файла', true);
      } catch (e) {
        Toast.show('Не удалось прочитать файл сборки');
      }
    };
    reader.readAsText(file);
  }
};

/* ---------- поиск с транслитерацией ---------- */
function normalizeQuery(str) {
  const map = {
    'райзен': 'ryzen', 'рузен': 'ryzen', 'ксеон': 'xeon', 'зеон': 'xeon',
    'интел': 'intel', 'кор': 'core', 'ультра': 'ultra', 'ай5': 'i5', 'ай7': 'i7', 'ай9': 'i9', 'ай3': 'i3',
    'ртх': 'rtx', 'гтх': 'gtx', 'рх': 'rx', 'радеон': 'radeon', 'нвидиа': 'nvidia',
    'повер': 'powercolor', 'кулер': 'cooler', 'сапфир': 'sapphire', 'нитро': 'nitro',
    'хт': 'xt', 'супер': 'super', 'ти': 'ti', 'х3д': 'x3d', 'в4': 'v4', 'в3': 'v3',
    'память': 'ram', 'озу': 'ram', 'бп': 'psu', 'проц': 'cpu', 'видюха': 'gpu'
  };
  let s = str.toLowerCase().trim();
  Object.keys(map).forEach(k => { s = s.split(k).join(map[k]); });
  return s.replace(/[-_]/g, ' ');
}
