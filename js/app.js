// Pages, progress and the final case.
const KEY = 'sleuth-course-v1', main = document.getElementById('content');
const RECORD = 'sleuth-record-v1', TOTAL = 9;
let state = { quiz: {}, lab: {}, final: null };
try { // keep only what is valid, so damaged storage can never break a page
  const s = JSON.parse(localStorage.getItem(KEY)) || {}, n = Number(s.final);
  for (const m of MODS) { const q = s.quiz?.[m.id]; if (q && typeof q === 'object') m.quiz.forEach((x, i) => { if (Number.isInteger(q[i]) && x[1][q[i]]) (state.quiz[m.id] ||= {})[i] = q[i]; }); }
  for (const l in LABS) if (s.lab?.[l]) state.lab[l] = 1;
  if (n > 0) state.final = Math.min(TOTAL, Math.floor(n));
} catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} gel(); };
const isDone = m => Object.keys(state.quiz[m.id] || {}).length === m.quiz.length && m.labs.some(l => state.lab[l]);
const doneCount = () => MODS.filter(isDone).length;
function gel() {
  const cur = location.hash.slice(1) || 'home';
  document.getElementById('gel').innerHTML = MODS.map((m, i) => `<a href="#${m.id}" class="${isDone(m) ? 'done' : ''}" ${cur === m.id ? 'aria-current="page"' : ''} title="${m.short}" aria-label="Module ${i + 1}, ${m.short}${isDone(m) ? ', complete' : ''}">${i + 1}</a>`).join('') + `<a href="#final" class="${state.final ? 'done' : ''}" ${cur === 'final' ? 'aria-current="page"' : ''} title="Final case" aria-label="Final case">?</a>`;
}
const caseHTML = c => `<div class="case"><p class="big">${c.fig}</p><p class="lead">${c.cap}</p><h2>${c.title}</h2><p>${c.text}</p></div><div class="case"><ul class="timeline">${c.line.map(l => `<li><b>${l[0]}</b><span>${l[1]}</span></li>`).join('')}</ul><p class="srcs">Sources: ${c.src.join(', ')}</p></div>`;

