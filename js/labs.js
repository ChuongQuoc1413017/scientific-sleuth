// Interactive labs. Each LABS[id] = { title, intro, mount(el, done) }. done() marks the lab as tried.
const h = s => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content; };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// Resolved theme colours are cached; a theme change or a late font clears the cache and redraws every visible chart.
const tint = {}, charts = new Set();
const css = n => tint[n] ||= (() => { const e = document.createElement('i'); e.style.color = `var(${n})`; document.body.append(e); const c = getComputedStyle(e).color; e.remove(); return c; })();
const repaint = () => { for (const k in tint) delete tint[k]; charts.forEach(c => c.cv.isConnected ? c.go() : charts.delete(c)); };
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', repaint);
new MutationObserver(repaint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
document.fonts?.addEventListener('loadingdone', repaint);
const pct = x => (x * 100).toFixed(1) + '%';
const say = (el, msg, ok) => { el.className = 'say ' + (ok === undefined ? '' : ok ? 'ok' : 'no'); el.textContent = msg; };
// canvas that redraws at its real width
function plot(cv, ratio, draw) {
  const go = () => { const w = cv.clientWidth; if (!w) return; const d = Math.min(devicePixelRatio || 1, 2), H = Math.round(Math.max(w * ratio, 210)); cv.width = w * d; cv.height = H * d; cv.style.height = H + 'px'; const g = cv.getContext('2d'); g.scale(d, d); g.font = '500 14px "Familjen Grotesk",Arial'; draw(g, w, H); };
  let last = 0, due = false; new ResizeObserver(() => { if (cv.clientWidth !== last) { last = cv.clientWidth; go(); } }).observe(cv);
  charts.forEach(c => c.cv.isConnected || charts.delete(c)); charts.add({ cv, go });
  return () => { if (due) return; due = true; requestAnimationFrame(() => { due = false; if (cv.isConnected) go(); }); }; // many changes, one drawing per frame
}
const line = (g, pts, col, w = 2) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
// clickable suspicious passages; also used by the final case
function spotting(el, onEnd) {
  const all = [...el.querySelectorAll('[data-why]')], bad = all.filter(b => b.dataset.bad), out = el.querySelector('.say'); let found = 0, extra = 0;
  const finish = () => onEnd && onEnd(found, bad.length, extra);
  say(out, `0 of ${bad.length} problems found. Select anything that looks wrong.`);
  all.forEach(b => b.onclick = () => {
    if (b.dataset.twin) b = all.find(x => x.dataset.bad && x.dataset.pair) || b; // either copy of a duplicated image counts
    if (b.classList.contains('hit') || b.classList.contains('miss')) { out.textContent = b.dataset.why; return; }
    const ok = !!b.dataset.bad; b.classList.add(ok ? 'hit' : 'miss'); ok ? found++ : extra++;
    say(out, `${ok ? 'Problem found' : 'This one is fine'}. ${b.dataset.why} (${found} of ${bad.length})`, ok);
    if (found === bad.length) finish();
  });
  const rev = el.querySelector('.reveal');
  if (rev) rev.onclick = () => { bad.forEach(b => b.classList.add('hit')); say(out, `All ${bad.length} problems are marked. You found ${found} yourself. Select each one to read why.`); finish(); };
}
const sp = (t, why, bad) => `<button class="sp" ${bad ? 'data-bad="1"' : ''} data-why="${why.replace(/"/g, '&quot;')}">${t}</button>`;
// statistics used by the labs
const Stat = {
  grim(mean, dec, n, items = 1) { const N = n * items, u = 0.5 * 10 ** -dec + 1e-9, k = Math.round(mean * N); for (const j of [k - 1, k, k + 1]) if (Math.abs(j / N - mean) <= u) return true; return false; },
  tp(t, df) { // two-sided p by integrating the t density
    const lg = x => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, .1208650973866179e-2, -.5395239384953e-5]; let y = x, s = 1.000000000190015; const q = x + 5.5; for (const v of c) s += v / ++y; return -(q - (x + .5) * Math.log(q)) + Math.log(2.5066282746310005 * s / x); };
    const k = Math.exp(lg((df + 1) / 2) - lg(df / 2)) / Math.sqrt(df * Math.PI), f = x => k * (1 + x * x / df) ** (-(df + 1) / 2); t = Math.abs(t); const n = 2000, dx = t / n; let s = f(0) + f(t); for (let i = 1; i < n; i++) s += f(i * dx) * (i % 2 ? 4 : 2); return Math.max(0, 1 - 2 * s * dx / 3); },
  welch(a, b) { const m = v => v.reduce((x, y) => x + y) / v.length, V = v => { const u = m(v); return v.reduce((x, y) => x + (y - u) ** 2, 0) / (v.length - 1); }, p = V(a) / a.length, q = V(b) / b.length, t = (m(a) - m(b)) / Math.sqrt(p + q), df = (p + q) ** 2 / (p * p / (a.length - 1) + q * q / (b.length - 1)); return { t, df, p: Stat.tp(t, df) }; },
  issn(s) { const c = s.toUpperCase().replace(/[^0-9X]/g, ''); if (!/^\d{7}[\dX]$/.test(c)) return null; let t = 0; for (let i = 0; i < 7; i++) t += +c[i] * (8 - i); const k = (11 - t % 11) % 11; return { ok: c[7] === (k === 10 ? 'X' : String(k)), want: k === 10 ? 'X' : String(k) }; },
  f1: (p, r) => p + r ? 2 * p * r / (p + r) : 0
};

