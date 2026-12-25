// Test plans and scoring. No page code here, so test.js can run it in Node.
const cut = (screen, n) => ({ ...screen, qs: screen.qs.slice(0, n) });
const sec = (skill, min, screens, title) => ({ skill, min, screens: screens.flat(), title: title || skill });
const { L, R, W, S: SP } = IELTS, T = TOEFL;

// Short and medium share no question with each other; full is the real length and holds everything.
const FORMS = {
  ielts: { name: 'IELTS Academic', scale: '0–9', max: 9, region: 'GB', forms: {
    express: { time: '20 min', what: 'Listening and Reading only', plan: () => [sec('listening', 8, [L[1]]), sec('reading', 12, [cut(R[1], 4)])] },
    short: { time: '55 min', what: 'One part of each section', plan: () => [sec('listening', 8, [L[0]]), sec('reading', 20, [R[0]]), sec('writing', 20, [W[0]]), sec('speaking', 0, SP[0])] },
    medium: { time: '1 h 45', what: 'Two thirds of the test', plan: () => [sec('listening', 15, [L[2], L[3]]), sec('reading', 40, [R[1], R[2]]), sec('writing', 40, [W[1]]), sec('speaking', 0, [SP[1], SP[2]])] },
    full: { time: '2 h 45', what: 'Same length as the real test', plan: () => [sec('listening', 30, L), sec('reading', 60, R), sec('writing', 60, W), sec('speaking', 0, SP)] },
  } },
  toefl: { name: 'TOEFL iBT', scale: '1–6', max: 6, region: 'US', forms: {
    express: { time: '20 min', what: 'A few tasks from each section', plan: () => [sec('reading', 6, [T.CW[1], T.D[3]]), sec('listening', 5, [T.LCR.slice(6, 11), T.CV[3]]), sec('writing', 3, T.B.slice(5), 'writing: build a sentence'), sec('speaking', 0, T.REP.slice(0, 4))] },
    short: { time: '35 min', what: 'One part of each section', plan: () => [sec('reading', 12, [T.CW[0], T.D[0], T.D[1], T.A[0]]), sec('listening', 10, [T.LCR.slice(0, 6), T.CV[0], T.CV[1], T.AN[0], T.AC[0]]), sec('writing', 3, T.B.slice(0, 5), 'writing: build a sentence'), sec('writing', 7, [T.EMAIL], 'writing: email'), sec('speaking', 0, [T.REP.slice(0, 3), T.INT.slice(0, 2)])] },
    medium: { time: '1 h', what: 'Two thirds of the test', plan: () => [sec('reading', 18, [T.CW[1], T.CW[2], T.D[2], T.D[3], T.A[1]]), sec('listening', 19, [T.LCR.slice(6), T.CV.slice(2), T.AN.slice(1), T.AC.slice(1)]), sec('writing', 3, T.B.slice(5), 'writing: build a sentence'), sec('writing', 10, [T.WAD], 'writing: academic discussion'), sec('speaking', 0, [T.REP.slice(3), T.INT.slice(2)])] },
    full: { time: '1 h 30', what: 'Same length as the real test', plan: () => [sec('reading', 30, [T.CW[0], T.D[0], T.D[1], T.A[0], T.CW[1], T.CW[2], T.D[2], T.D[3], T.A[1]]), sec('listening', 29, [T.LCR, T.CV, T.AN, T.AC]), sec('writing', 6, T.B, 'writing: build a sentence'), sec('writing', 7, [T.EMAIL], 'writing: email'), sec('writing', 10, [T.WAD], 'writing: academic discussion'), sec('speaking', 0, [T.REP, T.INT])] },
  } },
};

