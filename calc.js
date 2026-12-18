/* Pure calculation functions. Work in browsers and under node. */
(function (root) {
  'use strict';

  // Convert any input to a finite, non-negative number (else 0).
  function num(v) {
    var n = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(',', '.'));
    return isFinite(n) && n > 0 ? n : 0;
  }

  function round2(n) { return Math.round(n * 100) / 100; }

  /**
   * Minimum hourly rate.
   * revenue = takeHome / (1 - tax) + expenses
   * rate    = revenue / ((52 - weeksOff) * billableHoursPerWeek)
   * Returns { valid:false, reason } when it cannot be computed.
   */
  function hourlyRate(input) {
    var takeHome = num(input.takeHome);
    var expenses = num(input.expenses);
    var taxPct = num(input.taxPct);
    var weeksOff = num(input.weeksOff);
    var hours = num(input.hoursPerWeek);

    if (taxPct >= 100) return { valid: false, reason: 'Tax rate must be below 100%.' };
    if (weeksOff >= 52) return { valid: false, reason: 'Weeks off must be fewer than 52.' };
    if (hours <= 0) return { valid: false, reason: 'Enter billable hours per week above zero.' };
    if (hours > 168) return { valid: false, reason: 'There are only 168 hours in a week.' };

    var workWeeks = 52 - weeksOff;
    var billableHours = workWeeks * hours;
    var pretaxProfit = takeHome / (1 - taxPct / 100);
    var revenue = pretaxProfit + expenses;
    var rate = revenue / billableHours;
    return {
      valid: true,
      workWeeks: workWeeks,
      billableHours: billableHours,
      taxAmount: pretaxProfit - takeHome,
      pretaxProfit: pretaxProfit,
      revenue: revenue,
      monthly: revenue / 12,
      hourly: rate,
      daily: rate * 8
    };
  }

  /**
   * Tax set-aside. Buffer is added to the tax rate (percentage points of the amount).
   * Combined rate is capped at 100%.
   */
  function setAside(amount, taxPct, bufferPct) {
    var a = num(amount);
    var rate = Math.min(num(taxPct) + num(bufferPct), 100);
    var tax = a * rate / 100;
    return { rate: rate, setAside: tax, safeToSpend: a - tax, amount: a };
  }

  function quarterly(quarters, taxPct, bufferPct) {
    var rows = [], tIncome = 0, tSet = 0, tSafe = 0;
    for (var i = 0; i < 4; i++) {
      var r = setAside(quarters[i], taxPct, bufferPct);
      rows.push(r);
      tIncome += r.amount; tSet += r.setAside; tSafe += r.safeToSpend;
    }
    return { rows: rows, totalIncome: tIncome, totalSetAside: tSet, totalSafe: tSafe };
  }

  function fmt(n, symbol) {
    if (!isFinite(n)) n = 0;
    var s = round2(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (symbol == null ? '' : symbol) + s;
  }

  var api = { num: num, round2: round2, hourlyRate: hourlyRate, setAside: setAside, quarterly: quarterly, fmt: fmt };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Calc = api;
})(typeof window !== 'undefined' ? window : this);
