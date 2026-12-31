// Procedural measurement maps. Every specimen picture in the course is calculated here, so none belongs to a real paper.
const Art = {
  rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
  canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; },
// Blue, white and vermilion scale used for Wigner functions; dark-to-gold scale used for heat maps.
  ramp(stops) { return Array.from({ length: 256 }, (_, i) => { const t = i / 255 * (stops.length - 1), k = Math.min(stops.length - 2, t | 0), f = t - k; return stops[k].map((c, n) => c + (stops[k + 1][n] - c) * f | 0); }); },
  put(w, h, map, value) { const c = Art.canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data; let p = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = value(x, y), q = map[v < 0 ? 0 : v > 1 ? 255 : v * 255 | 0]; d[p++] = q[0]; d[p++] = q[1]; d[p++] = q[2]; d[p++] = 255; } g.putImageData(im, 0, 0); return c; },
  // Value of one quantum state at a point: 0 to 5 are ring (Fock) states, 6 is a pair with fringes (a cat state), 7 is squeezed.
  state(kind, u, v) {
    const r2 = u * u + v * v;
    if (kind < 6) { const z = 2 * r2; let a = 1, b = 1 - z; if (!kind) b = 1; for (let n = 1; n < kind; n++) { const c = ((2 * n + 1 - z) * b - n * a) / (n + 1); a = b; b = c; } return (kind % 2 ? -1 : 1) * b * Math.exp(-r2); }
    if (kind === 6) return .8 * Math.exp(-((u - 2) ** 2 + v * v)) + .8 * Math.exp(-((u + 2) ** 2 + v * v)) + Math.cos(5.4 * v) * Math.exp(-r2);
    return .9 * Math.exp(-(u * u / 3.4 + v * v * 3.4));
  },
  // A landscape of quantum states. extra: more states, as [x, y, size, angle, kind]; they keep the space around them clear.
  // noise: random speckle, so that a real copy can be told from two similar states.
  wigner(w, h, seed, k = 1, extra = [], noise = 0) {
    const r = Art.rng(seed), S = [...extra], area = 15000 * k * k, st = Math.max(2, Math.round(2 * k)), W = Math.ceil(w / st) + 2, H = Math.ceil(h / st) + 2, F = new Float32Array(W * H);
    for (let i = 0; i < 900 && S.length - extra.length < w * h / area; i++) { const s = (15 + r() * 13) * k, x = r() * w, y = r() * h; if (S.every((q, n) => Math.hypot(q[0] - x, q[1] - y) > (q[2] + s) * (n < extra.length ? 2.1 : 1.75))) S.push([x, y, s, r() * 6.28, [1, 2, 3, 6, 6, 4, 7, 6][r() * 8 | 0]]); }
    const add = (x, y, s, a, kind) => { const R = s * 4.2, ca = Math.cos(a), sa = Math.sin(a); for (let j = Math.max(0, (y - R) / st | 0); j < Math.min(H, (y + R) / st); j++) for (let i = Math.max(0, (x - R) / st | 0); i < Math.min(W, (x + R) / st); i++) { const dx = (i * st - x) / s, dy = (j * st - y) / s; F[j * W + i] += Art.state(kind, dx * ca + dy * sa, dy * ca - dx * sa); } };
    S.forEach(q => add(...q));
    const A = r() * 6, B = r() * 6, ns = Art.rng(seed + 9), map = Art.DIV ||= Art.ramp([[6, 32, 120], [28, 86, 214], [126, 168, 246], [236, 242, 255], [255, 170, 138], [240, 72, 32], [150, 22, 10]]);
    return Art.put(w, h, map, (x, y) => { const X = x / st, Y = y / st, i = X | 0, j = Y | 0, f = X - i, q = Y - j, o = j * W + i, v = (F[o] * (1 - f) + F[o + 1] * f) * (1 - q) + (F[o + W] * (1 - f) + F[o + W + 1] * f) * q + .07 * Math.sin(x / (61 * k) + A + Math.sin(y / (83 * k)) * 1.3) * Math.sin(y / (47 * k) + B); const q0 = Math.round((.5 + v * .5) * 22) / 22; return noise ? q0 + (ns() - .5) * noise : q0; });
  },
  dots(w, h, seed) { // charge stability diagram of a double quantum dot
    const r = Art.rng(seed), a = .16 + r() * .18, b = .14 + r() * .2, p = .19 + r() * .07, q = .2 + r() * .08, X = r(), Y = r(), m = .012 + r() * .02, ns = Art.rng(seed + 5), blob = Array.from({ length: 5 }, () => [r(), r(), .03 + r() * .05, .25 + r() * .5]);
    const map = Art.HEAT ||= Art.ramp([[9, 18, 58], [28, 52, 140], [58, 120, 200], [130, 214, 206], [255, 236, 120]]), tri = v => Math.abs(v - Math.round(v));
    return Art.put(w, h, map, (x, y) => { const u = x / w, v = y / h, i = Math.floor((u + a * v) / p + X), j = Math.floor((v + b * u) / q + Y), d = tri((u + a * v + (j % 2) * m) / p + X), e = tri((v + b * u + (i % 2) * m) / q + Y); let z = .12 + ((i + j) % 2 ? .07 : 0) + .8 * Math.exp(-((d * p / .008) ** 2)) + .62 * Math.exp(-((e * q / .008) ** 2)); for (const c of blob) z += c[3] * Math.exp(-(((u - c[0]) ** 2 + (v - c[1]) ** 2) / c[2] ** 2)); return z * (.82 + .18 * u) + (ns() - .5) * .1; });
  },
  attention(w, h, seed, n = 14) { // attention map: one row per word, one column per word attended to
    const r = Art.rng(seed), M = Array.from({ length: n * n }, (_, i) => { const x = i % n, y = i / n | 0; return .06 + r() ** 5 * .9 + (Math.abs(x - y) < 1 ? .35 * r() : 0); }), c = [r() * n | 0, r() * n | 0];
    for (let i = 0; i < n; i++) { M[i * n + c[0]] += .15 + r() * .5; M[c[1] * n + i] += r() * .35; }
    const map = Art.HOT ||= Art.ramp([[12, 24, 70], [44, 66, 160], [150, 80, 150], [240, 92, 50], [255, 226, 90]]);
    return Art.put(w, h, map, (x, y) => { const X = x / w * n, Y = y / h * n; return (X % 1) * w / n < 1.6 || (Y % 1) * h / n < 1.6 ? .02 : M[(Y | 0) * n + (X | 0)]; });
  },
  scan(seed, noiseSeed, n = 420) { // microwave scan: shared peaks, separate amplifier noise
    const r = Art.rng(seed), q = Art.rng(noiseSeed), pk = Array.from({ length: 6 }, () => [.08 + r() * .84, .2 + r() * .75, .006 + r() * .006]);
    return Array.from({ length: n }, (_, i) => { const x = i / (n - 1); let y = .12 + .1 * Math.exp(-(((x - .25) / .2) ** 2)); for (const p of pk) y += p[1] * .7 * Math.exp(-(((x - p[0]) / p[2]) ** 2)); return y + (q() - .5) * .075; });
  }
};
