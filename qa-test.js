/* InvestKit QA — headless jsdom, no external resources.
   Ground truth (hand-verified 5 Dec 2026, node):
   - sipFV(5000,120,12) = 1161695; invested 600000; gains 561695.
   - sipNeeded(150000,24,12) = 5506; invested 132144; gains 17856.
   - goal at 10% = 5625; at 8% = 5746; 1yr late (12m) = 11710.
   - stepupFV(5000,10,12,10) = 1639933; FD 5000/10y/7% = 870472.
   - wait: now 15y = 2522880; late 10y = 1161695; gap = 1361185.
   - lumpFV(600000,10,12) = 1863509; gain 1263509; SIP 1161695; diff 701814.
   - starter 2000/10y/12% = 464678.
   - book seed: 2 SIPs, 3500/mo, projected 10y = 813187.
   - monthsBetween('2026-01-05','2026-12-05') = 11; ('2026-03-05','2026-12-05') = 9.
   - quiz max answers (all index 3) = 15 -> Long-haul investor; all index 0 = 0 -> Cautious saver.
   - index-publish.html holds 0 data:image/webp;base64 URIs and references
     investkit-hero.webp + investkit-flatlay.webp once each.
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const pubHtml = fs.readFileSync(__dirname + '/index-publish.html', 'utf8');
const localHtml = fs.readFileSync(__dirname + '/index.html', 'utf8');
let pass = 0, fail = 0;
function ok(cond, label) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL: ' + label); }
}
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', (e) => {
  const msg = String(e && e.message || e);
  if (msg.indexOf('getContext') !== -1) return; // jsdom canvas limitation, app guards ctx===null
  errors.push(msg);
});
vc.on('error', (m) => { errors.push(String(m)); });

const dom = new JSDOM(pubHtml, {
  url: 'https://example.com/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vc
});
const { window } = dom;
const { document } = window;
const txt = (sel) => { const el = document.querySelector(sel); return el ? el.textContent : null; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await sleep(300);
  ok(errors.length === 0, 'zero uncaught JS errors on load (got: ' + errors.join(' | ') + ')');
  ok(window.InvestKit, 'window.InvestKit exposed');
  ok(txt('#intro h1') === 'InvestKit', 'intro title InvestKit');
  ok(txt('.hero h1') && txt('.hero h1').indexOf('Small money') === 0, 'hero headline present');
  ok(txt('.ticker .v') === '6.00%', 'ticker repo rate 6.00%');

  // intro skip -> coach appears (fresh profile, seenCoach false)
  document.querySelector('#introSkip').click();
  await sleep(100);
  ok(document.querySelector('#intro').classList.contains('hide'), 'intro hides on skip');
  ok(document.querySelector('#coach').classList.contains('show'), 'coach shows on first visit');
  document.querySelector('#coachSkip').click();
  ok(!document.querySelector('#coach').classList.contains('show'), 'coach dismisses');

  // goal planner defaults (Emergency fund, 150000, 2y, 12%)
  ok(txt('#goalSip') === '₹5,506', 'goal SIP ₹5,506 (got ' + txt('#goalSip') + ')');
  ok(txt('#goalInvested') === '₹1,32,144', 'goal invested ₹1,32,144');
  ok(txt('#goalGains') === '₹17,856', 'goal gains ₹17,856');
  ok(txt('#goalAt10') === '₹5,625 / mo', 'goal at 10% ₹5,625');
  ok(txt('#goalAt8') === '₹5,746 / mo', 'goal at 8% ₹5,746');
  ok(txt('#goalLate') === '₹11,710 / mo', 'goal 1yr late ₹11,710');
  ok(document.querySelectorAll('#goalChips .chip').length === 6, '6 goal chips');
  // switch goal to House down payment (1000000, 5y)
  document.querySelectorAll('#goalChips .chip')[4].click();
  await sleep(50);
  ok(txt('#goalNamePill') === 'House down payment', 'chip switches goal name');
  ok(txt('#goalSip') === '₹12,123', 'house goal SIP ₹12,123 (got ' + txt('#goalSip') + ')');
  document.querySelectorAll('#goalChips .chip')[0].click();
  await sleep(50);
  ok(txt('#goalSip') === '₹5,506', 'goal SIP back to ₹5,506');

  // SIP calculator defaults
  ok(txt('#sipTotal') === '₹11,61,695', 'SIP total ₹11,61,695 (got ' + txt('#sipTotal') + ')');
  ok(txt('#sipInvLeg') === '₹6,00,000', 'SIP invested leg ₹6,00,000');
  ok(txt('#sipGainLeg') === '₹5,61,695', 'SIP gains leg ₹5,61,695');
  ok(txt('#sipNoStep') === '₹11,61,695', 'SIP no-step ₹11,61,695');
  ok(txt('#sipWithStep') === '₹16,39,933', 'SIP step-up ₹16,39,933 (got ' + txt('#sipWithStep') + ')');
  ok(txt('#sipFd') === '₹8,70,472', 'FD comparison ₹8,70,472 (got ' + txt('#sipFd') + ')');
  // step-up toggle changes total
  document.querySelector('#sipStepup').click();
  await sleep(50);
  ok(txt('#sipTotal') === '₹16,39,933', 'step-up toggle -> total ₹16,39,933');
  ok(txt('#sipStepLeg') === '₹4,78,238', 'step-up extra ₹4,78,238 (got ' + txt('#sipStepLeg') + ')');
  document.querySelector('#sipStepup').click();
  await sleep(50);
  ok(txt('#sipTotal') === '₹11,61,695', 'step-up off -> total back');

  // waiting chart numbers
  ok(txt('#waitNow') === '₹25,22,880', 'wait now ₹25,22,880');
  ok(txt('#waitLate') === '₹11,61,695', 'wait late ₹11,61,695');
  ok(txt('#waitGap') === '₹13,61,185', 'wait gap ₹13,61,185');

  // lump sum vs SIP
  ok(txt('#cmpLump') === '₹18,63,509', 'lump sum ₹18,63,509 (got ' + txt('#cmpLump') + ')');
  ok(txt('#cmpSip') === '₹11,61,695', 'compare SIP ₹11,61,695');
  ok(txt('#cmpLumpGain') === '₹12,63,509', 'lump gain ₹12,63,509');
  ok(txt('#cmpSipGain') === '₹5,61,695', 'compare SIP gain ₹5,61,695');
  ok(txt('#cmpVerdict').indexOf('₹7,01,814') !== -1, 'verdict cites ₹7,01,814 gap');

  // funds + guides
  ok(document.querySelectorAll('#fundGrid .fund').length === 6, '6 fund cards');
  ok(document.querySelectorAll('#guideGrid .guide').length === 6, '6 guides');
  ok(txt('#fundGrid .fund h3') === 'Index fund', 'first fund is Index fund');
  // fund button sets calculator return
  document.querySelector('#fundGrid .fund .btn').click();
  await sleep(50);
  ok(txt('#sipReturnVal') === '12% a year', 'fund button sets return 12%');
  ok(document.querySelector('#sipReturn').value === '12', 'return slider at 12');

  // quiz: answer all 5 with max (index 3) -> Long-haul investor 15/15
  for (let q = 0; q < 5; q++) {
    const opts = document.querySelectorAll('#quizOpts .qopt');
    opts[3].click();
    await sleep(20);
    document.querySelector('#quizNext').click();
    await sleep(20);
  }
  ok(txt('#quizProfile').indexOf('Long-haul investor') === 0, 'quiz max -> Long-haul investor (got ' + txt('#quizProfile') + ')');
  ok(txt('#quizProfile').indexOf('15/15') !== -1, 'quiz score 15/15');
  // restart, all min -> Cautious saver 0/15
  document.querySelector('#quizRestart').click();
  await sleep(50);
  for (let q = 0; q < 5; q++) {
    const opts = document.querySelectorAll('#quizOpts .qopt');
    opts[0].click();
    await sleep(20);
    document.querySelector('#quizNext').click();
    await sleep(20);
  }
  ok(txt('#quizProfile').indexOf('Cautious saver') === 0, 'quiz min -> Cautious saver (got ' + txt('#quizProfile') + ')');
  ok(txt('#quizProfile').indexOf('0/15') !== -1, 'quiz score 0/15');

  // starter plan
  ok(txt('#startProj') === '₹4,64,678', 'starter projection ₹4,64,678 (got ' + txt('#startProj') + ')');
  ok(txt('#startTotal') === '₹2,000 / mo', 'starter total ₹2,000/mo');
  ok(document.querySelectorAll('#startSliders input[type=range]').length === 3, '3 starter sliders');
  ok(txt('#mixVal0') === '50%', 'starter mix 50% index');
  // move slider 0 to 60 -> others rebalance, sum stays 100
  const s0 = document.querySelector('#mix0');
  s0.value = '60';
  s0.dispatchEvent(new window.Event('input', { bubbles: true }));
  await sleep(50);
  const sumMix = ['#mixVal0', '#mixVal1', '#mixVal2'].map((s) => parseInt(txt(s), 10)).reduce((a, b) => a + b, 0);
  ok(sumMix === 100, 'starter mix still sums to 100 after slider move (got ' + sumMix + ')');

  // my SIPs book
  ok(txt('#bookCount') === '2', 'book has 2 SIPs');
  ok(txt('#bookMonthly') === '₹3,500', 'book monthly ₹3,500');
  ok(txt('#bookProj') === '₹8,13,187', 'book projected ₹8,13,187 (got ' + txt('#bookProj') + ')');
  ok(document.querySelectorAll('#bookRows tr').length === 2, '2 book rows');
  ok(txt('#bookRows tr td') && txt('#bookRows tr td').indexOf('Nifty 50 Index Fund') !== -1, 'first SIP is Nifty 50 Index Fund');
  // months in: Nifty Jan 5 -> Dec 5 = 11
  const firstRow = document.querySelectorAll('#bookRows tr')[0].textContent;
  ok(firstRow.indexOf('11 mo') !== -1, 'Nifty months-in is 11 (row: ' + firstRow.trim().slice(0, 60) + ')');
  const secondRow = document.querySelectorAll('#bookRows tr')[1].textContent;
  ok(secondRow.indexOf('9 mo') !== -1, 'Flexi-cap months-in is 9');
  // add a SIP
  document.querySelector('#newSipName').value = 'Test Mid-cap';
  document.querySelector('#newSipAmt').value = '1000';
  document.querySelector('#addSipBtn').click();
  await sleep(50);
  ok(txt('#bookCount') === '3', 'book count 3 after add');
  ok(txt('#bookMonthly') === '₹4,500', 'book monthly ₹4,500 after add');
  // remove it again
  document.querySelectorAll('#bookRows [data-del]')[2].click();
  await sleep(50);
  ok(txt('#bookCount') === '2', 'book count back to 2 after remove');
  // remove samples
  document.querySelector('#removeSamples').click();
  await sleep(50);
  ok(txt('#bookCount') === '0', 'remove samples -> 0 SIPs');
  ok(txt('#bookMonthly') === '₹0', 'book monthly ₹0 after remove samples');

  // pure-function checks
  const K = window.InvestKit;
  ok(K.sipFV(5000, 120, 12) === 1161695.375 || Math.round(K.sipFV(5000, 120, 12)) === 1161695, 'sipFV pure check');
  ok(Math.round(K.sipNeeded(150000, 24, 12)) === 5506, 'sipNeeded pure check');
  ok(Math.round(K.lumpFV(600000, 10, 12)) === 1863509, 'lumpFV pure check');
  ok(K.monthsBetween('2026-01-05', '2026-12-05') === 11, 'monthsBetween Jan->Dec = 11');
  ok(K.monthsBetween('2026-03-05', '2026-12-05') === 9, 'monthsBetween Mar->Dec = 9');

  // file-level checks
  ok((localHtml.match(/data:image\/webp;base64/g) || []).length === 2, 'local index.html has exactly 2 data URIs');
  ok((pubHtml.match(/data:image\/webp;base64/g) || []).length === 0, 'publish file has 0 data URIs');
  ok((pubHtml.match(/investkit-hero\.webp/g) || []).length === 1, 'publish refs hero once');
  ok((pubHtml.match(/investkit-flatlay\.webp/g) || []).length === 1, 'publish refs flat-lay once');
  ok(pubHtml.trimEnd().endsWith('</html>'), 'publish ends with </html>');
  const visText = pubHtml.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
  ok(visText.indexOf('undefined') === -1, 'no literal undefined in visible markup');
  ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(visText.replace(/₹/g, '')), 'no pictographic emoji in visible markup');
  ok(localHtml.indexOf('__HERO__') === -1 && localHtml.indexOf('__FLATLAY__') === -1, 'no placeholders left in local file');

  // copy summary (clipboard missing in jsdom -> fallback path, must not throw)
  let threw = false;
  try { document.querySelector('#copySummary').click(); } catch (e) { threw = true; }
  ok(!threw, 'copy summary does not throw without clipboard');
  await sleep(100);
  ok(errors.length === 0, 'still zero uncaught JS errors after all interactions (got: ' + errors.join(' | ') + ')');

  console.log('\nInvestKit QA: ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.log('HARNESS ERROR: ' + (e && e.stack || e)); process.exit(2); });
