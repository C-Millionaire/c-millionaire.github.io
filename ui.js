/* DOM wiring for the calculators. Requires calc.js. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function val(id) { var e = $(id); return e ? e.value : ''; }
  function sym() { var s = val('currency'); return s.length > 4 ? s.slice(0, 4) : s; }

  function hourly() {
    var r = Calc.hourlyRate({
      takeHome: val('takeHome'), expenses: val('expenses'), taxPct: val('taxPct'),
      weeksOff: val('weeksOff'), hoursPerWeek: val('hoursPerWeek')
    });
    var out = $('out'), msg = $('msg');
    if (!r.valid) { out.hidden = true; msg.textContent = r.reason; return; }
    msg.textContent = ''; out.hidden = false;
    var s = sym(), f = function (n) { return Calc.fmt(n, s); };
    $('rHourly').textContent = f(r.hourly);
    $('rDaily').textContent = f(r.daily);
    $('rMonthly').textContent = f(r.monthly);
    $('bTake').textContent = f(Calc.num(val('takeHome')));
    $('bTax').textContent = f(r.taxAmount);
    $('bExp').textContent = f(Calc.num(val('expenses')));
    $('bRev').textContent = f(r.revenue);
    $('bWeeks').textContent = String(r.workWeeks);
    $('bHours').textContent = String(Math.round(r.billableHours * 10) / 10);
  }

  function single() {
    var r = Calc.setAside(val('amount'), val('taxPct'), val('buffer'));
    var s = sym(), f = function (n) { return Calc.fmt(n, s); };
    $('rSet').textContent = f(r.setAside);
    $('rSafe').textContent = f(r.safeToSpend);
    $('rRate').textContent = (Math.round(r.rate * 100) / 100) + '%';
  }

  function quarters() {
    var q = [1, 2, 3, 4].map(function (i) { return val('q' + i); });
    var r = Calc.quarterly(q, val('taxPct'), val('buffer'));
    var s = sym(), f = function (n) { return Calc.fmt(n, s); };
    r.rows.forEach(function (row, i) {
      $('qs' + (i + 1)).textContent = f(row.setAside);
      $('qf' + (i + 1)).textContent = f(row.safeToSpend);
    });
    $('qtI').textContent = f(r.totalIncome);
    $('qtS').textContent = f(r.totalSetAside);
    $('qtF').textContent = f(r.totalSafe);
  }

  function run() {
    if ($('takeHome')) hourly();
    if ($('amount')) { single(); quarters(); }
  }
  document.addEventListener('input', run);
  document.addEventListener('DOMContentLoaded', run);
  if (document.readyState !== 'loading') run();
})();
