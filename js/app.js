// Pages, progress and the final case.
const FILMS_VERSION = 2; // raise this by one whenever the films change, so browsers fetch the new ones
const KEY = 'sleuth-course-v1', main = document.getElementById('content');
const RECORD = 'sleuth-record-v1', TOTAL = 9;
const blank = () => ({ quiz: {}, lab: {}, final: null, check: { runs: [] } });
let state = blank();
const load = () => { state = blank(); try { // keep only what is valid, so damaged storage can never break a page
  const s = JSON.parse(localStorage.getItem(KEY)) || {}, n = Number(s.final);
  for (const m of MODS) { const q = s.quiz?.[m.id]; if (q && typeof q === 'object') m.quiz.forEach((x, i) => { if (Number.isInteger(q[i]) && x[1][q[i]]) (state.quiz[m.id] ||= {})[i] = q[i]; }); }
  for (const l in LABS) if (s.lab?.[l]) state.lab[l] = 1;
  if (Array.isArray(s.check?.runs)) state.check.runs = s.check.runs.filter(x => x && 'AB'.includes(x.form) && x.form && Array.isArray(x.ans) && x.ans.length === CHECK.length && x.ans.every(v => v === 0 || v === 1)).slice(0, 2);
  if (n > 0) state.final = Math.min(TOTAL, Math.floor(n));
} catch (e) {} };
load();
addEventListener('storage', e => { if (e.key === KEY || e.key === null) { load(); gel(); } }); // another tab saved progress: use it, so neither tab overwrites the other
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} gel(); };
const quizRight = m => m.quiz.filter((q, i) => state.quiz[m.id]?.[i] === q[2]).length, quizFull = m => Object.keys(state.quiz[m.id] || {}).length === m.quiz.length;
const isDone = m => quizFull(m) && quizRight(m) >= 2 && m.labs.some(l => state.lab[l]); // a finished lesson needs a lab and two correct answers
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
    <section class="band grove"><div class="two"><h2>Climb the lesson tree</h2><p>Start at the roots and climb to the final case, or go straight to any branch. Each lesson has a short silent film, hands-on labs, a real case and three questions. It also has a worked investigation and detailed notes. Its leaf turns yellow when you have tried a lab and answered at least two questions correctly.</p></div><div class="row"><a class="btn" href="#check">${['Check your starting skills', 'Check your skills again', 'See your before and after'][state.check.runs.length]}</a><span class="ui">${['Eight short passages, about 4 minutes. Take it before the first lesson.', 'Take the second set when you finish the lessons.', 'Both checks are done.'][state.check.runs.length]}</span></div>${lessonTree()}</section>
    <section class="band pink"><div class="three"><div><p class="big">3.8%</p><p>of 20,621 biomedical papers had problematic images in a 2016 survey.</p></div><div><p class="big">10,000+</p><p>papers were retracted worldwide in 2023, more than in any year before it.</p></div><div><p class="big">1.5 years</p><p>is the estimated time for suspected paper-mill output to double.</p></div></div><p class="ui" style="font-size:15px;margin:10px 0 0">Sources: ${a('https://pmc.ncbi.nlm.nih.gov/articles/PMC4941872', 'mBio 2016')}, ${a('https://www.nature.com/articles/d41586-023-03974-8', 'Nature 2023')}, ${a('https://doi.org/10.1073/pnas.2420092122', 'PNAS 2025')}</p></section>
    <section class="band"><div class="two"><div><h2>Before you investigate anyone</h2><p>Most errors are honest. A sleuth’s job is to make a problem visible and checkable, not to decide who is guilty. In this course you will practise that difference as often as the technical checks.</p></div><div><h2>Working in AI or quantum?</h2><p>Start with <a href="#m8">Sleuthing AI papers</a> and <a href="#m9">Sleuthing quantum papers</a>. They cover data leakage, invented references, cropped plots, impossible qubit states and unfair classical baselines.</p></div></div></section>`;
    hero();
  },
  mod(m) {
    const i = MODS.indexOf(m), nx = MODS[i + 1], D = DEPTH[m.id], part = FILM2[m.id];
    main.innerHTML = `<section class="band pink"><h1>${m.title}</h1><p class="lead" style="margin:0">${m.lead}</p></section>
    <section class="band film"><div class="two"><video id="film" controls muted playsinline preload="none" poster="media/${m.id}.jpg" src="media/${m.id}.mp4?v=${FILMS_VERSION}" aria-label="Silent film: ${m.film[0]}"></video><div><h2>${m.film[0]}</h2><p>A silent film of about one minute, with captions in the picture. The second part works through a full example.</p><div class="row"><button id="jump" class="film-btn">Go to the worked example</button></div><details><summary>Read it instead</summary><p>${m.film[1]}</p><p>Second part: ${D.work[0]} ${D.work[1]} ${D.work[2].filter(x => !x[1].startsWith('<')).map(x => x[1]).join(' ')}</p></details></div></div></section>
    <section class="band"><h2>What to look for</h2><dl class="pts ${m.pts.length > 4 ? 'three' : 'two'}">${m.pts.map(p => `<div><dt>${p[0]}</dt><dd>${p[1]}</dd></div>`).join('')}</dl><p class="ui" style="font-size:15px;color:var(--soft);margin:22px 0 0">${m.from || `In the COSIG guide: pages ${m.cosig}.`}</p>
    <div class="fair two"><div><h3>Rule this out first</h3><p>${FAIR[m.id][0]}</p></div><div><h3>A question you could send</h3><p>“${FAIR[m.id][1]}”</p></div></div></section>
    <section class="band worked"><h2>Worked investigation: ${D.work[0]}</h2><p class="lead quote">${D.work[1]}</p><ol class="steps">${D.work[2].map(x => `<li><h3>${x[0]}</h3>${x[1].startsWith('<') ? x[1] : `<p>${x[1]}</p>`}</li>`).join('')}</ol><p class="judged"><b>Our rating.</b> ${D.work[3]}</p>${m.more ? `<div class="row"><a class="btn go" href="${m.more}">See a complete example report</a></div>` : ''}</section>
    <section class="band pink" id="labs"></section>
    <section class="band"><h2>Go deeper</h2><div class="deep">${D.deep.map((x, k) => `<details ${k ? '' : 'open'}><summary>${x[0]}</summary><div>${x[1]}</div></details>`).join('')}</div><h2 style="margin-top:44px">Key terms</h2><dl class="terms">${D.terms.map(t => `<div><dt>${t[0]}</dt><dd>${t[1]}</dd></div>`).join('')}</dl></section>
    <section class="band deep"><div class="two">${caseHTML(m.case)}</div></section>
    <section class="band"><h2>Check your understanding</h2><div id="quiz"></div></section>
    <section class="band pink next">${i ? `<a class="btn" href="#${MODS[i - 1].id}">Back: ${MODS[i - 1].short}</a>` : '<a class="btn" href="#home">Back to the start</a>'}<a class="btn go" href="#${nx ? nx.id : 'final'}">Next: ${nx ? nx.title : 'the final case'}</a></section>`;
    main.querySelector('#jump').onclick = () => {
      const v = main.querySelector('#film'), play = () => { v.currentTime = part; v.play().catch(() => {}); }, can = () => v.seekable.length && v.seekable.end(v.seekable.length - 1) >= part;
      const go = async () => { if (can()) return play(); try { // this server cannot jump inside a file, so fetch all of it first
        const b = URL.createObjectURL(await (await fetch(v.currentSrc)).blob()); if (!v.isConnected) return URL.revokeObjectURL(b); v.addEventListener('loadedmetadata', play, { once: true }); v.src = b; v.load(); } catch (e) { v.play().catch(() => {}); } };
      if (v.readyState) go(); else { v.addEventListener('loadedmetadata', go, { once: true }); v.load(); }
    };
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
    spotting(main.querySelector('#fin'), (f, t, x) => { state.final = Math.max(state.final || 0, f); save(); const v = main.querySelector('#verdict'); v.innerHTML = `<div class="lab" style="background:var(--pink);margin-top:28px"><p class="big">${f} of ${t}</p><h2>${f >= 8 ? 'You are ready for a real paper' : f >= 5 ? 'A strong start' : 'Worth another look'}</h2><p>${x ? `You also questioned ${x} harmless detail${x > 1 ? 's' : ''}. Fewer false alarms make people trust your reports.` : f ? 'You raised no false alarms. That is what makes editors listen.' : 'Read why each marked passage is a problem, then try again.'}</p><p>For your first real case, choose a flagged paper in the ${a('https://dbrech.irit.fr/pls/apex/f?p=9999:1', 'Problematic Paper Screener')}, check it by eye, and describe only what you can show.</p><div class="row"><a class="btn go" href="#toolkit">Open the toolkit</a><a class="btn" href="#check">${state.check.runs.length === 1 ? 'Take the second skills check' : 'Skills check'}</a><button id="again">Try again</button></div></div>`; v.querySelector('#again').onclick = () => { PAGES.final(); scrollTo(0, 0); }; });
  },
  check() {
    const runs = state.check.runs, bars = (r, t) => { const c = checkScore(r); return `<div><h3>${t}</h3><p style="margin:0">Real problems found: <b>${c.hits} of 4</b></p><div class="meter"><i style="width:${c.hits * 25}%"></i></div><p style="margin:0">False alarms: <b>${c.alarms} of 4</b></p><div class="meter b"><i style="width:${c.alarms * 25}%"></i></div></div>`; };
    const head = (t, l) => `<section class="band pink"><h1>${t}</h1><p class="lead" style="margin:0">${l}</p></section>`;
    const test = () => {
      const form = runs.length ? (runs[0].form === 'A' ? 'B' : 'A') : Math.random() < .5 ? 'A' : 'B', ans = [], ord = CHECK.map((_, i) => i), r = Art.rng(form === 'A' ? 3 : 8); for (let i = 7; i > 0; i--) { const j = r() * (i + 1) | 0; [ord[i], ord[j]] = [ord[j], ord[i]]; } let n = 0;
      main.innerHTML = head(runs.length ? 'Check your skills again' : 'Check your starting skills', 'Eight short passages from invented papers. Some have a problem and some are sound. Guessing is fine.') + '<section class="band"><p id="ckn" class="ui" role="status"></p><div class="paper"><p id="ckt" class="lead" style="margin:0"></p></div><div class="row"><button id="cky">I would question this</button><button id="ckf">This looks fine</button></div></section>';
      const show = () => { main.querySelector('#ckn').textContent = `Passage ${n + 1} of 8`; main.querySelector('#ckt').textContent = checkItem(ord[n], form).text; };
      const pick = v => { ans[ord[n]] = v; if (++n < 8) return show(); runs.push({ form, ans }); save(); PAGES.check(); scrollTo(0, 0); main.focus({ preventScroll: true }); };
      main.querySelector('#cky').onclick = e => e.detail > 1 || pick(1); main.querySelector('#ckf').onclick = e => e.detail > 1 || pick(0); // the second half of a double-click is ignored
      show();
    };
    if (!runs.length) return test();
    if (runs.length === 1) { main.innerHTML = head('Your starting point is saved', 'Take the lessons, then come back for a second set of passages. The answers appear after that, so they cannot affect your result.') + `<section class="band"><div class="two">${bars(runs[0], 'Before')}<div><h3>How to read this</h3><p>A good sleuth finds problems and leaves sound work alone. Questioning everything would find all four problems, but it would also raise four false alarms.</p><div class="row"><a class="btn go" href="#home">Go to the lessons</a><button id="ckgo">Take the second check</button></div></div></div></section>`; main.querySelector('#ckgo').onclick = test; return; }
    const it = runs.flatMap(r => CHECK.map((_, i) => ({ ...checkItem(i, r.form), a: r.ans[i] })));
    main.innerHTML = head('Before and after', 'Your two results, side by side.') + `<section class="band"><div class="two">${bars(runs[0], 'Before')}${bars(runs[1], 'After')}</div><p>With only eight passages each time, a change of one or two can be luck. Look at which topics you missed.</p><div class="row"><button id="ckc">Copy my result</button><span id="ckm" role="status"></span></div><p class="ui" style="font-size:15px;color:var(--soft)">The copied line has your answers and no name. Nothing is sent anywhere.</p></section>
    <section class="band pink"><h2>All sixteen passages</h2>${it.map(x => `<div class="lab ck"><p>${x.text}</p><p class="say ${!!x.a === x.bad ? 'ok' : 'no'}">${!!x.a === x.bad ? 'You were right' : x.bad ? 'You missed this problem' : 'This was a false alarm'}. ${x.why} <a href="#${x.lesson}">${x.topic} lesson</a></p></div>`).join('')}</section>`;
    main.querySelector('#ckc').onclick = async () => { const o = main.querySelector('#ckm'), t = checkCode(state.check); try { await navigator.clipboard.writeText(t); o.textContent = 'Copied.'; } catch (e) { o.textContent = t; } };
  },
  cases() {
    main.innerHTML = `<section class="band pink"><h1>Real cases</h1><p class="lead" style="margin:0">Fourteen stories from public records. A retraction means that a paper is no longer reliable. It does not by itself mean that anyone did wrong.</p></section>` + MODS.map((m, i) => `<section class="band deep ${i % 2 ? 'alt' : ''}"><div class="two">${caseHTML(m.case)}</div><div class="row"><a class="btn" style="color:#fbe4ec;border-color:#fbe4ec" href="#${m.id}">Learn this method</a></div></section>`).join('');
  },
  report() {
    const R = REPORT;
    main.innerHTML = `<section class="band pink"><h1>A complete sleuth report</h1><p class="lead" style="margin:0">This is what careful work looks like when it is finished. The paper is invented, and the report follows the order you can use for a real one.</p></section>
    <section class="band"><div class="two"><div><h2>The paper</h2><h3>${R.paper[0]}</h3><p>${R.paper[1]}</p><p class="quote">“${R.abstract}”</p></div><div><h2>What it contains</h2><ul>${R.facts.map(x => `<li>${x}</li>`).join('')}</ul></div></div></section>
    <section class="band pink"><h2>Claims and evidence</h2><div class="lab">${grid(['Claim', 'Where', 'Evidence found', 'Status'], R.claims)}</div></section>
    <section class="band"><h2>What the paper does well</h2><ul>${R.good.map(x => `<li>${x}</li>`).join('')}</ul></section>
    <section class="band pink"><h2>Concerns, most serious first</h2><p>Ordered by how far each one affects the main claims and how sure we are.</p>${R.items.map(x => `<article class="lab item"><div><h3>${x[0]}. ${x[1]}</h3><p class="ui">${x[2]}</p></div><p class="rate"><span>Severity: <b>${x[5]}</b></span><span>Confidence: <b>${x[6]}</b></span></p><dl><div><dt>Observation</dt><dd>${x[3]}</dd></div><div><dt>Fair explanation</dt><dd>${x[4]}</dd></div><div><dt>What would settle it</dt><dd>${x[7]}</dd></div></dl></article>`).join('')}</section>
    <section class="band"><h2>Do the parts agree?</h2><div class="lab" style="padding-inline:0;background:none">${grid(['Compared', 'Result'], R.layers)}</div></section>
    <section class="band deep"><h2>Judgement</h2><p class="lead">${R.end}</p><p><b>Not checked:</b> the raw data, the running of the code and the earlier literature.</p></section>
    <section class="band pink next"><a class="btn" href="#m14">Back to Judgement</a><a class="btn go" href="#m11">Next: say it so it can be checked</a></section>`;
  },
  glossary() {
    const all = MODS.flatMap(m => DEPTH[m.id].terms.map(t => [...t, m])).sort((x, y) => x[0].localeCompare(y[0], 'en'));
    main.innerHTML = `<section class="band pink"><h1>Glossary</h1><p class="lead" style="margin:0">${all.length} terms from the lessons, in plain words.</p></section><section class="band"><label style="max-width:420px">Search<input id="gq" type="search" placeholder="For example: leakage"></label><dl class="terms" id="gl" style="margin-top:26px"></dl></section>`;
    const q = main.querySelector('#gq'), go = () => { const s = q.value.trim().toLowerCase(); main.querySelector('#gl').innerHTML = all.filter(t => (t[0] + t[1]).toLowerCase().includes(s)).map(t => `<div><dt>${t[0]}</dt><dd>${t[1]} <a href="#${t[2].id}">${t[2].short}</a></dd></div>`).join('') || '<p>No term matches. Try a shorter word.</p>'; }; q.oninput = go; go();
  },
  toolkit() {
    const K = ['All', ...new Set(TOOLS.map(t => t[2]))];
    main.innerHTML = `<section class="band pink"><h1>Toolkit</h1><p class="lead" style="margin:0">Tools and reading for real investigations. All are free unless marked as paid.</p><div class="row"><a class="btn" href="#report">Example report</a><a class="btn" href="#glossary">Glossary</a></div></section><section class="band"><label style="max-width:420px">Search the tools<input id="tq" type="search" placeholder="For example: images"></label><div class="row" id="tk">${K.map((k, i) => `<button class="quiet" aria-pressed="${!i}">${k}</button>`).join('')}</div><div id="tl2" aria-live="polite"></div></section>
    <section class="band pink"><h2>First check of any paper</h2><ol style="columns:2 320px;gap:48px;padding-left:22px;max-width:1000px;margin:0">${['Search the title on PubPeer and Retraction Watch.', 'Write down the main claim, and find the figure or table that supports it.', 'Compare every number in the abstract with the results.', 'Read each figure caption and look for repeated panels.', 'Test three means with GRIM.', 'Recalculate one percentage and one F1 score.', 'Compare the sample size in the methods, tables and figures.', 'Check the ethics approval date against the start date.', 'Open five references and see whether they exist and fit.', 'Search one odd phrase in Google Scholar.', 'For AI: find where the data were split, and by what unit.', 'For quantum: find how many devices and what range were left out.', 'Before you report, write down one innocent explanation.'].map(x => `<li style="margin-bottom:10px;break-inside:avoid">${x}</li>`).join('')}</ol></section>
    <section class="band"><h2>Keep reading</h2>${READING.map(r => `<div class="tool" style="grid-template-columns:minmax(0,1fr) minmax(0,1.4fr)">${a(r[1], r[0])}<p>${r[2]}</p></div>`).join('')}</section>`;
    let k = 'All'; const q = main.querySelector('#tq'), go = () => { const s = q.value.toLowerCase(), r = TOOLS.filter(t => (k === 'All' || t[2] === k) && t.join(' ').toLowerCase().includes(s)); main.querySelector('#tl2').innerHTML = r.map(t => `<div class="tool">${a(t[1], t[0])}<p>${t[3]}</p><span>${t[2]}</span></div>`).join('') || '<p>No tool matches. Try a shorter word.</p>'; };
    q.oninput = go; main.querySelector('#tk').onclick = e => { const b = e.target.closest('button'); if (!b) return; k = b.textContent; main.querySelectorAll('#tk button').forEach(x => x.setAttribute('aria-pressed', x === b)); go(); }; go();
  }
};
function quiz(m, el) {
  el.innerHTML = m.quiz.map((q, i) => `<div class="q" data-q="${i}"><h3>${q[0]}</h3><div class="opts">${quizOrder(m, i).map(k => `<button data-k="${k}">${q[1][k]}</button>`).join('')}</div><p class="say" role="status"></p></div>`).join('') + '<div class="q" id="qend" hidden><p class="say" role="status"></p><button id="qagain" class="go">Try the questions again</button></div>';
  const mark = (i, k) => { const q = m.quiz[i], d = el.children[i], ok = k === q[2]; d.querySelectorAll('button').forEach(b => { const j = +b.dataset.k; b.disabled = true; if (j === q[2]) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); }); say(d.querySelector('.say'), (ok ? 'Correct. ' : 'Not quite. ') + q[3], ok); };
  const end = () => { const e = el.querySelector('#qend'), n = quizRight(m); e.hidden = !quizFull(m); if (e.hidden) return; const lab = m.labs.some(l => state.lab[l]); say(e.querySelector('.say'), `${n} of 3 correct. ` + (n < 2 ? 'You need two to finish this lesson.' : lab ? 'This lesson is complete.' : 'Try a lab above to finish this lesson.'), n >= 2); e.querySelector('button').hidden = n === 3; };
  Object.entries(state.quiz[m.id] || {}).forEach(([i, k]) => mark(+i, k)); end();
  el.onclick = e => {
    if (e.target.id === 'qagain') { delete state.quiz[m.id]; save(); quiz(m, el); el.querySelector('button').focus(); return; }
    const b = e.target.closest('.opts button'); if (!b || b.disabled) return; const i = +b.closest('.q').dataset.q; (state.quiz[m.id] ||= {})[i] = +b.dataset.k; mark(i, +b.dataset.k); save(); end();
  };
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
  const film = document.getElementById('film'); if (film) { film.pause(); if (film.src.startsWith('blob:')) URL.revokeObjectURL(film.src); film.removeAttribute('src'); film.load(); } // free the decoder
  m ? PAGES.mod(m) : (['cases', 'toolkit', 'final', 'check', 'report', 'glossary'].includes(k) ? PAGES[k]() : PAGES.home()); gel(); scrollTo(0, 0); if (!first) main.focus({ preventScroll: true }); first = false;
}
document.getElementById('skip').onclick = e => { e.preventDefault(); main.focus(); };
document.getElementById('reset').onclick = e => { const b = e.target; if (b.dataset.sure) { state = blank(); try { localStorage.removeItem(RECORD); } catch (x) {} save(); delete b.dataset.sure; b.textContent = 'Reset my progress'; document.getElementById('resetmsg').textContent = 'Progress cleared.'; route(); } else { b.dataset.sure = 1; b.textContent = 'Select again to clear everything'; } };
addEventListener('hashchange', route); route(); window.sleuthReady = true;
