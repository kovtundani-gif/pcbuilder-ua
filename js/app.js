/* =========================================================
   App — запуск, горячие клавиши
   ========================================================= */

(function () {
  function boot() {
    Store.load();
    document.documentElement.dataset.theme = state.theme;

    UI.renderNav();
    Scene.init();
    UI.renderAll();
    UI.setView('build');

    // подсветить активные режимы 3D из сохранения
    document.querySelectorAll('#scene-tools [data-mode]').forEach(b => {
      b.classList.toggle('active', !!state.modes[b.dataset.mode]);
    });

    document.addEventListener('keydown', e => {
      const tag = (e.target.tagName || '').toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (e.key === 'Escape') {
        if (document.getElementById('drawer').classList.contains('open')) {
          UI.closeCatalog();
        }
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        UI.openCatalog(state.activeCat);
      }
      if (!typing && (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4' || e.key === '5')) {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const v = ['build', '3d', 'bench', 'compare', 'quiz'][Number(e.key) - 1];
        UI.setView(v);
        if (v === 'quiz') Quiz.start();
      }
    });

    // пересчёт при смене шрифтов / масштаба системы
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
