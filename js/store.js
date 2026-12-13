/* =========================================================
   Store — состояние, расчёты, совместимость, сохранение
   ========================================================= */

const STORAGE_KEY = 'pcbuilder-ua-2026';

const ICONS = {
  cpu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2.5v2.2M15 2.5v2.2M9 19.3v2.2M15 19.3v2.2M2.5 9h2.2M2.5 15h2.2M19.3 9h2.2M19.3 15h2.2"/></svg>',
  gpu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="2.5" y="6.5" width="19" height="11" rx="2"/><circle cx="7.5" cy="12" r="1.6"/><circle cx="12.5" cy="12" r="1.6"/><path d="M17 9.5h2.5M17 14.5h2.5M6 17.5v2.5"/></svg>',
  mb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="3.5" width="18" height="17" rx="2"/><rect x="6" y="6.5" width="6" height="6" rx="1"/><path d="M14.5 6.5h3.5M14.5 10h3.5M6 15.5h12M6 18h8"/></svg>',
  ram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="2.5" y="7" width="19" height="10" rx="2"/><path d="M6 11v3M9 11v3M12 11v3M15 11v3M18 11v3"/><path d="M5 17v2.5M19 17v2.5"/></svg>',
  ssd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="16.5" cy="12" r="1.4"/><path d="M6.5 12h5"/></svg>',
  cooler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 9.8c1.8-3.4 4.6-2 3.4 1.4M14.2 12c3.4 1.8 2 4.6-1.4 3.4M12 14.2c-1.8 3.4-4.6 2-3.4-1.4M9.8 12c-3.4-1.8-2-4.6 1.4-3.4"/></svg>',
  psu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="16" cy="12" r="3.2"/><path d="M6 9.5h5M6 14.5h3"/></svg>',
  case: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M6 8.5h12"/><circle cx="12" cy="14" r="2.4"/><path d="M9.5 5.5h1.5"/></svg>',

  build: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6"/></svg>',
  cube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5l8.5 4.7v9.6L12 21.5l-8.5-4.7V7.2L12 2.5z"/><path d="M12 12l8.5-4.8M12 12v9.5M12 12L3.5 7.2"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  compare: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M8 7L4 11l4 4M16 7l4 4-4 4"/></svg>',
  catalog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 016.5 3H20v16.5H6.5A2.5 2.5 0 004 22V5.5z"/><path d="M4 17.5A2.5 2.5 0 016.5 15H20"/></svg>',

  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 8v5M12 16.5v.5"/><path d="M12 3l9.5 17H2.5L12 3z"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.4"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16M7 20h10"/><path d="M4 9l3-5 3 5a3 3 0 01-6 0zM14 9l3-5 3 5a3 3 0 01-6 0z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.2A8.5 8.5 0 019.8 3.5 8.6 8.6 0 1020.5 14.2z"/></svg>'
};

const CAT_META = {
  cpu:     { short: 'Процессор' },
  gpu:     { short: 'Видеокарта' },
  mb:      { short: 'Мат. плата' },
  ram:     { short: 'Память' },
  ssd:     { short: 'Накопитель' },
  cooler:  { short: 'Охлаждение' },
  psu:     { short: 'Блок питания' },
  case:    { short: 'Корпус' }
};

const DEFAULT_STATE = {
  build: { ...PRESETS[0].build },
  buildName: 'Народный Xeon + RX 5700 XT',
  theme: 'light',
  currency: 'UAH',
  usdRate: 41.8,
  view: 'build',
  benchRes: '1080p',
  upscale: false,
  rgb: '#ff4d00',
  gpuSeed: 7,
  modes: { explode: false, xray: false, glass: true, stress: false },
  activeCat: 'cpu',
  activeSeries: 'Все',
  search: '',
  sort: 'score_desc',
  compareA: { cat: 'gpu', id: 'rx_5700xt_pc_dual' },
  compareB: { cat: 'gpu', id: 'rtx_4060' },
  pinnedB: null,
  prevBuild: null
};

