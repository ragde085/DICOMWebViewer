// Help page behaviour (kept in a separate file so the CSP needs no inline-script exception).
(function () {
  // Donate box: shown only when donateUrl is set (https) in config/local-only.js.
  var u = window.config && window.config.donateUrl;
  if (typeof u === 'string' && u.indexOf('https://') === 0) {
    document.getElementById('donateBtn').href = u;
    document.getElementById('donate').hidden = false;
  }
})();
(function () {
  var html = document.documentElement, buttons = document.querySelectorAll('.lang button');
  function pick() {
    var q = /[?&]lang=(es|en)/.exec(location.search); if (q) return q[1];
    try { var s = localStorage.getItem('lang'); if (s === 'es' || s === 'en') return s; } catch (e) {}
    return (navigator.language || 'es').toLowerCase().indexOf('es') === 0 ? 'es' : 'en';
  }
  function set(l) {
    html.lang = l;
    document.title = l === 'es' ? 'Ayuda — DICOMWebViewer' : 'Help — DICOMWebViewer';
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.set === l ? 'true' : 'false'); });
    try { localStorage.setItem('lang', l); } catch (e) {}
  }
  buttons.forEach(function (b) { b.addEventListener('click', function () { set(b.dataset.set); }); });
  set(pick());
})();
