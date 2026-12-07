// Renders the AI Engineering projects catalog from window.PROJECTS_DATA.
// Bilingual (EN/RU), data-driven; re-renders when the language toggles.
// Each project shows a real slide-deck carousel (window.CAROUSELS) under its
// description; Japanese Reader also shows a gallery of real app screenshots.
(function () {
  function currentLang() { return localStorage.getItem('language') || document.documentElement.lang || 'ru'; }
  function t(v, lang) {
    if (v == null) return '';
    if (typeof v === 'string') return v;
    return v[lang] != null ? v[lang] : (v.en != null ? v.en : (v.ru != null ? v.ru : ''));
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function listHTML(items, lang) {
    if (!items || !items.length) return '';
    return '<ul class="cs-list">' + items.map(function (i) { return '<li>' + esc(t(i, lang)) + '</li>'; }).join('') + '</ul>';
  }

  var L = {
    en: {
      problem: 'Problem', solution: 'Solution', architecture: 'Architecture',
      ai: 'AI Engineering', tech: 'Technologies', decisions: 'Engineering decisions',
      quality: 'Quality & Validation', results: 'Results', limitations: 'Limitations',
      contribution: 'My contribution', status: 'Status', details: 'Case study',
      carouselSoon: 'Visual carousel in preparation', prev: 'Previous slide', next: 'Next slide',
      carouselLabel: 'Visual case study', screenshots: 'Real screenshots',
      visPublic: 'Public', visPrivate: 'Private', visMixed: 'Private components',
      featured: 'Featured', noProjects: 'No projects yet.'
    },
    ru: {
      problem: 'Задача', solution: 'Решение', architecture: 'Архитектура',
      ai: 'AI Engineering', tech: 'Технологии', decisions: 'Инженерные решения',
      quality: 'Качество и проверка', results: 'Результаты', limitations: 'Ограничения',
      contribution: 'Мой вклад', status: 'Статус', details: 'Разбор проекта',
      carouselSoon: 'Визуальная карусель в подготовке', prev: 'Предыдущий слайд', next: 'Следующий слайд',
      carouselLabel: 'Визуальный разбор', screenshots: 'Реальные скриншоты',
      visPublic: 'Публичный', visPrivate: 'Приватный', visMixed: 'Приватные компоненты',
      featured: 'Избранное', noProjects: 'Проектов пока нет.'
    }
  };

  function visLabel(v, lang) {
    if (v === 'public') return L[lang].visPublic;
    if (v === 'private') return L[lang].visPrivate;
    return L[lang].visMixed;
  }

  // Single-image carousel: only one <img> in the DOM; src swaps on navigation.
  function carouselHTML(p, lang) {
    var man = (window.CAROUSELS || {})[p.id];
    if (!man) {
      return '<div class="carousel-placeholder"><span>🖼️ ' + esc(L[lang].carouselSoon) + '</span></div>';
    }
    var n = man.count, base = man.base;
    function src(i) { return base + '/slide-' + pad2(i) + '-' + lang + '.webp'; }
    var dots = '';
    for (var i = 0; i < n; i++) {
      dots += '<button class="carousel-dot' + (i === 0 ? ' active' : '') + '" data-index="' + i + '" aria-label="' + (i + 1) + '"></button>';
    }
    return '<div class="carousel" data-carousel data-count="' + n + '" data-base="' + esc(base) + '" data-lang="' + lang + '" tabindex="0" role="region" aria-label="' + esc(t(p.title, lang)) + '">' +
      '<div class="carousel-frame"><img class="carousel-img" loading="lazy" src="' + src(1) + '" alt="' + esc(t(p.title, lang)) + ' — 1 / ' + n + '"></div>' +
      '<div class="carousel-controls">' +
        '<button class="carousel-btn carousel-prev" aria-label="' + esc(L[lang].prev) + '">‹</button>' +
        '<span class="carousel-counter">1 / ' + n + '</span>' +
        '<button class="carousel-btn carousel-next" aria-label="' + esc(L[lang].next) + '">›</button>' +
      '</div>' +
      '<div class="carousel-dots">' + dots + '</div>' +
      '</div>';
  }

  function screenshotsHTML(p, lang) {
    if (p.id !== 'japanese-reader') return '';
    var cap = {
      en: ['Text library — 125 graded texts, JLPT N5–N1', 'Reading view — furigana, playback, display settings', 'Instant dictionary — reading, meaning, stroke order'],
      ru: ['Библиотека текстов — 125 текстов, JLPT N5–N1', 'Режим чтения — фуригана, озвучка, настройки отображения', 'Мгновенный словарь — чтение, значение, порядок черт']
    }[lang];
    var files = ['01-library', '02-reading', '03-reading-dict'];
    var imgs = files.map(function (f, i) {
      return '<figure class="shot"><img loading="lazy" src="images/screenshots/japanese-reader/' + f + '.webp" alt="' + esc(cap[i]) + '"><figcaption>' + esc(cap[i]) + '</figcaption></figure>';
    }).join('');
    return '<div class="cs-row"><h4>' + esc(L[lang].screenshots) + '</h4><div class="shot-grid">' + imgs + '</div></div>';
  }

  function row(label, val, lang) {
    if (val == null || val === '' || (Array.isArray(val) && !val.length)) return '';
    return '<div class="cs-row"><h4>' + esc(label) + '</h4><div class="cs-body">' + (Array.isArray(val) ? listHTML(val, lang) : '<p>' + esc(t(val, lang)) + '</p>') + '</div></div>';
  }

  function card(p, lang) {
    var chips = (p.technologies || []).map(function (tech) { return '<span class="tech-chip">' + esc(tech) + '</span>'; }).join('');
    var badge = '<span class="status-badge">' + esc(t(p.status, lang)) + '</span>';
    var vis = '<span class="vis-badge vis-' + esc(p.visibility) + '">' + esc(visLabel(p.visibility, lang)) + '</span>';
    var featured = p.featured ? '<span class="featured-badge">★ ' + esc(L[lang].featured) + '</span>' : '';

    return '<article class="project-card" id="project-' + esc(p.id) + '">' +
      '<header class="project-head">' +
        '<div class="project-badges">' + featured + vis + badge + '</div>' +
        '<h3 class="project-title">' + esc(t(p.title, lang)) + '</h3>' +
        '<p class="project-subtitle">' + esc(t(p.subtitle, lang)) + '</p>' +
        '<p class="project-category">' + esc(t(p.category, lang)) + '</p>' +
      '</header>' +
      '<p class="project-short">' + esc(t(p.short, lang)) + '</p>' +
      '<div class="carousel-wrap"><div class="carousel-label">' + esc(L[lang].carouselLabel) + '</div>' + carouselHTML(p, lang) + '</div>' +
      '<details class="project-case">' +
        '<summary>' + esc(L[lang].details) + ' ▾</summary>' +
        '<div class="cs-grid">' +
          screenshotsHTML(p, lang) +
          row(L[lang].problem, p.problem, lang) +
          row(L[lang].solution, p.solution, lang) +
          row(L[lang].architecture, p.architecture, lang) +
          row(L[lang].ai, p.aiEngineering, lang) +
          '<div class="cs-row"><h4>' + esc(L[lang].tech) + '</h4><div class="tech-chips">' + chips + '</div></div>' +
          row(L[lang].decisions, p.engineeringDecisions, lang) +
          row(L[lang].quality, p.testing, lang) +
          row(L[lang].results, p.results, lang) +
          row(L[lang].limitations, p.limitations, lang) +
          row(L[lang].contribution, p.contribution, lang) +
        '</div>' +
      '</details>' +
      '</article>';
  }

  function render() {
    var lang = currentLang();
    var root = document.getElementById('projects-root');
    if (!root) return;
    var projects = window.PROJECTS_DATA || [];
    if (!projects.length) { root.innerHTML = '<p class="muted">' + esc(L[lang].noProjects) + '</p>'; return; }
    root.innerHTML = projects.map(function (p) { return card(p, lang); }).join('');
    bindCarousels();
  }

  // ----- carousels (single-image viewer) -----
  function bindCarousels() {
    document.querySelectorAll('[data-carousel]').forEach(function (car) {
      var n = parseInt(car.getAttribute('data-count'), 10);
      var base = car.getAttribute('data-base');
      var lang = car.getAttribute('data-lang');
      var img = car.querySelector('.carousel-img');
      var counter = car.querySelector('.carousel-counter');
      var dots = car.querySelectorAll('.carousel-dot');
      if (!n || !img) return;
      var idx = 0;
      function src(i) { return base + '/slide-' + pad2(i + 1) + '-' + lang + '.webp'; }
      function go(i) {
        idx = (i + n) % n;
        img.src = src(idx);
        img.alt = (car.getAttribute('aria-label') || '') + ' ' + (idx + 1) + ' / ' + n;
        if (counter) counter.textContent = (idx + 1) + ' / ' + n;
        dots.forEach(function (d, k) { d.classList.toggle('active', k === idx); });
      }
      var prev = car.querySelector('.carousel-prev'), next = car.querySelector('.carousel-next');
      if (prev) prev.addEventListener('click', function () { go(idx - 1); });
      if (next) next.addEventListener('click', function () { go(idx + 1); });
      dots.forEach(function (d) { d.addEventListener('click', function () { go(parseInt(d.getAttribute('data-index'), 10)); }); });
      var sx = null;
      car.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
      car.addEventListener('touchend', function (e) {
        if (sx == null) return;
        var dx = e.changedTouches[0].clientX - sx;
        if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1));
        sx = null;
      }, { passive: true });
      car.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { go(idx - 1); e.preventDefault(); }
        if (e.key === 'ArrowRight') { go(idx + 1); e.preventDefault(); }
      });
      go(0);
    });
  }

  document.addEventListener('DOMContentLoaded', render);
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('#lang-toggle')) setTimeout(render, 30);
  });
})();
