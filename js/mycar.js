/* The cars: a five-door hatchback with a rounded body, and a longer estate. Yours is the full model (the estate with the van upgrade); the ones in the streets
   and car parks share a lighter one in many colours, and a plain one from far away. Only looks; the driving is in sim.js and streets.js. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, { Batch, BG } = G.kit, K = G.KIND, PI = Math.PI, { abs, min, max, sqrt, sin, cos, hypot } = Math;
const PAINT = '#d9a13a', DARK = '#1b1d20', TRIM = '#2a2d30', CHROME = '#cfd3d2', SILVER = '#b9bfc1', LINING = '#34383b', DRIVER = .37;
const SEAM = '#4a3714', GLEAM = '#f0bd58', GRIP = '#8a6420', FUEL = '#c08c2e'; // shades of the paint: they change with it
let Q = 1, FAR = false; // how fine the shapes are, and whether only the outside is made
const CLEAR = G.shine(new T3.MeshStandardMaterial({ color: '#5d757d', transparent: true, opacity: .26, roughness: .05, metalness: .1, depthWrite: false })), glassy = L => L.map(g => { const m = new T3.Mesh(g, CLEAR); m.renderOrder = 2; return m; });
const lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const line = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, p] = P[i - 1], [b, q] = P[i], t = (x - a) / (b - a); return lerp(p, q, t); } return P[P.length - 1][1]; };
const soft = (P, x) => (line(P, x - .06) + line(P, x + .06) + line(P, x) * 2) / 4;

/* ---------- the lower body, z forward. a = how far to the side, -1 to 1 ---------- */
const W = .915, WHEEL = 1.36, R = .405, AXLE = .335, SILL = .235;
const top = z => soft([[-2.2, .945], [-.6, .95], [.3, .925], [1, .895], [1.7, .815], [2.0, .755], [2.2, .7]], z); // the shoulder, falling to the nose
const wide = y => soft([[.2, .945], [.42, .985], [.62, 1], [.79, .992], [.84, .972], [1, .945]], y);
const lean = (y, f) => f > 0 ? -.2 * max(0, y - .5) ** 1.5 * 1.6 - .16 * max(0, .4 - y) : -.32 * max(0, y - .6) ** 1.4 - .2 * max(0, .4 - y);
const END = { 1: { c: 1.16, r: .99, n: 2.9 }, '-1': { c: 1.3, r: .82, n: 4.2 } };
const plan = (a, f) => { const e = END[f]; return e.c + e.r * max(0, 1 - abs(a) ** e.n) ** (1 / e.n); };
const round = (x, y, t) => { const d = t - y; return d < .055 ? x - .045 * (1 - sqrt(max(0, 1 - (1 - d / .055) ** 2))) : x; };
const end = f => (a, y) => { const z = plan(a, f), Y = min(y, top(f * z)); return [round(W * wide(Y), Y, top(f * z)) * a, Y, f * (z + lean(Y, f) * sm(1.35, 1.9, z))]; };
const flank = s => (z, y) => { const Y = min(y, top(z)); return [s * round(W * wide(Y), Y, top(z)), Y, z]; };
const nose = end(1), tail = end(-1), AT = (1 - ((1.79 - END[-1].c) / END[-1].r) ** END[-1].n) ** (1 / END[-1].n);

/* ---------- shapes ---------- */
const MID = [0, .72, -.3];
function grid(f, n, m, o = {}) { // f(u, v) with u and v from 0 to 1, turned to look outwards
  if (!o.exact) { n = max(1, Math.round(n * Q)); m = max(1, Math.round(m * Q)); } const p = [], ix = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) p.push(...f(i / n, j / m)); let turn = 0; const at = k => [p[k * 3], p[k * 3 + 1], p[k * 3 + 2]], c = o.mid || MID;
  const add = (a, b, d) => { const A = at(a), B = at(b), D = at(d), u = B.map((v, i) => v - A[i]), v = D.map((q, i) => q - A[i]), N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (hypot(...N) < 1e-9) return; ix.push(a, b, d); turn += N[0] * (A[0] - c[0]) + N[1] * (A[1] - c[1]) + N[2] * (A[2] - c[2]); };
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { if (o.skip && o.skip((i + .5) / n, (j + .5) / m)) continue; const a = j * (n + 1) + i, b = a + 1, d = a + n + 1; add(a, b, d); add(b, d + 1, d); }
  if ((turn < 0) !== !!o.flip) for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const out = (f, h) => (u, v) => { const e = .004, A = f(u, v), B = f(u + e, v), C = f(u, v + e), b = B.map((q, i) => q - A[i]), c = C.map((q, i) => q - A[i]); let N = [b[1] * c[2] - b[2] * c[1], b[2] * c[0] - b[0] * c[2], b[0] * c[1] - b[1] * c[0]]; const l = hypot(...N) || 1, s = N[0] * (A[0] - MID[0]) + N[1] * (A[1] - MID[1]) + N[2] * (A[2] - MID[2]) < 0 ? -1 : 1; return A.map((q, i) => q + N[i] / l * s * h); }; // the same surface, h further out