const LABS = {
ladder: { title: 'Lab: observation or accusation?', intro: 'Sort each sentence. Could a stranger with the paper in hand check it?',
  mount(el, done) {
    const S = [['The mean of 3.47 cannot come from 12 whole-number answers.', 0, 'Arithmetic anyone can repeat.'], ['The first author invented the survey.', 1, 'You cannot know this from the paper.'], ['Ethics approval is dated after the first patient was enrolled.', 0, 'Both dates are printed in the paper.'], ['They hid the other qubits because the results were bad.', 1, 'This guesses at a motive. You could ask how many devices were measured.'], ['Reference 14 was retracted two years before this paper was submitted.', 0, 'Two public dates settle it.'], ['This lab is a paper mill.', 1, 'This is a claim about people. Describe the pattern you see across the papers instead.']];
    let i = 0, right = 0; el.append(h('<div><p class="lead" id="ldq"></p><div class="row"><button id="ldo">Observation</button><button id="lda">Accusation</button><button id="ldn" class="go" hidden>Next sentence</button></div><p class="say" role="status"></p></div>'));
    const q = el.querySelector('#ldq'), o = el.querySelector('.say'), bs = [el.querySelector('#ldo'), el.querySelector('#lda')], n = el.querySelector('#ldn');
    const show = () => { q.textContent = `${i + 1} of ${S.length}: “${S[i][0]}”`; bs.forEach(b => b.hidden = false); n.hidden = true; say(o, ''); };
    bs.forEach((b, k) => b.onclick = () => { const ok = S[i][1] === k; right += ok; say(o, (ok ? 'Yes. ' : 'Not quite. ') + S[i][2], ok); bs.forEach(x => x.hidden = true); n.hidden = false; n.textContent = i + 1 < S.length ? 'Next sentence' : `You got ${right} of ${S.length}. Start again`; if (i + 1 === S.length) done(); });
    n.onclick = () => { if (++i === S.length) i = right = 0; show(); }; show();
  } },

images: { title: 'Lab: find the matching panels', intro: 'Each figure claims to show six different samples. Select the two panels that share an image. The angle or the crop may have changed.',
  mount(el, done) {
    const R = [['culture', 'Simple copy', 0, 'Type I. The same image appears twice, unchanged.'], ['tissue', 'Rotated and flipped', 1, 'Type II. One panel was flipped and turned by 180 degrees.'], ['blot', 'Protein bands', 2, 'Type II. The strip was mirrored, so the lane pattern runs backwards.'], ['same', 'A fair reuse?', 3, '']];
    let n = 0, picks = [], pair = [], over = false;
    el.append(h('<div><div class="row" id="imt"></div><div class="panels" id="imp"></div><p class="say" role="status"></p><div class="row"><button id="ims">Show the match</button><button id="imx" class="go" hidden>Next figure</button></div></div>'));
    const T = el.querySelector('#imt'), P = el.querySelector('#imp'), o = el.querySelector('.say'), S = el.querySelector('#ims'), X = el.querySelector('#imx');
    T.innerHTML = R.map((r, i) => `<button class="quiet" data-i="${i}">${r[1]}</button>`).join('');
    T.onclick = e => { const b = e.target.closest('button'); if (b) load(+b.dataset.i); };
    const paint = (src, tr) => { const c = Art.canvas(src.width, src.height), g = c.getContext('2d'); if (tr) { g.translate(tr > 0 && tr !== 2 ? 0 : c.width, c.height * (tr === 1 ? 1 : 0)); g.scale(tr === 1 ? 1 : -1, tr === 1 ? -1 : 1); } g.drawImage(src, 0, 0); return c; };
    function solve(ok) { over = true; pair.forEach(i => P.children[i].classList.add('hit')); say(o, R[n][3], ok); S.hidden = true; X.hidden = false; X.textContent = n + 1 < R.length ? 'Next figure' : 'Start again'; }
    function load(i) {
      n = i; picks = []; over = false; X.hidden = true; [...T.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); P.replaceChildren();
      const [kind] = R[i], seed = 40 + i * 97 + (Math.random() * 5 | 0) * 11;
      if (kind === 'same') {
        S.hidden = true; const c = Art.culture(300, 240, seed, 13), lab = ['Fig. 1a: untreated control, day 3', 'Fig. 4a: untreated control, day 3 (same dish as Fig. 1a)'];
        lab.forEach(t => { const b = h('<button disabled></button>').firstChild; b.style.minHeight = 'auto'; b.append(paint(c)); b.append(h(`<div style="padding:8px;font-size:15px;color:var(--ink)">${t}</div>`)); P.append(b); });
        P.append(h('<div class="ui"><p>Is this a problem?</p><button data-v="0">Yes, report it</button> <button data-v="1">No, this is fine</button></div>'));
        P.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const ok = b.dataset.v === '1'; say(o, ok ? 'Right. It is one control sample, and the caption says so. Reuse is only a problem when the labels disagree.' : 'Look at the captions. Both describe the same dish, and the reuse is stated openly. Reporting it would waste everyone’s time.', ok); X.hidden = false; X.textContent = 'Start again'; done(); });
        say(o, 'These two panels are identical. Read the captions.'); return;
      }
      S.hidden = false; const make = s => kind === 'culture' ? Art.culture(300, 240, s, 13) : kind === 'tissue' ? Art.tissue(300, 240, s, 1.15) : Art.blot(300, 240, s, 5);
      pair = [Math.random() * 3 | 0, 3 + (Math.random() * 3 | 0)]; const src = make(seed);
      for (let k = 0; k < 6; k++) {
        let c = k === pair[0] ? paint(src) : k === pair[1] ? src : make(seed + 13 * (k + 1));
        if (k === pair[1]) { const d = Art.canvas(300, 240), g = d.getContext('2d'); if (kind === 'tissue') { g.translate(300, 0); g.scale(-1, 1); g.translate(300, 240); g.rotate(Math.PI); } if (kind === 'blot') { g.translate(300, 0); g.scale(-1, 1); } g.drawImage(src, 0, 0); c = d; }
        const b = h(`<button aria-label="Panel ${'ABCDEF'[k]}" aria-pressed="false"><span>${'ABCDEF'[k]}</span></button>`).firstChild; b.prepend(c);
        b.onclick = () => { if (over) return; const at = picks.indexOf(k); at < 0 ? picks.push(k) : picks.splice(at, 1); if (picks.length > 2) picks.shift(); [...P.children].forEach((x, j) => x.setAttribute('aria-pressed', picks.includes(j))); if (picks.length === 2) { if (pair.every(z => picks.includes(z))) { solve(true); done(); } else say(o, `${picks.map(z => 'ABCDEF'[z]).join(' and ')} are different images. Choose a landmark and look for it at other angles.`, false); } };
        P.append(b);
      }
      say(o, 'Select two panels.');
    }
    S.onclick = () => solve(); X.onclick = () => load((n + 1) % R.length); load(0);
  } },

