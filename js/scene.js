/* =========================================================
   Scene — 3D-рендер ПК на Canvas 2D
   Система координат: X вправо, Y вверх, Z на зрителя.
   Единицы — миллиметры. Камера: орбита вокруг цели.
   ========================================================= */

const Scene = (() => {
  let canvas, ctx, stageEl;
  let W = 0, H = 0, dpr = 1;
  let raf = null, active = false, lastT = 0;
  let mouseX = -1, mouseY = -1, dragging = false, moved = 0;
  let lastPX = 0, lastPY = 0;
  let fanAngle = 0;
  let explodeAnim = 0;
  let hovered = null;

  const cam = {
    yaw: 0.95, pitch: 0.17, dist: 1380,
    tYaw: 0.95, tPitch: 0.17, tDist: 1380,
    tx: 0, ty: -8, tz: 0,
    tTx: 0, tTy: -8, tTz: 0
  };

  let camPos = [0, 0, 0], fwd = [0, 0, -1], right = [1, 0, 0], up = [0, 1, 0], focal = 1;

  let faces = [];
  let overlays = [];
  let hits = [];
  let partTag = null;

  const FOV = 30 * Math.PI / 180;
  const LIGHT_KEY = norm([0.42, 0.78, 0.46]);
  const LIGHT_FILL = norm([-0.55, 0.25, 0.2]);

  /* ---------- вектора ---------- */
  function norm(v) {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }
  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }

  /* ---------- цвет ---------- */
  function hexRgb(hex) {
    if (typeof hex !== 'string' || hex[0] !== '#') return null;
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function shade(hex, k) {
    const c = hexRgb(hex);
    if (!c) return hex;
    const f = v => Math.max(0, Math.min(255, Math.round(v * k)));
    return `rgb(${f(c[0])},${f(c[1])},${f(c[2])})`;
  }

  /* ---------- камера ---------- */
  function setupCamera() {
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    camPos = [
      cam.tx + Math.sin(cam.yaw) * cp * cam.dist,
      cam.ty + sp * cam.dist,
      cam.tz + Math.cos(cam.yaw) * cp * cam.dist
    ];
    fwd = norm(sub([cam.tx, cam.ty, cam.tz], camPos));
    right = norm(cross(fwd, [0, 1, 0]));
    up = cross(right, fwd);
    focal = (H / 2) / Math.tan(FOV / 2);
  }

  function project(p) {
    const vx = p[0] - camPos[0], vy = p[1] - camPos[1], vz = p[2] - camPos[2];
    const z = vx * fwd[0] + vy * fwd[1] + vz * fwd[2];
    if (z < 40) return null;
    return {
      x: W / 2 + (vx * right[0] + vy * right[1] + vz * right[2]) * focal / z,
      y: H / 2 - (vx * up[0] + vy * up[1] + vz * up[2]) * focal / z,
      z
    };
  }

  /* ---------- грани ---------- */
  function shadedColor(pts, color, opt) {
    if (opt.flat || !hexRgb(color)) return color;
    let n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
    let mid = [0, 0, 0];
    for (let i = 0; i < pts.length; i++) mid = add(mid, pts[i]);
    mid = mul(mid, 1 / pts.length);
    if (dot(n, sub(camPos, mid)) < 0) n = mul(n, -1);
    const key = Math.max(0, dot(n, LIGHT_KEY));
    const fill = Math.max(0, dot(n, LIGHT_FILL));
    const rim = Math.max(0, dot(n, norm(sub(camPos, mid))));
    const k = (opt.emissive ? 1.1 : 0.48) + (opt.emissive ? 0 : 0.55) * key + 0.22 * fill + 0.12 * Math.pow(rim, 3);
    return shade(color, k);
  }

  function addFace(pts, color, opt = {}) {
    if (pts.length < 3) return;
    const proj = new Array(pts.length);
    let depth = 0;
    let visible = false;
    for (let i = 0; i < pts.length; i++) {
      const p = project(pts[i]);
      if (!p) return;
      proj[i] = p;
      depth += p.z;
      if (p.x > -120 && p.x < W + 120 && p.y > -120 && p.y < H + 120) visible = true;
    }
    if (!visible) return;
    depth /= pts.length;
    faces.push({
      pts: proj,
      depth,
      fill: shadedColor(pts, color, opt),
      alpha: opt.alpha === undefined ? 1 : opt.alpha,
      part: partTag,
      fanPass: !!opt.fanPass
    });
  }

  function addOverlay(pts, opt = {}) {
    const proj = pts.map(project);
    if (proj.some(p => !p)) return;
    overlays.push({ pts: proj, ...opt });
  }

  function box(cx, cy, cz, sx, sy, sz, color, opt = {}) {
    const x0 = cx - sx / 2, x1 = cx + sx / 2;
    const y0 = cy - sy / 2, y1 = cy + sy / 2;
    const z0 = cz - sz / 2, z1 = cz + sz / 2;
    addFace([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], color, opt);
    addFace([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], color, opt);
    addFace([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], color, opt);
    addFace([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], color, opt);
    addFace([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], color, opt);
    addFace([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], color, opt);
  }

  // одиночная плоская наклейка (дешевле коробки)
  function quadAt(cx, cy, cz, w, h, axis, color, opt = {}) {
    if (axis === 'z') addFace([[cx - w / 2, cy - h / 2, cz], [cx + w / 2, cy - h / 2, cz], [cx + w / 2, cy + h / 2, cz], [cx - w / 2, cy + h / 2, cz]], color, opt);
    else if (axis === 'y') addFace([[cx - w / 2, cy, cz - h / 2], [cx + w / 2, cy, cz - h / 2], [cx + w / 2, cy, cz + h / 2], [cx - w / 2, cy, cz + h / 2]], color, opt);
    else addFace([[cx, cy - h / 2, cz - w / 2], [cx, cy - h / 2, cz + w / 2], [cx, cy + h / 2, cz + w / 2], [cx, cy + h / 2, cz - w / 2]], color, opt);
  }

  /* ---------- вентилятор ---------- */
  function fan(cx, cy, cz, r, axis, accent, opt = {}) {
    const speed = opt.speed === undefined ? 1 : opt.speed;
    const spin = fanAngle * speed;
    const off = opt.offset || 0;
    const alpha = opt.alpha === undefined ? 1 : opt.alpha;
    const fp = !opt.noPass;

    function pt(radius, angle, o) {
      const ca = Math.cos(angle) * radius, sa = Math.sin(angle) * radius;
      if (axis === 'y') return [cx + ca, cy + o, cz + sa];
      if (axis === 'z') return [cx + ca, cy + sa, cz + o];
      return [cx + o, cy + ca, cz + sa];
    }

    // корпус (тёмный диск)
    const body = [];
    for (let i = 0; i < 30; i++) body.push(pt(r, (i / 30) * Math.PI * 2, off));
    addFace(body, '#0c1016', { flat: true, alpha, fanPass: fp });

    // лопасти
    for (let i = 0; i < 7; i++) {
      const a = spin + (i / 7) * Math.PI * 2;
      addFace([
        pt(r * 0.2, a, off + 1.2),
        pt(r * 0.92, a + 0.24, off + 1.2),
        pt(r * 0.92, a + 0.78, off + 1.2),
        pt(r * 0.2, a + 0.46, off + 1.2)
      ], '#63708a', { flat: true, alpha: 0.5 * alpha, fanPass: fp });
    }

    // обод
    const steps = 24;
    for (let i = 0; i < steps; i++) {
      const a1 = (i / steps) * Math.PI * 2;
      const a2 = ((i + 1) / steps) * Math.PI * 2;
      addFace([pt(r * 0.89, a1, off + 1.5), pt(r, a1, off + 1.5), pt(r, a2, off + 1.5), pt(r * 0.89, a2, off + 1.5)],
        accent, { flat: true, emissive: true, alpha: 0.8 * alpha, fanPass: fp });
    }

    // защитная решётка: два концентрических кольца поверх лопастей
    [0.55, 0.78].forEach(rr => {
      const gs = 20;
      for (let i = 0; i < gs; i++) {
        const a1 = (i / gs) * Math.PI * 2;
        const a2 = ((i + 1) / gs) * Math.PI * 2;
        addFace([pt(r * rr, a1, off + 2.1), pt(r * (rr + 0.045), a1, off + 2.1), pt(r * (rr + 0.045), a2, off + 2.1), pt(r * rr, a2, off + 2.1)],
          '#39465c', { flat: true, alpha: 0.85 * alpha, fanPass: fp });
      }
    });

    // ступица
    const hub = [];
    for (let i = 0; i < 14; i++) hub.push(pt(r * 0.21, (i / 14) * Math.PI * 2, off + 1.7));
    addFace(hub, '#171d27', { flat: true, alpha, fanPass: fp });
  }

  /* ---------- трубка ---------- */
  function bezierTube(p0, c0, c1, p1, radius, color, segments = 14, radial = 6) {
    const pts = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments, it = 1 - t;
      pts.push([
        it * it * it * p0[0] + 3 * it * it * t * c0[0] + 3 * it * t * t * c1[0] + t * t * t * p1[0],
        it * it * it * p0[1] + 3 * it * it * t * c0[1] + 3 * it * t * t * c1[1] + t * t * t * p1[1],
        it * it * it * p0[2] + 3 * it * it * t * c0[2] + 3 * it * t * t * c1[2] + t * t * t * p1[2]
      ]);
    }
    const rings = [];
    for (let i = 0; i < pts.length; i++) {
      const prev = pts[Math.max(0, i - 1)], next = pts[Math.min(pts.length - 1, i + 1)];
      const tan = norm(sub(next, prev));
      const ref = Math.abs(tan[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const u = norm(cross(tan, ref));
      const v = cross(tan, u);
      const ring = [];
      for (let j = 0; j < radial; j++) {
        const a = (j / radial) * Math.PI * 2;
        ring.push(add(pts[i], add(mul(u, Math.cos(a) * radius), mul(v, Math.sin(a) * radius))));
      }
      rings.push(ring);
    }
    for (let i = 0; i < rings.length - 1; i++) {
      for (let j = 0; j < radial; j++) {
        const k = (j + 1) % radial;
        addFace([rings[i][j], rings[i][k], rings[i + 1][k], rings[i + 1][j]], color);
      }
    }
  }

  /* ---------- хит-боксы ---------- */
  function hitBox(meta, cx, cy, cz, sx, sy, sz) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < 8; i++) {
      const p = project([
        cx + ((i & 1) ? sx / 2 : -sx / 2),
        cy + ((i & 2) ? sy / 2 : -sy / 2),
        cz + ((i & 4) ? sz / 2 : -sz / 2)
      ]);
      if (!p) continue;
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
    }
    if (!isFinite(minX)) return;
    hits.push({ minX, maxX, minY, maxY, meta });
  }

  function meta(cat, name, temp, watt, price) {
    return { cat, name, temp, watt, price };
  }

  /* ---------- сцена ---------- */
  function buildScene() {
    const cpu = getPart('cpu', state.build.cpu);
    const gpu = getPart('gpu', state.build.gpu);
    const mb = getPart('mb', state.build.mb);
    const ram = getPart('ram', state.build.ram);
    const cooler = getPart('cooler', state.build.cooler);
    const psu = getPart('psu', state.build.psu);
    const kase = getPart('case', state.build.case);
    const ssd = getPart('ssd', state.build.ssd);
    const rgb = state.rgb;
    const stress = state.modes.stress;
    const xray = state.modes.xray;
    const ex = explodeAnim;

    /* габариты и стиль корпуса — из выбранной детали */
    const caseWhite = /white|белый/i.test(kase.name || '');
    const caseForm = /itx/i.test((kase.name || '') + ' ' + (kase.series || '')) ? 'itx'
      : /matx|micro-atx/i.test((kase.name || '') + ' ' + (kase.series || '')) ? 'matx'
      : (kase.maxGpu >= 430 ? 'eatx' : 'atx');
    const CW = Math.round(({ itx: 188, matx: 208, eatx: 244, atx: 226 })[caseForm] +
      Math.max(-6, Math.min(10, ((kase.maxGpu || 330) - 330) * 0.04)));
    const CH = ({ itx: 368, matx: 428, eatx: 502, atx: 468 })[caseForm];
    const CD = Math.round(Math.max(375, Math.min(502, 365 + ((kase.maxGpu || 330) - 300) * 0.72)));
    const frameCol = caseWhite ? '#aebdd2' : '#252b36';
    const backCol = caseWhite ? '#93a6bd' : '#1e2430';
    const panelCol = caseWhite ? '#c3cedd' : '#20262f';
    const caseStyle = kase.style || 'mesh';

    /* тень на полу */
    const sp = [[-CW / 2, -CH / 2 - 8, -CD / 2], [CW / 2, -CH / 2 - 8, -CD / 2], [CW / 2, -CH / 2 - 8, CD / 2], [-CW / 2, -CH / 2 - 8, CD / 2]].map(project);
    if (!sp.some(p => !p)) {
      const xs = sp.map(p => p.x), ys = sp.map(p => p.y);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      overlays.unshift({
        shadow: true,
        x: (x0 + x1) / 2, y: (y0 + y1) / 2,
        rx: (x1 - x0) * 0.5, ry: Math.max(10, (y1 - y0) * 0.55)
      });
    }

    /* ножки */
    partTag = 'case';
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => {
      box(sx * (CW / 2 - 28), -CH / 2 - 9, sz * (CD / 2 - 36), 30, 16, 28, '#1a1f28');
    }));

    /* каркас корпуса */
    const frame = frameCol;
    box(0, -CH / 2, 0, CW, 12, CD, frame);
    box(0, CH / 2, 0, CW, 12, CD, frame);
    box(0, 0, -CD / 2 + 4, CW, CH, 10, backCol);
    box(-CW / 2 + 5, 0, 0, 10, CH - 12, CD, panelCol);
    box(-CW / 2 + 14, 6, 0, 8, 330, 250, caseWhite ? '#8b9db4' : '#1a2029');
    // лого-подсветка на задней стенке (видна под стеклом/сбоку)
    quadAt(-CW / 2 + 19, 168, -30, 46, 7, 'x', rgb, { flat: true, emissive: true, alpha: 0.55 });

    const frontZ = CD / 2 - 4;
    box(0, CH / 2 - 5, frontZ, CW, 10, 10, panelCol);
    box(0, -CH / 2 + 5, frontZ, CW, 10, 10, panelCol);
    box(-CW / 2 + 5, 0, frontZ, 10, CH, 10, panelCol);
    box(CW / 2 - 5, 0, frontZ, 10, CH, 10, panelCol);
    if (caseStyle === 'mesh') {
      const slatCol = caseWhite ? '#7e90a8' : '#2c3542';
      for (let i = 0; i < 16; i++) {
        const yy = -CH / 2 + 34 + i * (CH - 68) / 15;
        quadAt(0, yy, frontZ - 3, CW - 26, 4, 'z', slatCol, { flat: true, alpha: 0.9 });
      }
    } else if (caseStyle === 'solid') {
      box(0, 0, frontZ + 2, CW - 10, CH - 14, 5, panelCol);
      for (let i = 0; i < 6; i++) {
        quadAt(0, -CH / 2 + 52 + i * 9, frontZ + 5, CW - 60, 3, 'z', caseWhite ? '#8b9db4' : '#12161f', { flat: true, alpha: 0.9 });
      }
      quadAt(0, CH / 2 - 42, frontZ + 5.5, 54, 6, 'z', rgb, { flat: true, emissive: true, alpha: 0.75 });
    }
    /* верхняя решётка + IO-панель спереди сверху */

    /* верхняя решётка */
    for (let i = 0; i < 6; i++) {
      quadAt(-CW / 2 + 30 + i * (CW - 60) / 5, CH / 2 + 1, 0, 2, CD - 90, 'y', '#2c3542', { flat: true, alpha: 0.7 });
    }
    // IO на верхней грани спереди: кнопка питания + USB
    quadAt(CW / 2 - 30, CH / 2 + 1, CD / 2 - 26, 16, 12, 'y', rgb, { flat: true, emissive: true, alpha: 0.85 });
    quadAt(CW / 2 - 52, CH / 2 + 1, CD / 2 - 26, 12, 5, 'y', '#0b0e14', { flat: true });
    quadAt(CW / 2 - 70, CH / 2 + 1, CD / 2 - 26, 12, 5, 'y', '#0b0e14', { flat: true });

    hitBox(meta('case', kase.name, '28°C', '—', fmtPrice(kase.price)), 0, 0, 0, CW, CH, CD);

    /* блок питания */
    partTag = 'psu';
    const psuY = -CH / 2 + 50;
    const psuZ = -CD / 2 + 82;
    const psuLen = psu.watts >= 1000 ? 172 : psu.watts >= 850 ? 163 : 150;
    box(20, psuY, psuZ, 150, 86, psuLen, caseWhite ? '#39424f' : '#2a3140');
    box(20, psuY + 40, psuZ, 150, 4, psuLen, caseWhite ? '#4a5568' : '#353d4b');
    const certName = (psu.cert || ((psu.name || '').match(/(Bronze|Gold|Platinum|Titanium)/i) || [])[1] || '').toLowerCase();
    const certCol = { bronze: '#b0793b', gold: '#d4af37', platinum: '#c0c8d0', titanium: '#7dd3fc' }[certName] || rgb;
    quadAt(20, psuY + 30, psuZ - 81, 120, 22, 'z', '#171c25', { flat: true, alpha: 0.9 });
    for (let i = 0; i < 4; i++) quadAt(20 + (i - 1.5) * 18, psuY + 30, psuZ - 81, 11, 9, 'z', '#0c1016', { flat: true });
    hitBox(meta('psu', psu.name, '36°C', psu.watts + ' Вт', fmtPrice(psu.price)), 20, psuY, psuZ, 150, 86, 160);

    // кожух БП: закрывает нижнюю секцию и прячет кабели
    box(0, -CH / 2 + 50, 0, CW - 22, 100, CD - 12, '#1a212b');
    quadAt(0, -CH / 2 + 100.5, 0, CW - 26, CD - 20, 'y', '#242c38', { flat: true });
    quadAt(CW / 2 - 11.5, -CH / 2 + 58, 0, CD - 40, 5, 'x', certCol, { flat: true, emissive: true, alpha: 0.8 });
    quadAt(CW / 2 - 11.5, -CH / 2 + 72, 0, 120, 3, 'x', '#0e131b', { flat: true, alpha: 0.8 });
    for (let i = 0; i < 5; i++) {
      quadAt(-CW / 2 + 38 + i * 38, -CH / 2 + 100.6, 30, 22, 4, 'y', '#12161f', { flat: true, alpha: 0.8 });
    }

    /* материнская плата */
    partTag = 'mb';
    const mbX = -CW / 2 + 18;
    const mbForm = (mb.form || 'ATX').toLowerCase();
    const mbH = mbForm.includes('itx') ? 196 : mbForm.includes('matx') || mbForm.includes('m-atx') ? 252 : 305;
    const mbD = mbForm.includes('itx') ? 196 : 244;
    const mbCY = mbForm.includes('itx') ? 40 : mbForm.includes('matx') ? 20 : 8;
    const mbPalette = ['#243244', '#1f2a3a', '#262033', '#1d2b26', '#2b2333'];
    let mbSeed = 0; for (const ch of (mb.name || '')) mbSeed += ch.charCodeAt(0);
    const mbCol = mbPalette[mbSeed % mbPalette.length];
    box(mbX, mbCY, 4, 6, mbH, mbD, mbCol);
    quadAt(mbX + 3.2, mbCY, 4, mbD - 6, mbH - 6, 'x', '#1a2331', { flat: true, alpha: 0.55 });
    box(mbX + 10, 150, -70, 20, 26, 96, '#333c4c');
    box(mbX + 10, 105, -104, 20, 100, 18, '#333c4c');
    box(mbX + 10, -68, 66, 16, 58, 68, '#2e3746');
    box(mbX + 6, -12, 70, 8, 24, 86, '#2a3242');
    box(mbX + 12, 142, -118, 22, 46, 8, '#333c4b');
    quadAt(mbX + 23.5, 105, -104, 8, 82, 'x', rgb, { flat: true, emissive: true, alpha: 0.55 });
    // конденсаторы VRM у сокета
    for (let r = 0; r < 2; r++) for (let ccol = 0; ccol < 4; ccol++) {
      box(mbX + 16, 132 + r * 11, -96 + ccol * 12, 6, 8, 6, ccol % 2 ? '#8a6d3b' : '#9fb2cc', { flat: true });
    }
    quadAt(mbX + 18.5, -68, 66, 42, 22, 'x', '#3d4759', { flat: true, alpha: 0.9 });
    [-30, -76, -122].forEach(sy => quadAt(mbX + 8, sy, -30, 92, 5, 'x', '#aab4c4', { flat: true }));
    hitBox(meta('mb', mb.name, '38°C', '25 Вт', fmtPrice(mb.price)), mbX + 6, mbCY, 4, 20, mbH, mbD);

    /* процессор */
    partTag = 'cpu';
    const cpuX = mbX + 14;
    const cpuY = 98;
    const cpuZ = -52;
    box(cpuX, cpuY, cpuZ, 8, 52, 52, '#232a36');
    box(cpuX + 7, cpuY, cpuZ, 6, 44, 44, '#c3cddb');
    quadAt(cpuX + 10.2, cpuY, cpuZ, 30, 30, 'x', /x3d/i.test(cpu.name || '') ? '#d99a63' : '#8e9aab', { flat: true });
    hitBox(meta('cpu', cpu.name, stress ? '79°C' : '42°C', cpu.tdp + ' Вт', fmtPrice(cpu.price)), cpuX, cpuY, cpuZ, 24, 56, 56);

    /* память */
    partTag = 'ram';
    const ramX = mbX + 20 + ex * 30;
    const stickH = 133;
    const ramCol = ram.ramType === 'DDR5' ? '#222a38' : '#1e2531';
    for (let s = 0; s < Math.min(ram.sticks, 4); s++) {
      const z = 12 + s * 11;
      box(ramX, 52, z, 30, stickH, 6, ramCol);
      quadAt(ramX, 52 - stickH / 2 + 3, z + 3.2, 24, 4, 'z', '#c9a86a', { flat: true, alpha: 0.9 });
      const ramRgb = ram.rgb || /rgb/i.test(ram.name || '');
      quadAt(ramX, 52 + stickH / 2 - 5, z + 3.2, 30, 9, 'z', ramRgb ? rgb : '#39465c', { flat: true, emissive: !!ramRgb, alpha: 0.9 });
    }
    hitBox(meta('ram', ram.name, '35°C', '8 Вт', fmtPrice(ram.price)), ramX, 52, 24, 32, stickH, 46);

    /* видеокарта */
    partTag = 'gpu';
    const gpuExp = ex * 78;
    const gLen = gpu.len;
    const gW = 130;
    const gH = Math.max(44, gpu.slots * 19);
    const gX = mbX + 74 + gpuExp;
    const gY = -58;
    const gZ = -28;
    const gpuSeedStr = (gpu.maker || gpu.name || '');
    let gpuSeed = 0; for (const ch of gpuSeedStr) gpuSeed += ch.charCodeAt(0);
    const shroudPalette = gpu.brand === 'amd' ? ['#2a2f3b', '#33272c', '#26303a']
      : gpu.brand === 'nvidia' ? ['#252c37', '#2c2333', '#1f2c38'] : ['#22303d', '#2b2f38'];
    const shroud = /white|белый/i.test(gpu.name || '') ? '#c8cfd8' : shroudPalette[gpuSeed % shroudPalette.length];
    const ledCol = gpu.color || rgb;

    box(gX, gY + gH / 2 + 1, gZ, gW, 4, gLen, '#414b5a');
    box(gX, gY, gZ, gW - 2, gH, gLen - 4, shroud);
    // 12VHPWR: разъём и кабель
    box(gX + 16, gY + gH / 2 + 5, gZ + gLen / 2 - 42, 20, 8, 16, '#2b3341');
    box(gX + 16, gY + gH / 2 + 10, gZ + gLen / 2 - 42, 14, 4, 10, '#151b23');
    // опорная стойка до кожуха БП
    box(gX, -107, gZ + gLen / 2 - 24, 6, 54, 12, '#2b3341');
    // боковина со стороны стекла: панель + подсветка
    box(gX + gW / 2 - 4, gY, gZ, 6, gH - 6, gLen - 14, '#151a22');
    quadAt(gX + gW / 2 - 1, gY + gH / 2 - 9, gZ, gLen - 28, 9, 'x', ledCol, { flat: true, emissive: true, alpha: 0.95 });
    quadAt(gX + gW / 2 - 1, gY - gH / 2 + 12, gZ, gLen - 60, 4, 'x', ledCol, { flat: true, emissive: true, alpha: 0.4 });
    // кабель питания от разъёма видеокарты вниз к кожуху БП
    bezierTube(
      [gX + 16, gY + gH / 2 + 12, gZ + gLen / 2 - 42],
      [gX + 34, gY + gH / 2 + 42, gZ + gLen / 2 - 30],
      [CW / 2 - 52, -CH / 2 + 132, gZ + gLen / 2 - 66],
      [CW / 2 - 40, -CH / 2 + 104, gZ + gLen / 2 - 74],
      4.5, '#14181f', 12, 5
    );
    quadAt(gX + gW / 2 - 1, gY - gH / 2 + 6, gZ, gLen - 40, 4, 'x', '#5b6675', { flat: true, alpha: 0.7 });
    for (let i = 0; i < Math.floor(gLen / 30); i++) {
      quadAt(gX, gY + gH / 2 - 4.5, gZ - gLen / 2 + 16 + i * 30, gW - 18, 3, 'y', '#39424f', { flat: true, alpha: 0.75 });
    }
    box(gX, gY, gZ - gLen / 2 - 3, 108, gH + 6, 5, '#3a4350');
    // порты на задней планке + перфорация
    for (let i = 0; i < 4; i++) {
      box(gX - 36 + i * 18, gY + gH / 2 - 9, gZ - gLen / 2 - 6.5, 12, 5, 2, '#0b0e14', { flat: true });
    }
    for (let i = 0; i < 5; i++) {
      quadAt(gX + 28 + i * 9, gY, gZ - gLen / 2 - 5.8, 4, gH - 18, 'z', '#171d27', { flat: true, alpha: 0.85 });
    }

    const fanCount = gpu.fans || 2;
    const fanR = Math.min(46, (gLen - 34) / (fanCount * 2.15));
    for (let i = 0; i < fanCount; i++) {
      const frac = fanCount === 1 ? 0 : i / (fanCount - 1) - 0.5;
      const fz = gZ + frac * (gLen - fanR * 2.5);
      fan(gX, gY - gH / 2 - 1, fz, fanR, 'y', ledCol, { offset: -4, noPass: true, speed: stress ? 1.8 : 1 });
    }
    hitBox(meta('gpu', gpu.name, stress ? '76°C' : '45°C', gpu.tdp + ' Вт', fmtPrice(gpu.price)), gX, gY, gZ, gW, gH, gLen);

    /* SSD: M.2 на плате (между CPU и GPU) или 2.5" на кожухе */
    partTag = 'ssd';
    {
      const is25 = (ssd.form || '').includes('2.5') || /sata/i.test(ssd.name || '');
      const capGB = ssd.capacity || (/2\s*ТБ/.test(ssd.series || '') ? 2000 : /1\s*ТБ/.test(ssd.series || '') ? 1000 : 500);
      if (is25) {
        box(-34, -CH / 2 + 105, 92, 92, 9, 66, '#1c2534');
        quadAt(-34, -CH / 2 + 110, 92, 74, 48, 'y', '#2a3648', { flat: true });
        quadAt(-34, -CH / 2 + 110.5, 92, 74, 10, 'y', rgb, { flat: true, emissive: true, alpha: 0.55 });
        hitBox(meta('ssd', ssd.name, '33°C', '3 Вт', fmtPrice(ssd.price)), -34, -CH / 2 + 105, 92, 94, 12, 68);
      } else {
        const m2Len = capGB >= 4000 ? 148 : capGB >= 2000 ? 120 : capGB >= 1000 ? 96 : 80;
        const m2Y = Math.max(mbCY - mbH / 2 + 20, -112), m2Z = -30;
        box(mbX + 15, m2Y, m2Z, 5, 15, m2Len, '#11161f');
        const chipN = capGB >= 4000 ? 4 : capGB >= 2000 ? 3 : capGB >= 1000 ? 2 : 1;
        for (let i = 0; i < chipN; i++) {
          box(mbX + 18.5, m2Y, m2Z - m2Len / 2 + 16 + i * (m2Len - 28) / Math.max(1, chipN), 2.5, 10, 15, '#1e2838');
        }
        if ((ssd.speed || 0) >= 7000) {
          box(mbX + 19.5, m2Y, m2Z, 3, 17, m2Len * 0.72, '#39465c');
          for (let i = 0; i < 5; i++) {
            quadAt(mbX + 21.5, m2Y, m2Z - m2Len * 0.3 + i * m2Len * 0.15, 12, 15, 'x', '#2c3543', { flat: true, alpha: 0.9 });
          }
        } else {
          quadAt(mbX + 18, m2Y, m2Z, m2Len * 0.55, 8, 'x', rgb, { flat: true, emissive: true, alpha: 0.5 });
        }
        hitBox(meta('ssd', ssd.name, '41°C', '7 Вт', fmtPrice(ssd.price)), mbX + 16, m2Y, m2Z, 10, 20, m2Len);
      }
    }
    // кабель 24-pin: кожух БП -> правый край платы
    bezierTube(
      [CW / 2 - 44, -CH / 2 + 104, 84],
      [CW / 2 - 66, -CH / 2 + 150, 96],
      [mbX + 88, -84, 96],
      [mbX + 13, -18, 74],
      5, '#14181f', 12, 5
    );

    /* охлаждение */
    partTag = 'cooler';
    const coolAlpha = xray ? 0.16 : 1;
    if (cooler.type === 'air') {
      const lowProfile = (cooler.fanSize || 120) < 120 || /low profile|axp90|is-55|alpine|stock|wraith stealth/i.test(cooler.name || '');
      const towerH = lowProfile ? 74 : 158;
      const tY = (lowProfile ? 74 : 84) + ex * 52;
      const tZ = -52;
      box(cpuX + 12, cpuY, cpuZ, 6, 34, 34, '#3b4453', { alpha: coolAlpha });
      for (let i = 0; i < 4; i++) {
        box(cpuX + 18, cpuY + 6, cpuZ - 12 + i * 8, 44, 4, 4, '#b9a37a', { flat: true, alpha: coolAlpha });
      }
      const towers = cooler.towers || (/620|d15|phantom|peerless|dual|секц|frozn a620|hyper 620/i.test(cooler.name || '') ? 2 : 1);
      const towerD = towers === 2 ? 152 : 128;
      const towerCols = towers === 2 ? ['#4a5568', '#424e5e'] : ['#4a5568'];
      towerCols.forEach((tc, ti) => {
        const tz = tZ + (towers === 2 ? (ti === 0 ? -38 : 38) : 0);
        const td = towers === 2 ? 68 : towerD;
        box(cpuX + 72, tY, tz, 118, towerH, td, tc, { alpha: coolAlpha });
        const finN = Math.max(3, Math.floor(towerH / 20));
        for (let i = 0; i < finN; i++) {
          const fy = tY - towerH / 2 + 8 + (finN > 1 ? i * (towerH - 16) / (finN - 1) : 0);
          box(cpuX + 72, fy, tz, 120, 3, td + 2, '#3a4452', { flat: true, alpha: coolAlpha * 0.9 });
        }
        const pipeN = towers === 2 ? 5 : 4;
        for (let i = 0; i < pipeN; i++) {
          const py = tY - towerH / 2 + 10 + (pipeN > 1 ? i * (towerH - 20) / (pipeN - 1) : 0);
          quadAt(cpuX + 72 + 59.5, py, tz, td - 4, 4, 'x', '#2c3543', { flat: true, alpha: coolAlpha * 0.85 });
        }
      });
      // торцы теплотрубок на верхней грани башни
      for (let hx = -12; hx <= 12; hx += 12) {
        box(cpuX + 72 + hx, tY + towerH / 2 + 2, towerCols.length > 1 ? tZ + 15 : tZ, 5, 4, 5, '#c47b4a', { flat: true, alpha: coolAlpha });
      }
      const cfR = Math.max(42, Math.min(62, (cooler.fanSize || 120) / 2.05));
      fan(cpuX + 72, tY, tZ + towerD / 2 + 3, cfR, 'z', rgb, { offset: 7, speed: stress ? 1.6 : 1, alpha: coolAlpha });
      if (towers === 2) {
        fan(cpuX + 72, tY, tZ - towerD / 2 - 3, cfR * 0.92, 'z', rgb, { offset: -7, noPass: true, speed: stress ? 1.6 : 1, alpha: coolAlpha * 0.9 });
      }
      hitBox(meta('cooler', cooler.name, stress ? '61°C' : '34°C', '6 Вт', fmtPrice(cooler.price)), cpuX + 72, tY, tZ, 122, towerH + 8, towerD + 10);
    } else {
      box(cpuX + 22, cpuY, cpuZ, 30, 62, 62, '#171d27');
      box(cpuX + 38, cpuY, cpuZ, 3, 44, 44, /lcd|digital|дисплей|screen/i.test(cooler.name || '') ? '#9fd8ff' : rgb, { emissive: true, alpha: 0.95 });

      const radH = { aio360: 360, aio280: 280, aio240: 240 }[cooler.type] || 250;
      const radZ = CD / 2 - 42;
      box(0, 8, radZ, 116, radH, 28, '#1d232e');
      for (let i = 0; i < Math.floor(radH / 14); i++) {
        quadAt(0, 8 - radH / 2 + 10 + i * 14, radZ - 15, 108, 7, 'z', '#252d35', { flat: true, alpha: 0.8 });
      }
      const radFans = Math.max(2, Math.round(radH / 120));
      const fanStep = radH / radFans;
      for (let i = 0; i < radFans; i++) {
        const fy = 8 - radH / 2 + fanStep / 2 + i * fanStep;
        fan(0, fy, radZ + 22, 55, 'z', rgb, { speed: stress ? 1.6 : 1 });
      }
      bezierTube(
        [cpuX + 30, cpuY + 24, cpuZ - 16],
        [cpuX + 20, cpuY + 120, cpuZ - 10],
        [-46, CH / 2 - 46, 110],
        [-32, 8 + radH / 2 - 26, radZ - 8],
        7, '#2c3441', 15, 6
      );
      bezierTube(
        [cpuX + 30, cpuY + 8, cpuZ + 16],
        [cpuX + 46, cpuY + 110, cpuZ + 34],
        [-16, CH / 2 - 56, 126],
        [-12, 8 + radH / 2 - 48, radZ - 8],
        7, '#2c3441', 15, 6
      );
      hitBox(meta('cooler', cooler.name, stress ? '58°C' : '32°C', '12 Вт', fmtPrice(cooler.price)), cpuX + 22, cpuY, cpuZ, 40, 66, 66);
    }

    /* вентиляторы корпуса: раскладка зависит от стиля и размера корпуса */
    const fanSpeed = stress ? 1.5 : 0.9;
    if (cooler.type === 'air' && caseStyle === 'mesh') {
      // фронтальный стек за сеткой: число и шаг вписываются в высоту корпуса
      const topLim = CH / 2 - 62, botLim = -CH / 2 + 162;
      const nf = Math.max(1, Math.min(3, kase.fans || 3, Math.floor((topLim - botLim) / 104) + 1));
      const step = nf > 1 ? Math.min(130, (topLim - botLim) / (nf - 1)) : 0;
      const fr = nf > 1 ? Math.min(54, step * 0.44) : 54;
      const cY = (topLim + botLim) / 2;
      for (let i = 0; i < nf; i++) {
        fan(0, cY + (nf - 1) / 2 * step - i * step, CD / 2 - 20, fr, 'z', rgb, { offset: -2, speed: fanSpeed });
      }
    } else if (cooler.type === 'air' && caseStyle === 'aquarium') {
      // аквариум: на стекле вентиляторов нет — нижний приток над кожухом БП
      const by = -CH / 2 + 112;
      fan(-46, by, CD / 2 - 86, 47, 'y', rgb, { offset: 3, speed: fanSpeed });
      fan(46, by, CD / 2 - 86, 47, 'y', rgb, { offset: 3, speed: fanSpeed * 0.94 });
    }
    // solid: передняя панель глухая — только задний и верхний выхлоп
    fan(0, Math.min(120, CH / 2 - 86), -CD / 2 + 14, 50, 'z', rgb, { offset: 2, speed: stress ? 1.4 : 0.8 });
    if (CH >= 420) fan(0, CH / 2 - 13, -36, 48, 'y', rgb, { offset: -1, speed: stress ? 1.3 : 0.75 });

    /* стекло */
    partTag = null;
    if (state.modes.glass && explodeAnim < 0.9) {
      addOverlay([
        [CW / 2 + 1, -CH / 2 + 8, -CD / 2 + 8],
        [CW / 2 + 1, -CH / 2 + 8, CD / 2 - 8],
        [CW / 2 + 1, CH / 2 - 8, CD / 2 - 8],
        [CW / 2 + 1, CH / 2 - 8, -CD / 2 + 8]
      ], { glass: true, alpha: 1 - explodeAnim });
      if (caseStyle === 'aquarium') {
        addOverlay([
          [-CW / 2 + 8, -CH / 2 + 8, CD / 2 + 1],
          [CW / 2 - 8, -CH / 2 + 8, CD / 2 + 1],
          [CW / 2 - 8, CH / 2 - 8, CD / 2 + 1],
          [-CW / 2 + 8, CH / 2 - 8, CD / 2 + 1]
        ], { glass: true, alpha: (1 - explodeAnim) * 0.8 });
      }
    }


  }

  /* ---------- отрисовка ---------- */
  function draw() {
    ctx.clearRect(0, 0, W, H);

    overlays.forEach(o => {
      if (!o.shadow) return;
      const g = ctx.createRadialGradient(o.x, o.y, 6, o.x, o.y, Math.max(o.rx, o.ry));
      g.addColorStop(0, 'rgba(10, 16, 28, 0.26)');
      g.addColorStop(0.6, 'rgba(10, 16, 28, 0.1)');
      g.addColorStop(1, 'rgba(10, 16, 28, 0)');
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.scale(1, Math.max(0.2, o.ry / Math.max(o.rx, 1)));
      ctx.beginPath();
      ctx.arc(0, 0, o.rx, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
    });

    const hoverCol = getComputedStyle(document.documentElement).getPropertyValue('--accent') || '#ff4d00';

    const drawFace = (f) => {
      const p = f.pts;
      ctx.beginPath();
      ctx.moveTo(p[0].x, p[0].y);
      for (let j = 1; j < p.length; j++) ctx.lineTo(p[j].x, p[j].y);
      ctx.closePath();
      ctx.globalAlpha = f.alpha;
      ctx.fillStyle = f.fill;
      ctx.fill();
      ctx.strokeStyle = f.fill;
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.globalAlpha = 1;

      if (hovered && f.part === hovered.cat) {
        ctx.strokeStyle = hoverCol.trim() || '#ff4d00';
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    };

    // обычные грани по глубине, затем вентиляторы своим слоем поверх поверхностей
    // (GPU-вентиляторы и задний вентилятор башни идут обычным путём — они честно под кожухом)
    faces.filter(f => !f.fanPass).sort((a, b) => b.depth - a.depth).forEach(drawFace);
    faces.filter(f => f.fanPass).sort((a, b) => b.depth - a.depth).forEach(drawFace);

    overlays.forEach(o => {
      if (!o.glass) return;
      const p = o.pts;
      const xs = p.map(q => q.x), ys = p.map(q => q.y);
      const x0 = Math.min(...xs), x1 = Math.max(...xs);
      const y0 = Math.min(...ys), y1 = Math.max(...ys);
      ctx.beginPath();
      ctx.moveTo(p[0].x, p[0].y);
      for (let i = 1; i < p.length; i++) ctx.lineTo(p[i].x, p[i].y);
      ctx.closePath();
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, 'rgba(190, 220, 255, 0.13)');
      g.addColorStop(0.5, 'rgba(160, 200, 255, 0.03)');
      g.addColorStop(1, 'rgba(130, 170, 230, 0.09)');
      ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(150, 190, 240, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
  }

  /* ---------- HUD ---------- */
  let hudTimer = 0;
  function updateHud() {
    const now = performance.now();
    if (now - hudTimer < 250) return;
    hudTimer = now;
    const cpu = getPart('cpu', state.build.cpu);
    const gpu = getPart('gpu', state.build.gpu);
    const st = state.modes.stress;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('hud-cpu', (st ? 79 : 42) + '°C');
    set('hud-gpu', (st ? 76 : 45) + '°C');
    set('hud-rpm', (st ? 1780 : 940) + ' об/мин');
    set('hud-watt', calcTotalWatt() + ' Вт');
    set('stage-sub', cpu.name.replace('AMD ', '').replace('Intel ', '') + ' + ' + gpu.name.replace('NVIDIA GeForce ', '').replace('AMD Radeon ', ''));
  }

  /* ---------- ховер ---------- */
  function hitTest() {
    if (dragging || mouseX < 0) return null;
    for (let i = hits.length - 1; i >= 0; i--) {
      const h = hits[i];
      if (mouseX >= h.minX && mouseX <= h.maxX && mouseY >= h.minY && mouseY <= h.maxY) return h.meta;
    }
    return null;
  }

  function updateHoverCard() {
    const el = document.getElementById('hover-card');
    if (!el) return;
    if (hovered) {
      el.innerHTML = `<div class="hc-name">${hovered.name}</div>
        <div class="hc-meta">${hovered.temp} · ${hovered.watt} · ${hovered.price}</div>
        <div class="hc-tip">Клик — открыть каталог</div>`;
      el.classList.add('show');
    } else {
      el.classList.remove('show');
    }
  }

  /* ---------- кадр ---------- */
  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - lastT) / 1000 || 0.016);
    lastT = t;
    if (!active) return;

    fanAngle += dt * 2.6;

    const k = 1 - Math.exp(-dt * 9);
    cam.yaw += (cam.tYaw - cam.yaw) * k;
    cam.pitch += (cam.tPitch - cam.pitch) * k;
    cam.dist += (cam.tDist - cam.dist) * k;
    cam.tx += (cam.tTx - cam.tx) * k;
    cam.ty += (cam.tTy - cam.ty) * k;
    cam.tz += (cam.tTz - cam.tz) * k;

    const exTarget = state.modes.explode ? 1 : 0;
    explodeAnim += (exTarget - explodeAnim) * k;

    setupCamera();
    faces = [];
    overlays = [];
    hits = [];
    buildScene();
    hovered = hitTest();
    draw();
    updateHud();
    updateHoverCard();
  }

  /* ---------- размеры ---------- */
  function resize() {
    if (!canvas || !stageEl) return;
    const r = stageEl.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    if (Math.abs(r.width - W) < 1 && Math.abs(r.height - H) < 1) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width;
    H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* ---------- взаимодействие ---------- */
  function bindPointer() {
    canvas.addEventListener('pointerdown', e => {
      dragging = true;
      moved = 0;
      lastPX = e.clientX;
      lastPY = e.clientY;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      canvas.classList.add('dragging');
    });

    canvas.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      mouseX = e.clientX - r.left;
      mouseY = e.clientY - r.top;
      if (!dragging) return;
      const dx = e.clientX - lastPX;
      const dy = e.clientY - lastPY;
      moved += Math.abs(dx) + Math.abs(dy);
      cam.tYaw -= dx * 0.0075;
      cam.tPitch = Math.max(-0.3, Math.min(1.12, cam.tPitch - dy * 0.0055));
      lastPX = e.clientX;
      lastPY = e.clientY;
    });

    canvas.addEventListener('pointerup', () => {
      if (dragging && moved < 5) {
        const m = hitTest();
        if (m && typeof UI !== 'undefined') UI.openCatalog(m.cat);
      }
      dragging = false;
      canvas.classList.remove('dragging');
    });

    canvas.addEventListener('pointerleave', () => { mouseX = -1; mouseY = -1; });
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      cam.tDist = Math.max(620, Math.min(2100, cam.tDist + e.deltaY * 0.9));
    }, { passive: false });
    canvas.addEventListener('dblclick', () => setCamera('overview'));
  }

  /* ---------- API ---------- */
  function setCamera(mode) {
    document.querySelectorAll('#cam-seg button').forEach(b => b.classList.toggle('active', b.dataset.cam === mode));
    if (mode === 'overview') {
      cam.tYaw = 0.95; cam.tPitch = 0.17; cam.tDist = 1380;
      cam.tTx = 0; cam.tTy = -8; cam.tTz = 0;
    } else if (mode === 'side') {
      cam.tYaw = 1.5; cam.tPitch = 0.05; cam.tDist = 1180;
      cam.tTx = 0; cam.tTy = -4; cam.tTz = 0;
    } else if (mode === 'gpu') {
      cam.tYaw = 1.52; cam.tPitch = 0.14; cam.tDist = 720;
      cam.tTx = -30; cam.tTy = -62; cam.tTz = -20;
    } else if (mode === 'cpu') {
      cam.tYaw = 1.32; cam.tPitch = 0.18; cam.tDist = 800;
      cam.tTx = -55; cam.tTy = 82; cam.tTz = -45;
    }
  }

  function toggleMode(m) {
    state.modes[m] = !state.modes[m];
    document.querySelectorAll(`#scene-tools [data-mode="${m}"]`).forEach(b => b.classList.toggle('active', state.modes[m]));
    Store.save();
  }

  function reset() {
    setCamera('overview');
    state.modes.explode = false;
    state.modes.xray = false;
    document.querySelectorAll('#scene-tools [data-mode]').forEach(b => {
      b.classList.toggle('active', !!state.modes[b.dataset.mode]);
    });
  }

  function init() {
    canvas = document.getElementById('pc-canvas');
    stageEl = document.getElementById('stage');
    if (!canvas || !stageEl) return;
    ctx = canvas.getContext('2d');

    resize();
    bindPointer();

    if (window.ResizeObserver) new ResizeObserver(() => resize()).observe(stageEl);
    window.addEventListener('resize', resize);

    lastT = performance.now();
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function setActive(v) {
    active = v;
    if (v) {
      requestAnimationFrame(() => {
        resize();
        lastT = performance.now();
      });
    }
  }

  return { init, setActive, setCamera, toggleMode, reset };
})();






