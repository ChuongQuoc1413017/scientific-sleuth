// Procedural "micrographs". Every specimen picture in the course is drawn here, so none belongs to a real paper.
const Art = {
  rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
  canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; },
  blob(g, x, y, rx, ry, rot, r, wob = .18) {
    g.beginPath(); const n = 9, p = [];
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = 1 + (r() - .5) * 2 * wob, u = Math.cos(a) * rx * k, v = Math.sin(a) * ry * k; p.push([x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot)]); }
    for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; i ? g.quadraticCurveTo(a[0], a[1], m[0], m[1]) : g.moveTo(m[0], m[1]); }
    const a = p[0], b = p[1]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.closePath();
  },
  nucleus(g, x, y, s, rot, r) {
    Art.blob(g, x, y, s, s * (.6 + r() * .3), rot, r, .12);
    g.fillStyle = ['#5b3a93', '#6a4aa3', '#4c2d80', '#7657ab'][r() * 4 | 0]; g.fill();
    g.strokeStyle = 'rgba(42,18,69,.55)'; g.lineWidth = Math.max(1, s * .12); g.stroke();
    g.fillStyle = 'rgba(42,18,69,.7)';
    for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(x + (r() - .5) * s * .8, y + (r() - .5) * s * .6, s * .15, 0, 7); g.fill(); }
  },
  gland(g, x, y, R, r, k = 1) {
    const sq = .65 + r() * .35, rot = r() * 3;
    Art.blob(g, x, y, R * 1.25, R * 1.25 * sq, rot, r, .1); g.fillStyle = '#d987ad'; g.fill();
    Art.blob(g, x, y, R * .62, R * .62 * sq, rot, r, .25); g.fillStyle = '#fff3f6'; g.fill(); g.strokeStyle = '#c56b98'; g.lineWidth = 2 * k; g.stroke();
    const n = Math.round(R / (5.2 * k));
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, u = Math.cos(a) * R * .95, v = Math.sin(a) * R * .95 * sq; Art.nucleus(g, x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot), (6.5 + r() * 2) * k, a + rot, r); }
  },
  tissue(w, h, seed, k = 1) { // stained tissue section
    const c = Art.canvas(w, h), g = c.getContext('2d'), r = Art.rng(seed);
    g.fillStyle = '#f3b1c8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h / (5200 * k * k); i++) { // fibres
      const x = r() * w, y = r() * h, l = (60 + r() * 130) * k, a = .35 + Math.sin(x / (300 * k)) * .7 + (r() - .5) * .4;
      g.strokeStyle = ['rgba(222,120,163,.45)', 'rgba(250,214,226,.8)', 'rgba(233,146,182,.6)'][r() * 3 | 0]; g.lineWidth = (3 + r() * 9) * k; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + .5) * l / 2, y + Math.sin(a + .5) * l / 2, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    const placed = [];
    for (let i = 0; i < 400 && placed.length < w * h / (30000 * k * k); i++) { const R = (26 + r() * 34) * k, x = r() * w, y = r() * h; if (placed.every(p => Math.hypot(p[0] - x, p[1] - y) > (p[2] + R) * 1.35)) { placed.push([x, y, R]); } }
    for (let i = 0; i < w * h / (1500 * k * k); i++) { const x = r() * w, y = r() * h; if (placed.every(p => Math.hypot(p[0] - x, p[1] - y) > p[2] * 1.4)) Art.nucleus(g, x, y, (4 + r() * 3.5) * k, r() * 3, r); }
    placed.forEach(p => Art.gland(g, p[0], p[1], p[2], r, k));
    return c;
  },
  culture(w, h, seed, n = 16) { // fluorescence-style cell culture
    const c = Art.canvas(w, h), g = c.getContext('2d'), r = Art.rng(seed);
    g.fillStyle = '#0d0716'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, s = w * (.05 + r() * .05), a = r() * 3;
      Art.blob(g, x, y, s * 1.9, s * 1.1, a, r, .38); g.fillStyle = `rgba(54,214,195,${.25 + r() * .3})`; g.fill(); g.strokeStyle = 'rgba(120,255,235,.5)'; g.lineWidth = w / 260; g.stroke();
      Art.blob(g, x, y, s * .62, s * .48, a, r, .1); g.fillStyle = `rgba(214,92,200,${.75 + r() * .25})`; g.fill();
    }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${r() * .35})`; g.fillRect(r() * w, r() * h, w / 160, w / 160); }
    return c;
  },
  blot(w, h, seed, lanes = 5) { // western-blot-style strip
    const c = Art.canvas(w, h), g = c.getContext('2d'), r = Art.rng(seed);
    g.fillStyle = '#d9d6dc'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(60,50,70,${r() * .09})`; g.fillRect(r() * w, r() * h, 1 + r() * 5, 1 + r() * 3); }
    for (let i = 0; i < lanes; i++) {
      const x = w * (i + .5) / lanes, bw = w / lanes * .38, y = h * (.45 + (r() - .5) * .12), d = .35 + r() * .65;
      for (let k = 5; k > 0; k--) { Art.blob(g, x + (r() - .5) * 3, y, bw * (.75 + k * .07), h * (.06 + k * .025), (r() - .5) * .12, r, .14); g.fillStyle = `rgba(25,18,32,${d * .28})`; g.fill(); }
    }
    return c;
  },
  xrd(seed, noiseSeed, n = 420) { // diffraction pattern: shared peaks, separate detector noise
    const r = Art.rng(seed), q = Art.rng(noiseSeed), pk = Array.from({ length: 6 }, () => [.08 + r() * .84, .2 + r() * .75, .006 + r() * .006]);
    return Array.from({ length: n }, (_, i) => { const x = i / (n - 1); let y = .12 + .1 * Math.exp(-(((x - .25) / .2) ** 2)); for (const p of pk) y += p[1] * .7 * Math.exp(-(((x - p[0]) / p[2]) ** 2)); return y + (q() - .5) * .075; });
  }
};
