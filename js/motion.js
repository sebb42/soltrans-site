// SolTrans website motion: page-to-page morphs. (The split-flap departure boards are in board.js.)
//
//   pageTransition(update)  runs a page change inside a View Transition: a line badge you tap grows into the line
//                           page's header, a station name into the station page's title, and the page itself
//                           settles in from below. Used by app.js on every hash change.
//
// Everything here is optional polish: if a browser lacks View Transitions or GSAP didn't load, the site works as before.
(function () {
  'use strict';
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- page-to-page morphs ----------
  // The element you tapped gets the same view-transition-name as its counterpart on the new page, just for this one
  // transition; the browser then morphs one into the other. The new page's counterparts are named in site.css.
  const named = [];
  function nameOld(el, name) { if (el && !document.querySelector(`[style*="view-transition-name: ${name}"]`)) { el.style.viewTransitionName = name; named.push(el); } }
  function prepare() {
    if (state.view === 'network' && state.line !== null && !document.querySelector('.hero > .badge')) {
      // from the line list, a departure board or a journey result to the line page
      const el = document.querySelector(`.row[data-line="${state.line}"] .badge`) || document.querySelector(`[data-line="${state.line}"] .badge`);
      nameOld(el, 'line-badge');
    }
    if (state.view === 'station' && state.stationPage !== null && !document.querySelector('.station-head h1')) {
      const el = [...document.querySelectorAll(`[data-st="${state.stationPage}"]`)].find(e => e.getClientRects().length);
      nameOld(el, 'station-title');
    }
  }
  window.pageTransition = function (update) {
    if (!document.startViewTransition || reduced()) return update();
    prepare();
    const t = document.startViewTransition(update);
    // a quick second click skips the first morph; that's fine, so don't report it as an error
    t.ready.catch(() => {});
    t.finished.catch(() => {}).then(() => { named.splice(0).forEach(el => el.style.viewTransitionName = ''); });
  };
})();
