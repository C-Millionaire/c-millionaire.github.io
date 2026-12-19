const assert = require('assert');
const C = require('../calc.js');
let n = 0;
function t(name, fn) { fn(); n++; console.log('ok - ' + name); }
const close = (a, b) => assert.ok(Math.abs(a - b) < 0.005, a + ' != ' + b);

t('num handles junk', () => {
  assert.strictEqual(C.num(''), 0); assert.strictEqual(C.num('abc'), 0);
  assert.strictEqual(C.num(-5), 0); assert.strictEqual(C.num(Infinity), 0);
  assert.strictEqual(C.num('12,5'), 12.5); assert.strictEqual(C.num(undefined), 0);
});
t('hourly: worked example', () => {
  // 60000 take-home, 6000 expenses, 25% tax, 4 weeks off, 25 h/wk
  // pretax 80000, revenue 86000, 48 wks*25 = 1200 h -> 71.666..
  const r = C.hourlyRate({ takeHome: 60000, expenses: 6000, taxPct: 25, weeksOff: 4, hoursPerWeek: 25 });
  assert.ok(r.valid);
  close(r.revenue, 86000); close(r.billableHours, 1200); close(r.hourly, 71.67);
  close(r.daily, 573.33); close(r.monthly, 7166.67); close(r.taxAmount, 20000);
});
t('hourly: zero income gives expenses-only rate', () => {
  const r = C.hourlyRate({ takeHome: 0, expenses: 1200, taxPct: 0, weeksOff: 0, hoursPerWeek: 10 });
  close(r.hourly, 1200 / 520);
});
t('hourly: invalid inputs are not valid and never NaN', () => {
  for (const bad of [
    { takeHome: 1, hoursPerWeek: 0 }, { hoursPerWeek: '' }, { hoursPerWeek: 20, taxPct: 100 },
    { hoursPerWeek: 20, weeksOff: 52 }, { hoursPerWeek: 200 }, {}
  ]) { const r = C.hourlyRate(bad); assert.strictEqual(r.valid, false); assert.ok(r.reason); }
});
t('hourly: all outputs finite on odd input', () => {
  const r = C.hourlyRate({ takeHome: 'x', expenses: -4, taxPct: 99.9, weeksOff: 51, hoursPerWeek: 0.5 });
  assert.ok(r.valid);
  for (const k of ['revenue', 'hourly', 'daily', 'monthly']) assert.ok(isFinite(r[k]));
});
t('setAside: basic', () => {
  const r = C.setAside(1000, 25, 5);
  close(r.setAside, 300); close(r.safeToSpend, 700);
});
t('setAside: empty, zero, capped', () => {
  assert.deepStrictEqual([C.setAside('', 25, 0).setAside, C.setAside(0, 25, 0).safeToSpend], [0, 0]);
  const r = C.setAside(500, 90, 50);
  close(r.setAside, 500); close(r.safeToSpend, 0); assert.strictEqual(r.rate, 100);
});
t('quarterly totals', () => {
  const q = C.quarterly([1000, 2000, '', 3000], 20, 0);
  close(q.totalIncome, 6000); close(q.totalSetAside, 1200); close(q.totalSafe, 4800);
  close(q.rows[2].setAside, 0);
});
t('fmt', () => {
  assert.strictEqual(C.fmt(1234.5, '$'), '$1,234.50');
  assert.strictEqual(C.fmt(NaN, '$'), '$0.00');
  assert.strictEqual(C.fmt(Infinity, ''), '0.00');
});
t('rate table on the page matches the calculator', () => {
  const page = require('fs').readFileSync(require('path').join(__dirname, '../freelance-hourly-rate-calculator.html'), 'utf8');
  const rows = [...page.matchAll(/<tr data-take="(\d+)">(.*?)<\/tr>/g)];
  assert.strictEqual(rows.length, 7);
  for (const [, take, cells] of rows) {
    const got = [...cells.matchAll(/<td>(\d+)<\/td>/g)].map(m => Number(m[1]));
    const want = [15, 20, 25, 30].map(h => Math.ceil(C.hourlyRate({ takeHome: take, expenses: 6000, taxPct: 25, weeksOff: 4, hoursPerWeek: h }).hourly - 1e-9));
    assert.deepStrictEqual(got, want);
  }
});
console.log(n + ' tests passed');