const PAGES = {
  home() {
    const n = doneCount(), nx = MODS.find(m => !isDone(m));
    main.innerHTML = `<section class="hero"><canvas id="hero" role="img" aria-label="Stained tissue under a moving magnifier. Two areas of the picture are the same."></canvas><div class="slip"><h1>Scientific sleuth</h1><p class="lead">Learn to check published research, from cell images to AI scores and quantum data.</p><p id="hunt" role="status">Two rings of cells in this picture are copies. Can you find them?</p><div class="row"><a class="btn go" href="#${nx ? nx.id : 'final'}">${n ? 'Continue the course' : 'Start the course'}</a><button id="hshow">Show me the copies</button></div></div></section>
    <section class="band grove"><div class="two"><h2>Climb the lesson tree</h2><p>Start at the roots and climb to the final case, or go straight to any branch. Each lesson has a short silent film, hands-on labs, a real case and three questions. Its leaf turns yellow when you have tried a lab and answered the questions.</p></div>${lessonTree()}</section>
    <section class="band pink"><div class="three"><div><p class="big">3.8%</p><p>of 20,621 biomedical papers had problematic images in a 2016 survey.</p></div><div><p class="big">10,000+</p><p>papers were retracted worldwide in 2023, more than in any year before it.</p></div><div><p class="big">1.5 years</p><p>is the estimated time for suspected paper-mill output to double.</p></div></div><p class="ui" style="font-size:15px;margin:10px 0 0">Sources: ${a('https://pmc.ncbi.nlm.nih.gov/articles/PMC4941872', 'mBio 2016')}, ${a('https://www.nature.com/articles/d41586-023-03974-8', 'Nature 2023')}, ${a('https://doi.org/10.1073/pnas.2420092122', 'PNAS 2025')}</p></section>
    <section class="band"><div class="two"><div><h2>Before you investigate anyone</h2><p>Most errors are honest. A sleuth’s job is to make a problem visible and checkable, not to decide who is guilty. In this course you will practise that difference as often as the technical checks.</p></div><div><h2>Working in AI or quantum?</h2><p>Start with <a href="#m8">Sleuthing AI papers</a> and <a href="#m9">Sleuthing quantum papers</a>. They cover data leakage, invented references, cropped plots, impossible qubit states and unfair classical baselines.</p></div></div></section>`;
    hero();
  },
  mod(m) {
    const i = MODS.indexOf(m), nx = MODS[i + 1];
    main.innerHTML = `<section class="band pink"><h1>${m.title}</h1><p class="lead" style="margin:0">${m.lead}</p></section>
    <section class="band film"><div class="two"><video id="film" controls muted playsinline preload="none" poster="media/${m.id}.jpg" src="media/${m.id}.mp4" aria-label="Silent film: ${m.film[0]}"></video><div><h2>${m.film[0]}</h2><p>A silent film with captions in the picture.</p><details><summary>Read it instead</summary><p>${m.film[1]}</p></details></div></div></section>
    <section class="band"><h2>What to look for</h2><dl class="pts ${m.pts.length > 4 ? 'three' : 'two'}">${m.pts.map(p => `<div><dt>${p[0]}</dt><dd>${p[1]}</dd></div>`).join('')}</dl><p class="ui" style="font-size:15px;color:var(--soft);margin:22px 0 0">${m.from || `In the COSIG guide: pages ${m.cosig}.`}</p>
    <div class="fair two"><div><h3>Rule this out first</h3><p>${FAIR[m.id][0]}</p></div><div><h3>A question you could send</h3><p>“${FAIR[m.id][1]}”</p></div></div></section>
    <section class="band pink" id="labs"></section>
    <section class="band deep"><div class="two">${caseHTML(m.case)}</div></section>
    <section class="band"><h2>Check your understanding</h2><div id="quiz"></div></section>
    <section class="band pink next">${i ? `<a class="btn" href="#${MODS[i - 1].id}">Back: ${MODS[i - 1].short}</a>` : '<a class="btn" href="#home">Back to the start</a>'}<a class="btn go" href="#${nx ? nx.id : 'final'}">Next: ${nx ? nx.title : 'the final case'}</a></section>`;
    const L = main.querySelector('#labs');
    m.labs.forEach(id => { const d = h(`<div class="lab"><h2>${LABS[id].title}</h2><p>${LABS[id].intro}</p><div class="body"></div></div>`).firstChild; L.append(d); LABS[id].mount(d.querySelector('.body'), () => { if (!state.lab[id]) { state.lab[id] = 1; save(); } }); });
    quiz(m, main.querySelector('#quiz'));
  },
  final() {
    main.innerHTML = `<section class="band pink"><h1>The final case</h1><p class="lead" style="margin:0">This invented paper combines quantum computing, AI and medicine. It has nine real problems and several harmless details. Select what you would question.</p></section><section class="band" id="fin"><div class="paper">
    <h3>Quantum neural network detects lung disease with 99.8% accuracy</h3>
    <p><b>Abstract.</b> We trained a ${sp('variational quantum classifier', 'A real and common quantum machine learning model.')} on chest scans. It outperformed a classical ${sp('arbitrary woodland', 'A tortured form of “random forest”. The text was probably paraphrased by software.', 1)} model and ${sp('proves a quantum advantage for clinical use', 'The study has 60 patients, one processor and no clinical test. The claim goes far beyond the evidence.', 1)}.</p>
    <p><b>Methods.</b> Patients were recruited from January 2024. ${sp('Ethics approval was granted in September 2024', 'Approval came after recruitment began. It must be granted before a study starts.', 1)}. All patients gave ${sp('written informed consent', 'Expected in human research.')}. We collected 5 scans from each of 60 patients, and ${sp('the 300 scans were divided at random into training and test sets', 'Scans from one patient land on both sides, so the model can recognise the patient. Split by patient.', 1)}. ${sp('Ten random seeds were used and the average is reported', 'This is good practice.')}.</p>
    <p><b>Survey.</b> Twenty doctors rated ease of use in whole points from 1 to 7. The ${sp('mean rating was 5.38', 'With 20 whole-number answers, the mean moves in steps of 0.05. It can be 5.35 or 5.40, never 5.38.', 1)}, and the ${sp('median was 5.5', 'With an even number of people, a median can end in .5.')}.</p>
    <p><b>Hardware.</b> The processor had ${sp('T1 = 80 µs', 'A believable value.')} and ${sp('T2 = 210 µs', 'T2 cannot exceed 2 × T1, which is 160 µs here.', 1)}. Each circuit ran for ${sp('4,096 shots', 'A very common setting.')}.</p>
    <p><b>Figure 1.</b> Lung tissue from four different patients.</p><div class="fig" id="ff"></div>
    <p><b>Results.</b> Precision was 0.91, recall was 0.88 and ${sp('F1 was 0.95', 'F1 must lie between precision and recall. Here it should be about 0.89.', 1)}. ${sp('The classical baseline was tuned with the same budget', 'A fair comparison, and good to see stated.')}.</p>
    <p><b>Discussion.</b> ${sp('As of my last knowledge update, this is the first such study', 'A sentence from a chatbot that nobody removed. Check whether AI use was declared, then check every reference.', 1)}. ${sp('A larger trial is needed', 'A normal and modest limitation.')}.</p>
    <p class="say" role="status"></p><button class="reveal quiet" style="color:#241338;border-color:#241338">Finish and show all</button></div><div id="verdict" role="status"></div></section>`;
    const ff = main.querySelector('#ff'), s1 = Art.tissue(300, 240, 512, 1.15);
    [0, 1, 2, 3].forEach(k => { let c = k === 1 ? s1 : Art.tissue(300, 240, 700 + k * 31, 1.15); if (k === 3) { c = Art.canvas(300, 240); const g = c.getContext('2d'); g.translate(300, 240); g.rotate(Math.PI); g.drawImage(s1, 0, 0); } const dup = k === 3, b = h(`<button class="fg" ${dup ? 'data-bad="1" data-pair="1"' : k === 1 ? 'data-twin="1"' : ''} aria-label="Patient ${k + 1}" data-why="${dup ? 'Patients 2 and 4 are the same image, rotated by 180 degrees. This is a type II duplication.' : 'This panel appears only once.'}"></button>`).firstChild; b.append(c); ff.append(b); });
    spotting(main.querySelector('#fin'), (f, t, x) => { state.final = Math.max(state.final || 0, f); save(); const v = main.querySelector('#verdict'); v.innerHTML = `<div class="lab" style="background:var(--pink);margin-top:28px"><p class="big">${f} of ${t}</p><h2>${f >= 8 ? 'You are ready for a real paper' : f >= 5 ? 'A strong start' : 'Worth another look'}</h2><p>${x ? `You also questioned ${x} harmless detail${x > 1 ? 's' : ''}. Fewer false alarms make people trust your reports.` : f ? 'You raised no false alarms. That is what makes editors listen.' : 'Read why each marked passage is a problem, then try again.'}</p><p>For your first real case, choose a flagged paper in the ${a('https://dbrech.irit.fr/pls/apex/f?p=9999:1', 'Problematic Paper Screener')}, check it by eye, and describe only what you can show.</p><div class="row"><a class="btn go" href="#toolkit">Open the toolkit</a><button id="again">Try again</button></div></div>`; v.querySelector('#again').onclick = () => { PAGES.final(); scrollTo(0, 0); }; });
  },
  cases() {
    main.innerHTML = `<section class="band pink"><h1>Real cases</h1><p class="lead" style="margin:0">Fourteen stories from public records. A retraction means that a paper is no longer reliable. It does not by itself mean that anyone did wrong.</p></section>` + MODS.map((m, i) => `<section class="band deep ${i % 2 ? 'alt' : ''}"><div class="two">${caseHTML(m.case)}</div><div class="row"><a class="btn" style="color:#fbe4ec;border-color:#fbe4ec" href="#${m.id}">Learn this method</a></div></section>`).join('');
  },
  toolkit() {
    const K = ['All', ...new Set(TOOLS.map(t => t[2]))];
    main.innerHTML = `<section class="band pink"><h1>Toolkit</h1><p class="lead" style="margin:0">Tools and reading for real investigations. All are free unless marked as paid.</p></section><section class="band"><label style="max-width:420px">Search the tools<input id="tq" type="search" placeholder="For example: images"></label><div class="row" id="tk">${K.map((k, i) => `<button class="quiet" aria-pressed="${!i}">${k}</button>`).join('')}</div><div id="tl2" aria-live="polite"></div></section>
    <section class="band pink"><h2>First check of any paper</h2><ol style="columns:2 320px;gap:48px;padding-left:22px;max-width:1000px;margin:0">${['Search the title on PubPeer and Retraction Watch.', 'Write down the main claim, and find the figure or table that supports it.', 'Compare every number in the abstract with the results.', 'Read each figure caption and look for repeated panels.', 'Test three means with GRIM.', 'Recalculate one percentage and one F1 score.', 'Compare the sample size in the methods, tables and figures.', 'Check the ethics approval date against the start date.', 'Open five references and see whether they exist and fit.', 'Search one odd phrase in Google Scholar.', 'For AI: find where the data were split, and by what unit.', 'For quantum: find how many devices and what range were left out.', 'Before you report, write down one innocent explanation.'].map(x => `<li style="margin-bottom:10px;break-inside:avoid">${x}</li>`).join('')}</ol></section>
    <section class="band"><h2>Keep reading</h2>${READING.map(r => `<div class="tool" style="grid-template-columns:minmax(0,1fr) minmax(0,1.4fr)">${a(r[1], r[0])}<p>${r[2]}</p></div>`).join('')}</section>`;
    let k = 'All'; const q = main.querySelector('#tq'), go = () => { const s = q.value.toLowerCase(), r = TOOLS.filter(t => (k === 'All' || t[2] === k) && t.join(' ').toLowerCase().includes(s)); main.querySelector('#tl2').innerHTML = r.map(t => `<div class="tool">${a(t[1], t[0])}<p>${t[3]}</p><span>${t[2]}</span></div>`).join('') || '<p>No tool matches. Try a shorter word.</p>'; };
    q.oninput = go; main.querySelector('#tk').onclick = e => { const b = e.target.closest('button'); if (!b) return; k = b.textContent; main.querySelectorAll('#tk button').forEach(x => x.setAttribute('aria-pressed', x === b)); go(); }; go();
  }
};
function quiz(m, el) {
  el.innerHTML = m.quiz.map((q, i) => `<div class="q" data-q="${i}"><h3>${q[0]}</h3><div class="opts">${q[1].map((o, k) => `<button data-k="${k}">${o}</button>`).join('')}</div><p class="say" role="status"></p></div>`).join('');
  const mark = (i, k) => { const q = m.quiz[i], d = el.children[i], ok = k === q[2]; d.querySelectorAll('button').forEach((b, j) => { b.disabled = true; if (j === q[2]) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); }); say(d.querySelector('.say'), (ok ? 'Correct. ' : 'Not quite. ') + q[3], ok); };
  Object.entries(state.quiz[m.id] || {}).forEach(([i, k]) => mark(+i, k));
  el.onclick = e => { const b = e.target.closest('.opts button'); if (!b || b.disabled) return; const i = +b.closest('.q').dataset.q; (state.quiz[m.id] ||= {})[i] = +b.dataset.k; mark(i, +b.dataset.k); save(); };
}
// Hero: tissue with one cloned gland, a drifting loupe, and a hunt for the two copies.
// The tissue is drawn once. The loupe is its own small canvas, moved by CSS, so no second full-size copy is kept.
function hero() {
  const cv = document.getElementById('hero'), hunt = document.getElementById('hunt'), lens = document.createElement('canvas'), lg = lens.getContext('2d'); let W = 0, H = 0, D = 1, R = 0, pad = 14, spots = [], found = [], mouse = null, seen = true, t0 = performance.now(), timer;
  lens.className = 'lens'; lens.setAttribute('aria-hidden', 'true'); cv.after(lens);
  const mark = i => { const g = cv.getContext('2d'), s = spots[i], r = s[2]; g.save(); g.setTransform(D, 0, 0, D, 0, 0); g.translate(s[0], s[1]); if (i) g.rotate(2.2); g.strokeStyle = '#2a1245'; g.lineWidth = 9; g.strokeRect(-r, -r, 2 * r, 2 * r); g.strokeStyle = '#ffe100'; g.lineWidth = 5; g.strokeRect(-r, -r, 2 * r, 2 * r); g.beginPath(); g.moveTo(-r, -r + 26); g.lineTo(-r + 26, -r); g.stroke(); g.restore(); };
  const size = () => {
    if (!cv.isConnected || !cv.clientWidth || (cv.clientWidth === W && cv.clientHeight === H)) return; W = cv.clientWidth; H = cv.clientHeight; D = Math.min(devicePixelRatio || 1, 2); const wide = W > 860, k = wide ? 1.45 : 1, S = (wide ? 92 : 54) * D;
    const src = Art.tissue(W * D, H * D, 77, D * k), s = Art.canvas(S * 2.8, S * 2.8), q = s.getContext('2d'), r = Art.rng(5); cv.width = src.width; cv.height = src.height; const g = cv.getContext('2d'); g.drawImage(src, 0, 0); src.width = src.height = 0;
    Art.gland(q, S * 1.4, S * 1.4, S * .92, r, D * k); Art.gland(q, S * 2.05, S * .72, S * .34, r, D * (wide ? 1.3 : .9)); for (let i = 0; i < 5; i++) Art.nucleus(q, S * (.35 + i * .12), S * (2.1 + (i % 2) * .15), S * .09, i, r);
    spots = (wide ? [[.6, .28], [.87, .66]] : [[.26, .3], [.74, .7]]).map(p => [p[0] * W, p[1] * H, S / D * 1.25]);
    spots.forEach((p, i) => { g.save(); g.translate(p[0] * D, p[1] * D); if (i) g.rotate(2.2); g.drawImage(s, -S * 1.4, -S * 1.4); g.restore(); }); s.width = s.height = 0; found.forEach(mark);
    R = wide ? 118 : 70; const e = R * 2.62 + pad * 2; lens.width = lens.height = e * D; lens.style.width = lens.style.height = e + 'px'; frame(performance.now());
  };
  const frame = t => {
    if (!W) return; const a = calm ? 1 : (t - t0) / 5200, wide = W > 860, p = mouse || [W * (wide ? .73 : .5) + Math.cos(a) * W * (wide ? .17 : .28), H * .47 + Math.sin(a * 1.6) * H * .25], c = R + pad, z = 1.7, g = lg;
    lens.style.transform = `translate(${p[0] - c}px,${p[1] - c}px)`; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, lens.width, lens.height);
    g.fillStyle = 'rgba(42,18,69,.25)'; g.beginPath(); g.arc(c + 8, c + 12, R + 2, 0, 7); g.fill();
    g.strokeStyle = '#2a1245'; g.lineCap = 'round'; g.lineWidth = R * .2; g.beginPath(); g.moveTo(c + R * .78, c + R * .78); g.lineTo(c + R * 1.5, c + R * 1.5); g.stroke();
    g.save(); g.beginPath(); g.arc(c, c, R, 0, 7); g.clip(); g.fillStyle = '#f3b1c8'; g.fillRect(pad, pad, 2 * R, 2 * R); g.drawImage(cv, (p[0] - R / z) * D, (p[1] - R / z) * D, 2 * R / z * D, 2 * R / z * D, pad, pad, 2 * R, 2 * R); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(c - R * .35, c - R * .5, R * .5, R * .2, -.6, 0, 7); g.fill(); g.restore();
    g.strokeStyle = '#2a1245'; g.lineWidth = 10; g.beginPath(); g.arc(c, c, R + 2, 0, 7); g.stroke(); g.strokeStyle = '#f6b6cb'; g.lineWidth = 2; g.beginPath(); g.arc(c, c, R + 2, 3.6, 5); g.stroke();
  };
  const msg = () => { hunt.textContent = found.length === 2 ? 'The same cells, turned by about 126 degrees. That is a type II duplication.' : found.length ? 'That is one. Its copy is turned to a different angle.' : 'Not a copy. Look for a large ring with a small ring beside it.'; };
  const find = i => { if (!found.includes(i)) { found.push(i); mark(i); } };
  cv.onpointermove = e => { const b = cv.getBoundingClientRect(); mouse = [e.clientX - b.left, e.clientY - b.top]; if (calm) frame(0); }; cv.onpointerleave = () => { mouse = null; };
  cv.onclick = e => { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; spots.forEach((s, i) => { if (Math.hypot(s[0] - x, s[1] - y) < s[2]) find(i); }); msg(); frame(performance.now()); };
  document.getElementById('hshow').onclick = () => { find(0); find(1); msg(); frame(performance.now()); };
  new ResizeObserver(() => { if (!W) size(); else { clearTimeout(timer); timer = setTimeout(size, 150); } }).observe(cv);
  // run only while on screen
  const loop = t => { if (!cv.isConnected || !seen) return; frame(t); requestAnimationFrame(loop); };
  if (!calm) { new IntersectionObserver(e => { const was = seen; seen = e.at(-1).isIntersecting; if (seen && !was) requestAnimationFrame(loop); }).observe(cv); requestAnimationFrame(loop); }
  const fall = document.querySelector('.fall'); new IntersectionObserver(e => fall.classList.toggle('off', !e.at(-1).isIntersecting)).observe(fall);
}
let first = true;
function route() {
  const k = location.hash.slice(1) || 'home', m = MODS.find(x => x.id === k); if (k === 'content') return;
  const film = document.getElementById('film'); if (film) { film.pause(); film.removeAttribute('src'); film.load(); } // free the decoder
  m ? PAGES.mod(m) : (['cases', 'toolkit', 'final'].includes(k) ? PAGES[k]() : PAGES.home()); gel(); scrollTo(0, 0); if (!first) main.focus({ preventScroll: true }); first = false;
}
document.getElementById('skip').onclick = e => { e.preventDefault(); main.focus(); };
document.getElementById('reset').onclick = e => { const b = e.target; if (b.dataset.sure) { state = { quiz: {}, lab: {}, final: null }; try { localStorage.removeItem(RECORD); } catch (x) {} save(); delete b.dataset.sure; b.textContent = 'Reset my progress'; document.getElementById('resetmsg').textContent = 'Progress cleared.'; route(); } else { b.dataset.sure = 1; b.textContent = 'Select again to clear everything'; } };
addEventListener('hashchange', route); route();
