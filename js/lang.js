// Language switch for the website (index.html): English unless the visitor picked Spanish (or their browser asks for it).
// Spanish needs the 50 KB translation list in es.js, so that file is only loaded for Spanish. It's written into the
// page right here, while the <head> is still being read, so it's ready before the first page is drawn.
(function () {
  const KEY = 'soltrans.lang';
  let lang = 'en';
  try { lang = localStorage.getItem(KEY) || (/^es\b/i.test(navigator.language || '') ? 'es' : 'en'); } catch (e) {}
  window.SOLTRANS_LANG = lang === 'es' ? 'es-US' : 'en-US'; // for dates (toLocaleDateString)
  window.setSiteLang = l => { try { localStorage.setItem(KEY, l); } catch (e) {} location.reload(); };
  // the language buttons in the header's settings menu
  document.addEventListener('DOMContentLoaded', () => {
    for (const b of document.querySelectorAll('[data-lang]')) {
      b.classList.toggle('on', b.dataset.lang === lang);
      b.addEventListener('click', () => { if (b.dataset.lang !== lang) window.setSiteLang(b.dataset.lang); });
    }
  });
  if (lang === 'es') document.write('<script src="js/es.js"><\/script>');
})();
