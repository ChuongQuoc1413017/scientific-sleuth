// A figure for every worked investigation. Stage 1 belongs to step 1, stage 2 to step 2, and so on: every step has exactly one stage.
// The reader can play the steps, go back and forth, or select a step in the list. tests/ checks that list and figure always agree.
// FIG[id] = { alt, h: height, s: [one svg string per step] }. The drawing is 360 wide.
const _t = (x, y, s, c = 'i', z = 15, a = 'start') => `<text x="${x}" y="${y}" class="f-${c}" font-size="${z}" text-anchor="${a}">${s}</text>`;
const _b = (y, label, v, max, c, show) => `${_t(0, y + 20, label, 's')}<rect x="112" y="${y}" width="176" height="28" rx="3" class="f-bg"/><rect x="112" y="${y}" width="${Math.max(3, 176 * v / max).toFixed(1)}" height="28" rx="3" class="f-${c} grow"/>${_t(296, y + 20, show, 'i', 16)}`;
const _l = (d, c, w = 3) => `<path d="${d}" class="f-line l-${c}" stroke-width="${w}" pathLength="1"/>`;
const _tag = (x, y, w, s, c, z = 15) => `<g class="pop"><rect x="${x}" y="${y}" width="${w}" height="34" rx="4" class="f-${c}"/>${_t(x + w / 2, y + 22, s, 'd', z, 'middle')}</g>`;
const _dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" class="f-${c} pop"/>`;
const _nl = (y, marks, target, ok, label) => { const X = v => 24 + (v - 3.2) / .12 * 312; return _t(0, y - 46, label, 's', 14) + _l(`M10 ${y}H350`, 'i', 2) + marks.map(m => _dot(X(m), y, 7, 't') + _t(X(m), y + 25, m.toFixed(2), 'i', 13, 'middle')).join('') + `<g class="pop"><path d="M${X(target) - 26} ${y - 38}h52v22h-20l-6 7-6-7h-20z" class="f-${ok ? 't' : 'y'}"/>${_t(X(target), y - 22, target.toFixed(2), 'd', 14, 'middle')}</g>`; };
const _curve = f => 'M' + Array.from({ length: 61 }, (_, i) => `${(44 + i / 60 * 300).toFixed(1)} ${(232 - 196 * f(i / 60 * 200)).toFixed(1)}`).join('L');
const _chips = (y, a, c) => a.map((s, i) => `<rect x="${4 + i * 70}" y="${y}" width="62" height="36" rx="4" class="f-${c}"/>${_t(35 + i * 70, y + 24, s, c === 'bg' ? 'i' : 'd', 16, 'middle')}`).join('');
const _arr = (x, y, X) => _l(`M${x} ${y}H${X}m-8-7l8 7-8 7`, 's', 2);
const _row = (y, a, b, c) => _t(0, y, a, 's') + _t(120, y, b, 'i', 16) + _arr(172, y - 5, 200) + _t(212, y, c, 'i', 16);
const FIG = {
  m1: { h: 344, alt: 'Forty-eight dots for the qubits on the chip, and twelve more that the caption of Figure 3 adds.', s: [
    Array.from({ length: 48 }, (_, i) => `<circle cx="${22 + i % 12 * 28}" cy="${18 + (i / 12 | 0) * 28}" r="9" class="f-t"/>`).join('') + _t(12, 144, 'Methods: one chip, 48 qubits') + _t(12, 168, 'Figure 3: 5 regions, 12 qubits each'),
    Array.from({ length: 12 }, (_, i) => `<circle cx="${22 + i * 28}" cy="196" r="9" class="f-r pop"/>`).join('') + _t(12, 232, '5 × 12 = 60, so 12 are unexplained', 'i', 16),
    _tag(12, 250, 336, 'Fair reason: do some regions overlap?', 'bg2'), _tag(12, 298, 336, 'Ask: how were the regions chosen?', 'y')] },
  m12: { h: 300, alt: 'Errors on three benchmarks. A falls by 40 percent, B rises by 2 percent, C falls by 2.8 percent. The average falls by 18 percent.', s: [
    _t(0, 18, 'Error, old method and new method', 's', 14) + _row(56, 'Benchmark A', '10.0%', '6.0%') + _row(98, 'Benchmark B', '5.0%', '5.1%') + _row(140, 'Benchmark C', '7.2%', '7.0%'),
    _tag(282, 34, 74, '−40%', 'y', 16), _tag(282, 76, 74, '+2%', 'r', 16) + _tag(282, 118, 74, '−2.8%', 't', 16) + _l('M0 166H356', 's', 1) + _row(196, 'Average', '7.4%', '6.0%') + _tag(282, 174, 74, '−18%', 't', 16),
    _tag(0, 236, 356, 'True claim: 40% on one of three benchmarks', 'y', 14)] },
  m3: { h: 316, alt: 'Three broken phrases are marked, then translated back. The sentence is rebuilt and searched for.', s: [
    ['man-made brainpower', 'vitality utilization', 'irregular timberland'].map((x, i) => _tag(0, 6 + i * 50, 164, x, 'y', 14)).join(''),
    ['artificial intelligence', 'energy use'].map((x, i) => _arr(168, 23 + i * 50, 188) + _tag(194, 6 + i * 50, 164, x, 't', 14)).join(''), _arr(168, 123, 188) + _tag(194, 106, 164, 'random forest', 't', 14),
    `<rect x="0" y="162" width="358" height="66" rx="4" class="f-bg"/>` + _t(14, 189, 'The energy use of the AI system was') + _t(14, 212, 'compared with a random forest.'),
    _l('M179 234v16m-7-8l7 8 7-8', 's', 2) + `<rect x="1" y="258" width="356" height="44" rx="22" class="f-out"/><circle cx="26" cy="278" r="8" class="f-out"/>` + _l('M32 284l7 7', 'i', 3) + _t(50, 285, 'Search for this sentence')] },
  m4: { h: 372, alt: 'Possible means near 3.26. With 28 people there is a gap. With 27 people 3.26 is possible. With two items for each person it still falls in a gap.', s: [
    _t(0, 18, '3.26 × 28 = 91.28, so try 91 and 92', 'i', 16), _nl(92, [3.21, 3.25, 3.29], 3.26, false, '28 people: 3.26 falls in a gap'), _nl(184, [3.22, 3.26, 3.3], 3.26, true, '27 people: 88 ÷ 27 fits'),
    _nl(276, [3.23, 3.25, 3.27, 3.29], 3.26, false, '28 people, two items each: still a gap'), _tag(0, 324, 356, 'Ask: did all 28 people answer?', 'y')] },
  m5: (() => { const p = [.001, .008, .012, .021, .042], X = i => 50 + i * 66, Y = v => 218 - v * 4300; return { h: 326, alt: 'Five p values against a flat limit and a rising limit. Only the first passes the flat one. The first four pass the rising one.', s: [
    _l('M20 218H350', 'i', 2) + p.map((v, i) => _dot(X(i), Y(v), 8, 'i') + _t(X(i), 242, v, 's', 13, 'middle')).join('') + _t(20, 268, 'Five p values, all below 0.05', 's', 14),
    _l(`M20 ${Y(.00625)}H350`, 'r', 2) + _t(348, Y(.00625) - 7, 'Bonferroni: one passes', 'r', 13, 'end'),
    _l(`M${X(0) - 30} ${Y(.00625 * .55)}L${X(4) + 34} ${Y(.00625 * 5.52)}`, 't', 3) + _t(X(3) - 8, Y(.0355), 'Benjamini–Hochberg limit', 'g', 13, 'end'),
    p.map((v, i) => _dot(X(i), Y(v), 9, i < 4 ? 'y' : 'r')).join('') + _t(X(4) - 14, Y(.042) + 5, 'above the line', 'r', 13, 'end'), _tag(20, 284, 330, 'Keep four results. Do not claim 0.042.', 'y')] }; })(),
  m6: { h: 336, alt: 'A workbook is opened as a ZIP file. The entries D6, D5, D3, D4, D2 are turned around to D2, D4, D3, D5, D6. D3 comes after D4.', s: [
    _tag(4, 4, 140, 'results.xlsx', 'bg2') + _arr(152, 21, 196) + _tag(206, 4, 140, 'results.zip', 'y'), _t(4, 62, 'In the file, last formula first', 's', 14) + _chips(72, ['D6', 'D5', 'D3', 'D4', 'D2'], 'bg'),
    _l('M175 114v16m-7-8l7 8 7-8', 's', 2) + _t(4, 148, 'Turned around, first to last', 's', 14) + _chips(158, ['D2', 'D4', 'D3', 'D5', 'D6'], 't'), _tag(144, 159, 62, 'D3', 'y', 16) + _l('M175 198v14', 'i', 2) + _t(175, 230, 'D3 was calculated after D4', 'i', 15, 'middle'),
    _tag(4, 250, 164, 'Means with row 3', 'bg2') + _tag(182, 250, 164, 'Means without it', 'bg2') + _t(175, 312, 'Does the conclusion change?', 'i', 16, 'middle')] },
  m7: { h: 336, alt: 'The calculated quality factor is 2.5 million and the printed one is 1.2 million. The printed lifetime is 80 microseconds, and the one that fits Q is 38.', s: [
    _t(0, 22, 'Q = 2π × f × T1', 'i', 22), _t(0, 52, 'f = 5.0 × 10⁹ per second,  T1 = 80 × 10⁻⁶ s', 'i', 14), _t(0, 86, 'Quality factor, in millions', 's', 14) + _b(96, 'Calculated', 2.5, 2.8, 't', '2.5') + _b(132, 'Printed', 1.2, 2.8, 'r', '1.2'),
    _t(0, 192, 'Lifetime T1, in µs', 's', 14) + _b(202, 'Printed', 80, 90, 'r', '80') + _b(238, 'Fits Q', 38, 90, 't', '38'), _tag(0, 290, 356, 'Fair cause: two different qubits?', 'bg2')] },
  m13: { h: 356, alt: 'P against the number of gates. The formula passes two easy cases. At 100 gates the chance of at least one error is 63.4 percent and the chance of no error is 36.6 percent.', s: [
    _l('M44 30V232H350', 'i', 2) + _t(36, 238, '0', 's', 13, 'end') + _t(36, 42, '1', 's', 13, 'end') + _t(194, 254, '100 gates', 's', 13, 'middle') + _t(344, 254, '200', 's', 13, 'end') + _dot(44, 232, 8, 'y') + _t(84, 226, 'n = 0 gives 0', 'i', 14),
    `<path d="M44 36H344" class="f-line l-s" stroke-width="3" pathLength="1"/>` + _dot(44, 36, 8, 'y') + _t(60, 26, 'ε = 1 gives 1', 'i', 14), _l(_curve(n => 1 - .99 ** n), 't', 4) + _t(300, 58, 'At least one error', 'g', 14, 'end') + _dot(194, 232 - 196 * .634, 8, 't') + _t(182, 232 - 196 * .634 - 10, '63.4%', 'i', 17, 'end'),
    _l(_curve(n => .99 ** n), 'r', 4) + _t(344, 188, 'No error', 'r', 14, 'end') + _dot(194, 232 - 196 * .366, 8, 'r') + _t(206, 232 - 196 * .366 - 8, '36.6% was printed', 'i', 15),
    _t(0, 288, 'Which line is in the code?', 's', 14) + _tag(0, 300, 160, '(1 − eps) ** n', 'r', 14) + _tag(172, 300, 184, '1 − (1 − eps) ** n', 't', 14)] },
  m8: { h: 306, alt: 'Choosing readings before the split gives 82 percent accuracy on random data. Splitting first gives 48 percent, close to a coin flip.', s: [
    _tag(0, 4, 150, '1. Choose readings', 'r') + _arr(156, 21, 190) + _tag(198, 4, 158, '2. Split the data', 'bg2'), _l('M277 42v14H75v-14m-6 8l6-8 6 8', 'r', 2) + _t(176, 76, 'test qubits helped to choose', 'r', 14, 'middle'), _b(88, 'Accuracy', 82, 100, 'r', '82%'),
    _tag(0, 140, 150, '1. Split the data', 't') + _arr(156, 157, 190) + _tag(198, 140, 158, '2. Choose readings', 'bg2') + _b(188, 'Accuracy', 48, 100, 't', '48%'), `<path d="M200 82V122M200 182V222" class="f-line l-i" stroke-width="2" pathLength="1"/>` + _t(200, 240, 'coin flip, 50%', 's', 14, 'middle') + _tag(0, 256, 356, 'This score cannot tell us either way', 'y')] },
  m9: { h: 336, alt: 'The count is possible. Five hundred shots allow an uncertainty of 0.002, but the paper claims 0.001. About 1,996 shots would be needed.', s: [
    _t(0, 18, '0.998 × 500 = 499, a whole number', 'i', 16) + _l('M318 12l7 8 14-16', 't', 4), _t(0, 52, 'Smallest uncertainty from 500 shots', 's', 14) + _l('M70 82H290M70 72v20M290 72v20', 't', 4) + _dot(180, 82, 6, 'i') + _t(300, 88, '± 0.002', 'i', 15),
    _t(0, 122, 'Uncertainty in the paper', 's', 14) + _l('M125 152H235M125 142v20M235 142v20', 'r', 4) + _dot(180, 152, 6, 'i') + _t(300, 158, '± 0.001', 'i', 15), _t(0, 196, 'Shots', 's', 14) + _b(206, 'Reported', 500, 2100, 'r', '500') + _b(242, 'Needed', 1996, 2100, 't', '1,996'),
    _tag(0, 290, 356, 'Fair cause: four sets of 500 combined?', 'bg2')] },
  m10: { h: 366, alt: 'The digits 1 to 7 are multiplied by 8 down to 2. The products add up to 112, which gives the check digit 9. The number must still be looked up.', s: [
    [1, 2, 3, 4, 5, 6, 7].map((d, i) => `${_t(26 + i * 50, 24, d, 'i', 24, 'middle')}${_t(26 + i * 50, 52, '× ' + (8 - i), 's', 15, 'middle')}<rect x="${6 + i * 50}" y="64" width="40" height="34" rx="4" class="f-bg"/>${_t(26 + i * 50, 87, d * (8 - i), 'i', 17, 'middle')}`).join(''), _l('M26 106v12H326v-12M176 118v12', 's', 2) + _tag(126, 134, 100, 'Total 112', 't', 16),
    _t(176, 194, '112 ÷ 11 leaves 2, and 11 − 2 = 9', 'i', 15, 'middle') + _tag(116, 206, 120, 'Check digit 9', 't', 16), _tag(0, 264, 356, 'But anyone can invent a number that passes', 'bg2', 14), _l('M176 302v10m-6-6l6 6 6-6', 's', 2) + _tag(0, 320, 356, 'Look it up in the ISSN Portal', 'y')] },
  m14: { h: 352, alt: 'F1 must lie between 0.60 and 0.80. The calculated value is 0.686 and the printed value is 0.75. The concern is rated major with high confidence.', s: [
    _t(0, 16, 'F1 lies between precision and recall', 's', 14) + _l('M40 62H320', 'i', 3) + _dot(40, 62, 8, 'i') + _t(40, 90, '0.60', 's', 14, 'middle') + _dot(320, 62, 8, 'i') + _t(320, 90, '0.80', 's', 14, 'middle') + _dot(160, 62, 9, 't') + _t(160, 90, '0.686', 'i', 15, 'middle') + _t(160, 44, 'calculated', 'g', 14, 'middle') + _dot(250, 62, 9, 'r') + _t(250, 90, '0.75', 'i', 15, 'middle') + _t(250, 44, 'printed', 'r', 14, 'middle'),
    _t(0, 118, 'With rounding, F1 is 0.691 at most', 'i', 15), ['Critical', 'Major', 'Minor'].map((s, r) => _t(70, 158 + r * 42, s, 's', 14, 'end') + [0, 1, 2].map(c => `<rect x="${82 + c * 88}" y="${136 + r * 42}" width="82" height="36" rx="3" class="f-bg"/>`).join('')).join('') + ['Low', 'Medium', 'High'].map((s, c) => _t(123 + c * 88, 278, s, c === 2 ? 'i' : 's', 14, 'middle')).join('') + `<rect x="255" y="133" width="88" height="126" rx="5" class="f-out pop"/>`,
    `<rect x="258" y="178" width="82" height="36" rx="3" class="f-y pop"/>`, _tag(0, 306, 356, 'Ask for the confusion matrix', 'y')] },
  m11: { h: 340, alt: 'The angry sentence is struck out. Then five parts are added: where, what, why it matters, the evidence and a request.', s: [
    _t(0, 22, '“Figure 3 is obviously fake.”', 'i', 17) + _l('M0 17H236', 'r', 3), [['Where', 'Figure 3, panels B and E'], ['What', 'The same map, turned by 180°']].map((r, i) => _tag(0, 44 + i * 58, 82, r[0], 'y') + _t(98, 66 + i * 58, r[1], 'i', 16)).join('') + _l('M41 80v20', 's', 2),
    _l('M41 138v20', 's', 2) + _tag(0, 160, 82, 'Why', 'y') + _t(98, 182, 'The captions name two qubits', 'i', 16), _l('M41 196v20', 's', 2) + _tag(0, 218, 82, 'Evidence', 'y') + _t(98, 240, 'Marked image, source, date', 'i', 16), _l('M41 254v20', 's', 2) + _tag(0, 276, 82, 'Ask', 't') + _t(98, 298, 'Could you share the raw data?', 'i', 16)] }
};
function figure(id, box, steps) {
  const F = FIG[id], n = steps.length, names = steps.map(s => s.querySelector('h3').textContent), texts = steps.map(s => [...s.children].slice(1).map(e => e.textContent).join(' ').trim()); let cur = n - 1, timer = 0, playing = false;
  box.innerHTML = `<div class="draw">${F ? `<svg viewBox="0 -4 360 ${F.h}" role="img" aria-label="${F.alt}">${F.s.map(x => `<g class="st">${x}</g>`).join('')}</svg>` : '<div class="lay" role="img" aria-label="Two maps from different qubits. When one is turned by 180 degrees and laid on the other, even the speckle matches."><figure class="pa"><i></i><figcaption>Qubit A</figcaption></figure><figure class="pb"><i></i><figcaption>Qubit B</figcaption></figure><p class="clash c4">Even the random speckle lines up</p><p class="clash c5">Two labels, one measurement</p></div>'}</div>
  <p class="cap" aria-hidden="true"><b></b><span></span></p><div class="row ctl"><button class="go" data-a="play">Play the steps</button><button class="quiet" data-a="back">Back</button><button class="quiet" data-a="next">Next</button><span class="ui count" role="status"></span></div>`;
  if (!F) { const s = Art.wigner(340, 255, 12, .95, [], .16); box.querySelectorAll('.lay i').forEach(i => { const c = Art.canvas(340, 255); c.getContext('2d').drawImage(s, 0, 0); i.before(c); }); }
  const G = [...box.querySelectorAll('.st')], q = a => box.querySelector(`[data-a=${a}]`), play = q('play');
  // The only place that changes what is shown: list, drawing, caption and counter always move together.
  const show = (i, move) => { cur = i; box.dataset.step = i + 1; G.forEach((g, k) => { g.classList.toggle('show', k <= i); g.classList.toggle('new', !!move && !calm && k === i); }); steps.forEach((s, k) => { s.classList.toggle('now', k === i); s.classList.toggle('past', k < i); }); box.querySelector('.cap b').textContent = `${i + 1}. ${names[i]}`; box.querySelector('.cap span').textContent = texts[i]; box.querySelector('.count').textContent = `Step ${i + 1} of ${n}`; q('back').disabled = i === 0; q('next').disabled = i === n - 1; };
  const label = () => play.textContent = playing ? 'Pause' : cur === n - 1 ? 'Play again' : 'Play the steps';
  const stop = () => { clearTimeout(timer); playing = false; label(); };
  const tick = () => { timer = setTimeout(() => { if (!box.isConnected) return; if (cur < n - 1) show(cur + 1, true); if (cur < n - 1) tick(); else stop(); }, 3400); };
  const start = () => { clearTimeout(timer); if (cur === n - 1) show(0, true); playing = true; label(); tick(); };
  play.onclick = () => playing ? stop() : start(); q('back').onclick = () => { stop(); show(Math.max(0, cur - 1), true); label(); if (cur === 0) q('next').focus({ preventScroll: true }); }; q('next').onclick = () => { stop(); show(Math.min(n - 1, cur + 1), true); label(); if (cur === n - 1) q('back').focus({ preventScroll: true }); };
  steps.forEach((s, i) => s.querySelector('h3 button').onclick = () => { stop(); show(i, true); label(); });
  show(0); label(); if (calm) return; // without motion the reader moves through the steps by hand
  const o = new IntersectionObserver(e => { if (e.at(-1).isIntersecting) { o.disconnect(); if (!playing && cur === 0) { show(0, true); start(); } } }, { threshold: .5 }); o.observe(box.querySelector('.draw'));
}