const quad = (Q, u, v) => [0, 1].map(i => lerp(lerp(Q[0][i], Q[1][i], u), lerp(Q[3][i], Q[2][i], u), v)); // four corners, going round
const patch = (f, Q, h = .004, n = 10, m = 5) => { const F = out(f, h); return grid((u, v) => F(...quad(Q, u, v)), n, m); };
const strip = (f, P, w, h = .003) => { // a thin line drawn on a surface
  const F = out(f, h), L = [], N = max(2, Math.round(8 * Q)); for (let i = 1; i < P.length; i++) for (let k = i > 1 ? 1 : 0; k <= N; k++) L.push([lerp(P[i - 1][0], P[i][0], k / N), lerp(P[i - 1][1], P[i][1], k / N)]);
  const S = L.map((q, i) => { const a = L[max(0, i - 1)], b = L[min(L.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = hypot(x, y) || 1; return [q, -y / l * w / 2, x / l * w / 2]; }), n = L.length - 1; return grid((u, v) => { const [q, x, y] = S[Math.round(u * n)], e = v * 2 - 1; return F(q[0] + x * e, q[1] + y * e); }, n, 1, { exact: 1 });
};

const edge = (Q, s) => { const k = Math.min(3, Math.floor(s * 4)), q = s * 4 - k; return [0, 1].map(i => lerp(Q[k][i], Q[(k + 1) % 4][i], q)); }; // once round four corners
const ring = (f, A, B, h = 0, o) => { const F = h ? out(f, h) : f, a = typeof A === 'function' ? A : s => edge(A, s); return grid((u, v) => { const p = a(u), q = edge(B, u); return F(lerp(p[0], q[0], v), lerp(p[1], q[1], v)); }, 4 * max(2, Math.round(16 * Q)), FAR ? 1 : 3, { ...o, exact: 1 }); }; // a frame round an opening

/* ---------- glass and roof ---------- */
const cabin = e => {
  const y0 = .925, y1 = 1.4, T = y => (y - y0) / (y1 - y0), X = (z, y) => (.815 - .205 * T(y) ** 1.25) * (1 - .055 * max(0, (z + .2) / 1.1) ** 2 - .05 * max(0, (-.7 - z) / 1.3) ** 2);
  const zf = (t, y) => lerp(1.1, .3, T(y) ** .94) - .24 * abs(t) ** 2.4, zr = (t, y) => (e ? lerp(-2.05, -1.86, T(y) ** 1.5) : lerp(-2.03, -1.6, T(y) ** 1.25)) + .13 * abs(t) ** 3;
  const front = (t, y) => { const z = zf(t, y); return [t * X(zf(1, y), y), y, z]; }, rear = (t, y) => [t * X(zr(1, y), y), y, zr(t, y)];
  const over = z => .035 * max(0, 1 - ((z - lerp(zf(1, y1), zr(1, y1), .5)) / ((zf(1, y1) - zr(1, y1)) / 2)) ** 2); // the roof line is a long bow
  const wall = s => (z, y) => { const q = y + over(z) * T(y); return [s * X(z, y), q, z]; };
  const roof = (u, t) => { const z = lerp(zf(t, y1), zr(t, y1), u); return [t * X(z, y1), y1 + over(z) + .048 * (1 - abs(t) ** 2.6) * min(1, sin(PI * u) * 2.2 + .25) , z]; };
  return { y0, y1, zf, zr, front, rear, wall, roof, X };
};
const CAB = [cabin(0), cabin(1)], DOOR = .7, LIP = .655; // the hatch: how wide, and how low it goes

function shell(b, e, pane) {
  const C = CAB[e], put = (g, c, k) => { if (!FAR || k !== K.cloth && c !== SEAM && c !== GRIP && c !== GLEAM) b.kind(k).put(g, 0, 0, 0, 1, 1, 1, c); }, rows = [0, .1, .22, .36, .5, .62, .74, .84, .92, .97, 1], row = v => { const q = v * 10, i = min(9, q | 0); return lerp(rows[i], rows[i + 1], q - i); };
  const under = z => { const d = abs(abs(z) - WHEEL); return d < R ? max(SILL, AXLE + sqrt(R * R - d * d)) : SILL; };
  for (const s of [-1, 1]) {
    // the side, cut out over the wheels: points close together there
    const Z = []; for (const w of [-WHEEL, WHEEL]) for (let i = 0, k = max(8, Math.round(28 * Q)); i <= k; i++) Z.push(w - R * cos(i / k * PI)); for (const w of [-WHEEL, WHEEL]) for (const d of [-1, 1]) Z.push(w + d * (R + .001)); for (let i = -7; i <= 7; i++) Z.push(i * .13); Z.push(-1.79, 1.79); Z.sort((p, q) => p - q);
    const V = Z.filter(z => z >= -1.79 && z <= 1.79), n = V.length - 1, pt = (z, y) => { const f = z > 0 ? 1 : -1, E = END[f], q = min(1, max(0, (abs(z) - E.c) / E.r)), a = (1 - q ** E.n) ** (1 / E.n), t = top(z), Y = min(y, t); return [s * round(W * wide(Y), Y, t) * a, Y, z + f * lean(Y, f) * sm(1.35, 1.9, abs(z))]; };
    put(grid((u, v) => { const z = V[Math.round(u * n)]; return pt(z, lerp(under(z), top(z), row(v))); }, n, FAR ? 5 : 10, { exact: 1 }), PAINT, K.car);
    for (const w of [-WHEEL, WHEEL]) { put(grid((u, v) => { const a = PI * u, z = w - R * cos(a), y = max(SILL, AXLE + R * sin(a)), p = pt(z, y); return [p[0] - s * v * .26, y, p[2]]; }, 28, 1, { mid: [s * .8, AXLE, w], flip: true }), DARK, 0); put(grid((u, v) => { const a = PI * u, r = R + .002 + v * .022, z = w - r * cos(a), p = pt(z, AXLE + r * sin(a)); return [p[0] + s * .006, p[1], p[2]]; }, 28, 1), PAINT, K.car); b.kind(0).box(s * .62, .48, w, .02, .42, .8, DARK); }
    // the corners, round to the middle of the nose and the tail
    for (const [f, F] of [[1, nose], [-1, tail]]) { const E = END[f], q = (1.79 - E.c) / E.r, a0 = (1 - q ** E.n) ** (1 / E.n);
      const A = u => a0 * (1 - u) ** .8;
      if (f > 0) put(grid((u, v) => { const a = s * A(u), z = plan(a, 1), t = top(z); return F(a, lerp(SILL, t, row(v))); }, 22, 10), PAINT, K.car);
      else { const t = top(-2); put(grid((u, v) => { const y = lerp(SILL, LIP, v); return F(s * A(u), y); }, 20, 6), PAINT, K.car); put(grid((u, v) => { const y = lerp(LIP, t, 1 - (1 - v) ** 1.6), a = lerp(a0, DOOR, u); return F(s * a, y); }, 10, 8), PAINT, K.car); }
    }
    // the ledge under the windows
    put(grid((u, v) => { const z = lerp(1.02, -1.79, u), p = pt(z, 9); return [lerp(p[0], s * (C.X(z, C.y0) - .012), v), top(z) - .001 + v * .004, p[2]]; }, 24, 1), PAINT, K.car); put(grid((u, v) => { const z = lerp(.98, -1.86, u), x = C.X(z, C.y0); return [s * lerp(x - .004, x - .13, v), max(top(z), C.y0) + .012, z]; }, 24, 1, { mid: [0, 0, 0] }), LINING, K.cloth); put(grid((u, v) => { const a = lerp(AT, DOOR, u), p = tail(s * a, 9); return [lerp(p[0], s * .62, v), p[1] + v * .004, lerp(p[2], p[2] + .22 * u, v)]; }, 8, 1), PAINT, K.car);
    // over the doors: painted, with the windows laid on it
    const wl = C.wall(s), Z0 = y => C.zf(1, y), Z1 = y => C.zr(1, y), O = v => { const k = Math.min(3, Math.floor(v * 4)), q = v * 4 - k, y = k === 1 ? lerp(C.y0, C.y1, q) : k === 3 ? lerp(C.y1, C.y0, q) : k ? C.y1 : C.y0; return [k === 0 ? lerp(Z0(y), Z1(y), q) : k === 1 ? Z1(y) : k === 2 ? lerp(Z1(y), Z0(y), q) : Z0(y), y]; };
    const back = e ? [[-1.86, .985], [-1.76, 1.345]] : [[-1.62, 1.02], [-1.42, 1.33]], D = [[.79, .955], [back[0][0] - .035, back[0][1] - .035], [back[1][0] - .02, 1.372], [.2, 1.378]], U = [[.53, .985], back[0], back[1], [.195, 1.355]], low = z => lerp(.985, back[0][1], min(1, max(0, (.53 - z) / (.53 - back[0][0])))), high = z => lerp(1.355, back[1][1], (.195 - z) / (.195 - back[1][0]));
    put(ring(wl, O, D), PAINT, K.car); put(ring(wl, D, U, .004), DARK, K.rubber); put(ring(wl, O, U, -.022, { flip: true }), LINING, K.cloth);
    for (const [z, w] of [[-.275, .04], [-1.1, .03]]) { const Q = [[z + w, low(z)], [z - w, low(z)], [z - w, high(z)], [z + w, high(z)]]; put(patch(wl, Q, .005, 2, 6), DARK, K.rubber); put(grid((u, v) => out(wl, -.02)(...quad(Q, u, v)), 2, 6, { flip: true }), LINING, K.cloth); }
    pane(patch(wl, U, .001, 24, 8));
    put(strip(wl, [[.8, .958], [back[0][0], back[0][1] - .03]], .016, .009), CHROME, K.metal);
    // doors, handles, the line along the side
    const fl = flank(s); for (const L of [[[.93, .3], [.93, .72], [.84, .9]], [[-.275, .29], [-.275, .93]], [[-1.12, .93], [-1.1, .82], [-.93, .66], [-.88, .3]], [[.93, .3], [-.88, .3]]]) put(strip(fl, L, .009), SEAM, 0);
    put(patch(fl, [[.93, .235], [-.93, .235], [-.93, .285], [.93, .285]], .008, 12, 2), TRIM, K.rubber); put(strip(fl, [[.9, .8], [-.95, .815]], .012, .004), GLEAM, K.car);
    for (const z of [-.13, -.98]) { put(patch(fl, [[z + .1, .81], [z - .1, .81], [z - .1, .86], [z + .1, .86]], .002, 4, 3), GRIP, 0); b.kind(K.car).box(s * .918, .838, z, .026, .026, .19, PAINT); }
    if (s < 0) put(patch(fl, [[-1.3, .8], [-1.45, .8], [-1.45, .91], [-1.3, .91]], .002, 4, 4), FUEL, K.car); // the fuel door
    // mirrors
    b.kind(0).box(s * .84, .975, .66, .16, .035, .07, DARK); b.kind(K.car).ball(s * .955, 1.03, .655, .105, PAINT, .07, .07); b.kind(K.glass).box(s * .955, 1.03, .59, .145, .088, .012, '#8fa6b0'); b.kind(0).box(s * 1.05, 1.02, .69, .03, .018, .06, '#f0922c');
  }
  // hood, windscreen, roof
  put(grid((u, v) => { const t = v * 2 - 1, z = lerp(.86, 2.148, 1 - (1 - u) ** 1.9), E = END[1], q = min(1, max(0, (z - E.c) / E.r)), a = (1 - q ** E.n) ** (1 / E.n), h = top(z), x = round(W * wide(h), h, h) * a; return [x * t, h + .055 * (1 - t * t) * sm(2.16, 1.6, z) + .012 * sm(.62, .5, abs(t)) * sm(2.1, 1.7, z), z + lean(h, 1) * sm(1.35, 1.9, z)]; }, 34, 28), PAINT, K.car);
  put(grid((u, v) => { const a = sin((u - .5) * PI) * .985, p = nose(a, 9); return [p[0] * (1 - .1 * v), p[1] - .003 - .004 * v, p[2] - .13 * v]; }, 48, 2, { mid: [0, 0, 1.6] }), PAINT, K.car); // a lip under the front edge of the hood
  for (const s of [-1, 1]) { const f = (t, z) => { const h = top(z), x = W * wide(h) - .045; return [x * t, h + .055 * (1 - t * t) * sm(2.16, 1.6, z) + .012 * sm(.62, .5, abs(t)) * sm(2.1, 1.7, z), z + lean(h, 1) * sm(1.35, 1.9, z)]; }; put(strip(f, [[s * .93, .98], [s * .93, 1.4], [s * .74, 1.86]], .009, .003), SEAM, 0); if (s > 0) put(strip(f, [[-.74, 1.86], [0, 1.95], [.74, 1.86]], .009, .003), SEAM, 0); }
  { const O = [[-1, C.y0], [1, C.y0], [1, C.y1], [-1, C.y1]], D = [[-.955, .94], [.955, .94], [.925, 1.385], [-.925, 1.385]], U = [[-.92, .975], [.92, .975], [.885, 1.365], [-.885, 1.365]]; put(ring(C.front, O, D), PAINT, K.car); put(ring(C.front, D, U, .003), DARK, K.rubber); put(ring(C.front, O, U, -.022, { flip: true }), LINING, K.cloth); pane(patch(C.front, U, .001, 24, 10)); }
  for (const [x, l] of [[-.62, .66], [.06, .56]]) put(strip(C.front, [[x, .972], [x + l, 1.0]], .02, .016), DARK, K.rubber);
  put(grid((u, v) => C.roof(u, v * 2 - 1), 24, 22), PAINT, K.car); put(grid((u, v) => { const p = C.roof(u, v * 2 - 1); return [p[0] * .97, p[1] - .03, p[2]]; }, 12, 12, { flip: true }), '#b9b3a6', K.cloth); b.kind(K.rubber).put(BG, 0, C.roof(.86, 0)[1] + .008, C.roof(.86, 0)[2], .03, .05, .13, DARK, 0, .3);
  for (const s of [-1, 1]) { if (e) { const y = z => C.wall(s)(z, C.y1); for (const z of [-.05, -.9, -1.7]) b.kind(K.metal).box(s * .585, y(z)[1] + .025, z, .025, .05, .07, SILVER); b.box(s * .585, 1.482, -.87, .03, .022, 1.86, SILVER); } }
  // the face: a wide low grille, swept lamps, a dark lower intake
  put(patch(nose, [[-.44, .545], [.44, .545], [.52, .69], [-.52, .69]], .005, 24, 4), DARK, 0); for (const y of [.575, .612, .65]) put(strip(nose, [[-.45 - (y - .545) * .4, y], [0, y], [.45 + (y - .545) * .4, y]], .011, .014), '#6a7174', K.metal); put(strip(nose, [[-.44, .545], [0, .545], [.44, .545], [.52, .69], [0, .69], [-.52, .69], [-.44, .545]], .012, .012), CHROME, K.metal);
  put(patch(nose, [[-.6, .27], [.6, .27], [.52, .4], [-.52, .4]], .005, 24, 4), DARK, 0); for (const y of [.31, .355]) put(strip(nose, [[-.55, y], [0, y], [.55, y]], .01, .01), '#3d4346', 0); put(patch(nose, [[-.8, .205], [.8, .205], [.8, .245], [-.8, .245]], .012, 24, 2), TRIM, K.rubber);
  for (const s of [-1, 1]) { put(patch(nose, [[s * .56, .575], [s * .87, .61], [s * .893, .722], [s * .6, .7]], .004, 14, 5), DARK, 0); put(patch(nose, [[s * .575, .587], [s * .862, .621], [s * .884, .711], [s * .612, .69]], .008, 14, 5), '#dfe6e8', K.metal); for (const [a, y, r] of [[.665, .641, .04], [.79, .663, .036]]) { const p = out(nose, .006)(s * a, y); b.kind(K.metal).cyl(p[0], p[1], p[2], r, .02, '#8d9698', r, PI / 2, 0); b.kind(0).cyl(p[0], p[1], p[2] + .006, r * .74, .02, '#fdf8e6', r * .74, PI / 2, 0); } put(patch(nose, [[s * .838, .626], [s * .858, .628], [s * .877, .704], [s * .858, .702]], .011, 4, 3), '#f0922c', 0); put(patch(nose, [[s * .68, .29], [s * .86, .3], [s * .84, .4], [s * .64, .4]], .005, 8, 4), DARK, 0); const p = nose(s * .75, .35); b.kind(K.metal).cyl(p[0], p[1], p[2] + .006, .036, .02, '#e4e8e8', .036, PI / 2); }
  const p = nose(0, .47); b.kind(0).box(0, .47, p[2] + .012, .46, .105, .014, '#f2efe4'); for (let i = 0; i < 6; i++) b.box(-.15 + i * .058 + (i > 2 ? .016 : 0), .47, p[2] + .021, .03, .058, .004, '#2f4a72');
  // the tail: bumper, lamps on the corners
  put(patch(tail, [[-.86, .235], [.86, .235], [.8, .37], [-.8, .37]], .012, 24, 4), TRIM, K.rubber); for (const s of [-1, 1]) { put(patch(tail, [[s * .74, .7], [s * .966, .72], [s * .966, .865], [s * .74, .885]], .004, 10, 6), '#8f1a16', K.metal); put(patch(tail, [[s * .755, .76], [s * .955, .775], [s * .955, .8], [s * .755, .79]], .008, 8, 2), '#f4ece2', 0); put(patch(tail, [[s * .55, .43], [s * .78, .43], [s * .78, .46], [s * .55, .46]], .005, 6, 2), '#a3221c', 0); } b.kind(K.metal).cyl(-.52, .27, -2.07, .035, .16, SILVER, .035, PI / 2); b.cyl(-.43, .27, -2.07, .035, .16, SILVER, .035, PI / 2);
  // underneath, and the trunk
  b.kind(0).box(0, .3, 0, 1.2, .16, 3.8, DARK); b.box(0, .3, 0, 1.68, .13, 1.84, DARK); b.box(0, .46, 1.35, 1.2, .34, .9, DARK); b.box(0, .64, 1.28, 1.14, .32, .74, DARK); if (!FAR) inside(b, C, put); b.kind(K.cloth).box(0, .455, -1.46, 1.32, .06, 1.16, '#34393c'); b.box(0, .7, -.93, 1.3, .54, .04, '#2a2e31'); for (const s of [-1, 1]) b.box(s * .665, .67, -1.38, .03, .46, .98, '#24282b'); for (const s of [-1, 1]) b.kind(K.rubber).box(s * .645, .66, -1.88, .03, .36, .05, DARK); b.box(0, .6, -1.99, 1.3, .1, .09, DARK);
}

/* ---------- inside: a dashboard, five seats and the wheel on the left ---------- */
const TORUS = new T3.TorusGeometry(1, .085, 8, 28), SEAT = '#4b4640', PIPING = '#5d574f';
function inside(b, C, put) {
  b.kind(K.cloth).box(0, .39, 0, 1.62, .04, 1.84, '#26292b'); for (const s of [-1, 1]) { b.box(s * .8, .63, -.03, .05, .5, 1.66, LINING); b.box(s * .775, .8, .3, .05, .05, .5, SEAT); b.box(s * .775, .8, -.62, .05, .05, .4, SEAT); }
  put(grid((u, v) => { const t = u * 2 - 1, z = lerp(.6, C.zf(t, C.y0) - .02, v); return [t * .77, .925 + .02 * sin(PI * v), z]; }, 16, 4, { mid: [0, 0, .7] }), '#212427', K.cloth); b.box(0, .8, .7, 1.54, .25, .22, '#212427'); b.box(0, .62, .8, 1.5, .5, .1, '#212427'); b.box(0, .52, .32, .24, .26, .8, '#2b2f32'); b.kind(0).box(0, .85, .586, .26, .13, .012, '#0f1416'); b.box(0, .855, .579, .21, .085, .006, '#4f7a8a'); b.kind(K.rubber).cyl(0, .7, .2, .014, .12, '#111', .014, -.2); b.ball(0, .77, .19, .028, '#111');
  b.kind(0); for (const x of [-.6, -.2, .22, .6]) b.box(x, .87, .586, .09, .045, .012, '#0f1416'); b.kind(K.rubber).box(DRIVER, .955, .67, .32, .07, .16, '#1b1e20'); b.put(TORUS, DRIVER, .93, .44, .175, .175, .175, '#17191b', 0, .35); b.cyl(DRIVER, .925, .452, .055, .03, '#2b2f32', .055, PI / 2 + .35); b.box(DRIVER, .925, .447, .31, .03, .02, '#2b2f32', 0, .35); b.cyl(DRIVER, .9, .55, .03, .2, '#17191b', .03, PI / 2 + .35);
  const seat = (x, z, w) => { b.kind(K.cloth).box(x, .5, z, w, .16, .5, SEAT); b.box(x, .59, z + .01, w * .62, .04, .46, PIPING); b.box(x, .8, z - .27, w, .52, .13, SEAT, 0, -.2); b.box(x, .8, z - .2, w * .6, .44, .04, PIPING, 0, -.2); };
  for (const s of [-1, 1]) { seat(s * .37, .02, .47); b.box(s * .37, 1.15, -.325, .27, .17, .09, SEAT, 0, -.12); b.kind(K.metal).box(s * .37, 1.05, -.31, .12, .06, .012, SILVER); } seat(0, -.62, 1.36); for (const x of [-.42, 0, .42]) b.kind(K.cloth).box(x, 1.09, -.955, .25, .13, .08, SEAT, 0, -.12);
  b.kind(0).box(0, 1.3, .2, .24, .065, .02, '#17191b'); b.kind(K.glass).box(0, 1.3, .188, .215, .048, .006, '#8fa6b0');
}

/* ---------- the hatch, hung from the roof ---------- */
function hatch(e, b, H, pane) { // H = where it turns, the middle of what is drawn here
  const C = CAB[e], put = (q, c, k) => { if (!FAR || k !== K.cloth) b.kind(k).put(q, -H[0], -H[1], -H[2], 1, 1, 1, c); }, box = (x, y, z, w, h, d, c, rx = 0) => b.box(x - H[0], y - H[1], z - H[2], w, h, d, c, 0, rx);
  const t = top(-2), low = (u, v) => tail((u * 2 - 1) * DOOR, lerp(LIP, t, 1 - (1 - v) ** 1.6)), up = (u, v) => C.rear((u * 2 - 1), lerp(C.y0, C.y1, v)); const lining = '#3b4043'; put(grid(low, 22, 8), PAINT, K.car); { const F = out(low, -.035); put(grid((u, v) => F(lerp(.02, .97, u), lerp(.02, .97, v)), 22, 8, { flip: true }), lining, K.cloth); }
  const O = [[-1, C.y0], [1, C.y0], [1, C.y1], [-1, C.y1]], D = [[-.9, 1.0], [.9, 1.0], [.86, 1.36], [-.86, 1.36]], U = [[-.865, 1.02], [.865, 1.02], [.825, 1.345], [-.825, 1.345]]; put(ring(C.rear, O, D), PAINT, K.car); put(ring(C.rear, D, U, .004), DARK, K.rubber); put(ring(C.rear, O.map(([x, y]) => [x * .97, y]), U, -.03, { flip: true }), lining, K.cloth); const win = patch(C.rear, U, .001, 22, 8); win.translate(-H[0], -H[1], -H[2]); pane(win);
  put(grid((u, v) => { const A = low(u, 1), B = up(lerp(.1, .9, u), 0); return A.map((q, i) => lerp(q, B[i], v) + (i === 1 ? .004 : 0)); }, 20, 2, { mid: [0, .6, -2] }), PAINT, K.car); for (const flip of [false, true]) put(grid((u, v) => { const A = out(low, -.034)(lerp(.02, .97, u), .95), B = out(up, -.034)(lerp(.02, .97, u), .03); return A.map((q, i) => lerp(q, B[i], v)); }, 20, 1, { flip }), '#3b4043', K.cloth);
  put(strip(C.rear, [[.02, 1.03], [-.5, 1.06]], .022, .02), DARK, K.rubber);
  const z1 = C.zr(0, C.y1); b.kind(K.car); box(0, C.y1 + .012, z1 - .03, .98, .024, .17, PAINT, -.06); b.kind(0); box(0, C.y1 + .006, z1 - .117, .28, .015, .01, '#a3221c', -.06);
  for (const s of [-1, 1]) put(patch(tail, [[s * .5, .705], [s * .69, .702], [s * .69, .882], [s * .53, .87]], .005, 8, 5), '#8f1a16', K.metal); const q = tail(0, .75); b.kind(K.metal); box(0, .83, tail(0, .83)[2] - .01, .5, .02, .022, CHROME); b.kind(0); box(0, .745, q[2] - .012, .48, .12, .014, '#f2efe4', -.1); for (let i = 0; i < 6; i++) box(-.16 + i * .062 + (i > 2 ? .016 : 0), .745, q[2] - .021, .032, .062, .004, '#2f4a72', -.1);
}
const rim = (s, w = new Batch()) => { // s = which side is the outside
  w.kind(K.rubber).cyl(0, 0, 0, .335, .2, '#1b1c1e', .335, 0, PI / 2); w.cyl(s * .012, 0, 0, .315, .2, '#232527', .315, 0, PI / 2); w.kind(K.metal).cyl(s * .016, 0, 0, .245, .2, SILVER, .245, 0, PI / 2); w.kind(0).cyl(s * .019, 0, 0, .222, .2, '#26292b', .222, 0, PI / 2); w.kind(K.metal);
  for (let i = 0; i < 5; i++) for (const d of [-.13, .13]) { const a = i * 1.2566 + d; w.box(s * .122, cos(a) * .125, sin(a) * .125, .02, .215, .032, SILVER, 0, a); } w.cyl(s * .026, 0, 0, .06, .2, SILVER, .06, 0, PI / 2); w.cyl(s * .03, 0, 0, .032, .2, '#5b6467', .032, 0, PI / 2); return w;
};
const lamps = g => { const M = ['#fff4cf', '#ff3a2a'].map(color => G.shine(new T3.MeshBasicMaterial({ color, transparent: true, opacity: 0 }))), L = SHAPE.lamps || (SHAPE.lamps = [-1, 1].flatMap(s => [patch(nose, [[s * .6, .597], [s * .83, .623], [s * .845, .7], [s * .632, .683]], .022, 10, 4), patch(tail, [[s * .75, .71], [s * .962, .73], [s * .962, .855], [s * .75, .875]], .012, 8, 4)])); L.forEach((q, i) => g.add(new T3.Mesh(q, M[i % 2]))); return M; };
G.myCar = (estate, col) => {
  const e = estate ? 1 : 0, g = new T3.Group(), b = new Batch(); const panes = []; shell(b, e, q => panes.push(q)); g.add(b.mesh(), ...glassy(panes));
  g.lamp = lamps(g);
  g.wheels = []; for (const [x, z] of [[-1, WHEEL], [1, WHEEL], [-1, -WHEEL], [1, -WHEEL]]) { const o = new T3.Group(), m = rim(x).mesh(); o.add(m); o.position.set(x * .79, .335, z); o.spin = m; g.add(o); g.wheels.push(o); }
  { const H = [0, CAB[e].y1, CAB[e].zr(0, CAB[e].y1) + .01], q = new Batch(), L = []; g.lid = new T3.Group(); hatch(e, q, H, p => L.push(p)); g.lid.position.set(...H); g.lid.add(q.mesh(), ...glassy(L)); g.add(g.lid); } g.load = new T3.Group(); g.add(g.load); g.up = 0; if (col && col !== PAINT) g.traverse(m => { const a = m.geometry && m.geometry.attributes.color; if (a) { dye(a.array, col); a.needsUpdate = true; } }); return g;
};
const dye = (a, col) => { // the same points, only with their own colours
  const same = c => { c = new T3.Color(c); return [c.r, c.g, c.b].map(Math.fround); }, C = new T3.Color(col), M = [[PAINT, C], [SEAM, C.clone().multiplyScalar(.1)], [GLEAM, C.clone().lerp(new T3.Color('#fff'), .2)], [GRIP, C.clone().multiplyScalar(.36)], [FUEL, C.clone().multiplyScalar(.76)]].map(([k, c]) => [same(k), c]);
  for (let i = 0; i < a.length; i += 3) for (const [k, c] of M) if (a[i] === k[0] && a[i + 1] === k[1] && a[i + 2] === k[2]) { a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b; break; } return a;
};

/* ---------- all the other cars. One shape for each kind, and a set of colours for each paint ---------- */
const P = G.World.prototype, COLS = ['#8f2f2a', '#2f5c73', '#e8e3d6', '#4a5f8a', '#5d7448', '#2a2e31', '#b9b2a2', '#7a4a5a', '#d2a03c'], ROAD = ['#8a3a34', '#3f6a72', '#e9e4d8', '#4a5f7a', '#6a7a4a', '#2f3336', '#b9b2a2', '#7a4a5a'], TAXI = '#f0b51e', NEAR = 26, SHAPE = {}, DONE = {};
const join = L => { const p = [], n = [], x = []; for (const g of L) { const at = p.length / 3; for (const v of g.attributes.position.array) p.push(v); for (const v of g.attributes.normal.array) n.push(v); for (const i of g.index.array) x.push(i + at); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(n, 3)); g.setIndex(x); return g; };
const shape = (e, far, wheels) => { const id = [e, far, wheels].join(); if (SHAPE[id]) return SHAPE[id]; Q = far ? .34 : .85; FAR = far; const b = new Batch(), L = [], pane = q => far ? b.kind(K.glass).put(q, 0, 0, 0, 1, 1, 1, '#1b2429') : L.push(q); shell(b, e, pane); hatch(e, b, [0, 0, 0], pane); if (wheels) for (const x of [-1, 1]) for (const z of [WHEEL, -WHEEL]) { b.at(x * .79, z, 0, .335); rim(x, b); b.at(); } Q = 1; FAR = false; const g = b.mesh().geometry; g.computeBoundingSphere(); return SHAPE[id] = { g, glass: far ? null : join(L) }; };
const painted = (e, far, wheels, col) => {
  const id = [e, far, wheels, col].join(); if (DONE[id]) return DONE[id]; const s = shape(e, far, wheels).g, a = dye(new Float32Array(s.attributes.color.array), col);
  const g = new T3.BufferGeometry(); for (const k in s.attributes) g.setAttribute(k, s.attributes[k]); g.setAttribute('color', new T3.BufferAttribute(a, 3)); g.setIndex(s.index); g.boundingSphere = s.boundingSphere; return DONE[id] = g;
};
const someone = i => { // who drives: seen through the glass, so a simple figure will do
  const b = new Batch(), x = DRIVER, skin = ['#f0c9a4', '#8a5a3c', '#d9a57c', '#5f3d2a', '#e8b890'][i % 5], hair = ['#2a1d16', '#5a3a22', '#171412', '#b98a4a', '#8d8a86', '#6a2f1e'][i * 5 % 6], shirt = ['#c8483c', '#3f6f8a', '#e9e2d0', '#4f7a5a', '#5a4a7a', '#d9a03c', '#39424a'][i * 3 % 7], long = i % 2; b.kind(K.cloth).ball(x, .8, -.13, .19, shirt, .3, .13); b.ball(x, .985, -.13, .215, shirt, .085, .11); b.kind(0).cyl(x, 1.07, -.12, .05, .1, skin); b.ball(x, 1.185, -.09, .088, skin, .115, .1); b.ball(x, 1.17, .012, .016, skin, .02, .018); for (const s of [-1, 1]) { b.ball(x + s * .034, 1.2, -.002, .011, '#1d1a18'); b.ball(x + s * .088, 1.18, -.09, .016, skin, .026, .02); }
  b.ball(x, 1.222, -.115, .098, hair, .095, .105); if (long) b.ball(x, 1.14, -.17, .095, hair, .14, .06); for (const s of [-1, 1]) { b.kind(K.cloth).box(x + s * .205, .9, .02, .085, .085, .3, shirt, 0, .5); b.box(x + s * .18, .87, .25, .07, .07, .28, long ? shirt : skin, s * -.12, -.2); b.kind(0).ball(x + s * .16, .93, .4, .04, skin); } const m = b.mesh(); m.castShadow = false; return m;
};
G.showCar = (e, col) => { // one that stands still, for sale: near(true) shows it finer
  const g = new T3.Group(), body = new Batch().mesh(), glass = new T3.Mesh(shape(e, false, 1).glass, CLEAR); body.geometry = painted(e, true, 1, col); glass.renderOrder = 2; glass.visible = false; g.add(body, glass); g.near = on => { if (!!g.isNear === on) return; g.isNear = on; body.geometry = painted(e, !on, 1, col); glass.visible = on; }; return g;
};
G.roadCar = i => { // one of the cars in the traffic. Every third is a taxi
  const col = i % 3 === 0 ? TAXI : ROAD[i % 8], e = i % 3 === 1 ? 1 : 0, g = new T3.Group(), body = new Batch().mesh(), glass = new T3.Mesh(shape(e, false, 0).glass, CLEAR); body.geometry = painted(e, false, 0, col); glass.renderOrder = 2; g.add(body, glass); g.who = someone(i); g.add(g.who); g.lamp = lamps(g); g.wheels = [];
  for (const [x, z] of [[-1, WHEEL], [1, WHEEL], [-1, -WHEEL], [1, -WHEEL]]) { const o = new T3.Group(), m = new Batch().mesh(); m.geometry = SHAPE['rim' + x] || (SHAPE['rim' + x] = rim(x).mesh().geometry); o.add(m); o.position.set(x * .79, .335, z); o.spin = m; g.add(o); g.wheels.push(o); }
  g.near = on => { if (g.isNear === on) return; g.isNear = on; body.geometry = painted(e, !on, 0, col); glass.visible = g.who.visible = on; }; return g;
};
const town = P.town; P.town = function () { // the parked ones: town.js says where
  G.parked = []; town.call(this); const all = this.parkedCars = new T3.Group(); this.out.add(all);
  for (const q of G.parked) { const col = COLS[q.c], body = new Batch().mesh(), glass = new T3.Mesh(shape(q.e, false, 1).glass, CLEAR); body.geometry = painted(q.e, true, 1, col); glass.renderOrder = 2; glass.visible = false; for (const m of [body, glass]) { m.position.set(q.x, 0, q.z); m.rotation.y = q.h; m.updateMatrix(); m.matrixAutoUpdate = false; all.add(m); } body.q = q; q.near = on => { if (q.on === on) return; q.on = on; body.geometry = painted(q.e, !on, 1, col); glass.visible = on && body.visible; }; q.body = body; }
};
const nearOnly = P.nearOnly; P.nearOnly = function (all) { nearOnly.call(this, all); const p = this.cam.position, lim = all ? 1e9 : this.far || 1e9, by = NEAR * [1, .9, .7, .5][this.lv || 0]; for (const q of G.parked || []) { const d = hypot(q.x - p.x, q.z - p.z); q.body.visible = d < lim; q.near(d < by + (q.on ? 3 : 0)); } this.cars && this.cars.forEach(m => m.near && m.near(hypot(m.position.x - p.x, m.position.z - p.z) < by + 6 + (m.isNear ? 3 : 0))); };

/* ---------- you, at the wheel, in the clothes you wear ---------- */
const frame = P.frame; P.frame = function (S, dt, look, view) {
  const c = this.car, on = !!S.p.in && c && S.where !== 'home'; let d = this.driver; if (on) { const key = JSON.stringify(S.s.me || 0); if (!d || d.key !== key) { if (d) { d.g.removeFromParent(); d.free(); } d = this.driver = new G.Me(S.s.me || G.meFresh()); d.key = key; if (this.plain) d.g.traverse(m => { if (m.material) m.material = this.plain(m.material); }); } if (d.g.parent !== c) c.add(d.g); // the car is made again when you buy the van
    const st = S.car.st || 0; d.g.position.set(...(c.seat || [DRIVER, SIT, -.1])); d.pose({ walk: 0, state: '', id: 0 }, S.t, .72); /* as on a high stool: lower down, the feet would stand on the street */ d.leg.forEach(l => { l.rotation.x = -1.5; l.j.rotation.x = .45; }); d.arm.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-.95 + s * st * .16, 0, 0); a.j.rotation.set(-.62, 0, 0); }); d.head.rotation.set(0, -st * .35, 0); }
  if (d) d.g.visible = !!on; return frame.call(this, S, dt, look, view);
};
const SIT = -.23;
})();
