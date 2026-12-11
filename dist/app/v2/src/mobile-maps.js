/* Mobile atlas controls: keeps source nodes and their event handlers intact. */
(function (global) {
  'use strict';
  var initialized = false;
  function boot() {
    if (initialized) return;
    var root = document.getElementById('sec-monitoring');
    if (!root || root.classList.contains('mobile-atlas-ready')) return;
    initialized = true;
    var scr = root.querySelector('#scr-map');
    var mapBox = root.querySelector('#map-box');
    var search = scr && scr.querySelector('.mn-search');
    var col = scr && scr.querySelector('.mn-col');
    if (!scr || !mapBox || !search || !col) return;

    var switcher = document.createElement('div');
    switcher.className = 'mobile-map-switch';
    switcher.setAttribute('role', 'group');
    switcher.setAttribute('aria-label', 'Режим карты');
    var mapBtn = document.createElement('button');
    var listBtn = document.createElement('button');
    mapBtn.type = listBtn.type = 'button';
    mapBtn.textContent = 'Карта'; listBtn.textContent = 'Регионы';
    mapBtn.setAttribute('aria-pressed', 'true'); listBtn.setAttribute('aria-pressed', 'false');
    switcher.appendChild(mapBtn); switcher.appendChild(listBtn);
    search.insertAdjacentElement('afterend', switcher);

    var extra = document.createElement('details');
    extra.className = 'mobile-map-details';
    var summary = document.createElement('summary');
    summary.textContent = 'Сводка и показатели';
    extra.appendChild(summary);
    var total = col.querySelector('.mn-total');
    var gost = col.querySelector('.mn-gost');
    var slots = [total, gost].filter(Boolean).map(function (node) {
      var marker = document.createComment('mobile summary position');
      node.parentNode.insertBefore(marker, node);
      return { node: node, marker: marker };
    });
    col.appendChild(extra);
    function syncSummary() {
      var compact = global.innerWidth <= 1100;
      slots.forEach(function (item) {
        if (compact) extra.appendChild(item.node);
        else item.marker.parentNode.insertBefore(item.node, item.marker.nextSibling);
      });
      extra.hidden = !compact;
    }

    function setMode(mode) {
      var list = mode === 'list';
      root.classList.toggle('mobile-list-mode', list);
      mapBtn.setAttribute('aria-pressed', String(!list));
      listBtn.setAttribute('aria-pressed', String(list));

    }
    mapBtn.addEventListener('click', function () { setMode('map'); });
    listBtn.addEventListener('click', function () { setMode('list'); });

    root.addEventListener('click', function (event) {
      if (event.target.closest('.t-row.is-dim') && global.innerWidth <= 1100) setMode('map');
    });
    var compact = global.innerWidth <= 1100;
    function syncViewport() {
      var next = global.innerWidth <= 1100;
      if (next !== compact) { compact = next; setMode(next ? 'list' : 'map'); }
      syncSummary();
    }
    global.addEventListener('resize', syncViewport);
    syncSummary();
    setMode(compact ? 'list' : 'map');
    root.classList.add('mobile-atlas-ready');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