const state = {
  ...DEFAULT_STATE,
  modes: { ...DEFAULT_STATE.modes }
};

/* ---------- helpers ---------- */
function getPart(cat, id) {
  return DB[cat].find(x => x.id === id) || DB[cat][0];
}

function fmtPrice(uah) {
  if (state.currency === 'USD') {
    return '$' + Math.round(uah / state.usdRate).toLocaleString('en-US');
  }
  return Math.round(uah).toLocaleString('ru-RU') + ' ₴';
}

function calcTotalPrice(build = state.build) {
  return Object.keys(build).reduce((sum, cat) => sum + getPart(cat, build[cat]).price, 0);
}

function calcTotalWatt(build = state.build) {
  const cpu = getPart('cpu', build.cpu);
  const gpu = getPart('gpu', build.gpu);
  const mb = getPart('mb', build.mb);
  const ram = getPart('ram', build.ram);
  const ssd = getPart('ssd', build.ssd);
  const fans = 25;
  return Math.round(cpu.tdp + gpu.tdp + (mb.tdp || 25) + (ram.sticks || 2) * 3 + 5 + fans);
}

function partSpec(cat, p) {
  switch (cat) {
    case 'cpu': return `${p.socket} · ${p.cores} · ${p.clock} · ${p.tdp} Вт`;
    case 'gpu': return `${p.vram} · ${p.len} мм · ${p.tdp} Вт`;
    case 'mb': return `${p.socket} · ${p.ramType} · ${p.form}`;
    case 'ram': return [p.ramType, `${p.sticks} планки`, p.speed ? `${p.speed} МГц` : '', p.cl ? `CL${p.cl}` : '', p.rgb ? 'RGB' : ''].filter(Boolean).join(' · ');
    case 'ssd': return [p.form || 'M.2', p.iface || p.series || 'NVMe', p.speed ? `${p.speed} МБ/с` : ''].filter(Boolean).join(' · ');
    case 'cooler': return `${p.type === 'air' ? `Воздушный · ${p.towers === 2 ? '2 башни' : 'башня'}` : `СЖО ${String(p.type).replace('aio', '')} мм`} · до ${p.tdpCap} Вт`;
    case 'psu': return [p.watts ? `${p.watts} Вт` : '', p.cert ? `80+ ${p.cert}` : '80+', p.modular === 'full' ? 'Full Modular' : ''].filter(Boolean).join(' · ');
    case 'case': return `${p.style === 'mesh' ? 'Mesh' : p.style === 'aquarium' ? 'Аквариум' : p.style === 'solid' ? 'Глухая панель' : 'Mesh'} · GPU до ${p.maxGpu} мм${p.fans ? ` · ${p.fans} вент.` : ''}`;
    default: return '';
  }
}

