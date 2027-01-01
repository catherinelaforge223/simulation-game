/* The country roads: the long way from town to the seaside and to the mountains. Each is a piece of land of its own, far east of everything else, so nothing in the two little towns had to move.
   You get there through a tunnel: in the dark middle of it you go on in the same place, at the same speed, in the tunnel at the end of the country road. No graphics, so it also runs in Node; what it looks like is in journeylooks.js. */
(function (root) {
'use strict';
const G = root.G || require('./sim.js'), { SEA, PEAKS, Sim } = G, P = Sim.prototype, { sm, mix, h1, along, tar } = SEA, hyp = Math.hypot, sin = Math.sin, cos = Math.cos;
const HALF = 4.6, LONG = 24, WALL = 5.3; // half the road, half a tunnel, from its middle to the wall

const curve = L => { const R = []; for (let i = 0; i < L.length - 1; i++) { const a = L[Math.max(0, i - 1)], b = L[i], c = L[i + 1], d = L[Math.min(L.length - 1, i + 2)], n = Math.ceil(hyp(c[0] - b[0], c[1] - b[1]) / 2); for (let k = 0; k < n; k++) { const t = k / n, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); R.push([f(0), f(1), 0]); } } R.push([...L[L.length - 1], 0]); return R; };
/* a gate is the middle of a tunnel: where it is, and which way leads out of town */
const gate = (W, i) => ({ x: W[i][0], z: W[i][1], h: Math.atan2(W[i + 1][0] - W[i - 1][0], W[i + 1][1] - W[i - 1][1]) });
const nearest = (W, x, z) => W.reduce((m, p, i) => hyp(p[0] - x, p[1] - z) < hyp(W[m][0] - x, W[m][1] - z) ? i : m, 0);
/* x only ever grows along these roads, which makes looking them up quick. The first and the last piece are straight, for the tunnels */
const TRIPS = [
  { k: 'sea', stop: { x: 1517, z: 99.6, f: -1, y: 4.8 }, W: SEA.WAY, at: [-202.6, 81.2], side: [38, 38], x0: 1000, low: 3, high: 9, L: [[0, 60], [34, 60], [70, 60], [130, 48], [200, 8], [275, -32], [350, -18], [415, 42], [485, 96], [565, 92], [635, 40], [705, 2], [780, 22], [840, 56], [895, 62], [931, 62], [965, 62]] },
  { k: 'peaks', stop: { x: 2797, z: -38, f: 1, y: 10.2 }, W: PEAKS.WAY, at: [2, -173.1], side: [15, 38], /* narrow where the pond is */ x0: 2300, low: 4, high: 17, L: [[0, 50], [34, 50], [70, 50], [135, 66], [205, 112], [280, 118], [345, 66], [400, 4], [470, -36], [550, -28], [615, 30], [680, 84], [755, 82], [820, 40], [885, 30], [921, 30], [955, 30]] },
];
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, s = t => t * t * (3 - 2 * t), f = (a, b) => h1(a + 17, b * 1.7 + 9); return mix(mix(f(i, j), f(i + 1, j), s(u)), mix(f(i, j + 1), f(i + 1, j + 1), s(u)), s(v)); };
for (const T of TRIPS) {
  T.way = curve(T.L.map(([x, z]) => [x + T.x0, z])); T.x1 = T.x0 + T.L[T.L.length - 1][0];
  T.ends = [gate(T.way, nearest(T.way, T.x0 + 34, T.L[1][1])), gate(T.way, nearest(T.way, T.x1 - 34, T.L[T.L.length - 2][1]))]; T.mid = gate(T.W, nearest(T.W, ...T.at));
  T.wild = (x, z) => { const d = Math.min(Math.abs(x - T.ends[0].x), Math.abs(x - T.ends[1].x)), y = T.low * noise(x / 38, z / 38) + T.high * noise(x / 95 + 3, z / 95) ** 2 * 1.5; return y + 15 * (1 - sm(LONG - 3, LONG + 34, d)); }; // a hill over both tunnels
  const Y = T.way.map(p => T.low * .5 + T.high * noise(p[0] / 95 + 3, p[1] / 95) ** 2 * 1.5); T.way.forEach((p, i) => { let s = 0, n = 0; for (let k = -30; k <= 30; k++) if (Y[i + k] !== undefined) { s += Y[i + k]; n++; } p[2] = mix(T.stop.y, s / n, sm(26, 100, Math.abs(p[0] - T.stop.x))); }); // flat in front of the gas station
}
const trip = x => x < 900 ? null : TRIPS.find(T => x > T.x0 - 150 && x < T.x1 + 150) || null;
function road(x, z) { const T = trip(x); if (!T) return { d: 1e9, y: 0 }; const W = T.way; let a = 0, b = W.length - 1; const find = v => { let l = 0, r = W.length - 1; while (l < r) { const m = l + r >> 1; if (W[m][0] < v) l = m + 1; else r = m; } return l; }; a = Math.max(0, find(x - 60) - 2); b = Math.min(W.length, find(x + 60) + 3); const [d, y] = along(W.slice(a, b), x, z); return { d, y }; }
const inTunnel = (x, z) => { const T = trip(x); return !!T && T.ends.some(e => Math.abs(x - e.x) < LONG) && road(x, z).d < WALL + 1; };
/* the flat ground of the gas station halfway (roadside.js): u to the side, v metres from the middle of the road */
const spotOf = (q, x, z) => [(x - q.x) * q.f, (q.z - z) * q.f], yard = (T, x, z, m = 0) => { const [u, v] = spotOf(T.stop, x, z); return Math.abs(u) < 17 + m && v > 3 - m && v < 36 + m; };
const hill = (x, z) => { const T = trip(x); if (!T) return 0; const r = road(x, z); let y = T.wild(x, z); if (r.d < 26) y = mix(r.y, y, sm(7, 26, r.d)); const [u, v] = spotOf(T.stop, x, z), d = hyp(Math.max(0, Math.abs(u) - 18), Math.max(0, 4 - v, v - 36)); return d < 15 ? mix(y, T.stop.y, (1 - sm(0, 15, d)) * sm(4.6, 8, r.d)) : y; };
const isTrip = (x, z) => !!trip(x) && z < 199;

