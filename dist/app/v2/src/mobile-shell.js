(function (global) {
  'use strict';
  function sync() {
    if (!global.SiteLayout || SiteLayout.kiosk) return;
    var section = new URLSearchParams(global.location.search).get('section');
    if (!section) {
      if (document.getElementById('sec-monitoring') && document.getElementById('sec-monitoring').classList.contains('is-on')) section = 'monitoring';
      else if (document.getElementById('sec-globe') && document.getElementById('sec-globe').classList.contains('is-on')) section = 'globe';
      else section = 'story';
    }
    document.documentElement.dataset.activeSection = section;
  }
  global.addEventListener('resize', function () { if (global.SiteLayout) SiteLayout.fit(document.getElementById('stage')); });
  document.addEventListener('site:route', sync);
  document.addEventListener('DOMContentLoaded', function () {
    sync();
    // On touch layouts each station opens on the first tap. Keep the desktop
    // two-step preview/select interaction intact.
    document.addEventListener('click', function (event) {
      if (!global.SiteLayout || !SiteLayout.compact() || !global.StoryApp || StoryApp.state().screen !== 'hub') return;
      var marker = event.target.closest && event.target.closest('#sec-story #view[data-screen="hub"] .sc-marker');
      if (!marker) return;
      var label = marker.querySelector('.sc-marker-t');
      var station = label && ({'Почва':'soil','Семена':'seed','Качество':'quality','Хранение':'store','Переработка':'route','Продукция':'product','Экспорт':'export'})[label.textContent.trim()];
      var targets = {soil:'soil-1', seed:'seed-1', quality:'quality-1', store:'store-silo', route:'route-pick', product:'product', export:'export-1'};
      if (!station || !targets[station]) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      StoryApp.go(targets[station]);
    }, true);
  });
})(window);
