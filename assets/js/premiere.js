/* The sheet and its frames may already be public when the film premieres. */
(function () {
  'use strict';
  var timer;
  function refresh() {
    clearTimeout(timer);
    var now = Date.now(), next = Infinity;
    var opened = new Map();
    document.querySelectorAll('[data-film-from]').forEach(function (placeholder) {
      var film = placeholder.dataset, starts = Date.parse(film.filmFrom);
      if (starts > now) {
        next = Math.min(next, starts);
        return;
      }
      var link = document.createElement('a');
      link.href = film.filmUrl;
      link.rel = 'noopener noreferrer';
      link.className = film.filmClass;
      link.textContent = film.filmLabel;
      placeholder.replaceWith(link);
      opened.set(Number(film.filmCode.slice(3)), {code: film.filmCode, url: film.filmUrl});
    });
    if (opened.size) {
      var latest = opened.get(Math.max.apply(null, Array.from(opened.keys())));
      document.querySelectorAll('[data-latest-film]').forEach(function (link) {
        link.href = latest.url;
        if (link.dataset.latestFilm === 'named') link.textContent = 'Watch ' + latest.code;
      });
      var metadata = document.querySelector('script[type="application/ld+json"]');
      var doc = JSON.parse(metadata.textContent);
      doc['@graph'].forEach(function (node) {
        var film = opened.get(node.episodeNumber);
        if (film) node.sameAs = film.url;
      });
      metadata.textContent = JSON.stringify(doc);
    }
    if (Number.isFinite(next)) timer = setTimeout(refresh, Math.min(next - now, 2147483647));
  }
  refresh();
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });
})();