const land = G.landY, hilly = G.hilly, beyond = G.beyond;
G.landY = (x, z) => isTrip(x, z) ? inTunnel(x, z) ? road(x, z).y + .085 : hill(x, z) + tar(road(x, z).d) : land(x, z);
G.hilly = (x, z) => isTrip(x, z) || hilly(x, z);
/* the old tunnels, in the hills that were there already */
const bore = (x, z) => x > -150 && z > -130 ? null : TRIPS.find(T => { const [s, r] = local(T.mid, x, z); return Math.abs(s) < LONG && r > -T.side[0] && r < T.side[1]; }) || null;
function local(g, x, z) { const s = sin(g.h), c = cos(g.h), u = x - g.x, v = z - g.z; return [u * s + v * c, u * c - v * s]; } // how far past the gate, and how far to the side
G.beyond = (x, z, car) => {
  if (!isTrip(x, z)) { const T = bore(x, z); if (T) { const d = along(T.W, x, z)[0]; if (d < WALL + 1.2) return d < WALL - (car ? 1 : .4); return false; /* the hill on top */ } return beyond(x, z, car); }
  const T = trip(x), d = road(x, z).d; if (x < T.ends[0].x - LONG || x > T.ends[1].x + LONG) return false; if (T.ends.some(e => Math.abs(x - e.x) < LONG + 1)) return d < WALL - (car ? 1 : .4); return d < (car ? 5.8 : 48) || car && yard(T, x, z);
};

