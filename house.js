/* ═══ 3D-дом на главной ═══
   Дом собран из ~1500 брусков, каждый прилетает в свой момент.
   House(canvas) → { frame(состояние) } или null, если WebGL2 недоступен.
   Этапы: 0 фундамент, 1 стены, 2 пол, 3 гипсокартон, 4 кровля, 5 фасад. */

function House(cv) {
  const gl = cv.getContext('webgl2', { antialias: true, alpha: true });
  if (!gl) return null;

  /* ── Сборка дома ── */
  const D = [], HW = 4.5, HD = 3.2, H = 3.3, RISE = 2.1, BASE = .3;
  const rnd = i => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
  let seed = 0;
  const put = (t, x, y, z, w, h, d, c, tilt = 0, vary = .05) => {
    const n = parseInt(c.slice(1), 16), k = 1 + (rnd(++seed) - .5) * 2 * vary;
    D.push(x, y, z, w, h, d, (n >> 16) / 255 * k, (n >> 8 & 255) / 255 * k, (n & 255) / 255 * k, t, tilt);
  };
  /* проёмы: [от, до, низ, верх] вдоль стены */
  const OPEN = { f: [[-.55, .55, 0, 2.2], [-3.5, -1.7, .9, 2.2], [1.7, 3.5, .9, 2.2]], b: [[-2.6, -1, .9, 2.2], [1, 2.6, .9, 2.2]], l: [[-1, 1, .9, 2.2]], r: [[-1.1, 1.1, .9, 2.2]] };
  const spans = (side, half, y0, y1) => {
    let s = [[-half, half]];
    for (const [a, b, lo, hi] of OPEN[side]) if (y1 > lo + .02 && y0 < hi - .02) s = s.flatMap(([p, q]) => b <= p || a >= q ? [[p, q]] : [[p, a], [b, q]].filter(r => r[1] - r[0] > .02));
    return s;
  };
  const wallRow = (side, half, y0, h, step, off, cb) => spans(side, half, y0, y0 + h).forEach(([a, b]) => {
    for (let k = Math.floor((a - off) / step); k * step + off < b - .01; k++) { const p = Math.max(a, k * step + off), q = Math.min(b, (k + 1) * step + off); if (q - p > .03) cb((p + q) / 2, q - p - .012); }
  });
  const onWall = (side, dist, u, len, th) => side === 'f' ? [u, dist, len, th] : side === 'b' ? [u, -dist, len, th] : side === 'l' ? [-dist, u, th, len] : [dist, u, th, len];

  /* участок: лежит с самого начала */
  put(-9, 0, -.25, 0, 17, .5, 12.6, '#d9d3c4', 0, 0);
  [[-7, -4.6, 1.2], [7, 4.4, .95], [-7.2, 4.5, .8]].forEach(([x, z, s]) => { put(-1, x, .5 * s, z, .22 * s, s, .22 * s, '#7a5638'); [[1.5, 1.5], [1.15, 2.3], [.75, 3]].forEach(([w, y]) => put(-1, x, y * s, z, w * s, .75 * s, w * s, '#7d9a63')); });
  for (let i = 0; i < 12; i++) put(-1, 6.3 + i % 2 * .62, .17 + (i >> 2) * .3, -4.4 + (i >> 1) % 2 * .62, .58, .28, .58, '#e6e2d8');
  for (let i = 0; i < 9; i++) put(-1, -3 + rnd(i) * .2, .1 + (i / 3 | 0) * .17, 5 + i % 3 * .3, 3.2, .14, .26, '#d6a862');

  /* 0. фундамент */
  for (let i = 0; i < 15; i++) put(i / 15 * .35, -4.4 + i * .63, .1, 0, .06, .06, 6.6, '#a3664a');
  for (let i = 0; i < 11; i++) put(.1 + i / 11 * .35, 0, .16, -3.2 + i * .64, 9.2, .06, .06, '#a3664a');
  for (let i = 0; i < 24; i++) put(.42 + i / 24 * .3, -3.96 + i % 6 * 1.584, .15, -2.6 + (i / 6 | 0) * 1.74, 1.58, .3, 1.73, '#bdbab1');

  /* 1. стены */
  for (let r = 0; r < 11; r++) {
    const y = r * .3, off = r % 2 * .3;
    [['f', HW], ['b', HW], ['l', HD - .3], ['r', HD - .3]].forEach(([s, half], j) => { const dist = (s === 'f' || s === 'b' ? HD : HW) - .15; let n = 0;
      wallRow(s, half, y, .3, .6, off, (u, len) => { const [x, z, w, d] = onWall(s, dist, u, len, .3); put(1 + (r + j * .15 + n++ * .02) / 13 * .72, x, BASE + y + .15, z, w, .288, d, '#e4e0d5'); }); });
  }

  /* 2. пол: OSB и ламинат */
  for (let i = 0; i < 20; i++) put(2 + i / 20 * .25, -3.36 + i % 5 * 1.68, BASE + .03, -2.18 + (i / 5 | 0) * 1.45, 1.66, .05, 1.43, '#d2a35c');
  for (let r = 0; r < 18; r++) for (let k = 0; k < 7; k++) { const a = Math.max(-4.2, -4.2 + (k - r % 3 / 3) * 1.4), b = Math.min(4.2, -4.2 + (k + 1 - r % 3 / 3) * 1.4); if (b - a > .05) put(2.28 + (r * 7 + k) / 126 * .42, (a + b) / 2, BASE + .085, -2.74 + r * .322, b - a - .015, .05, .308, '#b27a47', 0, .16); }

  /* 3. гипсокартон и перегородка */
  for (let i = 0; i < 10; i++) if (i < 5 || i > 6) put(3 + i / 10 * .2, 1.2, BASE + 1.5, -2.8 + i * .62, .1, 2.8, .06, '#aab4ba');
  put(3.05, 1.2, BASE + .14, -1.4, .1, .05, 2.8, '#aab4ba'); put(3.2, 1.2, BASE + 2.92, 0, .1, .05, 5.7, '#aab4ba');
  [['b', 4.18, HD], ['l', 2.88, HW], ['r', 2.88, HW]].forEach(([s, half, dist], j) => {
    [[0, .9], [.9, 1.3], [2.2, .75]].forEach(([y, h], r) => wallRow(s, half, y, h, 1.2, 0, (u, len) => { const [x, z, w, d] = onWall(s, dist - .345, u, len, .05); put(3.2 + (j * .5 + r * .12 + (u + half) / half * .12) * .24, x, BASE + .11 + y + h / 2, z, w, h - .015, d, '#f1eee6', 0, .02); }));
  });
  [-1, 1].forEach(s => { [[-2.8, 0], [1, 2.8]].forEach(([a, b], k) => put(3.55 + k * .05, 1.2 + s * .08, BASE + 1.53, (a + b) / 2, .05, 2.8, b - a, s > 0 ? '#f1eee6' : '#e2804a', 0, 0)); put(3.66, 1.2 + s * .08, BASE + 2.6, .5, .05, .66, 1, s > 0 ? '#f1eee6' : '#e2804a', 0, 0); });
  /* мебель */
  [[-2.6, .42, -1.9, 2.4, .42, .95, '#5d7f8c'], [-2.6, .85, -2.3, 2.4, .5, .22, '#5d7f8c'], [-2.6, .35, -.2, 1.2, .08, .7, '#c89b62'], [2.9, .4, -1.7, 1.9, .4, 2, '#f7f4ec'], [2.9, .66, -1.35, 1.8, .14, 1.25, '#d4500a'], [2.9, .8, -2.65, 1.9, 1, .12, '#8a5a34']].forEach(([x, y, z, w, h, d, c], i) => put(3.66 + i * .01, x, BASE + y - .08, z, w, h, d, c, 0, 0));

  /* 4. фронтоны и кровля */
  const A = Math.atan(RISE / HD), LEN = HD / Math.cos(A) + .62, YR = BASE + H + RISE;
  for (let r = 0; r < 7; r++) { const y = r * .3, half = HD * (1 - (y + .3) / RISE) - .02; if (half > .1) [-1, 1].forEach(s => { for (let a = -half; a < half - .02; a += .6) { const b = Math.min(half, a + .6); put(4 + r / 7 * .16, s * (HW - .15), BASE + H + y + .15, (a + b) / 2, .3, .288, b - a - .012, '#e4e0d5'); } }); }
  const slope = (t, s, x, w, up, th, a, b, c, v) => { const m = (a + b) / 2, l = b - a; put(t, x, YR - Math.sin(A) * m + Math.cos(A) * up, s * (Math.cos(A) * m + Math.sin(A) * up), w, th, l, c, s * A, v); };
  put(4.14, 0, YR - .1, 0, 9.6, .22, .14, '#c98f4c');
  [-1, 1].forEach((s, j) => {
    for (let i = 0; i < 12; i++) slope(4.16 + (i + j * .5) / 12 * .18, s, -4.73 + i * .86, .09, 0, .18, .05, LEN, '#cf9a58');
    for (let i = 0; i < 12; i++) slope(4.36 + (i + j * 6) / 24 * .14, s, -4.1 + i % 6 * 1.64, 1.62, .13, .05, i > 5 ? LEN / 2 : 0, i > 5 ? LEN : LEN / 2, '#d8ae6c');
    for (let i = 0; i < 20; i++) { slope(4.5 + (i + j * 2) / 22 * .19, s, -4.72 + i * .497, .49, .19, .05, 0, LEN + .08, '#c9480c', .04); slope(4.51 + (i + j * 2) / 22 * .19, s, -4.95 + i * .497, .06, .23, .08, 0, LEN + .08, '#a93b08', .02); }
    put(4.68, 0, YR - Math.sin(A) * LEN - .02, s * (Math.cos(A) * LEN + .16), 10, .14, .18, '#3c4043', 0, 0);
  });
  put(4.69, 0, YR + .27, 0, 10, .09, .42, '#8f3207', 0, 0);
  for (let i = 0; i < 7; i++) put(4.3 + i * .05, 2.7, YR - .75 + i * .27, -1, .62, .26, .62, '#a84c30');
  put(4.69, 2.7, YR + 1.14, -1, .8, .1, .8, '#3c4043', 0, 0);

  /* 5. фасад, окна, дверь, крыльцо */
  for (let r = 0; r < 16; r++) { const y = r * .206;
    [['f', HW + .06], ['b', HW + .06], ['l', HD], ['r', HD]].forEach(([s, half], j) => wallRow(s, half, y, .206, 3, r % 2 * 1.4, (u, len) => { const [x, z, w, d] = onWall(s, (s === 'f' || s === 'b' ? HD : HW) + .035, u, len, .06); put(5 + (r + j * .4) / 17 * .4, x, BASE + y + .1, z, w, .198, d, '#e9d3a7', 0, .05); }));
  }
  for (let r = 0; r < 10; r++) { const y = r * .206, half = HD * (1 - (y + .2) / RISE); if (half > .1) [-1, 1].forEach(s => put(5.38 + r * .012, s * (HW + .035), BASE + H + y + .1, 0, .06, .198, half * 2, '#e9d3a7')); }
  Object.entries(OPEN).forEach(([s, a]) => a.forEach(([p, q, lo, hi], i) => {
    if (!lo) return; const dist = (s === 'f' || s === 'b' ? HD : HW) + .02, m = (p + q) / 2, w = q - p, h = hi - lo, t = 5.45 + i * .06;
    const bar = (u, y, l, hh, th, c, o = 0) => { const [x, z, ww, d] = onWall(s, dist + o, u, l, th); put(t, x, BASE + y, z, ww, hh, d, c, 0, 0); };
    bar(m, lo + h / 2, w - .1, h - .1, .05, '#a9cfdc'); bar(p + .06, lo + h / 2, .12, h, .2, '#fbfaf6'); bar(q - .06, lo + h / 2, .12, h, .2, '#fbfaf6'); bar(m, lo + .06, w, .12, .2, '#fbfaf6'); bar(m, hi - .06, w, .12, .2, '#fbfaf6'); bar(m, lo + h / 2, .08, h, .14, '#fbfaf6'); bar(m, lo - .04, w + .24, .07, .3, '#d4500a', .1);
  }));
  put(5.6, 0, BASE + 1.1, HD, 1.06, 2.16, .1, '#8a4a22', 0, 0); put(5.62, 0, BASE + 1.62, HD + .06, .6, .7, .05, '#a9cfdc', 0, 0); put(5.64, .4, BASE + 1.02, HD + .1, .06, .26, .08, '#d9b84c', 0, 0);
  put(5.5, 0, .11, HD + .75, 2.6, .22, 1.4, '#c6c2b8', 0, 0); put(5.53, 0, .05, HD + 1.6, 2, .1, .5, '#b4b0a6', 0, 0);
  [-1.15, 1.15].forEach(x => put(5.55, x, 1.4, HD + 1.3, .12, 2.4, .12, '#c98f4c')); put(5.62, 0, 2.66, HD + .8, 2.8, .1, 1.5, '#c9480c', .12, 0);
  for (let i = 0; i < 4; i++) put(5.5 + i * .04, 0, .02, HD + 2.05 + i * .34, 1.3, .06, .28, '#a9a59b', 0, .08);

  /* ── Шейдеры ── */
  const VS = `#version 300 es
in vec3 v,n,iP,iS,iC;in vec2 iT;uniform mat4 M;uniform float uT,uE,uSh,uShift,uLift;out vec3 L,N,C;flat out vec3 S;out vec2 G;flat out float plot;
float h(float x){return fract(sin(x)*43758.5453);}
void main(){plot=iT.x<-5.?1.:0.;float k=clamp((uT-iT.x)/.3,0.,1.);k=1.-pow(1.-k,3.);if(plot>.5)k=1.;
float r=h(dot(iP,vec3(12.98,78.23,37.71)));float e=iT.x<-.5?0.:uE;
vec3 p=v*iS*min(1.,k*1.4)*(1.-e*e*e);vec3 m=n;
float a=iT.y+(1.-k)*(r-.5)*3.+e*(r-.5)*5.;float c=cos(a),s=sin(a);p.yz=mat2(c,s,-s,c)*p.yz;m.yz=mat2(c,s,-s,c)*m.yz;
float b=(1.-k)*(r-.5)*2.+e*(r-.5)*4.;c=cos(b);s=sin(b);p.xz=mat2(c,s,-s,c)*p.xz;m.xz=mat2(c,s,-s,c)*m.xz;
p+=iP;p.y+=(1.-k)*(3.5+r*3.);vec3 d=normalize(iP-vec3(0,1.2,0)+vec3(0,.4,0));p+=d*e*(4.+r*9.)+vec3(0,e*3.,0);
if(uSh>.5){p.x+=p.y*.55;p.z+=p.y*.28;p.y=.015;if(plot>.5||k<.05)p=vec3(0,-90,0);}
G=p.xz;L=v*iS;S=iS;N=m;C=iC;gl_Position=M*vec4(p,1);gl_Position.xy+=vec2(uShift,uLift)*gl_Position.w;}`;
  const FS = `#version 300 es
precision highp float;in vec3 L,N,C;flat in vec3 S;in vec2 G;flat in float plot;uniform float uSh;uniform vec3 uPlot;out vec4 o;
void main(){if(uSh>.5){if(abs(G.x)>8.5||abs(G.y)>6.3)discard;o=vec4(uPlot*.8,1);return;}
vec3 d=S*.5-abs(L);float big=1e3;vec3 g=vec3(d.x<1e-4*S.x+1e-4?big:d.x,d.y<1e-4*S.y+1e-4?big:d.y,d.z<1e-4*S.z+1e-4?big:d.z);
vec3 fw=max(fwidth(L),1e-5);
vec3 e=(1.-smoothstep(vec3(.5),vec3(1.4),g/fw))*smoothstep(vec3(3.),vec3(10.),S/fw);float ln=max(e.x,max(e.y,e.z))*.9;
vec3 q=normalize(N);float sh=.8+.24*max(q.y,0.)+.1*q.z-.1*q.x;vec3 c=(plot>.5?uPlot:C)*sh;
o=vec4(mix(c,vec3(.105,.08,.07),ln),1);}`;
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(sh)); return null; } gl.attachShader(pr, sh); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); return null; }
  gl.useProgram(pr);

  /* ── Геометрия ── */
  const cube = [];
  for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) { const u = (ax + 1) % 3, w = (ax + 2) % 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const p = [0, 0, 0], n = [0, 0, 0]; p[ax] = s / 2; p[u] = a / 2; p[w] = b / 2; n[ax] = s; cube.push(...p, ...n); } }
  const attr = (data, stride, div, list) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); let off = 0; for (const [name, n] of list) { const l = gl.getAttribLocation(pr, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride * 4, off * 4); gl.vertexAttribDivisor(l, div); off += n; } };
  attr(cube, 6, 0, [['v', 3], ['n', 3]]);
  attr(D, 11, 1, [['iP', 3], ['iS', 3], ['iC', 3], ['iT', 2]]);
  const N = D.length / 11, U = Object.fromEntries(['M', 'uT', 'uE', 'uSh', 'uShift', 'uLift', 'uPlot'].map(n => [n, gl.getUniformLocation(pr, n)]));
  gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);

  const size = () => { const d = Math.min(devicePixelRatio || 1, innerWidth < 800 ? 1.5 : 1.75), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; } };
  addEventListener('resize', size); size();

  return {
    count: N,
    frame({ t, e = 0, yaw, pitch, dist, shift = 0, lift = 0, plot }) {
      size(); const as = cv.width / cv.height; gl.viewport(0, 0, cv.width, cv.height);
      const f = 1 / Math.tan(.24), nr = 8, fr = 220, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), tY = 1.9;
      /* вид: поворот вокруг дома, затем наклон, затем отъезд */
      const V = [cy, -sp * sy, cp * sy, 0, 0, cp, sp, 0, -sy, -sp * cy, cp * cy, 0, 0, -cp * tY, -sp * tY - dist, 1];
      const P = [f / as, 0, 0, 0, 0, f, 0, 0, 0, 0, (fr + nr) / (nr - fr), -1, 0, 0, 2 * fr * nr / (nr - fr), 0], m = new Float32Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) m[c * 4 + r] += P[k * 4 + r] * V[c * 4 + k];
      gl.uniformMatrix4fv(U.M, false, m); gl.uniform1f(U.uT, t); gl.uniform1f(U.uE, e); gl.uniform1f(U.uShift, shift); gl.uniform1f(U.uLift, lift); gl.uniform3fv(U.uPlot, plot);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(U.uSh, 0); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, N);
      gl.uniform1f(U.uSh, 1); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, N);
    }
  };
}