words: { title: 'Lab: mark the broken phrases', intro: 'This invented abstract contains seven problems. Some of the other underlined phrases are perfectly normal.',
  mount(el, done) {
    el.append(h(`<div class="paper"><h3>A smart strategy for early finding of bosom peril</h3><p>${sp('Bosom peril', 'A tortured form of “breast cancer”.', 1)} is a leading cause of death in women. We propose a ${sp('profound neural organization', 'A tortured form of “deep neural network”.', 1)} for ${sp('early detection', 'A normal medical term.')}. Our ${sp('man-made brainpower (AI)', 'A tortured form of “artificial intelligence”. The letters AI survived.', 1)} approach is compared with a ${sp('support vector machine', 'Unusual, but the real name of a common method.')} and an ${sp('arbitrary woodland', 'A tortured form of “random forest”.', 1)}. ${sp('Certainly! Here is a more formal version of your paragraph:', 'A chatbot reply that was pasted in by mistake.', 1)} The model reached high ${sp('sensitivity', 'A standard measure, also called recall.')} on a ${sp('quantum annealer', 'A real type of quantum hardware.')}, and we also report results for a ${sp('quantum bit snare', 'A tortured form of “qubit trap” or “ion trap”. No such device exists.', 1)}. ${sp('As of my last knowledge update', 'Chatbot language. A human author has no knowledge update.', 1)}, no better method exists.</p><p class="say" role="status"></p><button class="reveal quiet" style="color:#241338;border-color:#241338">Show all</button></div>`)); spotting(el, done);
  } },

grim: { title: 'Lab: GRIM calculator', intro: 'Enter a mean from any paper. The grid shows every possible ending for each sample size. White cells can never happen.',
  mount(el, done) {
    el.append(h(`<div class="two"><div><div class="fields"><label>Reported mean<input id="gm" inputmode="decimal" value="21.07"></label><label>People (N)<input id="gn" type="number" min="1" max="100000" value="20"></label><label>Items averaged<input id="gi" type="number" min="1" max="50" value="1"></label></div><p class="big" id="gv" style="margin:22px 0 8px"></p><p class="say" id="gs" role="status"></p><div class="row"><button class="quiet" data-g="21.05,20">21.05, N = 20</button><button class="quiet" data-g="3.47,12">3.47, N = 12</button><button class="quiet" data-g="5.33,3">5.33, N = 3</button></div></div><div><canvas id="gc" role="img" aria-label="Grid of possible two-decimal endings for sample sizes 1 to 100"></canvas><p class="ui" id="gh" style="font-size:15px;margin:8px 0 0">Across: endings .00 to .99. Down: N from 1 to 100.</p></div></div>`));
    const $ = i => el.querySelector(i), m = $('#gm'), n = $('#gn'), it = $('#gi'), val = () => m.value.trim().replace(',', '.');
    if (!LABS.grim.map) { const c = LABS.grim.map = Art.canvas(100, 100), q = c.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, 100, 100); q.fillStyle = '#b06a9a'; for (let N = 1; N <= 100; N++) for (let d = 0; d < 100; d++) if (Stat.grim(d / 100, 2, N)) q.fillRect(d, N - 1, 1, 1); }
    const draw = plot($('#gc'), .8, (g, w, H) => { const cw = w / 100, ch = H / 100, N = +n.value * +it.value, d = Math.round((+val() % 1) * 100); g.imageSmoothingEnabled = false; g.drawImage(LABS.grim.map, 0, 0, w, H); if (N >= 1 && N <= 100 && d >= 0) { g.strokeStyle = '#2a1245'; g.lineWidth = 2; g.strokeRect(0, (N - 1) * ch - 1, w, ch + 2); g.fillStyle = '#ffe100'; g.fillRect(d * cw - 5, (N - .5) * ch - 7, 14, 14); g.strokeRect(d * cw - 5, (N - .5) * ch - 7, 14, 14); } });
    const go = u => { const s = val(), dec = (s.split('.')[1] || '').length, M = /^-?\d+(\.\d*)?$/.test(s) ? +s : NaN, N = +n.value, I = +it.value; if (!isFinite(M) || !Number.isInteger(N) || N < 1 || !Number.isInteger(I) || I < 1) { $('#gv').textContent = ''; say($('#gs'), 'Enter a mean, such as 3.47, and whole numbers for people and items.'); return; } const ok = Stat.grim(M, dec, N, I), k = Math.floor(M * N * I + 1e-9), f = x => (x / (N * I)).toFixed(dec); $('#gv').textContent = ok ? 'Possible' : 'Impossible'; const total = N * I; say($('#gs'), ok ? (total >= 10 ** dec ? 'But this check has no power here: with this many answers, every ending is possible.' : `A total of ${Math.round(M * total)} across ${total} answers gives ${f(Math.round(M * total))}.`) : `The nearest totals are ${k} and ${k + 1}, which give ${f(k)} and ${f(k + 1)}. Neither rounds to ${m.value}.`, ok); draw(); if (u) done(); };
    [m, n, it].forEach(x => x.oninput = () => go(1)); el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { [m.value, n.value] = b.dataset.g.split(','); it.value = 1; go(1); }); go();
  } },

sdse: { title: 'Lab: same data, two error bars', intro: 'The people stay equally varied (SD 10.6 cm, from COSIG’s height example). Change how many you measure.',
  mount(el, done) {
    el.append(h('<div><label>People measured: <b id="sn">10</b><input type="range" id="sr" min="2" max="400" value="10"></label><p>Standard deviation: <b>10.6 cm</b></p><div class="meter"><i style="width:88%"></i></div><p>Standard error: <b id="se"></b></p><div class="meter b"><i id="sb"></i></div><p class="say">If a paper shows the short bar without saying “SE”, readers will think the people were nearly identical.</p></div>'));
    const r = el.querySelector('#sr'), go = () => { const s = 10.6 / Math.sqrt(r.value); el.querySelector('#sn').textContent = r.value; el.querySelector('#se').textContent = s.toFixed(1) + ' cm'; el.querySelector('#sb').style.width = s / 12 * 100 + '%'; }; r.oninput = () => { go(); done(); }; go();
  } },