/* ---------- through the middle of a tunnel ---------- */
const move = (a, b, q, h) => { const [s, r] = local(a, q.x, q.z), t = b.h - a.h, S = sin(b.h), C = cos(b.h); q.x = b.x + s * S + r * C; q.z = b.z + s * C - r * S; if (h && Number.isFinite(q[h])) q[h] = G.wrap(q[h] + t); };
function through(x, z, X, Z) { // from where you were to where you are: which gate did you pass, and where does it lead?
  for (const T of TRIPS) for (const [g, fwd, back] of [[T.mid, T.ends[0], T.ends[1]], [T.ends[0], null, T.mid], [T.ends[1], T.mid, null]]) { if (hyp(X - g.x, Z - g.z) > 9 || hyp(x - g.x, z - g.z) > 9) continue; const a = local(g, x, z)[0], b = local(g, X, Z)[0]; if (a < 0 && b >= 0 && fwd) return [g, fwd]; if (a >= 0 && b < 0 && back) return [g, back]; } return null;
}
const step = P.step; P.step = function (dt, inp) {
  const p = this.p, x = p.x, z = p.z; step.call(this, dt, inp); if (this.where === 'home' || p.x > -150 && p.x < 900 && p.z > -130) return; const t = through(x, z, p.x, p.z); if (!t) return; const [a, b] = t, d = this.mate, by = d && hyp(d.x - p.x, d.z - p.z) < 25;
  if (p.in) { move(a, b, this.car, 'h'); p.x = this.car.x; p.z = this.car.z; if (Number.isFinite(p.yaw)) p.yaw = G.wrap(p.yaw + b.h - a.h); } else move(a, b, p, 'yaw'); if (by) move(a, b, d, 'h'); this.ev.push({ k: 'gate' });
};
for (const [T, L] of [[TRIPS[0], SEA.TREES], [TRIPS[1], PEAKS.TREES], [TRIPS[1], PEAKS.WOODS]]) for (let i = L.length - 1; i >= 0; i--) { const [s, r] = local(T.mid, L[i][0], L[i][1]); if (Math.abs(s) < LONG + 5 && r > -T.side[0] - 2 && r < T.side[1]) L.splice(i, 1); } // trees made room for the tunnels
/* ---------- what stands there ---------- */
for (const T of TRIPS) { const n = T.way.length, put = (k, f, r, w, d, turn) => { const i = Math.round(f * n), a = T.way[i - 1], b = T.way[i + 1], l = hyp(b[0] - a[0], b[1] - a[1]), x = T.way[i][0] - (b[1] - a[1]) / l * r, z = T.way[i][1] + (b[0] - a[0]) / l * r; G.SOLID.push({ kind: 'sea', k: 'trip', x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h: 6, x, z }); return { k, x, z, y: hill(x, z), h: turn, r: Math.max(w, d) * .75 }; };
  T.THINGS = T.k === 'sea' ? [put('barn', .44, -30, 10, 13, 0), put('mill', .66, -26, 6.4, 6.4, 0)] : [put('cabin', .46, 24, 7.6, 7, 0)]; T.TREES = [];
  for (let k = 0; k < (T.k === 'sea' ? 900 : 1500); k++) { const x = T.x0 - 120 + h1(k, 31) * (T.x1 - T.x0 + 240), z = -210 + h1(k, 32) * 500, d = road(x, z).d; if (d < 11 || yard(T, x, z, 5) || T.k === 'sea' && d < 42 && h1(k, 33) < .6 || T.THINGS.some(q => hyp(x - q.x, z - q.z) < 15) || T.ends.some(e => { const [s, r] = local(e, x, z); return Math.abs(s) < LONG + 14 && Math.abs(r) < 16; }) || T.k === 'sea' && x > T.x0 + 540 && x < T.x0 + 720 && d < 40) continue; T.TREES.push([x, z, 6 + h1(k, 34) * 6, 2.2 + h1(k, 35) * 1.6, k, d < 34]); } /* the last one: close to the road, so it gets a finer tree */ }
G.TRIP = { spotOf, yard, TRIPS, LONG, WALL, HALF, trip, road, hill, local, inTunnel, isTrip, noise };
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);
