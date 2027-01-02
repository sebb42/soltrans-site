/* Light / dark theme, shared by the website and Wave. Loaded in <head> without defer, so the page paints in the right
   colours straight away. The choice (auto, light or dark) is kept in localStorage; auto follows the system setting.
   Sets <html data-theme="light|dark"> (what css/dark.css keys on) and data-theme-pref="auto|light|dark". */
(function () {
  var K = 'soltrans.theme', root = document.documentElement, mq = matchMedia('(prefers-color-scheme: dark)');
  function pref() { try { var v = localStorage.getItem(K); return v === 'light' || v === 'dark' ? v : 'auto'; } catch (e) { return 'auto'; } }
  function apply() {
    var p = pref(), t = p === 'auto' ? (mq.matches ? 'dark' : 'light') : p;
    var was = root.dataset.theme;
    root.dataset.theme = t; root.dataset.themePref = p;
    if (was && was !== t) document.dispatchEvent(new CustomEvent('themechange', { detail: t }));
    root.style.colorScheme = t;
    var m = document.querySelector('meta[name="theme-color"]');
    // browser bar colour: the page's own in light mode, its data-dark (or the header's charcoal) in dark mode
    if (m) { if (!m.dataset.light) m.dataset.light = m.content; m.content = t === 'dark' ? (m.dataset.dark || '#1d1a16') : m.dataset.light; }
    var bs = document.querySelectorAll('[data-theme-set]');
    for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i].dataset.themeSet === p);
    var c = document.querySelectorAll('[data-theme-cycle]');
    for (var j = 0; j < c.length; j++) { c[j].dataset.mode = p; c[j].setAttribute('aria-label', 'Theme: ' + p + ' (tap to change)'); c[j].title = 'Theme: ' + p; }
  }
  function set(p) { try { if (p === 'auto') localStorage.removeItem(K); else localStorage.setItem(K, p); } catch (e) {} apply(); }
  var ORDER = ['auto', 'dark', 'light'];
  window.Theme = { pref: pref, set: set, apply: apply, cycle: function () { set(ORDER[(ORDER.indexOf(pref()) + 1) % 3]); },
    is: function () { return root.dataset.theme; } };
  var q = /[?&]theme=(light|dark|auto)\b/.exec(location.search); // ?theme=dark in a link sets it (and remembers it)
  if (q) set(q[1]); else apply();
  if (mq.addEventListener) mq.addEventListener('change', apply);
  addEventListener('storage', function (e) { if (e.key === K) apply(); }); // another tab changed it
  document.addEventListener('DOMContentLoaded', apply);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-theme-set],[data-theme-cycle]');
    if (!b) return;
    if (b.dataset.themeSet) set(b.dataset.themeSet); else window.Theme.cycle();
  });
})();