tests: { title: 'Lab: a thousand tests on nothing', intro: 'Each dot is one gene. Choose how many really change, then choose a correction. Pink dots are false discoveries.',
  mount(el, done) {
    el.append(h('<div class="two"><canvas id="tc" role="img" aria-label="One thousand test results"></canvas><div><label>Genes that really change: <b id="tn">0</b><input type="range" id="tr" min="0" max="100" value="0"></label><div class="row" id="tm"><button data-m="none">No correction</button><button data-m="bh">Benjamini–Hochberg</button><button data-m="bonf">Bonferroni</button></div><p><span class="big" id="tf"></span> false discoveries</p><p><span class="big" id="tt"></span> <span id="tl"></span></p><button id="tg" class="quiet">New random data</button></div></div>'));
    const $ = i => el.querySelector(i); let mode = 'none', seed = 7, D = [], sig = [];
    const Q = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989423 * Math.exp(-z * z / 2); return Math.min(1, 2 * d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))))); };
    const calc = () => { const r = Art.rng(seed), k = +$('#tr').value; D = Array.from({ length: 1000 }, (_, i) => { const z = Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(6.283185 * r()), real = i % 10 === 3 && (i - 3) / 10 < k; return { p: Q(z + (real ? 4 : 0)), real }; }); let cut = mode === 'none' ? .05 : mode === 'bonf' ? .05 / 1000 : 0; if (mode === 'bh') D.map(d => d.p).sort((x, y) => x - y).forEach((p, i) => { if (p <= .05 * (i + 1) / 1000) cut = p; }); sig = D.map(d => d.p <= cut && d.p <= .05); const f = D.filter((d, i) => sig[i] && !d.real).length, t = D.filter((d, i) => sig[i] && d.real).length; $('#tn').textContent = k; $('#tf').textContent = f; $('#tt').textContent = t; $('#tl').textContent = `of ${k} real changes found`; el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode)); draw(); };
    const draw = plot($('#tc'), .64, (g, w, H) => { const c = 40, s = w / c, v = H / 25, on = css('--good'), dim = css('--line'); D.forEach((d, i) => { g.fillStyle = sig[i] ? (d.real ? on : '#e0367c') : dim; g.beginPath(); g.arc((i % c + .5) * s, ((i / c | 0) + .5) * v, Math.min(s, v) * (sig[i] ? .44 : .2), 0, 7); g.fill(); }); });
    $('#tr').oninput = () => { calc(); done(); }; $('#tm').onclick = e => { const b = e.target.closest('button'); if (b) { mode = b.dataset.m; calc(); done(); } }; $('#tg').onclick = () => { seed++; calc(); done(); }; calc();
  } },

pseudo: { title: 'Lab: make nothing significant', intro: 'COSIG’s example: three people in group A (66, 72, 44 kg) and three in group B (69, 48, 80 kg). Now weigh each person again and again, and wrongly count every reading as a new person.',
  mount(el, done) {
    el.append(h('<div class="two"><div><label>Readings per person: <b id="pn">1</b><input type="range" id="pr" min="1" max="60" value="1"></label><p class="say" role="status"></p></div><div><p style="margin:0">p value</p><p class="big" id="pp"></p><p id="pd"></p></div></div>'));
    const A = [66, 72, 44], B = [69, 48, 80], r = el.querySelector('#pr'), rep = (v, k) => v.flatMap(x => Array(k).fill(x));
    const go = () => { const k = +r.value, w = Stat.welch(rep(A, k), rep(B, k)); el.querySelector('#pn').textContent = k; el.querySelector('#pp').textContent = w.p < .0001 ? '< 0.0001' : w.p.toFixed(4); el.querySelector('#pd').textContent = `t = ${w.t.toFixed(2)}, degrees of freedom = ${w.df.toFixed(1)}`; say(el.querySelector('.say'), w.p < .05 ? 'It is now “significant”, although there are still only six people. The high degrees of freedom are the clue.' : 'Not significant, as it should be with six people.', w.p >= .05); };
    r.oninput = () => { go(); done(); }; go();
  } },

