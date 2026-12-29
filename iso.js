/* ═══ Чертежи товаров ═══
   Все картинки рисуются кодом: каждая фигура ниже собрана из деталей в изометрии.
   ISO.svg(['sheets', 4, 8, '#d8ae6c', 'osb']) вернёт готовый <svg>. */

const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));

const ISO = (() => {
  let bb;
  const pj = ([a, b, c]) => {
    const x = (a - b) * .866, y = (a + b) * .5 - c;
    if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
    return [x, y];
  };
  const tone = (h, k) => {
    const n = parseInt(h.slice(1), 16);
    return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1) * 2).toString(16).padStart(2, '0')).join('');
  };
  const poly = (p, c) => `<polygon points="${p.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')}" fill="${c}"/>`;
  const quad = (p, c) => poly(p.map(pj), c);
  const hull = p => {
    p = p.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const half = q => { const o = []; for (const c of q) { while (o.length > 1) { const [a, b] = o.slice(-2); if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) <= 0) o.pop(); else break; } o.push(c); } o.pop(); return o; };
    return half(p).concat(half(p.reverse()));
  };
  const box = (x, y, z, w, d, h, c, kx = .74) => {
    const X = x + w, Y = y + d, Z = z + h;
    return quad([[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]], tone(c, kx)) +
      quad([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], tone(c, .88)) +
      quad([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], tone(c, 1.08));
  };
  const ci = many(22, i => [Math.cos(i / 11 * Math.PI), Math.sin(i / 11 * Math.PI)]);
  const hex = many(6, i => [Math.cos(i / 3 * Math.PI), Math.sin(i / 3 * Math.PI)]);
  const sq = ci.map(([a, b]) => [Math.sign(a) * Math.abs(a) ** .4, Math.sign(b) * Math.abs(b) ** .4]);
  const ring = (ax, [x, y, z], pr, R, t, s) => pr.map(([u, v]) => {
    u *= (R[0] || R) * s; v *= (R[1] || R) * s;
    return ax === 'z' ? [x + u, y + v, z + t] : ax === 'x' ? [x + t, y + u, z + v] : [x + u, y + t, z + v];
  });
  /* тело вдоль оси: stops = [[смещение, масштаб, цвет], …] */
  const loft = (ax, o, pr, R, stops, c) => {
    let h = '';
    for (let i = 1; i < stops.length; i++) {
      const a = ring(ax, o, pr, R, ...stops[i - 1]).map(pj), b = ring(ax, o, pr, R, ...stops[i]).map(pj), k = stops[i - 1][2] || c;
      h += poly(hull(a.concat(b)), tone(k, ax === 'z' ? .9 : .84)) + poly(b, tone(k, 1.06));
    }
    return h;
  };
  const cap = (ax, o, pr, R, c) => quad(ring(ax, o, pr, R, 0, 1), c);
  /* тонкий лист по ломаной, вытянутый вдоль y */
  const strip = (ln, [x, y, z], len, c) => ln.slice(1).map((b, i) => {
    const a = ln[i], du = b[0] - a[0], dv = b[1] - a[1], k = Math.abs(dv) / (Math.hypot(du, dv) || 1);
    return { d: a[0] + b[0] + a[1] + b[1], s: quad([[x + a[0], y, z + a[1]], [x + b[0], y, z + b[1]], [x + b[0], y + len, z + b[1]], [x + a[0], y + len, z + a[1]]], tone(c, dv * du < 0 ? 1 - k * .3 : 1.08 - k * .2)) };
  }).sort((a, b) => a.d - b.d).map(q => q.s).join('');
  const rnd = i => { const v = Math.sin(i * 91.7) * 4375.5; return v - Math.floor(v); };
  const W = '#c89b62', M = '#aab4ba', O = '#d4500a', K = '#2f3235';

  const SH = {
    sheets: (n, t, c, kind) => many(n, i => {
      const z = i * (t + 9); let s = box(0, 0, z, 90, 130, t, c);
      if (kind === 'ply') for (let k = 1; k < 3; k++) { const h = z + t * k / 3; s += quad([[90, 0, h], [90, 130, h]], 'none') + quad([[0, 130, h], [90, 130, h]], 'none'); }
      if (kind === 'osb' && i === n - 1) s += `<g stroke="none">${many(46, k => { const x = 4 + rnd(k) * 72, y = 4 + rnd(k + 99) * 110, a = rnd(k + 7) * 3, l = 7, dx = Math.cos(a) * l, dy = Math.sin(a) * l; return quad([[x, y, z + t], [x + dx + 3, y + dy, z + t], [x + dx + 5, y + dy + 5, z + t], [x + 2, y + 5, z + t]].map(p => [Math.min(p[0], 90), Math.min(p[1], 130), p[2]]), tone(c, k % 2 ? .84 : 1.2)); }).join('')}</g>`;
      return s;
    }),
    boards: (c, nx, nz, w, t) => many(nx * nz, i => { const k = i % nx, r = i / nx | 0; return box(k * (w + 2), rnd(i) * 8, r * (t + 4), w, 130, t, tone(c, .94 + rnd(i + 3) * .1)); }),
    lam: c => many(6, i => box(i * 18, i % 2 * 16, 0, 17, 116, 5, tone(c, .9 + rnd(i) * .16))),
    cprof: (c, n, w, h) => many(n, i => strip([[4, h], [0, h], [0, 0], [w, 0], [w, h], [w - 4, h]], [i * (w + 9), 0, 0], 130, c)),
    angle: (c, n) => many(n, i => strip([[0, 24], [0, 0], [24, 0]], [i * 15, i * 2, i * 6], 120, c)),
    ridge: c => many(3, i => strip([[0, 0], [6, 3], [34, 26], [62, 3], [68, 0]], [0, 0, i * 12], 120, c)),
    gutter: c => many(2, i => strip(many(11, k => [30 - Math.cos(k / 10 * Math.PI) * 28, 28 - Math.sin(k / 10 * Math.PI) * 28]), [i * 66, 0, 0], 120, c)),
    corr: (c, kind) => many(2, i => `<g stroke-opacity=".45">`+ strip(kind === 'wave' ? many(25, k => [k * 5, Math.sin(k * 1.047) * 6]) : many(24, k => [(k >> 1) * 10 + (k % 2 ? 7 : 0), (k + 1 >> 1) % 2 ? 9 : 0]), [0, 0, i * 26], 120, c) + '</g>'),
    bag: (c, s, n) => many(n, i => loft('y', [i % 2 * 5, 0, i * 27], sq, [36, 13], [[0, .84, c], [8, 1, c], [36, 1, s], [66, 1, c], [94, 1, c], [102, .84]], c)),
    bucket: (c, l) => [loft('z', [0, 0, 0], ci, 34, [[0, .82, c], [16, .87, l], [44, .95, c], [58, 1]], c), loft('z', [0, 0, 60], ci, 34, [[0, 1.08], [6, 1.08]], l), loft('z', [0, 0, 67], ci, 34, [[0, .9], [3, .9]], l)],
    can: c => many(2, i => loft('z', [i * 58, 0, 0], ci, 26, [[0, 1, M], [4, .97, c], [46, 1, M], [52, 1, M], [52, .86, M], [54, .86]], c)),
    canister: (c, l) => [box(0, 0, 0, 60, 34, 74, c) + quad([[8, 34, 14], [52, 34, 14], [52, 34, 52], [8, 34, 52]], l), box(6, 12, 80, 26, 8, 8, c), loft('z', [46, 17, 76], ci, 8, [[0, 1], [12, 1]], l)],
    tube: (c, l) => many(3, i => loft('z', [i * 30, 0, 0], ci, 12, [[0, 1, c], [16, 1, l], [44, 1, c], [70, 1, '#d9dcdc'], [73, .34, '#d9dcdc'], [104, .12]], c)),
    spray: c => many(2, i => loft('z', [i * 44, 0, 0], ci, 17, [[0, 1, M], [4, 1, c], [58, 1, '#f4f4f1'], [72, 1, M], [80, .6, K], [94, .5]], c)),
    roll: (c, n, R, L) => many(n, i => loft('x', [0, i * (2 * R + 4), R], ci, R, [[0, 1], [L, 1]], c) + cap('x', [L, i * (2 * R + 4), R], ci, R * .72, tone(c, .96)) + cap('x', [L, i * (2 * R + 4), R], ci, R * .34, K)),
    pipe: (c, n, r, hole) => { const b = Math.ceil(n * .6); return many(n, i => { const up = i >= b, k = up ? i - b : i, p = [k * r * 2.1 + (up ? r * 1.05 : 0), 0, up ? r * 1.85 : 0]; return loft('y', p, ci, r, [[0, 1], [130, 1]], c) + (hole ? cap('y', [p[0], 130, p[2]], ci, r * .74, K) : cap('y', [p[0], 130, p[2]], ci, r * .5, tone(c, .9))); }); },
    sqpipe: (c, n) => many(n, i => { const x = i % 3 * 28 + (i > 2 ? 14 : 0), z = i > 2 ? 27 : 0; return box(x, 0, z, 24, 130, 24, c) + quad([[x + 4, 130, z + 4], [x + 20, 130, z + 4], [x + 20, 130, z + 20], [x + 4, 130, z + 20]], K); }),
    rebar: (c, n) => many(n, i => { const b = Math.ceil(n * .6), up = i >= b; return loft('y', [(up ? i - b + .5 : i) * 18, 0, up ? 12 : 0], ci, 6, many(12, k => [k * 11.5, k % 2 ? 1.2 : .85]), c); }),
    brick: (c, hole) => [[0, 0, 0], [0, 58, 0], [0, 29, 33]].map(([x, y, z], i) => box(x, y, z, 112, 52, 30, tone(c, .95 + i * .05)) + (hole ? many(6, k => cap('z', [x + 22 + k % 3 * 34, y + 15 + (k / 3 | 0) * 22, z + 30], ci, 7, tone(c, .4))).join('') : '')),
    block: (c, hole) => [[0, 0, 0], [0, 48, 0], [0, 24, 47]].map(([x, y, z]) => box(x, y, z, 110, 44, 44, c) + (hole ? many(2, k => quad([[x + 10 + k * 48, y + 9, z + 44], [x + 52 + k * 48, y + 9, z + 44], [x + 52 + k * 48, y + 35, z + 44], [x + 10 + k * 48, y + 35, z + 44]], tone(c, .42))).join('') : '')),
    tile: (a, b) => many(9, i => box(i % 3 * 34, (i / 3 | 0) * 34, 0, 32, 32, 5, (i % 3 + (i / 3 | 0)) % 2 ? b : a)),
    batt: (c, n, t) => many(n, i => loft('z', [0, 0, i * (t + 5)], sq, [48, 66], [[0, 1], [t, 1]], c)),
    mesh: (c, n, m) => [...many(n, i => box(i * 90 / (n - 1), 0, 0, 3, 110, 3, c)), many(m, i => box(0, i * 107 / (m - 1), 3, 93, 3, 3, c)).join('')],
    ring: c => many(4, i => loft('z', [0, 0, i * 11], ci, 48, [[0, .96], [2, 1], [8, 1], [10, .96]], c) + (i === 3 ? cap('z', [0, 0, 43], ci, 32, tone(c, .7)) + cap('z', [0, 0, 43], ci, 27, tone(c, .3)) : '')),
    disc: (c, l) => [loft('z', [0, 0, 0], ci, 54, [[0, 1], [4, 1]], c) + cap('z', [0, 0, 4], ci, 30, l) + cap('z', [0, 0, 4], ci, 10, K)],
    nut: (c, round) => many(2, i => loft('z', [i * 58, 0, 0], round ? ci : hex, 28, [[0, 1], [round ? 34 : 20, 1]], c) + cap('z', [i * 58, 0, round ? 34 : 20], ci, round ? 24 : 15, K)),
    screw: (c, L, st) => many(3, i => { const n = Math.floor((L - 10) / st); return loft('x', [0, i * 24, 0], ci, 5, [[0, .1], ...many(n, k => [10 + k * st, k % 2 ? 1.35 : .85]), [L + 6, .95], [L + 13, 2.2], [L + 16, 2.2]], c) + cap('x', [L + 16, i * 24, 0], ci, 4, K); }),
    nail: c => many(4, i => loft('x', [i % 2 * 8, i * 17, 0], ci, 3, [[0, .1], [12, 1], [100, 1], [100, 2.6], [103, 2.6]], c)),
    anchor: (c, nail) => many(3, i => loft('x', [0, i * 26, 0], ci, 7, [[0, .7], ...many(8, k => [5 + k * 6, k % 2 ? 1.15 : .85]), [60, 1], [60, 1.4], [63, 1.4]], c) + (nail ? loft('x', [63, i * 26, 0], ci, 4, [[0, 1], [26, 1], [26, 2], [30, 2]], M) : cap('x', [63, i * 26, 0], ci, 5, K))),
    umbrella: c => many(3, i => loft('z', [i * 46, 0, 0], ci, 4, [[0, .4], [10, 1], [80, 1]], c) + loft('z', [i * 46, 0, 80], ci, 26, [[0, 1], [3, 1]], c) + cap('z', [i * 46, 0, 83], ci, 5, K)),
    bolt: (c, L) => many(2, i => loft('x', [0, i * 38, 0], ci, 7, [...many(9, k => [k * 5, k % 2 ? 1.1 : .92]), [L, 1]], c) + loft('x', [L, i * 38, 0], hex, 15, [[0, 1], [11, 1]], c)),
    hammer: () => [box(-24, -16, -8, 50, 16, 16, M), loft('y', [0, 0, 0], sq, [6, 5], [[0, .8, W], [50, .9, O], [110, 1.1]], W)],
    level: c => [box(0, 0, 0, 14, 140, 26, c) + quad([[14, 58, 8], [14, 82, 8], [14, 82, 18], [14, 58, 18]], '#b9e05a') + quad([[14, 12, 6], [14, 24, 6], [14, 24, 20], [14, 12, 20]], '#b9e05a') + quad([[14, 116, 6], [14, 128, 6], [14, 128, 20], [14, 116, 20]], '#b9e05a')],
    tape: (c = O) => [box(6, 20, -24, 14, 70, 1, '#f0cf3a'), loft('x', [0, 0, 0], sq, 28, [[0, 1], [26, 1]], c) + cap('x', [26, 0, 0], ci, 18, K)],
    spatula: (c = M) => [box(0, 0, 0, 74, 28, 2, c), box(32, 28, 0, 10, 12, 4, c), loft('y', [37, 40, 2], sq, [10, 7], [[0, .8], [46, 1]], O)],
    trowel: () => [box(0, 0, 0, 44, 104, 2, M), box(20, 26, 2, 4, 4, 14, K), box(20, 74, 2, 4, 4, 14, K), loft('y', [22, 14, 21], sq, [6, 5], [[0, 1], [76, 1]], W)],
    roller: c => [loft('x', [0, 0, 0], sq, 17, [[0, .92], [4, 1], [76, 1], [80, .92]], c) + cap('x', [80, 0, 0], ci, 5, K), box(80, -2, -2, 12, 4, 4, M) + box(90, 0, -2, 4, 44, 4, M) + box(40, 42, -2, 54, 4, 4, M), loft('y', [42, 46, 0], ci, 7, [[0, .7], [10, 1], [56, .9]], O)],
    brush: (c = '#4a3728') => [box(2, 0, 0, 40, 40, 10, c), box(0, 40, -1, 44, 14, 12, M), loft('y', [22, 54, 5], sq, [12, 5], [[0, 1.4], [14, .7], [56, 1]], O)],
    knife: (c = O) => [quad([[4, 0, 6], [14, 12, 6], [14, 44, 6], [4, 44, 6]], '#d5dbde'), box(0, 40, 0, 18, 92, 10, c) + box(5, 62, 10, 8, 16, 3, K)],
    saw: () => [quad([[8, 0, 4], [18, 0, 4], ...many(13, k => [20 + k * 1.4 + (k % 2 ? 4 : 0), k * 8, 4]), [40, 100, 4], [2, 100, 4]], '#cdd4d7'), box(0, 98, 0, 44, 32, 9, O) + quad([[12, 106, 9], [32, 106, 9], [32, 120, 9], [12, 120, 9]], K)],
    bit: c => many(3, i => loft('x', [0, i * 26, 0], ci, 6, [[0, .1], ...many(12, k => [6 + k * 6, k % 2 ? 1.1 : .7]), [80, .8], [110, .8]], c)),
    shovel: () => [loft('y', [0, 0, 0], ci, 4, [[0, 1], [110, 1]], W), quad([[-20, 108, 2], [20, 108, 2], [22, 140, 2], [0, 160, 2], [-22, 140, 2]], M)],
    ladder: () => [box(0, 0, 0, 5, 5, 120, M), ...many(5, i => box(5, 0, 14 + i * 24, 40, 12, 4, i === 4 ? O : M)), box(45, 0, 0, 5, 5, 120, M)],
    helmet: c => [loft('z', [0, 0, 0], ci, 40, [[0, 1.2], [4, 1.18]], c), loft('z', [0, 0, 4], ci, 40, [[0, 1], [12, .97], [24, .85], [34, .62], [40, .34], [42, .1]], c), loft('y', [0, -28, 40], sq, [5, 3], [[0, 1], [54, 1]], c)],
    gloves: (c, l) => many(2, g => many(4, i => box(g * 62 + i * 10, -26 - (i % 3 ? 7 : 0), 0, 8.5, 34, 7, l)).join('') + box(g * 62 + 40, 4, 0, 14, 12, 7, l) + box(g * 62, 6, 0, 39, 36, 8, l) + box(g * 62, 42, 0, 39, 24, 8, c)),
    carton: (c, l) => [box(0, 0, 0, 78, 52, 46, c) + quad([[14, 52, 10], [64, 52, 10], [64, 52, 34], [14, 52, 34]], l) + quad([[34, 0, 46], [44, 0, 46], [44, 52, 46], [34, 52, 46]], l), box(18, 8, 50, 44, 36, 20, c)],
    socket: (c, holes) => many(2, i => { const x = i * 68; return box(x, 0, 0, 62, 62, 7, c) + (holes ? loft('z', [x + 31, 31, 7], ci, 21, [[0, 1], [4, 1]], c) + cap('z', [x + 31, 31, 11], ci, 16, tone(c, .85)) + cap('z', [x + 23, 31, 11], ci, 3.5, K) + cap('z', [x + 39, 31, 11], ci, 3.5, K) : box(x + 9, 9, 7, 44, 44, 5, c)); }),
    breaker: c => many(4, i => box(i * 20, 0, 0, 18, 40, 70, c) + box(i * 20 + 5, 40, 30, 8, 8, 12, i % 2 ? O : K)),
    bulb: () => many(2, i => loft('z', [i * 62, 0, 0], ci, 28, [[0, .3, M], [5, .4, M], [9, .36, M], [13, .42, M], [18, .4, '#f3f3ef'], [36, .62, '#fff1b0'], [50, .96, '#fff1b0'], [62, 1, '#fff1b0'], [74, .86, '#fff1b0'], [82, .56, '#fff1b0'], [86, .2]], M)),
    panel: (a, b) => [box(0, 0, 0, 104, 104, 7, a), box(9, 9, 12, 86, 86, 3, b)],
    tee: c => [loft('y', [0, 0, 0], ci, 16, [[0, 1.25], [16, 1.25], [16, 1], [70, 1], [70, 1.25], [86, 1.25]], c) + cap('y', [0, 86, 0], ci, 14, K), loft('z', [0, 43, 12], ci, 16, [[0, 1], [22, 1], [22, 1.25], [36, 1.25]], c) + cap('z', [0, 43, 48], ci, 14, K)],
    valve: c => [loft('y', [0, 0, 0], ci, 15, [[0, 1.2], [16, 1.2], [20, 1], [28, 1.5], [54, 1.5], [62, 1], [66, 1.2], [82, 1.2]], '#c9a94a') + cap('y', [0, 82, 0], ci, 11, K), loft('z', [0, 41, 20], ci, 6, [[0, 1], [12, 1]], M), box(-8, 34, 33, 16, 70, 6, c)],
    mixer: (c = '#c3cbcf') => [loft('z', [0, 0, 0], ci, 14, [[0, 1.5], [5, 1.5], [5, 1], [56, 1]], c), loft('y', [0, 6, 46], sq, [7, 5], [[0, 1], [74, .9]], c), loft('z', [0, 74, 30], ci, 6, [[0, 1], [12, 1]], c), box(-5, -10, 62, 10, 48, 6, c)],
    sink: c => [box(0, 0, 0, 104, 74, 22, c) + quad([[12, 14, 22], [92, 14, 22], [92, 64, 22], [12, 64, 22]], tone(c, .7)) + quad([[18, 20, 22], [86, 20, 22], [86, 58, 22], [18, 58, 22]], tone(c, .84)) + cap('z', [52, 40, 22], ci, 5, K)],
    toilet: () => [box(-28, -44, 30, 56, 22, 52, '#f6f6f3') + box(-30, -46, 84, 60, 26, 5, '#f6f6f3'), loft('z', [0, 12, 0], ci, 28, [[0, .72], [16, .6], [34, 1.05], [40, 1.12]], '#f2f2ee'), loft('z', [0, 12, 41], ci, 32, [[0, 1], [4, 1]], '#fafaf7') + cap('z', [0, 12, 45], ci, 20, '#9fb6bf')],
    radiator: () => many(8, i => box(i * 13, 0, 0, 11, 16, 84, '#f4f4f1')),
    boiler: () => [loft('z', [0, 0, 0], ci, 36, [[0, .8, '#f4f4f1'], [8, 1, '#f4f4f1'], [96, 1, '#f4f4f1'], [106, .8]], '#f4f4f1'), box(-6, 34, 20, 14, 6, 14, O), loft('z', [-14, 30, -16], ci, 4, [[0, 1], [14, 1]], '#3f73b0') + loft('z', [14, 26, -16], ci, 4, [[0, 1], [14, 1]], '#c43a26')],
    door: c => [box(0, 0, 0, 74, 7, 150, c) + [[10, 12, 54], [10, 78, 60]].map(([x, z, h]) => quad([[x, 7, z], [64, 7, z], [64, 7, z + h], [x, 7, z + h]], tone(c, .78)) + quad([[x + 4, 7, z + 4], [60, 7, z + 4], [60, 7, z + h - 4], [x + 4, 7, z + h - 4]], tone(c, .94))).join(''), box(64, 7, 70, 5, 8, 5, '#c9a94a')],
    handle: c => many(2, i => loft('y', [0, 0, i * -46], ci, 16, [[0, 1], [6, 1]], c) + loft('y', [0, 6, i * -46], ci, 6, [[0, 1], [16, 1]], c) + box(-4, 18, i * -46 - 5, 62, 9, 10, c)),
    lock: (c = M) => [box(0, 0, 0, 16, 52, 74, c) + box(16, 12, 48, 12, 14, 10, '#c9a94a') + quad([[16, 20, 14], [16, 32, 14], [16, 32, 32], [16, 20, 32]], K), box(-2, 52, -14, 20, 4, 102, tone(c, 1.1))],
    hinge: (c = '#c9a94a') => [box(0, 0, 0, 40, 84, 4, c), loft('y', [45, 0, 3], ci, 6, many(7, k => [k * 14, k % 2 ? 1 : .94]), c), box(50, 0, 0, 40, 84, 4, c)].map((s, i) => i === 1 ? s : s + many(3, k => cap('z', [i ? 72 : 18, 16 + k * 26, 4], ci, 4, K)).join('')),
    truck: () => [
      ...[[16, 0], [106, 0]].map(([x, y]) => loft('y', [x, y - 6, 6], ci, 13, [[0, 1], [8, 1]], K)),
      box(-6, 0, 10, 100, 56, 7, '#4a4f52'),
      box(98, 0, 8, 38, 56, 50, O) + quad([[136, 6, 32], [136, 50, 32], [136, 50, 53], [136, 6, 53]], '#cfe3ea') + quad([[106, 56, 32], [130, 56, 32], [130, 56, 53], [106, 56, 53]], '#cfe3ea') + quad([[136, 4, 14], [136, 14, 14], [136, 14, 20], [136, 4, 20]], '#fff1b0') + quad([[136, 42, 14], [136, 52, 14], [136, 52, 20], [136, 42, 20]], '#fff1b0'),
      ...[16, 106].map(x => loft('y', [x, 50, 6], ci, 13, [[0, 1], [9, 1]], K) + cap('y', [x, 59, 6], ci, 6, M))]
  };

  const wrap = (parts, cls = '', thin = 190) => {
    const p = 5, w = bb[2] - bb[0] + p * 2, h = bb[3] - bb[1] + p * 2;
    return `<svg class="iso ${cls}" viewBox="${(bb[0] - p).toFixed(1)} ${(bb[1] - p).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" stroke="#1b1512" stroke-width="${(Math.max(w, h) / thin).toFixed(2)}" stroke-linejoin="round" aria-hidden="true">${parts.map((s, i) => `<g style="--i:${i}">${s}</g>`).join('')}</svg>`;
  };
  const start = () => { bb = [1e9, 1e9, -1e9, -1e9]; };
  return {
    svg([name, ...a], cls) { start(); return wrap((SH[name] || SH.carton)(...a), cls); },
    /* произвольная сцена: f получает инструменты рисования и возвращает массив деталей */
    scene(f, cls) { start(); return wrap(f({ box, quad, loft, cap, ci, tone, pj, SH }), cls, 520); }
  };
})();
