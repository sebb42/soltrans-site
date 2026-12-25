// Which connections to show for a trip: the planner's answers, shortlisted, with the extras people can ask for (surf racks
// all the way, ski racks first, only ICE or no ICE) and the other ways when every connection uses the same line.
// Shared by Wave and the website's journey planner, so both give the same trains.
// Choose(A, env): A is the page's own trip, read as A.from, A.to (stations), A.a, A.b (stations or places), A.mode
// ('arr' = arrive by), A.when (door.js: real streets and buses known for that time). find() writes A.res, A.alt (the other
// ways in it), A.wrap (first trains of the next day), A.noRacks, A.onlyICE, A.noICE (asked for, but there's none).
// env: T() the time asked for, S() the timetable, dateOf(j) the day a connection is on, wrap: false to stay on the day.
const Choose = (A, env) => {
  'use strict';
  const rides = j => j.legs.filter(x => !x.walk);
  // ---------- surf racks (settings.js "surf"): on every connection, and a filter for trips with a board ----------
  const SURF_KEY = 'soltrans.wave.surf';
  const withBoard = () => localStorage.getItem(SURF_KEY) === '1';
  // offered where the lines with racks run: both ends within 40 km of one of their stations
  let RACK_AT = null;
  function surfArea() {
    RACK_AT = RACK_AT || Object.keys(AT).filter(k => [...AT[k]].some(i => hasSurf(LINES[i])));
    return [A.from, A.to].every(k => RACK_AT.some(x => hav(k, x) < 40));
  }
  const showRacks = () => withBoard() || surfArea();
  // ---------- ICE first: only the connections with an ICE in them, where ICE is a way to go ----------
  const ICE_KEY = 'soltrans.wave.ice', isICE = L => modeOf(L) === 'ice';
  let ICE_AT = null;
  // offered on trips of 50 km or more with an ICE station within 60 km of each end, and not the same one
  function iceArea() {
    if (hav(A.from, A.to) < 50) return false;
    ICE_AT = ICE_AT || Object.keys(AT).filter(k => [...AT[k]].some(i => isICE(LINES[i])));
    const [a, b] = [A.from, A.to].map(k => ICE_AT.map(x => [hav(k, x), x]).sort((p, q) => p[0] - q[0])[0]);
    return a[0] < 60 && b[0] < 60 && stName(a[1]) !== stName(b[1]);
  }
  const hasICE = j => rides(j).some(x => isICE(LINES[x.line]));
  const wantICE = () => localStorage.getItem(ICE_KEY) === '1' && iceArea();
  // or none at all, to save money: that one counts on every trip, also where the button isn't in sight
  const skipICE = () => localStorage.getItem(ICE_KEY) === 'no';
  // ---------- ski racks (settings.js "ski", pages.js SKI): on trips to the slopes. In summer the same trains carry bikes ----------
  // Unlike a surfboard, skis go on any train, so nothing is left out: connections with racks come first, and each says where they are
  const SKI_KEY = 'soltrans.wave.ski';
  let SLOPES = null;
  // the stations of those lines within 6 km of a resort
  const slopes = () => SLOPES = SLOPES || (() => { const all = Object.keys(AT), res = all.filter(k => resortAt(k, '2026-01-15'));
    return all.filter(k => [...AT[k]].some(i => hasSki(LINES[i])) && res.some(x => hav(k, x) < 6)); })();
  const skiArea = () => [A.from, A.to].some(k => slopes().some(x => hav(k, x) < 6));
  const withSki = () => localStorage.getItem(SKI_KEY) === '1' && skiArea();
  const skiRides = j => rides(j).map(x => LINES[x.line]).filter(hasSki);
  function skiFirst(res, again, S) {
    if (!withSki() || !res.length) return null;
    // a train without racks that goes all the way to the slopes beats the ones with: ask again without it
    const past = new Set(slopes().flatMap(k => [...AT[k]]).filter(i => !hasSki(LINES[i])));
    const more = res.some(j => rides(j).some(x => past.has(x.line))) ? again({ ...S, uses: i => !past.has(i) && (!S.uses || S.uses(i)) }, j => skiRides(j).length) : [];
    const quick = Math.min(...res.map(long)), seen = new Set(), n = A.mode === 'arr' ? [-4, undefined] : [0, 4];
    const racks = [...res, ...more].filter(j => skiRides(j).length && long(j) <= quick * 1.5 + 1200 && !seen.has(j.key) && seen.add(j.key)).sort((a, b) => doorDep(a) - doorDep(b));
    const rest = shortlist(res).filter(j => !skiRides(j).length);
    return racks.length ? rest.length ? [...racks.slice(...n), ...rest.slice(0, 3)] : shortlist(racks) : null;
  }
  function find1() {
    A.noRacks = A.noICE = A.onlyICE = false;
    const cheap = i => !skipICE() || !isICE(LINES[i]);
    if (withBoard()) {
      search({ ...env.S(), uses: i => hasSurf(LINES[i]) && cheap(i) });
      if (A.res.length) return;
      A.noRacks = true;
    }
    if (skipICE()) {
      search({ ...env.S(), uses: cheap });
      if (A.res.length) return;
      A.onlyICE = true;
    }
    search(env.S());
    if (!A.res.length) A.noRacks = A.onlyICE = false;
  }
  // When every connection goes with the same line, the other ways to get there, up to 15 minutes longer: the planner leaves
  // them out, because the quickest line always beats them. So ask again without that line, then also without the one that answered
  function otherWays(res, ask, S) {
    if (!res.length || withSki() || (wantICE() && !A.noICE)) return [];
    const lines = j => new Set(rides(j).map(x => x.line)), top = (j, ok) => rides(j).filter(x => ok(x.line)).sort((a, b) => (b.arr - b.dep) - (a.arr - a.dep))[0];
    const all = res.map(lines), same = top(res[0], i => all.every(s => s.has(i)));
    if (!same) return [];
    const quick = Math.min(...res.map(long)), most = quick + Math.min(900, quick / 2), from = Math.min(...res.map(doorDep)), changesMost = Math.min(...res.map(j => j.changes)) + 2;
    // a bus or a car to another station isn't another way if a walk will do
    const wheels = j => [j.first, j.last].some(l => l && /^(bus|car)$/.test(l.mode)), walk = !res.some(wheels);
    const out = new Set([same.line]), found = [];
    while (found.length < 3) {
      const l = ask({ ...S, uses: i => !out.has(i) && (!S.uses || S.uses(i)) }).filter(j => rides(j).length && long(j) <= most && j.changes <= changesMost && doorDep(j) >= from - 60 && !(walk && wheels(j)));
      if (!l.length) break;
      const j = l.sort((a, b) => A.mode === 'arr' ? doorDep(b) - doorDep(a) : doorArr(a) - doorArr(b) || long(a) - long(b))[0];
      found.push(j); out.add(top(j, () => true).line);
    }
    return found.sort((a, b) => long(a) - long(b));
  }
  const withOthers = (res, ask, S) => { const l = otherWays(res, ask, S); A.alt = new Set(l); return [...res, ...l]; };
  function search(S) {
    searchWith(S, A.when);
    if (!A.res.length && A.when) searchWith(S, null); // the buses don't run then: the other ways
  }
  function searchWith(S, when) {
    const T = env.T(), f = Door.ends(A.a, 'first', when), t = Door.ends(A.b, 'last', when && { ...when, T: when.arr });
    const plan = (at, X, w) => Door.fit(PLANNER.plan(f, t, at, X, w), at), planBy = X => Door.fit(PLANNER.planArriveBy(f, t, T, X)).filter(j => doorArr(j) <= T);
    A.wrap = false;
    if (A.mode === 'arr') { const l = planBy(S); A.res = withOthers(iceOnly(l, planBy, S) || skiFirst(l, planBy, S) || shortlist(l), planBy, S); return; }
    // nothing in the next two hours: the next train later that day, else the first ones of the next day
    let res = [], from = T;
    for (let at = T; !res.length && at <= S.last; at += 7200) res = plan(from = at, S);
    if (!res.length && T > S.first && env.wrap !== false) for (let at = S.first; !res.length && at < T; at += 7200) { res = plan(from = at, S); A.wrap = res.length > 0; }
    // the next three hours, or the first three after that with an ICE in them
    const again = (X, has = hasICE) => { for (let at = from; at <= from + 6 * 3600 && at <= S.last; at += 3 * 3600) { const l = plan(at, X, 3 * 3600); if (l.some(has)) return l; } return []; };
    A.res = withOthers(iceOnly(res, again, S) || skiFirst(res, again, S) || shortlist(res), X => plan(from, X, 3600), S);
  }
  // The planner leaves out an ICE that another train beats. So ask again without the other fast trains, and keep what has an ICE
  // and isn't a silly detour. null: not wanted, or there's none (A.noICE says so)
  function iceOnly(res, again, S) {
    if (!wantICE() || !res.length) return null;
    const slow = new Set(['ic', 're']), quick = Math.min(...res.map(long));
    const more = again({ ...S, uses: i => !slow.has(modeOf(LINES[i])) && (!S.uses || S.uses(i)) });
    const seen = new Set(), l = [...res, ...more].filter(j => hasICE(j) && long(j) <= quick * 1.5 + 1200)
      .sort((a, b) => doorDep(a) - doorDep(b) || doorArr(a) - doorArr(b)).filter(j => !seen.has(j.key) && seen.add(j.key))
      .filter((j, n, all) => !all.some(m => m !== j && doorDep(m) >= doorDep(j) && doorArr(m) <= doorArr(j) && m.changes <= j.changes && (doorDep(m) > doorDep(j) || doorArr(m) < doorArr(j) || m.changes < j.changes)));
    A.noICE = !l.length;
    return l.length ? A.mode === 'arr' ? l.slice(-6) : l.slice(0, 6) : null;
  }
  // six to choose from. A slow one in between that costs less than all of them stays in, or "Cheapest" would be on the wrong train
  function shortlist(res) {
    const keep = sensible(res).slice(0, 6), price = j => FARES.quote(j, { ...DEFAULT_FARE(), date: env.dateOf(j) }).total;
    if (!keep.length) return keep;
    const least = Math.min(...keep.map(price)), last = doorDep(keep[keep.length - 1]);
    const cheap = res.filter(j => doorDep(j) <= last).map(j => [price(j), j]).filter(x => x[0] < least).sort((a, b) => a[0] - b[0] || long(a[1]) - long(b[1]))[0];
    return cheap ? [...keep, cheap[1]].sort((a, b) => doorDep(a) - doorDep(b)) : keep;
  }
  // Every connection the planner finds is the best at something, but some only just: leave out one that takes far longer than
  // the quickest, or needs two more changes to arrive a few minutes sooner
  function sensible(res) {
    const quick = Math.min(...res.map(long));
    return res.filter(j => long(j) <= quick * 1.5 + 1200 &&
      !res.some(m => m.changes <= j.changes - 2 && doorArr(m) <= doorArr(j) + 600 && doorDep(m) >= doorDep(j) - 600));
  }
  const long = j => doorArr(j) - doorDep(j);
  return { find: find1, SURF_KEY, SKI_KEY, ICE_KEY, withBoard, showRacks, surfArea, isICE, iceArea, hasICE, wantICE, skipICE, slopes, skiArea, withSki, skiRides, shortlist, sensible, long, otherWays };
};