chain: { title: 'Lab: replay the calculation order', intro: 'This invented experiment compares two groups. Replay the order in which the formulas were calculated, then select the two rows that were moved.',
  mount(el, done) {
    const rows = [['P01', 'Control', 4], ['P02', 'Control', 5], ['P11', 'Control', 1], ['P03', 'Control', 4], ['P04', 'Control', 5], ['P05', 'Control', 4], ['P07', 'Treated', 5], ['P08', 'Treated', 6], ['P06', 'Treated', 12], ['P09', 'Treated', 5], ['P10', 'Treated', 6], ['P12', 'Treated', 5]], order = [0, 1, 3, 4, 5, 8, 6, 7, 9, 10, 2, 11], moved = [2, 8]; let hit = 0;
    el.append(h(`<div class="two"><div class="scroll"><table class="sheet"><thead><tr><th>Row</th><th>ID</th><th>Group</th><th>Score</th><th></th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${i + 2}</td><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td><button data-r="${i}" aria-label="Row ${i + 2} was moved">Moved</button></td></tr>`).join('')}</tbody></table></div><div><button class="go" id="cp">Replay order</button><p class="ui" style="margin-top:16px">Order of calculation, first to last:</p><p class="lead ui" id="co" aria-live="polite">…</p><p class="say" role="status"></p><p id="cm"></p></div></div>`));
    const T = [...el.querySelectorAll('tbody tr')], o = el.querySelector('.say'); let timer;
    const mean = (g, sk) => { const v = rows.filter((r, i) => r[1] === g && !(sk && moved.includes(i))).map(r => r[2]); return (v.reduce((a, b) => a + b) / v.length).toFixed(1); };
    el.querySelector('#cp').onclick = () => { clearInterval(timer); let i = 0; const c = el.querySelector('#co'); c.textContent = ''; T.forEach(t => t.classList.remove('now')); const step = () => { T.forEach(t => t.classList.remove('now')); if (i === order.length) { clearInterval(timer); return; } T[order[i]].classList.add('now'); c.textContent += (i ? ', ' : '') + 'D' + (order[i] + 2); i++; }; if (calm) { while (i < order.length) step(); } else { step(); timer = setInterval(() => el.isConnected ? step() : clearInterval(timer), 520); } };
    el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const i = +b.dataset.r; if (T[i].classList.contains('hit')) return; if (moved.includes(i)) { T[i].classList.add('hit'); hit++; say(o, i === 2 ? `Row 4 (P11) was calculated between P10 and P12, inside the treated group. (${hit} of 2)` : `Row 10 (P06) was calculated right after P05, next to the control group. (${hit} of 2)`, true); if (hit === 2) { el.querySelector('#cm').innerHTML = `<b>Now weigh it.</b> With the two rows, the means are ${mean('Control')} and ${mean('Treated')}. Without them, they are ${mean('Control', 1)} and ${mean('Treated', 1)}. Most of the effect depends on the moved rows, so it is worth a question to the authors.`; done(); } } else say(o, `Row ${i + 2} was calculated in its natural place.`, false); });
  } },

vline: { title: 'Lab: the vertical line test', intro: 'Drag the line across each curve. Then decide whether the curve could be a real measurement.',
  mount(el, done) {
    const C = [['Absorption spectrum', t => [t, .25 + .5 * Math.exp(-(((t - .35) / .1) ** 2)) + .35 * Math.exp(-(((t - .72) / .07) ** 2))], 1, 'One value everywhere. It passes, as a spectrum should.'], ['Infrared spectrum', t => [t + .1 * Math.sin(t * 34), .55 + .28 * Math.sin(t * 17) * (1 - t * .4)], 0, 'The curve doubles back, so one wavelength has several values. No spectrometer can record that.'], ['Cyclic voltammogram', t => { const u = t * 6.2832; return [.5 - .4 * Math.cos(u), .5 + .26 * Math.sin(u) + .15 * Math.exp(-(((t - .3) / .06) ** 2)) - .15 * Math.exp(-(((t - .8) / .06) ** 2))]; }, 1, 'It fails the line test, but that is correct here. Voltage goes up and comes back, so there are two values.']]; let n = 0; const seen = new Set();
    el.append(h(`<div><div class="row" id="vt">${C.map((c, i) => `<button class="quiet" data-i="${i}">${c[0]}</button>`).join('')}</div><canvas id="vc" role="img" aria-label="Curve with a movable vertical line"></canvas><label>Line position<input type="range" id="vr" min="3" max="97" value="20"></label><p class="ui" id="vh" aria-live="polite"></p><div class="row"><button data-a="1">Could be real</button><button data-a="0">Cannot be real</button></div><p class="say" role="status"></p></div>`));
    const r = el.querySelector('#vr'), pts = i => Array.from({ length: 500 }, (_, k) => C[i][1](k / 499));
    const cross = () => { const P = pts(n), x = r.value / 100, H = []; for (let k = 1; k < P.length; k++) if ((P[k - 1][0] - x) * (P[k][0] - x) <= 0 && P[k][0] !== P[k - 1][0]) H.push(P[k][1]); return H.filter((y, i) => i === 0 || Math.abs(y - H[i - 1]) > .004); };
    const draw = plot(el.querySelector('#vc'), .4, (g, w, H) => { const ink = css('--ink'); line(g, pts(n).map(p => [p[0] * w, (1 - p[1]) * H]), ink, 3); const x = r.value / 100 * w; line(g, [[x, 0], [x, H]], '#e0367c', 2); cross().forEach(y => { g.fillStyle = '#ffe100'; g.strokeStyle = '#2a1245'; g.lineWidth = 2; g.beginPath(); g.arc(x, (1 - y) * H, 8, 0, 7); g.fill(); g.stroke(); }); });
    const go = () => { draw(); const k = cross().length; el.querySelector('#vh').textContent = `The line meets the curve ${k} time${k === 1 ? '' : 's'}.`; }, load = i => { n = i; el.querySelectorAll('#vt button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); say(el.querySelector('.say'), ''); go(); };
    el.querySelector('#vt').onclick = e => { const b = e.target.closest('button'); if (b) load(+b.dataset.i); }; r.oninput = go; el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const ok = +b.dataset.a === C[n][2]; say(el.querySelector('.say'), (ok ? 'Right. ' : 'Look again. ') + C[n][3], ok); seen.add(n); if (seen.size === 3) done(); }); load(0);
  } },

noise: { title: 'Lab: do these scans share their noise?', intro: 'Two “different samples” were scanned by X-ray diffraction. Slide one curve onto the other and look at the small fuzz.',
  mount(el, done) {
    const S = [[Art.xrd(3, 11), Art.xrd(3, 12), 0], [Art.xrd(8, 21), Art.xrd(8, 21), 1]]; let n = 0;
    el.append(h('<div><div class="row" id="nt"><button class="quiet" data-i="0">Pair 1</button><button class="quiet" data-i="1">Pair 2</button></div><canvas id="nc" role="img" aria-label="Two diffraction patterns"></canvas><label>Move the pink scan down<input type="range" id="nr" min="0" max="100" value="0"></label><div class="row"><button data-a="0">Two real scans</button><button data-a="1">The same data twice</button></div><p class="say" role="status"></p></div>'));
    const r = el.querySelector('#nr'), draw = plot(el.querySelector('#nc'), .42, (g, w, H) => { const f = (d, o) => d.slice(0, 260).map((y, i) => [i / 259 * w, H - 12 - y * H * .56 - o]), up = (1 - r.value / 100) * H * .3; line(g, f(S[n][0], 0), css('--ink'), 2.4); line(g, f(S[n][1], up), '#e0367c', 1.4); }), load = i => { n = i; r.value = 0; el.querySelectorAll('#nt button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); say(el.querySelector('.say'), ''); draw(); };
    el.querySelector('#nt').onclick = e => { const b = e.target.closest('button'); if (b) load(+b.dataset.i); }; r.oninput = draw; el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const ok = +b.dataset.a === S[n][2]; r.value = 100; draw(); say(el.querySelector('.say'), (ok ? 'Right. ' : 'Not this time. ') + (S[n][2] ? 'Every small wiggle matches. Real detector noise never repeats.' : 'The peaks agree but the fuzz does not, so these are two separate scans.'), ok); done(); }); load(0);
  } },

leak: { title: 'Lab: leak the test set', intro: 'The labels here are coin flips, so nothing can be learned and an honest score is about 50%. Now let copies of test patients slip into the training data. This runs a real nearest-neighbour model in your browser.',
  mount(el, done) {
    el.append(h('<div class="two"><canvas id="lc" role="img" aria-label="Test points coloured by whether the model was right"></canvas><div><label>Test patients also in training: <b id="lp">0%</b><input type="range" id="lr" min="0" max="100" value="0"></label><p style="margin:12px 0 0">Reported accuracy</p><p class="big" id="la"></p><p>Accuracy on new patients</p><p class="big" id="lh"></p><p class="say" role="status"></p></div></div>'));
    const r = Art.rng(77), mk = n => Array.from({ length: n }, () => ({ x: r(), y: r(), c: r() < .5 ? 0 : 1 })), tr = mk(200), te = mk(200), nw = mk(400), s = el.querySelector('#lr'); let R = [];
    const run = (T, X) => X.map(p => { let b = 9, c = 0; for (const q of T) { const d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2; if (d < b) { b = d; c = q.c; } } return c === p.c; }), acc = v => v.filter(Boolean).length / v.length;
    const draw = plot(el.querySelector('#lc'), .7, (g, w, H) => { const ok = css('--good'), k = Math.round(s.value * 2); te.forEach((p, i) => { const x = 10 + p.x * (w - 20), y = 10 + p.y * (H - 20); g.fillStyle = R[i] ? ok : '#e0367c'; g.beginPath(); if (p.c) g.rect(x - 5, y - 5, 10, 10); else g.arc(x, y, 5.5, 0, 7); g.fill(); if (i < k) { g.strokeStyle = '#e0a800'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 10, 0, 7); g.stroke(); } }); });
    const go = () => { const T = tr.concat(te.slice(0, Math.round(s.value * 2))); R = run(T, te); const x = acc(R), y = acc(run(T, nw)); el.querySelector('#lp').textContent = s.value + '%'; el.querySelector('#la').textContent = pct(x); el.querySelector('#lh').textContent = pct(y); say(el.querySelector('.say'), s.value > 50 ? 'This score could be published. The model still knows nothing about new patients.' : 'Ringed points were seen during training. Green means the model got it right.'); draw(); };
    s.oninput = () => { go(); done(); }; go();
  } },

metrics: { title: 'Lab: recalculate the results table', intro: 'Type the four counts from a paper’s confusion matrix, then the scores it reports. The starting numbers are invented.',
  mount(el, done) {
    const F = [['tp', 'True positives', 45], ['fp', 'False positives', 15], ['fn', 'False negatives', 5], ['tn', 'True negatives', 135]], M = [['Accuracy', .9], ['Precision', .75], ['Recall', .9], ['F1', .92]];
    el.append(h(`<div><div class="fields">${F.map(f => `<label>${f[1]}<input type="number" min="0" id="m${f[0]}" value="${f[2]}"></label>`).join('')}</div><div class="scroll" style="margin-top:18px"><table><thead><tr><th>Score</th><th>Recalculated</th><th>Paper says</th><th>Check</th></tr></thead><tbody>${M.map((m, i) => `<tr><td>${m[0]}</td><td id="mc${i}"></td><td><input id="mr${i}" inputmode="decimal" value="${m[1].toFixed(2)}" aria-label="Reported ${m[0]}" style="max-width:110px"></td><td id="mk${i}"></td></tr>`).join('')}</tbody></table></div><p class="say" role="status"></p></div>`));
    const v = i => Math.max(0, +el.querySelector('#m' + i).value || 0), go = u => { const tp = v('tp'), fp = v('fp'), fn = v('fn'), tn = v('tn'), n = tp + fp + fn + tn, p = tp / (tp + fp), r = tp / (tp + fn), X = [(tp + tn) / n, p, r, 2 * tp / (2 * tp + fp + fn)]; let bad = 0, blank = 0; X.forEach((x, i) => { const s = el.querySelector('#mr' + i).value.trim().replace(',', '.'), has = s !== '' && isFinite(s), d = (s.split('.')[1] || '').length, ok = has && Math.abs(x - s) <= .5 * 10 ** -d + 1e-9; has ? bad += !ok : blank++; el.querySelector('#mc' + i).textContent = isFinite(x) ? x.toFixed(3) : 'undefined'; const k = el.querySelector('#mk' + i); k.textContent = !has ? 'Enter a score' : ok ? 'Matches' : 'Does not match'; k.className = !has ? '' : ok ? 'ok' : 'no'; }); say(el.querySelector('.say'), bad ? `${bad} reported score${bad > 1 ? 's do' : ' does'} not follow from the counts. Remember that F1 must lie between precision and recall.` : blank ? 'Enter the scores that the paper reports.' : 'Every score follows from the counts.', bad ? false : blank ? undefined : true); if (u) done(); };
    el.querySelectorAll('input').forEach(i => i.oninput = () => go(1)); go();
  } },

crop: { title: 'Lab: widen the window', intro: 'A simulated device. The paper’s figure shows a flat plateau at exactly 2e²/h, the value predicted for a Majorana state. You have the full dataset.',
  mount(el, done) {
    const G = x => .2 + .8 / (1 + Math.exp(-(x - .36) * 40)) + .34 * Math.exp(-(((x - .72) / .07) ** 2)) - .3 / (1 + Math.exp(-(x - .86) * 45)) + .008 * Math.sin(x * 190) + .006 * Math.sin(x * 71);
    el.append(h('<div class="two"><div><canvas id="qc" role="img" aria-label="Conductance against gate voltage"></canvas></div><div><label>Voltage range shown: <b id="qw"></b><input type="range" id="qr" min="8" max="100" value="8"></label><label>Calibration correction: <b id="qk"></b><input type="range" id="qa" min="0" max="12" value="0"></label><p class="say" role="status"></p></div></div>'));
    const r = el.querySelector('#qr'), k = el.querySelector('#qa'), draw = plot(el.querySelector('#qc'), .66, (g, w, H) => { const ink = css('--ink'), z = r.value / 100, c = .53, L = Math.max(0, Math.min(1 - z, c - z / 2)), m = 40, Y = y => H - 30 - y / 1.55 * (H - 44), P = []; for (let i = 0; i <= 400; i++) { const x = L + z * i / 400; P.push([m + (w - m - 4) * i / 400, Y(G(x) * (1 + k.value / 100))]); } g.setLineDash([7, 6]); line(g, [[m, Y(1)], [w, Y(1)]], '#e0367c', 2); g.setLineDash([]); g.fillStyle = ink; g.fillText('2e²/h', 0, Y(1) + 5); g.fillText('0', 22, Y(0) + 5); g.fillText('Gate voltage', w / 2 - 36, H - 6); const s = (v => m + (w - m) * (v - L) / z); if (z > .12) { g.fillStyle = 'rgba(255,225,0,.35)'; g.fillRect(s(.49), 0, s(.57) - s(.49), H - 30); } line(g, P, ink, 3); });
    const go = () => { el.querySelector('#qw').textContent = r.value + '% of the data'; el.querySelector('#qk').textContent = '+' + k.value + '%'; say(el.querySelector('.say'), +k.value >= 4 ? 'A small calibration change moves the plateau away from the predicted value. In the real 2018 case, recalibration moved it above 2e²/h.' : r.value < 30 ? 'It looks perfect. What is outside the frame?' : r.value < 75 ? 'The yellow strip was the published view. The curve keeps climbing beyond it.' : 'The curve passes through the special value on its way up and down. Ordinary effects can do that too.'); draw(); };
    [r, k].forEach(x => x.oninput = () => { go(); done(); }); go();
  } },

bloch: { title: 'Lab: can this qubit exist?', intro: 'Enter the measured averages of X, Y and Z for one qubit, its two lifetimes, and a raw probability with its number of shots.',
  mount(el, done) {
    const F = [['bx', '⟨X⟩', .7], ['by', '⟨Y⟩', .2], ['bz', '⟨Z⟩', .8], ['b1', 'T1 (µs)', 40], ['b2', 'T2 (µs)', 62], ['bp', 'Raw probability', '0.4873'], ['bs', 'Shots', 1000]];
    el.append(h(`<div class="two"><canvas id="bc" role="img" aria-label="Bloch sphere with the state vector"></canvas><div><div class="fields">${F.map(f => `<label>${f[1]}<input id="${f[0]}" inputmode="decimal" value="${f[2]}"></label>`).join('')}</div><p class="say" id="o1" role="status"></p><p class="say" id="o2"></p><p class="say" id="o3"></p></div></div>`));
    const raw = i => el.querySelector('#' + i).value.trim().replace(',', '.'), num = i => raw(i) === '' ? NaN : +raw(i), v = i => num(i) || 0;
    const draw = plot(el.querySelector('#bc'), .78, (g, w, H) => { const ink = css('--ink'), R = Math.min(w, H) * .33, cx = w / 2, cy = H / 2, pr = (x, y, z) => [cx + (y * .94 - x * .42) * R, cy - (z - x * .3 - y * .1) * R], el = (f) => Array.from({ length: 73 }, (_, i) => f(i / 72 * 6.2832)); g.fillStyle = css('--pink'); g.beginPath(); g.arc(cx, cy, R * 1.03, 0, 7); g.fill(); line(g, el(t => [cx + Math.cos(t) * R * 1.03, cy + Math.sin(t) * R * 1.03]), ink, 2); line(g, el(t => pr(Math.cos(t), Math.sin(t), 0)), css('--soft'), 1); line(g, el(t => pr(Math.cos(t), 0, Math.sin(t))), css('--line'), 1); [['X', 1.25, 0, 0], ['Y', 0, 1.2, 0], ['Z', 0, 0, 1.2]].forEach(a => { const p = pr(a[1], a[2], a[3]); line(g, [[cx, cy], p], css('--soft'), 1); g.fillStyle = ink; g.fillText(a[0], p[0] + 4, p[1] + 4); }); const c = x => Math.max(-1.4, Math.min(1.4, x)), p = pr(c(v('bx')), c(v('by')), c(v('bz'))), bad = Math.hypot(v('bx'), v('by'), v('bz')) > 1; line(g, [[cx, cy], p], bad ? '#e0367c' : css('--good'), 5); g.fillStyle = bad ? '#e0367c' : css('--good'); g.beginPath(); g.arc(p[0], p[1], 9, 0, 7); g.fill(); });
    const go = u => { const L = Math.hypot(v('bx'), v('by'), v('bz')), a = v('b1'), b = v('b2'), s = raw('bp'), n = num('bs'), d = (s.split('.')[1] || '').length, p = num('bp'), good = p >= 0 && p <= 1 && Number.isInteger(n) && n > 0, q = good && Stat.grim(p, d, n), e = Math.sqrt(p * (1 - p) / n); const xyz = ['bx', 'by', 'bz'].every(i => isFinite(num(i))), tt = num('b1') > 0 && num('b2') > 0; say(el.querySelector('#o1'), !xyz ? 'Enter three averages from −1 to 1.' : `Vector length ${L.toFixed(2)}: ` + (L > 1 ? 'outside the sphere. No qubit state has these averages, unless noise explains the excess.' : 'inside the sphere, so the state is allowed.'), xyz ? L <= 1 : undefined); say(el.querySelector('#o2'), !tt ? 'Enter T1 and T2 as numbers above 0.' : `T2 is ${b} µs and the limit is ${2 * a} µs: ` + (b > 2 * a ? 'not allowed.' : 'allowed.'), tt ? b <= 2 * a : undefined); say(el.querySelector('#o3'), good ? `${s} from ${n} shots: ` + (q ? `possible, with a standard error of about ±${e.toFixed(3)}.` : `impossible as a raw count. Perhaps it was corrected. The standard error is about ±${e.toFixed(3)}.`) : 'Enter a probability from 0 to 1 and a whole number of shots.', good ? q : undefined); draw(); if (u) done(); };
    el.querySelectorAll('input').forEach(i => i.oninput = () => go(1)); go();
  } },

venue: { title: 'Lab: read the invitation', intro: 'An invented email asks you to submit a paper. Mark the five warning signs.',
  mount(el, done) {
    el.append(h(`<div class="paper"><h3>Call for papers: World Congress of Quantum, AI, Dentistry and Law</h3><p>${sp('Greetings, eminent professor!', 'A little silly, but flattery alone proves nothing.')} Submit your paper on ${sp('any topic', 'A venue covering unrelated fields cannot find suitable reviewers.', 1)}. We promise ${sp('acceptance within 72 hours', 'Review takes weeks or months, and its result cannot be promised.', 1)}. All papers undergo ${sp('double-blind peer review', 'A normal practice.')}. Your text must score ${sp('below 15% in Turnitin', 'A fixed limit tells authors how much disguise they need. Similarity needs human judgment.', 1)}. ${sp('Scopus! Impact Factor 9.8! Indexed everywhere!', 'Heavy use of metrics is a warning, and a new conference cannot have an impact factor.', 1)} The congress will be held ${sp('online and in person', 'Common and harmless.')} at ${sp('a private flat above a bakery in Vienna', 'The venue cannot hold an international congress. Look addresses up on a map.', 1)}. ${sp('A publication fee applies', 'Many honest open-access journals charge fees. A fee alone is not a sign.')}.</p><p class="say" role="status"></p><button class="reveal quiet" style="color:#241338;border-color:#241338">Show all</button></div>`)); spotting(el, done);
  } },

growth: { title: 'Lab: two speeds of growth', intro: 'Start both at 100 papers a year. Suspected paper-mill output doubles every 1.5 years, and all of science doubles every 15.',
  mount(el, done) {
    el.append(h('<div><label>Years later: <b id="wy"></b><input type="range" id="wr" min="0" max="12" step="0.5" value="6"></label><p>Suspected mill papers: <b id="wa"></b></p><div class="meter b"><i id="wb"></i></div><p>All papers: <b id="wc"></b></p><div class="meter"><i id="wd"></i></div><p class="say">This shows the rates only. Real mill output starts from a much smaller number than all of science.</p></div>'));
    const r = el.querySelector('#wr'), go = () => { const a = 100 * 2 ** (r.value / 1.5), b = 100 * 2 ** (r.value / 15), $ = (i, t) => el.querySelector(i).textContent = t; $('#wy', r.value); $('#wa', Math.round(a).toLocaleString('en')); $('#wc', Math.round(b).toLocaleString('en')); const m = Math.max(a, 1600); el.querySelector('#wb').style.width = a / m * 100 + '%'; el.querySelector('#wd').style.width = b / m * 100 + '%'; }; r.oninput = () => { go(); done(); }; go();
  } },

issn: { title: 'Lab: check an ISSN', intro: 'The last digit of every journal number is calculated from the first seven. Invented numbers usually fail.',
  mount(el, done) {
    el.append(h('<div><label style="max-width:260px">ISSN<input id="is" value="0028-0836" maxlength="9"></label><div class="row"><button class="quiet" data-s="0028-0836">0028-0836 (Nature)</button><button class="quiet" data-s="2345-6780">2345-6780</button></div><p class="say" role="status"></p></div>'));
    const i = el.querySelector('#is'), go = u => { const r = Stat.issn(i.value); say(el.querySelector('.say'), !r ? 'Enter eight characters, such as 0028-0836.' : r.ok ? 'The check digit is correct. Now confirm in the ISSN Portal that it belongs to this journal.' : `The check digit should be ${r.want}. This number cannot be a real ISSN.`, r ? r.ok : undefined); if (u) done(); };
    i.oninput = () => go(1); el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { i.value = b.dataset.s; go(1); }); go();
  } },

comment: { title: 'Lab: build a comment', intro: 'Choose one sentence for each part. The preview shows how your comment would read.',
  mount(el, done) {
    const P = [['Where', ['The images in this paper are strange.', 'In Figure 3, panels B and E appear to overlap.', 'Everything about Figure 3 is fake.'], 1, 'Name the figure and the panels.'], ['Evidence', ['Trust me, I have seen many of these.', 'The cluster of cells in the yellow box appears in both, rotated by 180 degrees. A marked-up image is attached.', 'Software flagged it.'], 1, 'Show what matches, so that nobody has to trust you.'], ['Why it matters', ['The panels are described as untreated and treated cells.', 'This is typical of this group.', 'The journal should be ashamed.'], 0, 'State the conflict with the caption, not a view of the people.'], ['Request', ['Retract this now.', 'Explain yourselves.', 'Could the authors check this and share the original images?'], 2, 'Ask for something the authors can do.']], pick = [null, null, null, null];
    el.append(h(`<div class="two"><div>${P.map((p, i) => `<label style="margin-bottom:16px">${p[0]}<select id="cs${i}"><option value="">Choose a sentence</option>${p[1].map((t, k) => `<option value="${k}">${t}</option>`).join('')}</select></label>`).join('')}</div><div class="paper"><h3>Your comment</h3><p id="cv">Your sentences will appear here.</p><p class="say" role="status"></p></div></div>`));
    P.forEach((p, i) => el.querySelector('#cs' + i).onchange = e => { pick[i] = e.target.value === '' ? null : +e.target.value; el.querySelector('#cv').textContent = pick.map((k, j) => k === null ? '' : P[j][1][k]).filter(Boolean).join(' ') || 'Your sentences will appear here.'; const wrong = pick.findIndex((k, j) => k !== null && k !== P[j][2]), o = el.querySelector('.say'); if (wrong >= 0) say(o, `${P[wrong][0]}: ${P[wrong][3]}`, false); else if (pick.every(k => k !== null)) { say(o, 'Ready to post. It is specific, checkable, neutral and answerable.', true); done(); } else say(o, 'Good so far.', true); });
    el.querySelector('.say').style.color = '#6b2a86';
  } }
};
