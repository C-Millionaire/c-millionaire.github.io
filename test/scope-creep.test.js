const test = require('node:test'), assert = require('node:assert');
const G = require('../scope-creep.js');
function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const S = {
  alwaysDo: () => 'do', alwaysQuote: () => 'quote', alwaysNo: () => 'no',
  random: (s, c, r) => ['do', 'quote', 'no'][Math.floor(r() * 3)],
  quoteExtras: (s, c) => c.in ? 'do' : 'quote',
  smart: (s, c) => c.in || c.h < 1 ? 'do' : s.mood >= c.need ? 'quote' : c.h <= 1.5 ? 'do' : 'quote'
};
function run(f, n = 4000) {
  let sum = 0, quits = 0;
  for (let k = 0; k < n; k++) { const r = rng(k); let s = G.start(r); while (!s.over) s = G.act(s, f(s, s.cards[s.i], r)).state; sum += G.rate(s); quits += s.quit; }
  return { rate: sum / n, quits: quits / n };
}
test('deal: 10 unique cards, revisions in order', () => {
  for (let k = 0; k < 500; k++) {
    const d = G.deal(rng(k)), ids = d.map(c => c.id);
    assert.equal(new Set(ids).size, G.ROUNDS);
    assert.deepEqual(ids.filter(i => i.startsWith('rev')), ['rev1', 'rev2', 'rev3']);
  }
});
test('every extra has a goodwill threshold, covered requests have none', () => {
  for (const c of [...G.DECK, ...G.REVISIONS]) assert.equal(c.need === undefined, !!c.in, c.id);
});
test('reading the contract beats every one-button strategy', () => {
  const r = Object.fromEntries(Object.entries(S).map(([k, f]) => [k, run(f)]));
  console.log(JSON.stringify(r));
  for (const k of ['alwaysDo', 'alwaysQuote', 'alwaysNo', 'random']) assert.ok(r.smart.rate > r[k].rate + 3, k);
  assert.ok(r.smart.rate >= r.quoteExtras.rate);
  assert.ok(r.smart.quits < 0.02);
});
