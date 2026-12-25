// Saved connections (Wave): one train, or a chain of them, that you take: "the 8:10 to South Pasadena". The timetable is the
// same every day, so a saved connection stays until you remove it, and always means its next run: today's, or tomorrow's
// once today's has left. (From-and-to pairs aren't saved: the planner remembers the last ones by itself, see recents().)
// Uses LINES, ST, PLANNER … from core.js, todayISO / isoOf from tickets.js and nowSecs / remember from pages.js.
const Saved = (() => {
  const KEY = 'soltrans.wave.journeys', OLD_PAIRS = 'soltrans.wave.trips', MAX = 30, DAY = 86400;
  const rides = j => j.legs.filter(x => !x.walk);
  const read = k => { try { const v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const write = l => localStorage.setItem(KEY, JSON.stringify(l));
  const ends = j => [String(j.legs[0].from), String(j.legs[j.legs.length - 1].to)];
  // the same trains at the same times = the same connection, whichever day it was looked up
  const id = j => rides(j).map(x => `${LINES[x.line].code}|${x.from}|${x.to}|${x.dep % DAY}`).join(',');

  // Is this connection still in the timetable? The network is rebuilt from the game now and then, which can renumber
  // lines and stations or move a train by a few minutes.
  function runs(x) {
    if (!x.j || !Array.isArray(x.j.legs) || !rides(x.j).length || !ST[x.from] || !ST[x.to]) return false;
    if (stName(x.from) !== x.names[0] || stName(x.to) !== x.names[1]) return false;
    const S = sched();
    return rides(x.j).every((l, n) => {
      const L = LINES[l.line], d = L && L.code === x.codes[n] && L.dirs[l.dir];
      if (!d || !d[l.i] || !d[l.j] || String(d[l.i].k) !== String(l.from) || String(d[l.j].k) !== String(l.to)) return false;
      const s = S.line(l.line);
      return l.t0 >= s.first && l.t0 <= s.last && (l.t0 - s.first) % s.every === 0 && l.dep === l.t0 + d[l.i].dep && l.arr === l.t0 + d[l.j].arr;
    });
  }
  // door to door: the walk or ride at both ends stays with it. A real bus doesn't: it has its own timetable, different every day
  const trim = j => { const c = { ...j }; for (const e of ['first', 'last']) if (c[e] && c[e].mode === 'bus') delete c[e]; return c; };
  const pack = j0 => { const j = trim(j0); return packed(j); };
  const packed = j => ({ id: id(j), from: ends(j)[0], to: ends(j)[1], names: ends(j).map(stName), codes: rides(j).map(x => LINES[x.line].code), j });
  // not any more: the next connection between the same two stations at that time takes its place
  function repair(x) {
    const key = n => Object.keys(AT).find(k => stName(k) === n), from = key(x.names[0]), to = key(x.names[1]);
    if (from === undefined || to === undefined || !x.j) return null;
    const j = PLANNER.plan(placeKeys(from), placeKeys(to), x.j.dep - 300, sched())[0];
    return j ? pack(j) : null;
  }
  let checked = false; // the timetable can't change while the page is open: check once
  function all() {
    let l = read(KEY);
    if (checked) return l;
    checked = true;
    const before = JSON.stringify(l), today = todayISO();
    l = l.filter(x => x && (x.codes || x.date === today)) // before this version they were for one day only: yesterday's are over
      .map(x => { try { return x.codes ? (runs(x) ? x : repair(x)) : pack(x.j); } catch (e) { return null; } }).filter(Boolean)
      .filter((x, n, a) => a.findIndex(y => y.id === x.id) === n);
    if (JSON.stringify(l) !== before) write(l);
    // the from-and-to pairs you could save before: now in the planner's recent trips
    const pairs = read(OLD_PAIRS).filter(p => p && ST[p.from] && ST[p.to]);
    pairs.reverse().forEach(p => remember('trips', { from: String(p.from), to: String(p.to) }));
    localStorage.removeItem(OLD_PAIRS);
    return l;
  }

  // when this connection next leaves, in seconds from the start of today (over 86400: tomorrow)
  function next(j, now = nowSecs()) {
    const t = j.dep % DAY;
    return t >= now - 60 ? t : t + DAY;
  }
  // on its way right now: left, not there yet
  function running(j, now = nowSecs()) {
    const t = j.dep % DAY;
    return now > t + 60 && now < t + (j.arr - j.dep);
  }
  // the date its next run is on: what a ticket for it should say
  function date(j) {
    if (next(j) < DAY || running(j)) return todayISO();
    const d = new Date(); d.setDate(d.getDate() + 1);
    return isoOf(d);
  }
  // ---------- one connection as a link ("meet me on this train") ----------
  // Only the trains: not where someone sets off from. date/line~direction~stop~stop~start of the run,…/from/to/time: the last three
  // find the next best thing when the timetable has changed since
  const link = (j, day) => [day, j.legs.map(x => x.walk ? `w~${x.from}~${x.to}~${x.w}` : `${LINES[x.line].code}~${x.dir}~${x.i}~${x.j}~${x.t0}`).join(','), stName(ends(j)[0]), stName(ends(j)[1]), j.dep].map(encodeURIComponent).join('/');
  // { j, date } again, or { from, to, date, dep } when those trains don't run any more, or null
  function unlink(day, legs, a, b, dep) {
    if (!/^\d{4}-\d\d-\d\d$/.test(day || '') || !legs) return null;
    const l = [];
    for (const s of legs.split(',')) {
      const p = s.split('~');
      if (p[0] === 'w') { if (!ST[p[1]] || !ST[p[2]] || !(+p[3] >= 0 && +p[3] < 3600)) break; l.push({ walk: true, from: +p[1], to: +p[2], w: +p[3] }); continue; }
      const [dir, i, k, t0] = p.slice(1).map(Number), L = LINES.find(x => x.code === p[0]), d = L && L.dirs[dir];
      const ri = d ? PLANNER.routes.findIndex(r => r.line === L.i && r.dir === dir) : -1;
      if (ri < 0 || !d[i] || !d[k] || k <= i || !Number.isFinite(t0)) break;
      l.push({ ri, line: L.i, dir, t0, i, j: k, from: +d[i].k, to: +d[k].k, dep: t0 + d[i].dep, arr: t0 + d[k].arr });
    }
    const whole = l.length === legs.split(',').length && l.some(x => !x.walk) && l.every((x, n) => !n || String(l[n - 1].to) === String(x.from));
    if (whole) {
      l.forEach((x, n) => { if (!x.walk) return; if (n) { x.dep = l[n - 1].arr; x.arr = x.dep + x.w; } else { x.arr = l[n + 1].dep - 60; x.dep = x.arr - x.w; } });
      const R = l.filter(x => !x.walk), j = { legs: l, dep: l[0].dep, arr: l[l.length - 1].arr, changes: R.length - 1, key: legs };
      if (stName(ends(j)[0]) === a && stName(ends(j)[1]) === b && R.every((x, n) => !n || x.dep >= R[n - 1].arr) && runs(pack(j))) return { j, date: day };
    }
    const key = n => Object.keys(AT).find(k => stName(k) === n), from = key(a), to = key(b);
    return from !== undefined && to !== undefined ? { from, to, date: day, dep: +dep || 0 } : null;
  }
  // "Meet me on the 9:21 AM D from Union Station to UCLA, platform 7 (Tue, Dec 22)", and the link, through the phone's own share sheet.
  // Resolves to 'copied' where there isn't one, 'shared', or '' when they changed their mind
  async function share(j, day) {
    const R = rides(j), es = window.SOLTRANS_LANG === 'es-US', L = LINES[R[0].line], pl = L.dirs[R[0].dir][R[0].i].pl;
    const when = new Date(day + 'T12:00').toLocaleDateString(window.SOLTRANS_LANG || 'en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const [a, b] = [R[0].from, R[R.length - 1].to].map(stName), then = R.slice(1).map(x => LINES[x.line].badge).join(', ');
    const text = es ? `Nos vemos en el ${L.badge} de las ${clock(R[0].dep)}, de ${a} a ${b}${pl ? `, andén ${pl}` : ''}${then ? `, luego ${then}` : ''} (${when})`
      : `Meet me on the ${clock(R[0].dep)} ${L.badge} from ${a} to ${b}${pl ? `, platform ${pl}` : ''}${then ? `, then ${then}` : ''} (${when})`;
    const url = new URL('wave.html', location.href); url.search = ''; url.hash = 'plan/c/' + link(j, day);
    if (navigator.share) { try { await navigator.share({ text, url: url.href }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return ''; } }
    try { await navigator.clipboard.writeText(`${text}\n${url.href}`); return 'copied'; } catch (e) { return 'failed'; }
  }
  return {
    id, link, unlink, share, next, running, date,
    list: () => all().sort((a, b) => (running(b.j) - running(a.j)) || next(a.j) - next(b.j)), // the next one to leave first
    has: j => all().some(x => x.id === id(j)),
    // returns true when it's saved now, false when it was removed
    toggle(j) {
      const l = all(), rest = l.filter(x => x.id !== id(j)), add = rest.length === l.length;
      write(add ? [...rest, pack(j)].slice(-MAX) : rest);
      return add;
    },
    remove: i => write(all().filter(x => x.id !== i)),
    clear: () => localStorage.removeItem(KEY),
  };
})();