/* ---------- совместимость ---------- */
function compatReport(build = state.build) {
  const cpu = getPart('cpu', build.cpu);
  const gpu = getPart('gpu', build.gpu);
  const mb = getPart('mb', build.mb);
  const ram = getPart('ram', build.ram);
  const cooler = getPart('cooler', build.cooler);
  const psu = getPart('psu', build.psu);
  const pcCase = getPart('case', build.case);
  const watts = calcTotalWatt(build);

  const items = [];
  const byCat = {};
  const mark = (cats, level) => cats.forEach(c => {
    if (level === 'err' || !byCat[c] || byCat[c] === 'ok') byCat[c] = level === 'ok' ? 'ok' : (byCat[c] === 'err' ? 'err' : level);
  });

  const socketOk = cpu.socket === mb.socket;
  items.push(socketOk
    ? { ok: true, cats: ['cpu', 'mb'], text: `Сокет совпадает: <b>${cpu.socket}</b>` }
    : { ok: false, level: 'err', cats: ['cpu', 'mb'], text: `Сокет не совпадает: ЦП <b>${cpu.socket}</b>, плата <b>${mb.socket}</b>` });
  mark(['cpu', 'mb'], socketOk ? 'ok' : 'err');

  const ramOk = mb.ramType === ram.ramType;
  items.push(ramOk
    ? { ok: true, cats: ['mb', 'ram'], text: `Память совпадает: <b>${ram.ramType}</b>` }
    : { ok: false, level: 'err', cats: ['mb', 'ram'], text: `Память не подходит: плата <b>${mb.ramType}</b>, модули <b>${ram.ramType}</b>` });
  mark(['mb', 'ram'], ramOk ? 'ok' : 'err');

  if (cooler.tdpCap >= cpu.tdp) {
    items.push({ ok: true, cats: ['cooler'], text: `Охлаждения хватает: <b>${cooler.tdpCap} Вт</b> против ${cpu.tdp} Вт` });
    mark(['cooler'], 'ok');
  } else {
    const lvl = cooler.tdpCap >= cpu.tdp * 0.85 ? 'warn' : 'err';
    items.push({ ok: false, level: lvl, cats: ['cooler'], text: lvl === 'warn' ? `Кулер на пределе: <b>${cooler.tdpCap} Вт</b> при ${cpu.tdp} Вт` : `Кулер слабый: <b>${cooler.tdpCap} Вт</b> при ${cpu.tdp} Вт` });
    mark(['cooler'], lvl);
  }

  const need = Math.round(watts * 1.3);
  if (psu.watts >= need) {
    items.push({ ok: true, cats: ['psu'], text: `БП с запасом: <b>${psu.watts} Вт</b> при расходе ${watts} Вт` });
    mark(['psu'], 'ok');
  } else if (psu.watts >= watts) {
    items.push({ ok: false, level: 'warn', cats: ['psu'], text: `БП впритык: <b>${psu.watts} Вт</b>, рекомендуем ${need} Вт` });
    mark(['psu'], 'warn');
  } else {
    items.push({ ok: false, level: 'err', cats: ['psu'], text: `БП слабый: <b>${psu.watts} Вт</b> при расходе ${watts} Вт` });
    mark(['psu'], 'err');
  }

  const gpuOk = gpu.len <= pcCase.maxGpu;
  items.push(gpuOk
    ? { ok: true, cats: ['gpu', 'case'], text: `Видеокарта входит: <b>${gpu.len} мм</b> из ${pcCase.maxGpu} мм` }
    : { ok: false, level: 'err', cats: ['gpu', 'case'], text: `Видеокарта не влезет: <b>${gpu.len} мм</b> при лимите ${pcCase.maxGpu} мм` });
  mark(['gpu', 'case'], gpuOk ? 'ok' : 'err');

  if (cooler.type === 'aio360' && pcCase.rad < 360) {
    items.push({ ok: false, level: 'warn', cats: ['cooler', 'case'], text: `Радиатор 360 мм не встанет в этот корпус (лимит ${pcCase.rad} мм)` });
    mark(['cooler', 'case'], 'warn');
  } else if (cooler.type && cooler.type.indexOf('aio') === 0) {
    items.push({ ok: true, cats: ['cooler', 'case'], text: `Радиатор СЖО помещается в корпус` });
    mark(['cooler', 'case'], 'ok');
  }

  const okCount = items.filter(i => i.ok).length;
  const errors = items.filter(i => !i.ok && i.level === 'err').length;
  const warns = items.filter(i => !i.ok && i.level === 'warn').length;

  return {
    items,
    byCat,
    errors,
    warns,
    ok: errors === 0,
    score: Math.round((okCount / items.length) * 100),
    watts,
    need
  };
}