const norm = s => String(s ?? '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
const gaps = q => [...q.g.join('\n').matchAll(/\{(.+?)\}/g)].map(m => m[1].split('|'));
const marks = q => ({ mc: 1, order: 1, two: 2 })[q.t] || (q.t === 'gap' ? gaps(q).length : q.items.length);
const joined = q => q.a.join(' ') + q.end;

// One entry per mark: what was asked, the answer given, the right one, and whether they match.
function check(q, v) {
  const none = 'No answer', opt = i => q.o[i] ?? none;
  if (q.t === 'mc') return [{ ask: q.q, you: opt(v), right: opt(q.a), ok: v === q.a }];
  if (q.t === 'order') return [{ ask: q.ctx, you: v?.length ? v.join(' ') : none, right: joined(q), ok: (v || []).join(' ') === q.a.join(' ') }];
  if (q.t === 'gap') return gaps(q).map((g, i) => ({ ask: q.ct ? 'Missing letters' : 'Gap', you: v?.[i] || none, right: g[0], ok: g.some(x => norm(x) === norm(v?.[i])) }));
  if (q.t === 'two') { const hit = (v || []).filter(i => q.a.includes(i)); return q.a.map((a, i) => ({ ask: q.q, you: opt(v?.[i]), right: q.a.map(opt).join(' / '), ok: i < hit.length })); }
  return q.items.map(([ask, a], i) => ({ ask, you: opt(v?.[i]), right: opt(a), ok: v?.[i] === a }));
}

// IELTS: 16/23/30/35 (listening) and 15/23/30/35 (academic reading) are the averages ielts.org publishes for bands 5 to 8.
// The other steps come from tables shared by test centres; the real limits move a little from one test to the next.
const IELTS_RAW = {
  listening: [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [11, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0]],
  reading: [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0]],
};
// TOEFL: ETS's table from the old 0-30 section scores to the 1-6 scale.
// shortcut: ETS does not publish how raw marks become 0-30, so a plain percentage stands in for it.
const TOEFL_30 = {
  reading: [[29, 6], [27, 5.5], [24, 5], [22, 4.5], [18, 4], [12, 3.5], [6, 3], [4, 2.5], [3, 2], [2, 1.5], [0, 1]],
  listening: [[28, 6], [26, 5.5], [22, 5], [20, 4.5], [17, 4], [13, 3.5], [9, 3], [6, 2.5], [4, 2], [2, 1.5], [0, 1]],
  speaking: [[28, 6], [27, 5.5], [25, 5], [23, 4.5], [20, 4], [18, 3.5], [16, 3], [13, 2.5], [10, 2], [5, 1.5], [0, 1]],
  writing: [[29, 6], [27, 5.5], [24, 5], [21, 4.5], [17, 4], [15, 3.5], [13, 3], [11, 2.5], [7, 2], [3, 1.5], [0, 1]],
};
const TOEFL_120 = { 6: '114–120', 5.5: '107–113', 5: '95–106', 4.5: '86–94', 4: '72–85', 3.5: '58–71', 3: '44–57', 2.5: '34–43', 2: '24–33', 1.5: '12–23', 1: '0–11' };
const step = (table, x) => table.find(([min]) => x >= min)[1];
const half = x => Math.round(x * 2) / 2; // both tests round .25 and .75 up
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const wordCount = s => (String(s || '').match(/[\p{L}\p{N}’'-]+/gu) || []).length;

// What needs a human rating in a section: [key, label, set of descriptors].
function toRate(st, skill) {
  const scr = screensOf(st, skill), out = [];
  if (st.test === 'ielts' && skill === 'speaking') return ['Fluency and coherence', 'Vocabulary', 'Grammar', 'Pronunciation'].map(c => ['sp/' + c, c, c]);
  for (const s of scr) {
    if (s.kind === 'write' && wordCount(st.ans[s.id])) {
      if (st.test === 'ielts') for (const c of [s.crit, 'Coherence and cohesion', 'Vocabulary', 'Grammar']) out.push([s.id + '/' + c, c, c === 'Vocabulary' || c === 'Grammar' ? 'W ' + c : c]);
      else out.push([s.id, s.title, s.crit]);
    }
    if (s.kind === 'speak') out.push([s.id, s.rep || s.say[0][1], s.rep ? 'repeat' : 'interview']);
  }
  return out;
}
const planOf = st => FORMS[st.test].forms[st.len].plan();
const screensOf = (st, skill) => planOf(st).filter(s => s.skill === skill).flatMap(s => s.screens);
const autoMarks = (st, skill) => screensOf(st, skill).flatMap(s => (s.qs || []).flatMap((q, i) => check(q, st.ans[s.id + '/' + i])));

// Band for one section, or null while a rating is missing.
function band(st, skill) {
  const auto = autoMarks(st, skill), pct = auto.length ? auto.filter(m => m.ok).length / auto.length : 0, r = k => st.rate[k];
  const need = toRate(st, skill).map(([k]) => r(k));
  if (need.some(x => x == null)) return null;
  if (st.test === 'ielts') {
    if (IELTS_RAW[skill]) return step(IELTS_RAW[skill], Math.round(pct * 40));
    if (skill === 'speaking') return half(mean(need));
    const task = s => wordCount(st.ans[s.id]) ? mean(toRate(st, skill).filter(([k]) => k.startsWith(s.id + '/')).map(([k]) => r(k))) : 0;
    const tasks = screensOf(st, skill), w = s => s.id === 'iw2' ? 2 : 1; // Task 2 counts double
    return half(tasks.reduce((n, s) => n + task(s) * w(s), 0) / tasks.reduce((n, s) => n + w(s), 0));
  }
  const parts = auto.length ? [pct] : [];
  if (skill === 'writing') for (const s of screensOf(st, skill)) if (s.kind === 'write') parts.push((r(s.id) ?? 0) / 5);
  if (skill === 'speaking') parts.push(mean(need) / 5);
  return step(TOEFL_30[skill], Math.round(mean(parts) * 30));
}
const skillsOf = st => [...new Set(planOf(st).map(s => s.skill))];
function overall(st) {
  const b = skillsOf(st).map(s => band(st, s)), done = b.filter(x => x != null);
  return { band: done.length ? half(mean(done)) : null, done: done.length, of: b.length };
}

// Listen and Repeat: share of the words said back in the right order, on the 0-5 scale.
function repeatScore(want, got) {
  const a = norm(want).split(' '), b = norm(got).split(' '), t = a.map(() => 0);
  for (const w of b) for (let i = a.length - 1, best; i >= 0; i--) if (a[i] === w) { best = Math.max(0, ...t.slice(0, i)) + 1; if (best > t[i]) t[i] = best; }
  const p = Math.max(...t) / a.length;
  return p === 1 ? 5 : p >= .85 ? 4 : p >= .6 ? 3 : p >= .35 ? 2 : p > 0 ? 1 : 0;
}
