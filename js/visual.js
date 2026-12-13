/* =========================================================
   Visual — процедурная визуализация каждой детали
   Рисуется SVG по параметрам детали (длина, вентиляторы,
   сокет, бренд, подсветка, форм-фактор и т.д.) —
   у каждой из 635 деталей своя картинка.
   ========================================================= */

const Visual = (() => {
  let uid = 0;

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function hash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h;
  }
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const MAKER_COLORS = [
    ['nvidia', '#76b900'], ['geforce', '#76b900'], ['radeon', '#ff3d47'], ['amd', '#ff3d47'],
    ['intel', '#00a8ff'], ['sapphire', '#2f8cff'], ['powercolor', '#ff5a3c'], ['xfx', '#ffb020'],
    ['asus', '#3d7bff'], ['rog', '#ff3d47'], ['msi', '#ff3d3d'], ['gigabyte', '#2f6bff'], ['aorus', '#ff8a2a'],
    ['kingston', '#d8232a'], ['g.skill', '#c084fc'], ['corsair', '#ffd23c'], ['samsung', '#3d6bff'],
    ['wd ', '#2f6bff'], ['western', '#2f6bff'], ['crucial', '#7dd3fc'], ['lexar', '#a78bfa'],
    ['seasonic', '#e5c15c'], ['be quiet', '#9aa5b1'], ['chieftec', '#ff8a2a'], ['thermaltake', '#38bdf8'],
    ['deepcool', '#38bdf8'], ['arctic', '#7dd3fc'], ['noctua', '#b45309'], ['thermalright', '#f87171'],
    ['montech', '#a78bfa'], ['fractal', '#d6c7a8'], ['lian li', '#e8eef7'], ['nzxt', '#c4b5fd'],
    ['adata', '#fb7185'], ['teamgroup', '#f472b6'], ['patriot', '#60a5fa'], ['xpg', '#f472b6'],
    ['asrock', '#94a3b8'], ['palit', '#4ade80'], ['zotac', '#facc15'], ['inno3d', '#22d3ee'], ['pny', '#4ade80'],
  ];

  function accent(cat, p) {
    if (p.color) return p.color;
    const hay = (cat + ' ' + (p.name || '') + ' ' + (p.maker || '') + ' ' + (p.brand || '')).toLowerCase();
    for (const [k, c] of MAKER_COLORS) if (hay.indexOf(k) >= 0) return c;
    const h = hash(p.id || p.name || cat);
    return `hsl(${h % 360} 75% 62%)`;
  }

  function fan(cx, cy, r, acc, spin) {
    let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#0b0f16" stroke="${acc}" stroke-width="2"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${r * 0.8}" fill="none" stroke="#2a3648" stroke-width="1"/>`;
    for (let i = 0; i < 7; i++) {
      const a = spin + (i / 7) * Math.PI * 2;
      const p1 = polar(cx, cy, r * 0.22, a), p2 = polar(cx, cy, r * 0.88, a + 0.45);
      const p3 = polar(cx, cy, r * 0.88, a + 0.9), p4 = polar(cx, cy, r * 0.22, a + 0.5);
      s += `<polygon points="${f(p1)},${f(p2)},${f(p3)},${f(p4)}" fill="#46566e" opacity="0.95"/>`;
    }
    s += `<circle cx="${cx}" cy="${cy}" r="${Math.max(2, r * 0.2)}" fill="#171e29" stroke="#3a4a61" stroke-width="1"/>`;
    return s;
  }
  function polar(cx, cy, r, a) { return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }
  function f(pt) { return pt[0].toFixed(1) + ',' + pt[1].toFixed(1); }

  function txt(x, y, str, size, fill, anchor, weight) {
    return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor || 'middle'}" font-weight="${weight || 600}" font-family="Arial, sans-serif">${esc(str)}</text>`;
  }

  function bg(id) {
    return `<defs><linearGradient id="pv${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1d2738"/><stop offset="1" stop-color="#0c111b"/>
    </linearGradient></defs>
    <rect x="0" y="0" width="120" height="76" rx="9" fill="url(#pv${id})"/>`;
  }

  function drawCPU(p, acc, rnd) {
    const coresN = parseInt(p.cores || '8', 10) || 8;
    const isXeon = /xeon/i.test(p.name);
    const x3d = /x3d/i.test(p.name);
    let s = `<rect x="30" y="9" width="60" height="54" rx="5" fill="${isXeon ? '#232a33' : '#14312a'}" stroke="${acc}" stroke-width="1.2"/>`;
    for (let i = 0; i < 12; i++) s += `<rect x="${36 + i * 4}" y="57" width="2" height="4" fill="#c9a86a"/>`;
    s += `<rect x="42" y="18" width="36" height="32" rx="3" fill="url(#ihs${uid})"/>`;
    s += `<defs><linearGradient id="ihs${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d3dce8"/><stop offset="0.5" stop-color="#93a3b8"/><stop offset="1" stop-color="#c2cdd9"/></linearGradient></defs>`;
    const cols = Math.min(4, Math.ceil(Math.sqrt(coresN)));
    const rows = Math.ceil(Math.min(coresN, 16) / cols);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (idx >= coresN) break;
      s += `<rect x="${47 + c * 7}" y="${23 + r * 6}" width="5" height="4" rx="1" fill="${x3d && r === rows - 1 ? '#e8945a' : '#5b6b80'}" opacity="0.85"/>`;
    }
    s += txt(60, 32, '', 1, '#000'); // noop keep
    s += txt(60, 70, `${p.cores || ''} · ${p.tdp || ''} Вт`, 7, '#9fb2cc');
    s += txt(60, 16.5, p.socket || '', 6.5, acc);
    return s;
  }

  function drawGPU(p, acc, rnd) {
    const len = p.len || 250;
    const w = Math.max(46, Math.min(100, 42 + (len - 180) / 180 * 58));
    const x = (120 - w) / 2;
    const h = Math.max(34, Math.min(44, 26 + (p.slots || 2) * 5));
    const y = 36 - h / 2;
    let s = `<rect x="${x - 5}" y="${y}" width="5" height="${h}" rx="1" fill="#8fa0b5"/>`;
    for (let i = 0; i < 3; i++) s += `<rect x="${x - 4}" y="${y + 4 + i * 10}" width="3" height="6" fill="#141a24"/>`;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#171e29" stroke="#33445c" stroke-width="1.2"/>`;
    s += `<polygon points="${x + 4},${y + h} ${x + w * 0.45},${y} ${x + w * 0.62},${y} ${x + w * 0.2},${y + h}" fill="${acc}" opacity="0.16"/>`;
    s += `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="3" rx="1.5" fill="${acc}"/>`;
    s += `<rect x="${x + w - 14}" y="${y - 3}" width="10" height="5" rx="1" fill="#0a0d13" stroke="#3a4658"/>`;
    const fans = Math.max(1, Math.min(3, p.fans || 2));
    const spin = rnd() * Math.PI * 2;
    for (let i = 0; i < fans; i++) {
      const cx = fans === 1 ? x + w / 2 : x + 12 + i * (w - 24) / (fans - 1);
      const r = Math.min(13, (w - 16) / (fans * 2.1));
      s += fan(cx, y + h / 2 + 1, r, acc, spin + i);
    }
    for (let i = 0; i < 4; i++) s += `<line x1="${x + w - 4 - i * 2}" y1="${y + 6}" x2="${x + w - 4 - i * 2}" y2="${y + h - 6}" stroke="#39465c" stroke-width="1"/>`;
    s += txt(60, 71, `${p.len || ''} мм · ${p.tdp || ''} Вт · ${p.slots || ''} сл.`, 7, '#9fb2cc');
    return s;
  }

  function drawMB(p, acc, rnd) {
    const form = (p.form || 'ATX').toLowerCase();
    const w = form.includes('itx') ? 64 : form.includes('matx') || form.includes('m-atx') ? 90 : 104;
    const h = form.includes('itx') ? 58 : 60;
    const x = (120 - w) / 2, y = (76 - h) / 2 - 2;
    const boards = ['#16202e', '#1a2432', '#141d26', '#1d1f26'];
    const board = boards[Math.floor(rnd() * boards.length)];
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${board}" stroke="${acc}" stroke-width="1.2"/>`;
    // сокет CPU
    s += `<rect x="${x + 6}" y="${y + 6}" width="22" height="22" rx="2" fill="#cfd8e3"/>`;
    s += `<rect x="${x + 10}" y="${y + 10}" width="14" height="14" fill="#7d8aa0"/>`;
    // VRM радиаторы
    s += `<rect x="${x + 30}" y="${y + 5}" width="5" height="24" fill="#2c3646"/><rect x="${x + 5}" y="${y + 30}" width="24" height="5" fill="#2c3646"/>`;
    // слоты RAM (вертикальные)
    const ramSlots = form.includes('itx') ? 2 : 4;
    for (let i = 0; i < ramSlots; i++) {
      s += `<rect x="${x + 40 + i * 6}" y="${y + 6}" width="3.4" height="34" rx="1" fill="${p.ramType === 'DDR5' ? '#3f6212' : '#334155'}"/>`;
      s += `<rect x="${x + 40 + i * 6}" y="${y + 6}" width="3.4" height="3" fill="${acc}"/>`;
    }
    // PCIe x16
    s += `<rect x="${x + 6}" y="${y + h - 18}" width="${Math.min(w - 16, 58)}" height="4" rx="1" fill="#aeb9c8"/>`;
    s += `<rect x="${x + 6}" y="${y + h - 28}" width="${Math.min(w - 16, 44)}" height="3" rx="1" fill="#5b6b82"/>`;
    // M.2
    s += `<rect x="${x + w - 34}" y="${y + 30}" width="26" height="3" fill="#475569"/><rect x="${x + w - 34}" y="${y + 38}" width="26" height="3" fill="#475569"/>`;
    // чипсет
    const ch = p.chipset || ((p.name || '').match(/\b([A-Z]\d{3}[A-Z]?|X99|B\d{3}|H610|Z\d{3})\b/) || [])[1] || '';
    s += `<rect x="${x + w - 26}" y="${y + h - 16}" width="20" height="12" rx="2" fill="#232d3e" stroke="#3a4a61"/>`;
    if (ch) s += txt(x + w - 16, y + h - 7.5, ch, 6.5, acc);
    s += txt(60, 72, `${p.socket || ''} · ${p.ramType || ''} · ${p.form || ''}`, 7, '#9fb2cc');
    return s;
  }

  function drawRAM(p, acc, rnd) {
    const sticks = Math.max(1, Math.min(4, p.sticks || 2));
    const sw = 15, gap = 3;
    const total = sticks * sw + (sticks - 1) * gap;
    let x = (120 - total) / 2;
    const y = 13, h = 46;
    let s = '';
    for (let i = 0; i < sticks; i++) {
      const sx = x + i * (sw + gap);
      s += `<rect x="${sx}" y="${y}" width="${sw}" height="${h}" rx="2" fill="#1c2534" stroke="#33445c"/>`;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) {
        s += `<rect x="${sx + 2 + c * 7}" y="${y + 8 + r * 9}" width="5" height="6" fill="#2c3a52"/>`;
      }
      if (p.rgb) {
        const hue = Math.floor(rnd() * 360);
        s += `<rect x="${sx}" y="${y}" width="${sw}" height="5" rx="2" fill="hsl(${hue} 90% 60%)"/>`;
        s += `<rect x="${sx}" y="${y}" width="${sw}" height="2" rx="1" fill="hsl(${(hue + 60) % 360} 90% 65%)" opacity="0.8"/>`;
      } else {
        s += `<rect x="${sx}" y="${y}" width="${sw}" height="4" fill="#39465c"/>`;
      }
      for (let pn = 0; pn < 6; pn++) s += `<rect x="${sx + 1 + pn * 2.3}" y="${y + h}" width="1.4" height="3" fill="#c9a86a"/>`;
    }
    const label = [p.ramType || '', p.speed ? p.speed + ' МГц' : '', p.cl ? 'CL' + p.cl : ''].filter(Boolean).join(' · ');
    s += txt(60, 71, label, 7, '#9fb2cc');
    return s;
  }

  function drawSSD(p, acc, rnd) {
    const is25 = (p.form || '').includes('2.5') || /sata/i.test(p.name || '');
    let s = '';
    if (is25) {
      s += `<rect x="27" y="15" width="66" height="44" rx="4" fill="#151b26" stroke="#33445c"/>`;
      s += `<rect x="33" y="21" width="54" height="26" rx="2" fill="#1e2838"/>`;
      s += `<rect x="33" y="21" width="54" height="6" fill="${acc}" opacity="0.85"/>`;
      [[31, 19], [89, 19], [31, 55], [89, 55]].forEach(([cx, cy]) => { s += `<circle cx="${cx}" cy="${cy}" r="1.8" fill="#8fa0b5"/>`; });
      s += txt(60, 36, p.series || 'SATA', 8, '#dbe7f5');
    } else {
      const chips = p.capacity >= 4000 ? 4 : p.capacity >= 2000 ? 3 : p.capacity >= 1000 ? 2 : 1;
      s += `<rect x="14" y="30" width="94" height="17" rx="3" fill="#101826" stroke="#33445c"/>`;
      s += `<rect x="104" y="38" width="2" height="6" fill="#c9a86a"/><circle cx="102" cy="38.5" r="2" fill="#0c111b" stroke="#8fa0b5"/>`;
      for (let i = 0; i < chips; i++) s += `<rect x="${20 + i * 17}" y="34" width="13" height="9" rx="1" fill="#1d2738" stroke="#2c3a52"/>`;
      if ((p.speed || 0) >= 7000) {
        for (let i = 0; i < 5; i++) s += `<line x1="${86 + i * 3}" y1="32" x2="${86 + i * 3}" y2="45" stroke="#46566e" stroke-width="1.4"/>`;
      }
      s += `<rect x="14" y="30" width="94" height="3" fill="${acc}" opacity="0.7"/>`;
    }
    const cap = p.capacity ? (p.capacity >= 1000 ? (p.capacity / 1000) + ' ТБ' : p.capacity + ' ГБ') : (p.series || '');
    s += txt(60, 68, `${cap}${p.speed ? ' · ' + p.speed + ' МБ/с' : ''}${p.iface ? ' · ' + p.iface : ''}`, 7, '#9fb2cc');
    return s;
  }

  function drawCooler(p, acc, rnd) {
    let s = '';
    const spin = rnd() * 6;
    if (p.type === 'air') {
      const towers = p.towers || (/ak620|620|d15|dual|phantom|peerless|frozn a620|hyper 620/i.test(p.name) ? 2 : 1);
      const tw = towers === 2 ? 54 : 32;
      const x = 60 - tw / 2, y = 12, h = 46;
      s += `<rect x="${x}" y="${y}" width="${tw}" height="${h}" rx="3" fill="#39434f" stroke="#55637a"/>`;
      for (let fy = y + 5; fy < y + h - 3; fy += 5) s += `<line x1="${x + 2}" y1="${fy}" x2="${x + tw - 2}" y2="${fy}" stroke="#232b38" stroke-width="1.6"/>`;
      for (let i = 0; i < 3; i++) s += `<circle cx="${x + 8 + i * (tw - 16) / 2}" cy="${y - 2}" r="3" fill="none" stroke="#c47b4a" stroke-width="2"/>`;
      s += `<rect x="${60 - 10}" y="${y + h}" width="20" height="5" fill="#8fa0b5"/>`;
      s += fan(x + tw + 2, y + h / 2, Math.min(15, (p.fanSize || 120) / 9), acc, spin);
    } else {
      const size = parseInt((p.type || 'aio240').replace('aio', ''), 10) || 240;
      const w = size === 360 ? 98 : size === 280 ? 78 : 66;
      const fans = p.fans || Math.round(size / 120);
      const x = (120 - w) / 2, y = 10;
      s += `<rect x="${x}" y="${y}" width="${w}" height="12" rx="2" fill="#222b3a" stroke="#3a4a61"/>`;
      for (let fx = x + 4; fx < x + w - 3; fx += 4) s += `<line x1="${fx}" y1="${y + 1}" x2="${fx}" y2="${y + 11}" stroke="#39465c" stroke-width="1"/>`;
      for (let i = 0; i < fans; i++) {
        const cx = fans === 1 ? 60 : x + 14 + i * (w - 28) / (fans - 1);
        s += fan(cx, y + 24, 12.5, acc, spin + i * 1.3);
      }
      s += `<path d="M ${x + w - 4} ${y + 20} C ${100} ${30}, ${92} ${44}, ${84} ${50}" fill="none" stroke="#2c3441" stroke-width="3.4"/>`;
      s += `<path d="M ${x + w - 10} ${y + 22} C ${96} ${36}, ${88} ${48}, ${80} ${53}" fill="none" stroke="#2c3441" stroke-width="3.4"/>`;
      s += `<rect x="72" y="48" width="24" height="16" rx="3" fill="#171d27" stroke="#3a4a61"/>`;
      s += `<circle cx="84" cy="56" r="5" fill="none" stroke="${acc}" stroke-width="2.4"/>`;
    }
    s += txt(60, 71, p.type === 'air' ? `до ${p.tdpCap} Вт` : `СЖО ${p.type.replace('aio', '')} · до ${p.tdpCap} Вт`, 7, '#9fb2cc');
    return s;
  }

  function drawPSU(p, acc, rnd) {
    const certColors = { bronze: '#b0793b', gold: '#d4af37', platinum: '#c0c8d0', titanium: '#7dd3fc' };
    const cert = (p.cert || ((p.name || '').match(/(Bronze|Gold|Platinum|Titanium)/i) || [])[1] || '').toLowerCase();
    let s = `<rect x="18" y="13" width="84" height="50" rx="4" fill="#151a22" stroke="#33445c" stroke-width="1.2"/>`;
    s += fan(42, 38, 17, acc, rnd() * 6);
    for (let r = 5; r < 18; r += 4) s += `<circle cx="42" cy="38" r="${r}" fill="none" stroke="#2a3648" stroke-width="1"/>`;
    s += `<rect x="66" y="26" width="30" height="15" rx="2" fill="#0d121c" stroke="#2c3a52"/>`;
    s += txt(81, 33, String(p.watts || ''), 9, '#e6eef8', 'middle', 800);
    s += txt(81, 39.5, 'WATTS', 4.5, '#7d8ea8');
    if (cert) {
      s += `<polygon points="66,44 96,44 92,55 70,55" fill="${certColors[cert] || '#8fa0b5'}"/>`;
      s += txt(81, 52.5, cert.toUpperCase(), 6, '#10141c', 'middle', 800);
    }
    for (let i = 0; i < 3; i++) {
      s += `<path d="M 102 ${26 + i * 12} C 112 ${20 + i * 12}, 108 ${44 + i * 8}, 112 ${58}" fill="none" stroke="#2c3441" stroke-width="2.6"/>`;
    }
    const mod = p.modular ? (p.modular === 'full' ? 'Full Modular' : p.modular === 'part' ? 'Semi-Modular' : 'Без модулей') : '';
    s += txt(60, 71, mod, 7, '#9fb2cc');
    return s;
  }

  function drawCase(p, acc, rnd) {
    const style = p.style || 'mesh';
    const fans = Math.max(0, Math.min(6, p.fans || 3));
    const w = style === 'aquarium' ? 58 : 46;
    const x = (120 - w) / 2, y = 8, h = 56;
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#141a24" stroke="#33445c" stroke-width="1.2"/>`;
    if (style === 'mesh') {
      for (let ry = 0; ry < 9; ry++) for (let rx = 0; rx < 7; rx++) {
        s += `<circle cx="${x + 6 + rx * (w - 12) / 6}" cy="${y + 6 + ry * 5.6}" r="1.1" fill="#2b3648"/>`;
      }
      for (let i = 0; i < Math.min(fans, 3); i++) {
        s += `<circle cx="${x + w / 2}" cy="${y + 12 + i * 17}" r="7" fill="none" stroke="${acc}" stroke-width="1.8" opacity="0.75"/>`;
      }
    } else if (style === 'aquarium') {
      s += `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="3" fill="#1b2a3d" opacity="0.9"/>`;
      s += `<rect x="${x + 8}" y="${y + 10}" width="${w - 20}" height="26" fill="#24344a"/>`;
      s += `<rect x="${x + 8}" y="${y + 26}" width="${w - 16}" height="5" fill="#171e29"/>`;
      s += `<rect x="${x + 8}" y="${y + 26}" width="${w - 16}" height="2" fill="${acc}"/>`;
      for (let i = 0; i < Math.min(fans, 3); i++) s += fan(x + w - 11, y + 10 + i * 15, 5.5, acc, rnd() * 6);
      s += `<polygon points="${x + 6},${y + h - 6} ${x + w * 0.55},${y + 5} ${x + w * 0.72},${y + 5} ${x + 14},${y + h - 6}" fill="#bcd8ff" opacity="0.10"/>`;
    } else {
      s += `<rect x="${x + 6}" y="${y + 8}" width="${w - 12}" height="3" fill="${acc}" opacity="0.8"/>`;
      for (let i = 0; i < 4; i++) s += `<rect x="${x + 6}" y="${y + 16 + i * 7}" width="${w - 12}" height="1.6" fill="#232c3d"/>`;
      s += `<circle cx="${x + w - 10}" cy="${y + 8}" r="2.4" fill="none" stroke="${acc}" stroke-width="1.4"/>`;
    }
    s += `<rect x="${x + 3}" y="${y + h}" width="7" height="4" fill="#0d121c"/><rect x="${x + w - 10}" y="${y + h}" width="7" height="4" fill="#0d121c"/>`;
    s += txt(60, 73, `GPU до ${p.maxGpu || ''} мм${p.rad ? ' · СЖО ' + p.rad : ''}`, 7, '#9fb2cc');
    if (s.length === 0) s = '';
    return s.replace('y="73"', 'y="74"');
  }

  const DRAW = { cpu: drawCPU, gpu: drawGPU, mb: drawMB, ram: drawRAM, ssd: drawSSD, cooler: drawCooler, psu: drawPSU, case: drawCase };

  function partVisual(cat, p) {
    if (!p) return '';
    uid++;
    const rnd = rng(hash(p.id + (p.name || '')));
    const acc = accent(cat, p);
    const draw = DRAW[cat] || drawCPU;
    let inner = '';
    try { inner = draw(p, acc, rnd); } catch (e) { inner = ''; }
    if (!inner) inner = txt(60, 40, cat.toUpperCase(), 10, acc);
    return `<svg class="pv-svg" viewBox="0 0 120 76" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${bg(uid)}${inner}</svg>`;
  }

  return { partVisual };
})();
