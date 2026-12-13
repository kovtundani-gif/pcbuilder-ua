/* =========================================================
   UI — экраны, каталог, сборка, сравнение
   ========================================================= */

const BUILD_ORDER = ['cpu', 'mb', 'ram', 'gpu', 'ssd', 'cooler', 'psu', 'case'];

const VIEWS = [
  { id: 'build', title: 'Сборка', icon: 'build' },
  { id: '3d', title: '3D-модель', icon: 'cube' },
  { id: 'bench', title: 'Тесты', icon: 'chart' },
  { id: 'compare', title: 'Сравнение', icon: 'compare' },
  { id: 'quiz', title: 'Подбор ПК', icon: 'scale' }
];

const ESC = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');

function escHtml(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* ---------- производитель / частота / объём для фильтров и сортировки ---------- */
const MAKER_PREFIXES = ['be quiet!', 'Fractal Design', 'Cooler Master', 'Lian Li', 'TeamGroup', 'PowerColor',
  'Thermalright', 'ID-COOLING', 'SilentiumPC', 'Super Flower', '2E Gaming', 'Sapphire', 'Gigabyte', 'ASRock',
  'DeepCool', 'Machinist', 'Huananzhi', 'GameMax', 'Montech', 'Inno3D', 'Gainward', 'GUNNIR', 'Zotac', 'Palit',
  'Endorfy', 'PCCooler', 'Seasonic', 'Chieftec', 'Thermaltake', 'AeroCool', 'Goodram', 'Seagate', 'Crucial',
  'Samsung', 'Kingston', 'Corsair', 'Patriot', 'Lexar', 'ADATA', 'Arctic', 'Noctua', 'Zalman', 'Jonsbo',
  'Vinga', 'ASUS', 'MSI', 'XFX', 'PNY', 'WD', 'XPG', 'FSP', 'SAMA', 'AMD', 'Intel', 'NVIDIA', 'G.Skill', 'EVGA'];

function makerOf(cat, p) {
  if (p.maker) return p.maker;
  if (p.brand === 'nvidia') return 'NVIDIA';
  if (p.brand === 'amd') return 'AMD';
  if (p.brand === 'intel') return 'Intel';
  const n = p.name || '';
  if (/^DDR4\s*ECC/i.test(n)) return 'Серверная (ECC)';
  for (const m of MAKER_PREFIXES) if (n.toLowerCase().indexOf(m.toLowerCase()) === 0) return m;
  return n.split(/\s+/).slice(0, 2).join(' ') || '—';
}

const GPU_CLOCKS = [
  ['5090', 2407], ['5080', 2622], ['5070 Ti', 2452], ['5070', 2512], ['5060 Ti', 2572], ['5060', 2512], ['5050', 2572],
  ['4070 Ti SUPER', 2670], ['4070 Ti', 2610], ['4070 SUPER', 2475], ['4070', 2475], ['4060 Ti', 2535], ['4060', 2460],
  ['3090 Ti', 1860], ['3090', 1695], ['3080 Ti', 1665], ['3080', 1710], ['3070 Ti', 1770], ['3070', 1725], ['3060 Ti', 1665], ['3060', 1777], ['3050', 1777],
  ['2080 Ti', 1545], ['2070 SUPER', 1770], ['1660 SUPER', 1785], ['1660 Ti', 1770],
  ['9070 XT', 3060], ['9070', 2700], ['9060 XT', 3130], ['9060', 2970], ['7900 XTX', 2500], ['7800 XT', 2430],
  ['7700 XT', 2544], ['7600 XT', 2755], ['7600', 2655], ['6950 XT', 2310], ['6900 XT', 2250], ['6800 XT', 2250],
  ['6800', 2105], ['6750 XT', 2600], ['6700 XT', 2581], ['6650 XT', 2689], ['6600 XT', 2593], ['6600', 2491],
  ['6500 XT', 2815], ['5700 XT', 1905], ['5600 XT', 1560], ['580', 1340], ['5500 XT', 1845],
  ['B580', 2740], ['B570', 2500], ['A770', 2100], ['A750', 2050], ['A580', 2000]
];

function freqOf(cat, p) {
  if (cat === 'cpu') { const g = parseFloat(p.clock); return isNaN(g) ? 0 : Math.round(g * 1000); } // ГГц -> МГц
  if (cat === 'ram' || cat === 'ssd') return p.speed || 0;
  if (cat === 'gpu') {
    if (p.clock) return p.clock;
    const n = p.name || '';
    for (const [k, v] of GPU_CLOCKS) if (n.indexOf(k) >= 0) return v;
    return 1500 + (p.score || 0) * 10;
  }
  return 0;
}

function volumeOf(cat, p) {
  if (cat === 'cpu') return parseInt(p.cores || '0', 10) || 0;
  if (cat === 'gpu') { const m = (p.vram || '').match(/(\d+)\s*GB/); return m ? +m[1] : 0; }
  if (cat === 'ram') return p.capacity || (parseInt((p.name || '').match(/(\d+)\s*GB/)?.[1] || '0', 10));
  if (cat === 'ssd') {
    if (p.capacity) return p.capacity;
    const s = p.series || '';
    if (/ТБ/.test(s)) { const n = parseFloat(s); return isNaN(n) ? 0 : n * 1000; }
    return parseInt(s, 10) || 0;
  }
  if (cat === 'cooler') return p.tdpCap || 0;
  if (cat === 'psu') return p.watts || 0;
  if (cat === 'case') return p.maxGpu || 0;
  return 0;
}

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
    document.querySelectorAll('.nav-item[data-view], .mnav-item[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === view));
    if (typeof Scene !== 'undefined') Scene.setActive(view === '3d');
    if (view === 'bench') Bench.render();
    if (view === 'compare') this.renderCompare();
    if (view === 'quiz' && typeof Quiz !== 'undefined' && !document.querySelector('#quiz-body .quiz-wrap')) Quiz.start();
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
          <span class="p-num">СБОРКА 0${i + 1}</span>
          <span class="p-name">${pr.name.replace(/^\d+\.\s*/, '')}</span>
          <span class="p-sub">${pr.sub}</span>
          <span class="p-price">${fmtPrice(calcTotalPrice(pr.build))}</span>
        </button>`).join('');
    }

    const slots = document.getElementById('slots');
    if (slots) {
      const compat = compatReport();
      slots.innerHTML = BUILD_ORDER.map(cat => {
        const c = CATEGORIES.find(x => x.id === cat);
        const p = getPart(cat, state.build[cat]);
        const st = compat.byCat[cat];
        return `<button class="slot ${st === 'err' ? 'warn' : ''}" onclick="UI.openCatalog('${cat}')" title="${ESC(p.name)}" aria-label="${ESC(c.name)}: ${ESC(p.name)}. Открыть каталог">
          <span class="slot-visual">${typeof Visual !== 'undefined' ? Visual.partVisual(cat, p) : ICONS[cat]}</span>
          <span class="slot-main">
            <span class="slot-cat">${c.name}</span>
            <span class="slot-name">${p.name}</span>
            <span class="slot-spec">${partSpec(cat, p)}</span>
          </span>
          <span class="slot-price">${fmtPrice(p.price)}</span>
          <span class="slot-chev">${ICONS.chevron}</span>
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

    const minP = (typeof Quiz !== 'undefined' && Quiz.minBuildPrice) ? Quiz.minBuildPrice().price : 0;

    rail.innerHTML = `
      <div class="card" style="padding:12px;margin-bottom:12px">
        <div style="font-weight:700;font-size:12.5px;margin-bottom:4px">Собрать ПК до суммы</div>
        <div class="dim" style="font-size:11px;margin-bottom:8px">Минимум в каталоге: <b>${fmtPrice(minP)}</b></div>
        <div style="display:flex;gap:8px">
          <input type="number" id="budget-sum" class="budget-input" aria-label="Сумма бюджета в гривнах" min="0" step="500" placeholder="Напр. 60 000"
                 onkeydown="if(event.key==='Enter')UI.buildByBudget()" style="flex:1;min-width:0">
          <button class="btn primary" onclick="UI.buildByBudget()" style="flex:none">Собрать</button>
        </div>
      </div>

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
        <button class="btn block" onclick="UI.copyBuild()">Скопировать список</button>
        <button class="btn block" onclick="UI.setView('bench')">Прогнать тесты</button>
        <button class="btn block" onclick="UI.exportBuild()">Сохранить в файл</button>
        <button class="btn block" onclick="UI.importBuild()">Загрузить из файла</button>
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
      state.maker = '';
      state.catLimit = 60;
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
    state.maker = '';
    state.catLimit = 60;
    this.renderCatalog();
  },

  moreCatalog() {
    state.catLimit = (state.catLimit || 60) + 60;
    state._keepScroll = true;
    this.renderCatalog();
  },

  setMaker(v) {
    state.maker = v || '';
    state.catLimit = 60;
    this.renderCatalog();
  },

  toggleOnlyNew() {
    state.onlyNew = !state.onlyNew;
    state.catLimit = 60;
    this.renderCatalog();
  },

  setSeries(s) {
    state.activeSeries = s;
    state.catLimit = 60;
    this.renderCatalog();
  },

  onSearch(v) {
    state.search = v;
    state.catLimit = 60;
    this.renderCatalog();
  },

  setSort(v) {
    state.sort = v;
    state.catLimit = 60;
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

    const makers = [...new Set(DB[cat].map(p => makerOf(cat, p)))].sort((a, b) => a.localeCompare(b, 'ru'));
    if (state.maker && !makers.includes(state.maker)) state.maker = '';
    const makerSel = document.getElementById('maker-select');
    if (makerSel) {
      makerSel.innerHTML = `<option value="">Все производители</option>` +
        makers.map(m => `<option value="${ESC(m)}" ${state.maker === m ? 'selected' : ''}>${escHtml(m)}</option>`).join('');
    }
    const onlyNewBtn = document.getElementById('btn-onlynew');
    if (onlyNewBtn) onlyNewBtn.classList.toggle('active', !!state.onlyNew);

    const search = document.getElementById('search');
    if (search && search.value !== state.search) search.value = state.search;

    const q = normalizeQuery(state.search);
    let list;
    if (q.length >= 2) {
      list = [];
      CATEGORIES.forEach(c => {
        DB[c.id].forEach(item => {
          if (state.onlyNew && item.used) return;
          if (state.maker && makerOf(c.id, item) !== state.maker) return;
          const hay = normalizeQuery(`${item.name} ${item.series} ${makerOf(c.id, item)} ${item.socket || ''} ${item.vram || ''} ${item.cores || ''} ${item.speed || ''}`);
          if (q.split(/\s+/).every(t => hay.indexOf(t) >= 0)) list.push({ ...item, _cat: c.id });
        });
      });
    } else {
      list = DB[cat]
        .filter(p => state.activeSeries === 'Все' || p.series === state.activeSeries)
        .filter(p => !state.maker || makerOf(cat, p) === state.maker)
        .filter(p => !state.onlyNew || !p.used)
        .map(p => ({ ...p, _cat: cat }));
    }

    const sortMode = state.sort || 'score_desc';
    if (sortMode === 'score_desc') list.sort((a, b) => b.score - a.score);
    else if (sortMode === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (sortMode === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (sortMode === 'maker_asc') list.sort((a, b) => makerOf(a._cat, a).localeCompare(makerOf(b._cat, b), 'ru') || b.score - a.score);
    else if (sortMode === 'freq_desc') list.sort((a, b) => freqOf(b._cat, b) - freqOf(a._cat, a));
    else if (sortMode === 'tdp_desc') list.sort((a, b) => ((b.tdp ?? b.tdpCap ?? b.watts) || 0) - ((a.tdp ?? a.tdpCap ?? a.watts) || 0));
    else if (sortMode === 'volume_desc') list.sort((a, b) => volumeOf(b._cat, b) - volumeOf(a._cat, a));
    else if (sortMode === 'name_asc') list.sort((a, b) => a.name.localeCompare(b.name, 'ru'));

    const cntEl = document.getElementById('cat-count');
    if (cntEl) cntEl.textContent = q.length >= 2 ? `найдено: ${list.length}` : `${list.length} из ${DB[cat].length}`;

    const box = document.getElementById('cat-list');
    if (!box) return;
    if (!list.length) {
      box.innerHTML = `<div class="empty">Ничего не найдено по запросу «${ESC(state.search)}»</div>`;
      return;
    }

    const limit = state.catLimit || 60;
    const shown = list.slice(0, limit);
    const keepScroll = state._keepScroll ? box.scrollTop : 0;
    state._keepScroll = false;
    box.innerHTML = shown.map(p => {
      const c = p._cat;
      const selected = state.build[c] === p.id;
      const cName = CATEGORIES.find(x => x.id === c).name;
      const used = p.used ? '<span class="badge warn">б/у</span>' : '';
      return `<div class="part ${selected ? 'selected' : ''}">
        <div class="part-visual">${typeof Visual !== 'undefined' ? Visual.partVisual(c, p) : ''}</div>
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
    }).join('') + (list.length > shown.length
      ? `<button class="btn block" style="margin:6px 2px 10px" onclick="UI.moreCatalog()">Показать ещё · осталось ${list.length - shown.length} из ${list.length}</button>`
      : '');
    box.scrollTop = keepScroll;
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
        <div class="cmp-visual">${typeof Visual !== 'undefined' ? Visual.partVisual(cat, p) : ''}</div>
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
    if (table.parentElement) table.parentElement.classList.add('diff-scroll');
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

  buildByBudget() {
    const inp = document.getElementById('budget-sum');
    const v = inp ? parseFloat(inp.value) : NaN;
    if (isNaN(v) || v <= 0) {
      Toast.show('Введите сумму бюджета в гривнах');
      if (inp) inp.focus();
      return;
    }
    const res = Quiz.buildForBudget(v);
    this.applyBuild(res.rec.build, `ПК до ${fmtPrice(res.target)}`);
    Toast.show(res.clamped
      ? `Ниже минимума (${fmtPrice(res.minPrice)}) не собирается — собрал за эту сумму: ${fmtPrice(res.rec.total)}`
      : `ПК до ${fmtPrice(res.target)} готов: ${fmtPrice(res.rec.total)}`, true);
    const main = document.getElementById('main');
    if (main) main.scrollTo({ top: 0, behavior: 'smooth' });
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
    let coolers = DB.cooler.filter(c => c.tdpCap >= cpu.tdp && !(c.type === 'aio360' && kase.rad < 360));
    if (!coolers.length) coolers = DB.cooler.filter(c => c.tdpCap >= cpu.tdp);
    if (!coolers.length) coolers = [[...DB.cooler].sort((a, b) => b.tdpCap - a.tdpCap)[0]];
    const cooler = pick(coolers);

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
