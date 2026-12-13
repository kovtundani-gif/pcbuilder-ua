/* =========================================================
   Visual — 3D-визуализация каждой детали (изометрия, SVG)
   Каждая деталь рисуется объёмными гранями по своим
   параметрам: длина/вентиляторы GPU, башни кулера, СЖО,
   форм-фактор платы, планки RAM, корпус по стилю и т.д.
   ========================================================= */

const Visual = (() => {
  let uid = 0;

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function hash(str) {
    let h = 5381;
    for (let i = 0; i < String(str).length; i++) h = ((h << 5) + h + String(str).charCodeAt(i)) >>> 0;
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
  function shade(hex, k) {
    if (typeof hex !== 'string' || hex[0] !== '#') return hex;
    const n = parseInt(hex.slice(1), 16);
    const f = v => Math.max(0, Math.min(255, Math.round(v * k)));
    return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
  }

  const MAKER_COLORS = [
    ['nvidia', '#76b900'], ['geforce', '#76b900'], ['radeon', '#ff3d47'], ['amd', '#ff3d47'],
    ['intel', '#00a8ff'], ['sapphire', '#2f8cff'], ['powercolor', '#ff5a3c'], ['xfx', '#ffb020'],
    ['asus', '#3d7bff'], ['rog', '#ff3d47'], ['msi', '#ff3d3d'], ['gigabyte', '#2f6bff'], ['aorus', '#ff8a2a'],
    ['kingston', '#d8232a'], ['g.skill', '#c084fc'], ['corsair', '#ffd23c'], ['samsung', '#3d6bff'],
    ['wd ', '#2f6bff'], ['crucial', '#7dd3fc'], ['lexar', '#a78bfa'], ['seasonic', '#e5c15c'],
    ['be quiet', '#9aa5b1'], ['chieftec', '#ff8a2a'], ['thermaltake', '#38bdf8'], ['deepcool', '#38bdf8'],
    ['arctic', '#7dd3fc'], ['noctua', '#b45309'], ['thermalright', '#f87171'], ['montech', '#a78bfa'],
    ['fractal', '#d6c7a8'], ['lian li', '#e8eef7'], ['nzxt', '#c4b5fd'], ['adata', '#fb7185'],
    ['teamgroup', '#f472b6'], ['patriot', '#60a5fa'], ['xpg', '#f472b6'], ['asrock', '#94a3b8'],
    ['palit', '#4ade80'], ['zotac', '#facc15'], ['inno3d', '#22d3ee'], ['pny', '#4ade80'],
  ];

  function accent(cat, p) {
    if (p.color) return p.color;
    const hay = (cat + ' ' + (p.name || '') + ' ' + (p.maker || '') + ' ' + (p.brand || '')).toLowerCase();
    for (const [k, c] of MAKER_COLORS) if (hay.indexOf(k) >= 0) return c;
    return `hsl(${hash(p.id || p.name || cat) % 360} 75% 62%)`;
  }

  /* ---------- проекция: X вправо-вниз, Z влево-вниз, Y вверх ---------- */
  const OX = 60, OY = 34;
  function P(x, y, z) {
    return [OX + (x - z) * 0.62, OY + (x + z) * 0.36 - y * 0.92];
  }
  function pts(list) { return list.map(p => P(p[0], p[1], p[2]).map(v => v.toFixed(1)).join(',')).join(' '); }
  function quad(a, b, c, d, fill, opt) {
    opt = opt || {};
    return `<polygon points="${pts([a, b, c, d])}" fill="${fill}"${opt.stroke ? ` stroke="${opt.stroke}" stroke-width="${opt.sw || 0.7}"` : ''}${opt.opacity !== undefined ? ` opacity="${opt.opacity}"` : ''}/>`;
  }
  function line3(a, b, stroke, w, opacity) {
    const p1 = P(a[0], a[1], a[2]), p2 = P(b[0], b[1], b[2]);
    return `<line x1="${p1[0].toFixed(1)}" y1="${p1[1].toFixed(1)}" x2="${p2[0].toFixed(1)}" y2="${p2[1].toFixed(1)}" stroke="${stroke}" stroke-width="${w || 1}"${opacity !== undefined ? ` opacity="${opacity}"` : ''} stroke-linecap="round"/>`;
  }
  function box(cx, cy, cz, sx, sy, sz, base, opt) {
    opt = opt || {};
    const x0 = cx - sx / 2, x1 = cx + sx / 2;
    const y0 = cy - sy / 2, y1 = cy + sy / 2;
    const z0 = cz - sz / 2, z1 = cz + sz / 2;
    const top = opt.top || shade(base, 1.22);
    const right = opt.right || shade(base, 0.78);   // грань +X (ZY)
    const front = opt.front || base;                // грань +Z (XY)
    const st = opt.stroke || 'rgba(6,10,16,0.55)';
    let s = '';
    s += quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], right, { stroke: st });           // +X
    s += quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], front, { stroke: st });           // +Z
    s += quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], top, { stroke: st });             // верх
    return s;
  }
  function circlePts(c, r, plane, n) {
    const out = [];
    for (let i = 0; i < (n || 20); i++) {
      const a = (i / (n || 20)) * Math.PI * 2;
      const co = Math.cos(a) * r, si = Math.sin(a) * r;
      if (plane === 'xy') out.push([c[0] + co, c[1] + si, c[2]]);
      else if (plane === 'xz') out.push([c[0] + co, c[1], c[2] + si]);
      else out.push([c[0], c[1] + co, c[2] + si]);
    }
    return out;
  }
  function disk(c, r, plane, fill, stroke, sw, opacity) {
    return `<polygon points="${pts(circlePts(c, r, plane))}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw || 1}"` : ''}${opacity !== undefined ? ` opacity="${opacity}"` : ''}/>`;
  }
  function planePoint(c, r, ang, plane, off) {
    const co = Math.cos(ang) * r, si = Math.sin(ang) * r;
    if (plane === 'xy') return [c[0] + co, c[1] + si, c[2] + (off || 0)];
    if (plane === 'xz') return [c[0] + co, c[1] + (off || 0), c[2] + si];
    return [c[0] + (off || 0), c[1] + co, c[2] + si];
  }
  function fan3d(c, r, plane, acc, spin) {
    let s = disk(c, r, plane, '#0a0e15', acc, 1.7);
    s += disk(c, r * 0.82, plane, 'none', '#2a3648', 0.8);
    for (let i = 0; i < 7; i++) {
      const a = spin + (i / 7) * Math.PI * 2;
      s += line3(planePoint(c, r * 0.24, a, plane, 0.5), planePoint(c, r * 0.86, a + 0.55, plane, 0.5), '#55657e', Math.max(1.2, r * 0.13));
    }
    s += disk(planePoint(c, 0, 0, plane, 0.7), Math.max(1.6, r * 0.2), plane, '#171e29', '#3a4a61', 0.8);
    return s;
  }
  function txt(x, y, str, size, fill, anchor, weight) {
    return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor || 'middle'}" font-weight="${weight || 600}" font-family="Arial, sans-serif">${esc(str)}</text>`;
  }
  function bg(id) {
    return `<defs><linearGradient id="pv${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d2738"/><stop offset="1" stop-color="#0c111b"/></linearGradient></defs><rect x="0" y="0" width="120" height="76" rx="9" fill="url(#pv${id})"/>`;
  }
  function bottomLabel(str) { return txt(60, 72, str, 6.8, '#9fb2cc'); }

  /* ---------- детали ---------- */
  function drawCPU(p, acc, rnd) {
    const isXeon = /xeon/i.test(p.name || '');
    const x3d = /x3d/i.test(p.name || '');
    let s = box(0, 2, 0, 48, 5, 48, isXeon ? '#2a3138' : '#17452f');
    s += box(0, 6.5, 0, 34, 4, 34, '#aebacd', { top: '#d7e0ec', right: '#8b99ad', front: '#9fb0c4' });
    const coresN = parseInt(p.cores || '8', 10) || 8;
    const cols = Math.min(4, Math.ceil(Math.sqrt(Math.min(coresN, 16))));
    const rows = Math.ceil(Math.min(coresN, 16) / cols);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (r * cols + c >= coresN) break;
      const x = -12 + c * 8, z = -12 + r * 8;
      s += quad([x - 3, 8.6, z - 2.6], [x + 3, 8.6, z - 2.6], [x + 3, 8.6, z + 2.6], [x - 3, 8.6, z + 2.6], x3d && r === rows - 1 ? '#e8945a' : '#5b6b80');
    }
    s += bottomLabel(`${p.socket || ''} · ${p.cores || ''} · ${p.tdp || ''} Вт`);
    return s;
  }

  function drawGPU(p, acc, rnd) {
    const len = p.len || 250;
    const sx = Math.max(56, Math.min(92, 50 + (len - 180) / 180 * 42));
    const sy = Math.max(20, Math.min(34, 16 + (p.slots || 2) * 5));
    const sz = 9 + (p.slots || 2) * 2.4;
    const seed = hash(p.maker || p.name || '');
    const palettes = {
      amd: ['#2a2f3b', '#33272c', '#26303a'], nvidia: ['#252c37', '#2c2333', '#1f2c38'], intel: ['#22303d', '#2b2f38']
    };
    const base = /white|белый/i.test(p.name || '') ? '#c3cad4' : (palettes[p.brand] || palettes.nvidia)[seed % 3];
    let s = box(-2, 16, 0, 3, sy, sz * 0.85, '#8fa0b5'); // кронштейн
    for (let i = 0; i < 3; i++) s += box(-3.6, 12 + i * 8, sz * 0.24, 1, 5, sz * 0.3, '#141a24');
    s += box(0, 16, 0, sx, sy, sz, base);
    // LED-полоса сверху спереди
    s += box(0, 16 + sy / 2 + 0.8, sz / 2 - 1.4, sx - 10, 1.8, 1.8, acc, { top: acc, right: acc, front: acc });
    s += box(sx / 2 - 9, 16 + sy / 2 + 2.2, -sz / 4, 12, 3, 7, '#141a24'); // разъём питания
    const fans = Math.max(1, Math.min(3, p.fans || 2));
    const spin = rnd() * 6;
    const fr = Math.min(sy * 0.38, (sx - 14) / (fans * 2.05));
    for (let i = 0; i < fans; i++) {
      const fx = fans === 1 ? 0 : -sx / 2 + 12 + i * (sx - 24) / (fans - 1);
      s += fan3d([fx, 16, sz / 2 + 0.6], fr, 'xy', acc, spin + i * 1.2);
    }
    // рёбра радиатора на торце
    for (let i = 0; i < 4; i++) s += line3([sx / 2 + 0.4, 16 - sy / 2 + 3, -sz / 2 + 3 + i * (sz - 6) / 3], [sx / 2 + 0.4, 16 + sy / 2 - 3, -sz / 2 + 3 + i * (sz - 6) / 3], '#46566e', 1.2);
    s += bottomLabel(`${p.len || ''} мм · ${p.tdp || ''} Вт · ${p.slots || ''} сл.`);
    return s;
  }

  function drawMB(p, acc, rnd) {
    const form = (p.form || 'ATX').toLowerCase();
    const bw = form.includes('itx') ? 64 : form.includes('matx') || form.includes('m-atx') ? 80 : 94;
    const bd = form.includes('itx') ? 56 : 62;
    const boards = ['#243244', '#1f2a3a', '#262033', '#1d2b26', '#2b2333'];
    const board = boards[Math.floor(rnd() * boards.length)];
    let s = box(0, 2, 0, bw, 3, bd, board);
    const ty = 3.5; // верх платы
    s += box(-bw / 2 + 14, ty + 2, -bd / 2 + 14, 21, 4, 21, '#cfd8e3', { top: '#e6edf5', right: '#9fb0c4', front: '#b7c4d6' });
    s += box(-bw / 2 + 14, ty + 4.2, -bd / 2 + 14, 13, 1.2, 13, '#7d8aa0');
    // VRM радиаторы
    s += box(-bw / 2 + 30, ty + 2.5, -bd / 2 + 13, 6, 5, 24, '#333c4c');
    s += box(-bw / 2 + 13, ty + 2.5, -bd / 2 + 30, 24, 5, 6, '#333c4c');
    // слоты RAM
    const ramSlots = form.includes('itx') ? 2 : 4;
    for (let i = 0; i < ramSlots; i++) {
      s += box(-bw / 2 + 34 + i * 6, ty + 1.8, -bd / 2 + 18, 3, 3.6, 36, p.ramType === 'DDR5' ? '#3f6212' : '#334155');
      s += box(-bw / 2 + 34 + i * 6, ty + 3.8, -bd / 2 + 3, 3.4, 1, 4, acc, { top: acc, right: acc, front: acc });
    }
    // PCIe x16 + M.2
    s += box(-bw / 4, ty + 1.6, bd / 2 - 13, Math.min(bw - 18, 56), 3.2, 4.5, '#aeb9c8');
    s += box(-bw / 4, ty + 1.4, bd / 2 - 24, Math.min(bw - 24, 46), 2.8, 3.5, '#5b6b82');
    for (let i = 0; i < 2; i++) s += box(bw / 2 - 22, ty + 1.2, -6 + i * 12, 30, 2.4, 3, '#475569');
    // чипсет + акцентная планка аудиоподсистемы
    const ch = p.chipset || ((p.name || '').match(/\b([A-Z]\d{3}[A-Z]?|X99|B\d{3}|H\d{3}|Z\d{3})\b/) || [])[1] || '';
    s += box(bw / 2 - 13, ty + 2, bd / 2 - 13, 18, 4, 18, '#232d3e', { top: acc, right: '#232d3e', front: '#232d3e' });
    if (ch) { const pt = P(bw / 2 - 13, ty + 4.4, bd / 2 - 13); s += txt(pt[0], pt[1] + 2, ch, 6, '#0b0f16', 'middle', 800); }
    s += bottomLabel(`${p.socket || ''} · ${p.ramType || ''} · ${p.form || ''}`);
    return s;
  }

  function drawRAM(p, acc, rnd) {
    const sticks = Math.max(1, Math.min(4, p.sticks || 2));
    const ramRgb = p.rgb || /rgb/i.test(p.name || '');
    let s = '';
    const totalD = sticks * 8.5;
    for (let i = 0; i < sticks; i++) {
      const cz = -totalD / 2 + 4.5 + i * 8.5;
      const body = i % 2 ? '#33415a' : '#2a3850';
      s += box(0, 20, cz, 40, 34, 4.5, body);
      // чипы на фронтальной грани (+Z)
      for (let cix = 0; cix < 4; cix++) for (let rix = 0; rix < 2; rix++) {
        s += box(-14 + cix * 9, 24 - rix * 12, cz + 2.6, 6, 8, 1, '#4b5d79');
      }
      // верхняя планка
      s += box(0, 38.5, cz, 40, 3, 5, ramRgb ? (i % 2 ? '#7c3aed' : acc) : '#39465c', ramRgb ? { top: acc } : {});
      // контакты снизу видны на передней планке
      for (let pn = 0; pn < 9; pn++) s += line3([-17 + pn * 4.2, 4.5, cz + 2.4], [-17 + pn * 4.2, 2.2, cz + 2.4], '#c9a86a', 1.1);
      if (i === sticks - 1) break;
    }
    const label = [p.ramType || '', p.speed ? p.speed + ' МГц' : '', p.cl ? 'CL' + p.cl : ''].filter(Boolean).join(' · ');
    s += bottomLabel(label);
    return s;
  }

  function drawSSD(p, acc, rnd) {
    const is25 = (p.form || '').includes('2.5') || /sata/i.test(p.name || '');
    let s = '';
    if (is25) {
      s += box(0, 8, 0, 60, 10, 44, '#151b26');
      s += box(-3, 14, 0, 46, 2.2, 34, '#1e2838');
      s += box(-3, 15.4, -15, 46, 0.8, 4, acc, { top: acc, right: acc, front: acc });
      [[-26, -17], [26, -17], [-26, 17], [26, 17]].forEach(([x, z]) => { s += disk([x, 13.4, z], 1.8, 'xz', '#8fa0b5'); });
    } else {
      const capGB = p.capacity || (/2\s*ТБ/.test(p.series || '') ? 2000 : /1\s*ТБ/.test(p.series || '') ? 1000 : 500);
      const chips = capGB >= 4000 ? 4 : capGB >= 2000 ? 3 : capGB >= 1000 ? 2 : 1;
      s += box(0, 5, 0, 90, 3, 16, '#101826');
      s += box(-46, 5, 0, 3, 2.4, 9, '#c9a86a', { top: '#e3c07f', right: '#c9a86a', front: '#b8945a' });
      for (let i = 0; i < chips; i++) s += box(-32 + i * 20, 7.6, 0, 15, 2.2, 11, '#1d2738');
      if ((p.speed || 0) >= 7000) {
        s += box(22, 8.4, 0, 34, 1.8, 14, '#39465c');
        for (let i = 0; i < 5; i++) s += box(9 + i * 6.5, 9.8, 0, 2, 1.2, 14, '#2c3543');
      }
      s += box(-8, 7.2, 0, 42, 1, 12, acc, { top: acc, right: shade(acc.startsWith('#') ? acc : '#3d7bff', 0.8), front: acc });
    }
    const cap = p.capacity ? (p.capacity >= 1000 ? (p.capacity / 1000) + ' ТБ' : p.capacity + ' ГБ') : (p.series || '');
    s += bottomLabel(`${cap}${p.speed ? ' · ' + p.speed + ' МБ/с' : ''}${p.iface ? ' · ' + p.iface : ''}`);
    return s;
  }

  function bezier3(p0, c0, c1, p1, stroke, w) {
    let d = '';
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, u = 1 - t;
      const x = u*u*u*p0[0] + 3*u*u*t*c0[0] + 3*u*t*t*c1[0] + t*t*t*p1[0];
      const y = u*u*u*p0[1] + 3*u*u*t*c0[1] + 3*u*t*t*c1[1] + t*t*t*p1[1];
      const z = u*u*u*p0[2] + 3*u*u*t*c0[2] + 3*u*t*t*c1[2] + t*t*t*p1[2];
      const pt = P(x, y, z);
      d += (i === 0 ? 'M' : 'L') + pt[0].toFixed(1) + ' ' + pt[1].toFixed(1) + ' ';
    }
    return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w || 2.4}" stroke-linecap="round"/>`;
  }

  function drawCooler(p, acc, rnd) {
    let s = '';
    const spin = rnd() * 6;
    if (p.type === 'air') {
      const towers = p.towers || (/620|d15|phantom|peerless|dual|секц|frozn a620|hyper 620|fuma/i.test(p.name || '') ? 2 : 1);
      s += box(0, 3, -4, 22, 5, 22, '#8fa0b5');
      for (let i = 0; i < 4; i++) s += line3([13, 8, -12 + i * 5], [13, 8, 8 + i * 5], '#b9a37a', 1.6);
      const towerDs = towers === 2 ? [-17, 15] : [0];
      towerDs.forEach((tz, ti) => {
        const td = towers === 2 ? 28 : 46;
        s += box(0, 28, tz, 38, 44, td, ti ? '#424e5e' : '#4a5568');
        for (let fy = 12; fy <= 44; fy += 6) s += line3([19.2, fy, tz - td / 2 + 2], [19.2, fy, tz + td / 2 - 2], '#232b38', 1.5);
        for (let hx = -12; hx <= 12; hx += 12) s += disk([hx, 50.5, tz], 3, 'xz', 'none', '#c47b4a', 1.8);
        const fr = Math.max(11, Math.min(17, (p.fanSize || 120) / 8));
        s += fan3d([0, 28, tz + td / 2 + 1], fr, 'xy', acc, spin + ti);
      });
    } else {
      const size = parseInt((p.type || 'aio240').replace('aio', ''), 10) || 240;
      const radH = size === 360 ? 50 : size === 280 ? 44 : 38;
      const fans = p.fans || Math.round(size / 120);
      s += box(0, 4, -10, 22, 7, 22, '#171d27');
      s += box(0, 8.2, -10, 15, 1.6, 15, /lcd|digital|дисплей|screen/i.test(p.name || '') ? '#9fd8ff' : acc, { top: /lcd|digital/i.test(p.name || '') ? '#bfe6ff' : acc });
      s += box(0, 10 + radH / 2, 24, 36, radH, 7, '#222b3a');
      for (let i = 0; i < fans; i++) {
        const fy = fans === 1 ? 10 + radH / 2 : 10 + radH * (i + 0.5) / fans;
        s += fan3d([0, fy, 28.2], Math.min(13, radH / fans * 0.42), 'xy', acc, spin + i * 1.3);
      }
      s += bezier3([8, 10, -4], [22, 22, 6], [18, 34, 20], [14, 12 + radH * 0.8, 24], '#2c3441', 2.6);
      s += bezier3([-8, 10, -2], [6, 26, 10], [4, 38, 20], [8, 12 + radH * 0.55, 24], '#2c3441', 2.6);
    }
    s += bottomLabel(p.type === 'air' ? `до ${p.tdpCap} Вт` : `СЖО ${p.type.replace('aio', '')} · до ${p.tdpCap} Вт`);
    return s;
  }

  function drawPSU(p, acc, rnd) {
    const certColors = { bronze: '#b0793b', gold: '#d4af37', platinum: '#c0c8d0', titanium: '#7dd3fc' };
    const cert = (p.cert || ((p.name || '').match(/(Bronze|Gold|Platinum|Titanium)/i) || [])[1] || '').toLowerCase();
    let s = box(0, 15, 0, 54, 28, 64, '#1a212c');
    s += fan3d([-8, 29.6, 0], 16, 'xz', acc, rnd() * 6);
    for (let r = 5; r < 17; r += 4) {
      const ptsStr = pts(circlePts([-8, 29.8, 0], r, 'xz', 18));
      s += `<polygon points="${ptsStr}" fill="none" stroke="#2a3648" stroke-width="0.8"/>`;
    }
    // боковая этикетка (+X грань)
    s += quad([27.2, 9, -20], [27.2, 9, 20], [27.2, 23, 20], [27.2, 23, -20], '#0d121c', { stroke: '#2c3a52' });
    const lp = P(27.4, 16, 0);
    s += txt(lp[0], lp[1] - 1, String(p.watts || ''), 10, '#e6eef8', 'middle', 800);
    s += txt(lp[0], lp[1] + 6, 'WATTS', 4.5, '#7d8ea8');
    if (cert) s += box(27.4, 26.5, -14, 1.2, 5, 20, certColors[cert] || '#8fa0b5', { top: certColors[cert], right: certColors[cert], front: certColors[cert] });
    s += bezier3([20, 12, -32], [34, 8, -44], [30, 18, -52], [38, 26, -46], '#2c3441', 2.4);
    const mod = p.modular ? (p.modular === 'full' ? 'Full Modular' : p.modular === 'part' ? 'Semi-Modular' : 'Без модулей') : '';
    s += bottomLabel(mod);
    return s;
  }

  function drawCase(p, acc, rnd) {
    const style = p.style || 'mesh';
    const white = /white|белый/i.test(p.name || '');
    const frame = white ? '#aebdd2' : '#252b36';
    const panel = white ? '#c3cedd' : '#20262f';
    const fans = Math.max(0, Math.min(4, p.fans || 3));
    let s = box(0, 28, 0, 46, 56, 74, frame, { top: shade(frame, 1.15) });
    const frontZ = 37.4;
    if (style === 'mesh') {
      const dotCol = white ? '#7e90a8' : '#2b3648';
      for (let i = 0; i < fans; i++) {
        const fy = fans === 1 ? 28 : 14 + i * (28 / Math.max(1, fans - 1));
        s += fan3d([0, fy, frontZ], 9, 'xy', acc, rnd() * 6);
      }
      for (let ry = 0; ry < 8; ry++) for (let rx = 0; rx < 5; rx++) {
        s += disk([-16 + rx * 8, 8 + ry * 6, frontZ + 0.4], 0.9, 'xy', dotCol);
      }
    } else if (style === 'aquarium') {
      // фронтальное стекло + вид через него
      for (let i = 0; i < Math.min(fans, 3); i++) s += fan3d([0, 14 + i * 14, frontZ - 1], 8, 'xy', acc, rnd() * 6);
      s += quad([-22, 3, frontZ + 0.6], [22, 3, frontZ + 0.6], [22, 53, frontZ + 0.6], [-22, 53, frontZ + 0.6], '#9fc4ff', { stroke: '#7dd3fc', sw: 0.8, opacity: 0.20 });
      // боковое стекло (+X): силуэты железа
      s += quad([23.4, 6, -34], [23.4, 6, 34], [23.4, 50, 34], [23.4, 50, -34], '#9fc4ff', { stroke: '#7dd3fc', sw: 0.8, opacity: 0.16 });
      s += quad([23.6, 18, -24], [23.6, 18, 22], [23.6, 25, 22], [23.6, 25, -24], '#141a24', { opacity: 0.9 });
      s += line3([23.7, 25, -22], [23.7, 25, 20], acc, 2);
      s += fan3d([23.7, 40, -16], 8, 'zy', acc, rnd() * 6);
    } else {
      s += box(0, 50, frontZ, 30, 3, 1.4, acc, { top: acc, right: acc, front: acc });
      for (let i = 0; i < 5; i++) s += line3([-16, 10 + i * 5, frontZ + 0.4], [16, 10 + i * 5, frontZ + 0.4], white ? '#8b9db4' : '#12161f', 1.6);
    }
    // верхние вентиляционные прорези
    for (let i = 0; i < 5; i++) s += line3([-16 + i * 8, 56.4, -24], [-16 + i * 8, 56.4, 24], white ? '#7e90a8' : '#39465c', 1.4);
    s += box(-14, -1.5, -28, 8, 3, 10, '#0d121c'); s += box(14, -1.5, 28, 8, 3, 10, '#0d121c');
    s += bottomLabel(`GPU до ${p.maxGpu || ''} мм${p.rad ? ' · СЖО ' + p.rad : ''}`);
    return s;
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
    return `<svg class="pv-svg" viewBox="0 0 120 76" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${bg(uid)}${inner}</svg>`;
  }

  return { partVisual };
})();
