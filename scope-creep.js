(function (root) {
  'use strict';
  var FEE = 1500, BASE_HOURS = 30, EXTRA_RATE = 60, ROUNDS = 10, START_MOOD = 6, MAX_MOOD = 10;
  // in: covered by the contract. h: hours. need: goodwill needed before the client will pay extra.
  var REVISIONS = [
    { id: 'rev1', t: 'Here are our notes on the first draft. Mostly wording and spacing!', h: 2, in: true, why: 'Revision round 1 of 2.' },
    { id: 'rev2', t: 'Second set of notes attached. Nearly there!', h: 2, in: true, why: 'Revision round 2 of 2.' },
    { id: 'rev3', t: 'Just one last, last, LAST round of notes.', h: 3, need: 4, why: 'That is round 3. The contract has two.' }
  ];
  var DECK = [
    { id: 'phone', t: 'The menu is cut off on my phone. Can you fix it?', h: 2, in: true, why: 'The contract says it works on phones.' },
    { id: 'form', t: 'The contact form doesn\'t seem to send anything.', h: 1.5, in: true, why: 'A contact form is in the contract, and it should work.' },
    { id: 'page5', t: 'The Opening Hours page is still empty. Wasn\'t that page five?', h: 2, in: true, why: 'It was. Five pages are in the contract.' },
    { id: 'handover', t: 'Could you walk me through updating the text myself?', h: 1, in: true, why: 'A one-hour handover call is in the contract.' },
    { id: 'logo', t: 'While you\'re in there, could you redo the logo? Should be quick.', h: 8, need: 6, why: 'No logo in the contract.' },
    { id: 'shop', t: 'We\'d like to sell candles. Can you just add a shop?', h: 20, need: 8, why: 'An online shop is a whole new project.' },
    { id: 'page6', t: 'Can we have one more page? It\'s only about the dog.', h: 3, need: 4, why: 'That would be page six of five.' },
    { id: 'french', t: 'My cousin says it should be in French too.', h: 10, need: 7, why: 'One language was agreed.' },
    { id: 'printer', t: 'You\'re good with computers. Our printer is making a noise.', h: 1.5, need: 5, why: 'The printer is not a web page.' },
    { id: 'typo', t: 'I sent you the wrong phone number. Could you swap it?', h: 0.25, need: 9, why: 'Their mistake, but it takes 15 minutes.' },
    { id: 'photo', t: 'Can you make the bread in this photo look more... confident?', h: 1, need: 5, why: 'Photo editing isn\'t in the contract.' },
    { id: 'social', t: 'Could you also post on our social media this month?', h: 6, need: 6, why: 'No social media in the contract.' },
    { id: 'meeting', t: 'Let\'s have a weekly catch-up. Ninety minutes, eight people.', h: 6, need: 7, why: 'Weekly meetings were never agreed.' },
    { id: 'pop', t: 'Can the logo follow the mouse? My nephew saw it somewhere.', h: 4, need: 5, why: 'Not in the contract, or in good taste.' },
    { id: 'colour', t: 'Could this one button be a slightly warmer green?', h: 0.25, need: 9, why: 'Strictly an extra, but it takes 15 minutes.' },
    { id: 'email', t: 'Our email stopped working. That\'s the website, right?', h: 3, need: 5, why: 'Email is a separate service.' },
    { id: 'menu', t: 'Could you design the printed menu as well? Same colours!', h: 5, need: 5, why: 'Print design isn\'t in the contract.' }
  ];
  function shuffle(a, rnd) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  // Each game: the three revision rounds in order, 2 covered requests and 5 extras.
  function deal(rnd) {
    var covered = shuffle(DECK.filter(function (c) { return c.in; }), rnd).slice(0, 2);
    var extra = shuffle(DECK.filter(function (c) { return !c.in; }), rnd).slice(0, 5);
    var slots = shuffle(covered.concat(extra, ['R', 'R', 'R']), rnd), r = 0;
    return slots.map(function (c) { return c === 'R' ? REVISIONS[r++] : c; });
  }
  function start(rnd) { return { cards: deal(rnd || Math.random), i: 0, hours: BASE_HOURS, pay: FEE, mood: START_MOOD, free: 0, over: false, quit: false }; }
  function act(s, choice) {
    var c = s.cards[s.i], n = Object.assign({}, s), msg;
    if (s.over) return { state: s, msg: '' };
    if (choice === 'do') {
      n.hours += c.h; n.mood += 1;
      if (c.in) msg = 'Fair enough, you agreed to this.'; else { n.free += c.h; msg = 'Done for free. They\'re delighted, and they\'ll remember it.'; }
    } else if (c.in) {
      n.hours += c.h; n.mood -= 3;
      msg = 'They send back the contract with a line highlighted. You do it anyway, red-faced.';
    } else if (choice === 'quote') {
      if (s.mood >= c.need) { n.hours += c.h; n.pay += c.h * EXTRA_RATE; msg = '"Sure, send the invoice." Extra work, extra pay.'; }
      else { n.mood -= 1; msg = c.h < 1 ? '"You\'d charge me for THAT?" They drop it.' : '"Hmm, never mind then." They weren\'t happy enough to pay.'; }
    } else { n.mood -= 2; msg = '"Oh. OK." They drop it, a little coldly.'; }
    n.mood = Math.max(0, Math.min(MAX_MOOD, n.mood)); n.i += 1;
    if (n.mood === 0) { n.over = n.quit = true; n.pay -= FEE / 2; msg += ' Then they walk away and pay only half the fee.'; }
    else if (n.i >= n.cards.length) n.over = true;
    return { state: n, msg: msg, why: c.why };
  }
  function rate(s) { return s.pay / s.hours; }
  var api = { start: start, act: act, rate: rate, deal: deal, DECK: DECK, REVISIONS: REVISIONS, FEE: FEE, BASE_HOURS: BASE_HOURS, EXTRA_RATE: EXTRA_RATE, ROUNDS: ROUNDS, MAX_MOOD: MAX_MOOD };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  var $ = function (id) { return document.getElementById(id); }, s, busy;
  function money(x) { return '$' + x.toFixed(2); }
  function stats() {
    $('g-hours').textContent = s.hours + ' h'; $('g-pay').textContent = '$' + s.pay; $('g-rate').textContent = money(rate(s)) + '/h';
    $('g-mood').textContent = s.mood + ' / ' + MAX_MOOD; $('g-bar').value = s.mood;
  }
  function show() {
    stats(); busy = false;
    $('g-count').textContent = 'Message ' + (s.i + 1) + ' of ' + s.cards.length;
    $('g-text').textContent = s.cards[s.i].t;
    $('g-size').textContent = 'Takes about ' + (s.cards[s.i].h < 1 ? '15 minutes' : s.cards[s.i].h + (s.cards[s.i].h === 1 ? ' hour' : ' hours')) + '.';
    $('g-choices').hidden = false; $('g-after').hidden = true;
  }
  function finish() {
    var r = rate(s), t;
    if (s.quit) t = 'The client walked. Boundaries need a little goodwill behind them.';
    else if (r >= 50) t = 'Contract ninja. You got paid for the extras and they still like you.';
    else if (r >= 46) t = 'Solid. You kept the favours under control.';
    else if (r >= 38) t = 'A bit leaky. A few favours nibbled at your rate.';
    else t = 'Lovely person, terrible invoice. The scope crept all over you.';
    $('g-play').hidden = true; $('g-end').hidden = false;
    $('g-final').textContent = money(r) + ' per hour';
    $('g-verdict').textContent = t;
    $('g-detail').textContent = 'You worked ' + s.hours + ' hours for $' + s.pay + ', including ' + s.free + ' unpaid hours of extras. The plan was $' + FEE + ' for ' + BASE_HOURS + ' hours, or $50.00 per hour.';
    $('g-end').focus();
  }
  function choose(c) {
    if (busy) return; busy = true;
    var r = act(s, c); s = r.state; stats();
    $('g-msg').textContent = r.msg; $('g-why').textContent = r.why;
    $('g-choices').hidden = true; $('g-after').hidden = false;
    $('g-next').textContent = s.over ? 'See how you did' : 'Next message'; $('g-next').focus();
  }
  function begin() { s = start(); $('g-play').hidden = false; $('g-end').hidden = true; show(); }
  ['do', 'quote', 'no'].forEach(function (c) { $('g-' + c).addEventListener('click', function () { choose(c); }); });
  $('g-next').addEventListener('click', function () { if (s.over) finish(); else { show(); $('g-do').focus(); } });
  $('g-again').addEventListener('click', function () { begin(); $('g-do').focus(); });
  begin();
})(this);