/* ---------- выбор детали ---------- */
const Store = {
  saveTimer: null,

  save() {
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          build: state.build,
          buildName: state.buildName,
          theme: state.theme,
          currency: state.currency,
          benchRes: state.benchRes,
          upscale: state.upscale,
          rgb: state.rgb,
          gpuSeed: state.gpuSeed,
          pinnedB: state.pinnedB
        }));
      } catch (e) {}
    }, 180);
  },

  load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!raw) return;
      if (raw.build) {
        CATEGORIES.forEach(c => {
          if (raw.build[c.id] && DB[c.id].some(p => p.id === raw.build[c.id])) state.build[c.id] = raw.build[c.id];
        });
      }
      ['theme', 'currency', 'benchRes', 'rgb', 'buildName', 'pinnedB'].forEach(k => {
        if (raw[k] !== undefined && raw[k] !== null) state[k] = raw[k];
      });
      if (typeof raw.upscale === 'boolean') state.upscale = raw.upscale;
      if (typeof raw.gpuSeed === 'number') state.gpuSeed = raw.gpuSeed;
    } catch (e) {}
  },

  reset() {
    state.build = { ...PRESETS[0].build };
    state.buildName = DEFAULT_STATE.buildName;
    state.prevBuild = null;
    this.save();
  },

  selectPart(cat, id) {
    const snapshot = { ...state.build };
    const item = getPart(cat, id);
    const notes = [];
    state.build[cat] = id;

    if (cat === 'cpu' || cat === 'mb') {
      const cpu = getPart('cpu', state.build.cpu);
      const mb = getPart('mb', state.build.mb);
      if (cpu.socket !== mb.socket) {
        if (cat === 'cpu') {
          const match = DB.mb.find(m => m.socket === cpu.socket);
          if (match) { state.build.mb = match.id; notes.push('плата → ' + match.name.split('(')[0].trim()); }
        } else {
          const match = DB.cpu.find(c => c.socket === mb.socket);
          if (match) { state.build.cpu = match.id; notes.push('ЦП → ' + match.name.replace('AMD ', '').replace('Intel ', '')); }
        }
      }
      const ram = getPart('ram', state.build.ram);
      const mb2 = getPart('mb', state.build.mb);
      if (ram.ramType !== mb2.ramType) {
        const match = DB.ram.find(r => r.ramType === mb2.ramType);
        if (match) { state.build.ram = match.id; notes.push('ОЗУ → ' + match.ramType); }
      }
    }

    if (cat === 'ram') {
      const mb = getPart('mb', state.build.mb);
      if (item.ramType !== mb.ramType) {
        const match = DB.mb.find(m => m.ramType === item.ramType);
        if (match) {
          state.build.mb = match.id;
          const cpuMatch = DB.cpu.find(c => c.socket === match.socket);
          if (cpuMatch) state.build.cpu = cpuMatch.id;
          notes.push('платформа → ' + match.socket);
        }
      }
    }

    if (cat === 'gpu') {
      const pcCase = getPart('case', state.build.case);
      if (item.len > pcCase.maxGpu) {
        const fit = DB.case.find(c => c.maxGpu >= item.len);
        if (fit) { state.build.case = fit.id; notes.push('корпус → ' + fit.name.split('(')[0].trim()); }
      }
    }

    const watts = calcTotalWatt(state.build);
    const psu = getPart('psu', state.build.psu);
    if (psu.watts < watts + 100) {
      const good = DB.psu.find(p => p.watts >= watts + 100) || DB.psu[DB.psu.length - 1];
      if (good.id !== psu.id) { state.build.psu = good.id; notes.push('БП → ' + good.watts + ' Вт'); }
    }

    state.prevBuild = snapshot;
    this.save();
    return notes;
  },

  undo() {
    if (!state.prevBuild) return false;
    state.build = { ...state.prevBuild };
    state.prevBuild = null;
    this.save();
    return true;
  }
};

/* ---------- toast ---------- */
let toastTimer = null;
const Toast = {
  show(msg, undoable = false) {
    const el = document.getElementById('toast');
    document.getElementById('toast-msg').innerHTML = msg;
    document.getElementById('toast-undo').style.display = undoable ? 'inline-flex' : 'none';
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), undoable ? 6000 : 3200);
  },
  hide() {
    clearTimeout(toastTimer);
    document.getElementById('toast').classList.remove('show');
  }
};
