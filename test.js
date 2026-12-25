// Run with: node test.js
const fs = require('fs'), assert = require('assert');
new Function('assert', ['data-ielts.js', 'data-toefl.js', 'score.js'].map(f => fs.readFileSync(__dirname + '/' + f, 'utf8')).join('\n') + `
const right = q => q.t === 'mc' || q.t === 'order' || q.t === 'two' ? q.a : q.t === 'gap' ? gaps(q).map(g => g[0]) : q.items.map(i => i[1]);
const count = (test, len, skill) => screensOf({ test, len }, skill).flatMap(s => s.qs || []).reduce((n, q) => n + marks(q), 0);
assert.deepEqual(['listening', 'reading'].map(s => count('ielts', 'full', s)), [40, 40]);
assert.deepEqual(['reading', 'listening', 'writing'].map(s => count('toefl', 'full', s)), [50, 47, 10]);
assert.equal(screensOf({ test: 'toefl', len: 'full' }, 'speaking').length, 11);
for (const test in FORMS) for (const len in FORMS[test].forms) {
  const best = { test, len, ans: {}, rate: {} }, empty = { test, len, ans: {}, rate: {} };
  for (const s of planOf(best).flatMap(x => x.screens)) {
    (s.qs || []).forEach((q, i) => {
      best.ans[s.id + '/' + i] = right(q);
      assert.equal(check(q, right(q)).length, marks(q), s.id);
      if (q.o) assert(new Set(q.o).size === q.o.length && [q.a, ...(q.items || []).map(x => x[1])].flat().filter(x => x != null).every(x => q.o[x]), s.id);
      if (q.bank) assert(gaps(q).every(g => q.bank.includes(g[0])), s.id);
      if (q.t === 'order') assert.notEqual([...q.a].sort().join(' '), q.a.join(' '), s.id);
    });
    if (s.kind === 'write') best.ans[s.id] = 'Some words here.';
  }
  for (const k of skillsOf(best)) { for (const [key] of toRate(best, k)) best.rate[key] = FORMS[test].max === 9 ? 9 : 5; for (const [key] of toRate(empty, k)) empty.rate[key] = 0; }
  assert.equal(overall(best).band, FORMS[test].max, test + len);
  assert.equal(overall(empty).band, test === 'ielts' ? 0 : 1, test + len);
}
const ids = f => planOf(f).flatMap(s => s.screens.map(x => x.id));
for (const test in FORMS) { const m = ids({ test, len: 'medium' }), full = ids({ test, len: 'full' }); assert(!ids({ test, len: 'short' }).some(x => m.includes(x)), test); assert.equal(new Set(full).size, full.length); }
assert.deepEqual([6.25, 6.125, 5.25, 5.125, 3.875].map(half), [6.5, 6, 5.5, 5, 4]);
assert.deepEqual([check(IELTS.L[0].qs[0], ['thursday', '6:30 PM'])[1].ok, check(IELTS.L[2].qs[4], [2, 1]).filter(m => m.ok).length], [true, 1]);
assert.deepEqual(['The main desk is on your left', 'main desk is on left', '', 'banana'].map(x => repeatScore('The main desk is on your left.', x)), [5, 3, 0, 0]);
assert.equal(band({ test: 'ielts', len: 'full', ans: { iw1: 'a', iw2: 'b' }, rate: {} }, 'writing'), null);
console.log('ok');
`)(assert);
