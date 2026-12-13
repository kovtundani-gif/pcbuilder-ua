/* =========================================================
   Bench — FPS, узкое место, ранг сборки
   ========================================================= */

const Bench = (() => {
  const lastFps = {};
  let running = false;

  function calcFps(game, build = state.build) {
    const cpu = getPart('cpu', build.cpu);
    const gpu = getPart('gpu', build.gpu);
    const ram = getPart('ram', build.ram);

    const resMult = game.isScore ? 1 : (state.benchRes === '1080p' ? 1 : state.benchRes === '1440p' ? 0.74 : 0.48);
    const upMult = (!game.isScore && state.upscale) ? 1.3 : 1;

    const perf = ((gpu.score / 55) * game.gpuW + (cpu.score / 65) * game.cpuW) * (0.92 + (ram.score / 100) * 0.12);
    return Math.max(15, Math.round(game.base * perf * resMult * upMult));
  }

  function avgFps() {
    const games = GAMES.filter(g => !g.isScore);
    return Math.round(games.reduce((s, g) => s + calcFps(g), 0) / games.length);
  }

  function rankFor(avg) {
    if (avg >= 200) return { code: 'S+', text: 'Флагман без компромиссов', cls: 'good' };
    if (avg >= 140) return { code: 'S', text: 'Киберспорт и 2K на ультра', cls: 'good' };
    if (avg >= 100) return { code: 'A', text: 'Уверенный 2K-гейминг', cls: 'good' };
    if (avg >= 70) return { code: 'B', text: 'Хороший FullHD-гейминг', cls: 'warn' };
    if (avg >= 45) return { code: 'C', text: 'Офис и лёгкие игры', cls: 'warn' };
    return { code: 'D', text: 'Базовый уровень', cls: 'bad' };
  }

  function bottleneck() {
    const cpu = getPart('cpu', state.build.cpu);
    const gpu = getPart('gpu', state.build.gpu);
    const adj = state.benchRes === '4k' ? 1.28 : state.benchRes === '1440p' ? 1.12 : 1;
    const ratio = (cpu.score * adj) / gpu.score;

    if (ratio < 0.82) {
      const pct = Math.min(46, Math.round((0.82 - ratio) * 78));
      return {
        pct,
        text: `Процессор ограничивает видеокарту примерно на <b>${pct}%</b>. В тяжёлых сценах FPS упрётся в CPU — стоит взять модель мощнее.`,
        short: `Упор в CPU ${pct}%`,
        level: pct > 18 ? 'bad' : 'warn'
      };
    }
    if (ratio > 1.42) {
      return {
        pct: 30,
        text: `Видеокарта — узкое место, но у процессора большой запас. Сборка готова к апгрейду GPU без замены платформы.`,
        short: 'Запас под GPU',
        level: 'good'
      };
    }
    const pct = Math.max(3, Math.round(Math.abs(1 - ratio) * 16));
    return {
      pct,
      text: `Связка сбалансирована: процессор и видеокарта раскрывают друг друга. Дисбаланс около <b>${pct}%</b>.`,
      short: `Баланс ${pct}%`,
      level: 'good'
    };
  }

  function render() {
    const list = document.getElementById('bench-list');
    if (!list) return;
    const avg = avgFps();
    const rank = rankFor(avg);

    document.getElementById('rank-score').innerHTML = avg + '<small>FPS</small>';
    const badge = document.getElementById('rank-badge');
    badge.textContent = 'РАНГ ' + rank.code;
    badge.className = 'rank-badge ' + (rank.cls === 'good' ? '' : '');
    document.getElementById('rank-note').textContent = rank.text;

    const bn = bottleneck();
    const bnFill = document.getElementById('bn-fill');
    const bnLabel = document.getElementById('bn-label');
    if (bnFill) {
      bnFill.style.width = Math.max(7, Math.min(100, bn.pct * 2.2)) + '%';
      bnFill.className = 'meter-fill ' + (bn.level === 'good' ? 'good' : bn.level === 'warn' ? 'warn' : 'bad');
      bnLabel.textContent = bn.short;
    }
    const bnText = document.getElementById('bn-text');
    if (bnText) bnText.innerHTML = bn.text;
    const bnRes = document.getElementById('bn-res');
    if (bnRes) bnRes.textContent = state.benchRes === '1080p' ? '1080p' : state.benchRes === '1440p' ? '1440p' : '4K';

    const watt = calcTotalWatt();
    const psu = getPart('psu', state.build.psu);
    const load = Math.round((watt / psu.watts) * 100);
    const psuFill = document.getElementById('psu-fill');
    if (psuFill) {
      psuFill.style.width = Math.min(100, load) + '%';
      psuFill.className = 'meter-fill ' + (load < 60 ? 'good' : load < 85 ? 'warn' : 'bad');
    }
    const psuLabel = document.getElementById('psu-label');
    if (psuLabel) psuLabel.textContent = load + '% · ' + watt + ' / ' + psu.watts + ' Вт';

    list.innerHTML = GAMES.map((g, i) => {
      const val = calcFps(g);
      const prev = lastFps[i];
      let delta = '';
      if (!running && prev !== undefined && prev !== val) {
        const d = val - prev;
        delta = `<span class="delta ${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : ''}${d} ${d > 0 ? '↑' : '↓'}</span>`;
      }
      lastFps[i] = val;

      const maxRef = g.isScore ? (i === 9 ? 11000 : 3600) : (state.benchRes === '4k' ? 170 : 380);
      const pct = Math.max(3, Math.min(100, Math.round((val / maxRef) * 100)));
      const unit = g.isScore ? ' pts' : ' FPS';

      return `<div class="bench-row">
        <div class="bench-top">
          <span class="gname">${g.name}</span>
          <span class="bench-val">${val}<small>${unit}</small>${delta}</span>
        </div>
        <div class="bench-track"><div class="bench-fill ${g.isScore ? 'prod' : ''}" style="width:${pct}%"></div></div>
      </div>`;
    }).join('');

    const up = document.getElementById('btn-upscale');
    if (up) {
      up.textContent = 'DLSS / FSR: ' + (state.upscale ? 'вкл' : 'выкл');
      up.classList.toggle('active', state.upscale);
    }
    document.querySelectorAll('#res-seg button').forEach(b => b.classList.toggle('active', b.dataset.res === state.benchRes));
  }

  function setRes(res) {
    state.benchRes = res;
    Store.save();
    render();
  }

  function toggleUpscale() {
    state.upscale = !state.upscale;
    Store.save();
    render();
  }

  function run() {
    if (running) return;
    const btn = document.getElementById('btn-run');
    const banner = document.getElementById('bench-banner');
    running = true;
    btn.disabled = true;
    banner.classList.add('show');
    banner.innerHTML = '<span>Запуск стресс-теста…</span><div class="meter-track" style="flex:1;max-width:280px"><div class="meter-fill" id="run-fill" style="width:4%"></div></div>';

    let p = 4;
    const timer = setInterval(() => {
      p = Math.min(100, p + 7 + Math.random() * 9);
      const fill = document.getElementById('run-fill');
      if (fill) fill.style.width = p + '%';
      if (p >= 100) {
        clearInterval(timer);
        running = false;
        btn.disabled = false;
        state.modes.stress = true;
        document.querySelector('#scene-tools [data-mode="stress"]')?.classList.add('active');

        const avg = avgFps();
        const rank = rankFor(avg);
        banner.innerHTML = `<b>Тест завершён.</b> Средний FPS: <b class="mono">${avg}</b> · Ранг <b>${rank.code}</b> — ${rank.text}`;
        render();
        setTimeout(() => {
          state.modes.stress = false;
          document.querySelector('#scene-tools [data-mode="stress"]')?.classList.remove('active');
        }, 2600);
      }
    }, 140);
  }

  return { render, setRes, toggleUpscale, run, calcFps, avgFps };
})();
