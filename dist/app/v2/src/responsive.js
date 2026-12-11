/* Адаптация сайта. Стендовый режим доступен явно через ?kiosk=1. */
(function (global) {
  'use strict';
  var kiosk = /[?&]kiosk=1(?:&|$)/.test(global.location.search);
  document.documentElement.classList.add(kiosk ? 'kiosk-site' : 'web-site');
  function compact() { return !kiosk && global.innerWidth <= 1100; }
  function fit(stage) {
    var scale = compact() ? 1 : Math.min(global.innerWidth / 1920, global.innerHeight / 1080);
    if (stage) stage.style.transform = compact() ? 'none' : 'scale(' + scale + ')';
    document.documentElement.style.setProperty('--web-art-scale', Math.max(0, global.innerWidth - (global.innerWidth >= 640 ? 48 : 32)) / 1920);
    return scale;
  }
  function story(view) {
    if (kiosk || view.dataset.layout !== 'scene') return;
    // Только иллюстрации сохраняют координаты макета; текст и управление идут в потоке.
    var frame = document.createElement('div');
    frame.className = 'web-art';
    var art = document.createElement('div');
    art.className = 'web-art-inner';
    Array.from(view.children).forEach(function (node) {
      if (node.matches('.sc-scene,.sc-shade,.sc-fig,.sc-links,.sc-split,.sc-weed')) art.appendChild(node);
    });
    frame.appendChild(art);
    view.prepend(frame);
    if (compact()) {
      var homeLink = view.querySelector('.sc-top .sc-btn');
      if (homeLink && homeLink.textContent.trim() === 'В Центр') {
        homeLink.textContent = 'Все этапы';
        homeLink.setAttribute('aria-label', 'Открыть все этапы пути зерна');
      }
    }
  }
  function boot() {
    if (kiosk) return;
    var nav = document.createElement('nav');
    nav.className = 'web-nav';
    nav.setAttribute('aria-label', 'Разделы сайта');
    [['Путь зерна', 'story', 'M12 3 2 9l10 5 10-5-10-6Zm-8 9v5l8 4 8-4v-5'], ['Мониторинг', 'monitoring', 'M3 4h18v16H3z M7 16v-4m5 4V8m5 8v-6'], ['Экспорт', 'globe', 'M3 12h18 M14 5l7 7-7 7'], ['Филиалы', 'presence', 'M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Zm0-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z']].forEach(function (item) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'web-nav-item';
      var icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('viewBox', '0 0 24 24'); icon.setAttribute('aria-hidden', 'true');
      var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', item[2]); icon.appendChild(path); b.appendChild(icon);
      var label = document.createElement('span'); label.textContent = item[0]; b.appendChild(label);
      b.dataset.section = item[1];
      b.addEventListener('click', function () {
        if (global.Shell) global.Shell.go(item[1], item[1] === 'story' ? {screen:'start'} : {});
        else global.U.goSection(item[1], item[1] === 'story' ? {screen:'start'} : {});
      });
      nav.appendChild(b);
    });
    document.body.appendChild(nav);
    function syncNav() {
      var section = new URLSearchParams(global.location.search).get('section');
      if (!section) {
        if (document.getElementById('sec-monitoring') && document.getElementById('sec-monitoring').classList.contains('is-on')) section = 'monitoring';
        else if (document.getElementById('sec-globe') && document.getElementById('sec-globe').classList.contains('is-on')) section = 'globe';
        else section = 'story';
      }
      nav.querySelectorAll('button').forEach(function (b) {
        if (b.dataset.section === section) { b.setAttribute('aria-current', 'page'); b.classList.add('is-active'); }
        else { b.removeAttribute('aria-current'); b.classList.remove('is-active'); }
      });
    }
    var mon = document.getElementById('sec-monitoring');
    if (mon) {
      var map = mon.querySelector('#map-box');
      var tools = mon.querySelector('#map-tools');
      if (map && tools) map.appendChild(tools);
      var presence = mon.querySelector('#scr-presence');
      var label = document.createElement('label');
      label.className = 'web-presence-select';
      label.textContent = 'Филиал ЦОК АПК';
      var select = document.createElement('select');
      select.setAttribute('aria-label', 'Филиал ЦОК АПК');
      label.appendChild(select);
      presence.appendChild(label);
      global.U.loadJSON('inline-presence', 'data/presence.json').then(function (data) {
        Object.keys(data.regions).sort(function (a,b) { return data.regions[a].name.localeCompare(data.regions[b].name, 'ru'); }).forEach(function (id) {
          var option = document.createElement('option');
          option.value = id;
          option.textContent = data.regions[id].name;
          select.appendChild(option);
        });
        select.addEventListener('change', function () { global.MonScreen.presence(select.value); });
        function syncPresence() {
          if (global.MonScreen) select.value = global.MonScreen.stats().presence || data.start;
        }
        document.addEventListener('site:route', syncPresence);
        syncPresence();
      }).catch(function (e) { label.remove(); console.warn('Список филиалов недоступен:', e.message); });
    }
    document.addEventListener('site:route', syncNav);
    syncNav();
    fit(null);
  }
  global.SiteLayout = {kiosk:kiosk, compact:compact, fit:fit, story:story, notify:function () { document.dispatchEvent(new Event('site:route')); }};
  document.addEventListener('DOMContentLoaded', boot);
})(window);
