/* Mobile-first reading order for the grain story. Keeps original controls and handlers. */
(function (global) {
  'use strict';

  var station = {
    'soil-1':[1,'Почва'], 'soil-2':[1,'Почва'], 'soil-3':[1,'Почва'], 'soil-4':[1,'Почва'],
    'seed-1':[2,'Семена'], 'seed-2':[2,'Семена'], 'seed-3':[2,'Семена'],
    'quality-1':[3,'Качество'], 'quality-2':[3,'Качество'],
    'store-silo':[4,'Хранение'], 'store-1':[4,'Хранение'],
    'route-pick':[5,'Переработка'], 'route-food':[5,'Переработка'], 'route-feed':[5,'Переработка'], 'route-fuel':[5,'Переработка'],
    'product':[6,'Продукция'], 'export-1':[7,'Экспорт'], 'export-2':[7,'Экспорт'], 'final':[7,'Экспорт']
  };

  function enhance(view) {
    var id = view && view.getAttribute('data-screen');
    if (!view || !id) return;
    var compact = global.SiteLayout && global.SiteLayout.compact();
    view.classList.toggle('mobile-story', !!compact);
    if (!compact || id === 'intro' || id === 'start' || id === 'hub' || view.dataset.layout !== 'scene') return;

    var step = station[id];
    var head = view.querySelector('.sc-head');
    if (head && step) {
      var old = head.querySelector('.ms-progress');
      if (old) old.remove();
      var progress = document.createElement('div');
      progress.className = 'ms-progress';
      progress.setAttribute('role', 'group');
      var isFinal = id === 'final';
      progress.setAttribute('aria-label', isFinal ? 'Путь пройден, 7 станций' : 'Станция ' + step[0] + ' из 7, ' + step[1]);
      var text = document.createElement('span');
      text.className = 'ms-progress-label';
      text.textContent = isFinal ? 'Путь пройден · 7 станций' : 'Станция ' + step[0] + ' из 7 · ' + step[1];
      var track = document.createElement('span');
      track.className = 'ms-progress-track';
      track.setAttribute('aria-hidden', 'true');
      var fill = document.createElement('span');
      fill.style.width = ((step[0] / 7) * 100) + '%';
      track.appendChild(fill);
      progress.appendChild(text);
      progress.appendChild(track);
      head.appendChild(progress);
    }

    view.querySelectorAll('.sc-range').forEach(function (range) {
      var label = range.getAttribute('aria-label') || 'Показатель';
      range.setAttribute('aria-label', label);
      range.setAttribute('aria-valuetext', range.value);
      range.addEventListener('input', function () { range.setAttribute('aria-valuetext', range.value); });
    });
  }

  global.MobileStory = { enhance: enhance };
})(window);
