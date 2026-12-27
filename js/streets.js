/* The streets: traffic lights, the cars that drive round town and the people who walk there. No graphics, so it also runs in Node.
   Cars keep to the right, wait at red, take the left lane to turn left and let people on a crossing go first.
   People walk round the blocks and only cross on the crosswalks, when the walking man is lit. */
(function (root) {
'use strict';
const VR = [-120, -40, 40, 120, 200], HR = [-70, 0, 70], hyp = Math.hypot, PI = Math.PI, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* ---------- the lights: first the left turns of a street, then everyone else on it, then the other street ---------- */
const LEFT = 4, YEL1 = 1.5, GO = 9, YEL = 2, RED = 1.2, HALF = LEFT + YEL1 + GO + YEL + RED, WALK = 3.4;
function light(i, j, t) { // [the street along x, the street along z]: what a car sees (left, go) and what someone walking that way sees (0 stop, 1 walk, 2 hurry)
  const q = ((t + i * 5.3 + j * 8.9) % (2 * HALF) + 2 * HALF) % (2 * HALF), a = q < HALF ? 0 : 1, k = q - a * HALF, L = [{ left: 'red', go: 'red', walk: 0 }, { left: 'red', go: 'red', walk: 0 }], o = L[a], g = k - LEFT - YEL1;
  if (k < LEFT) o.left = 'green'; else if (g < 0) o.left = 'yellow'; else if (g < GO) o.go = 'green'; else if (g < GO + YEL) o.go = 'yellow'; if (g >= 0) o.walk = g < WALK ? 1 : g < GO ? 2 : 0; return L;
}
/* ---------- lanes ---------- */
const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]], MID = 2.4, OUT = 3.3, STOP = 10.2, TURN = { R: { u: 6.3, r: 3, end: 6.3, v: 4.2 }, L: { u: 5.2, r: 8.5, end: 8.5, v: 5 } }; // right of DIR[d] is DIR[d + 1]
const node = (i, j) => i >= 0 && j >= 0 && i < VR.length && j < HR.length, len = d => d % 2 ? 70 : 80, ease = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k));
const lane = (c, u) => { const L = len(c.d), k = u < L / 2 ? 1 - ease((u - 17) / 7) : ease((u - L + 27) / 9); return MID + ((u < L / 2 || c.turn !== 'L' ? OUT : 0) - MID) * k; }; // near a crossing the road has a lane more
function put(c) { // where a car is
  const [a, b] = DIR[c.d], [e, f] = DIR[(c.d + 1) % 4]; if (c.arc === null) { const o = lane(c, c.u), s = (lane(c, c.u + .4) - lane(c, c.u - .4)) / .8; c.x = VR[c.i] + a * c.u + e * o; c.z = HR[c.j] + b * c.u + f * o; c.h = Math.atan2(a + e * s, b + f * s); return; }
  const T = TURN[c.turn], q = c.arc / T.r, s = c.turn === 'R' ? 1 : -1, l = -T.u + Math.sin(q) * T.r, o = (s > 0 ? OUT : 0) + s * T.r * (1 - Math.cos(q)); c.x = VR[c.i + a] + a * l + e * o; c.z = HR[c.j + b] + b * l + f * o; c.h = Math.atan2(a, b) - s * q;
}
function choose(c) { const i = c.i + DIR[c.d][0], j = c.j + DIR[c.d][1], O = [['S', 0, .4], ['R', 1, .3], ['L', 3, .3]].filter(([, k]) => { const e = DIR[(c.d + k) % 4]; return node(i + e[0], j + e[1]); }); let r = Math.random() * O.reduce((a, o) => a + o[2], 0); c.turn = (O.find(o => (r -= o[2]) <= 0) || O[0])[0]; }
function next(c) { const k = { S: 0, R: 1, L: 3 }[c.turn]; c.i += DIR[c.d][0]; c.j += DIR[c.d][1]; c.d = (c.d + k) % 4; choose(c); }
function makeCars(n) { const E = []; for (let i = 0; i < VR.length; i++) for (let j = 0; j < HR.length; j++) for (let d = 0; d < 4; d++) if (node(i + DIR[d][0], j + DIR[d][1])) E.push([i, j, d]); return Array.from({ length: n }, (_, k) => { const [i, j, d] = E[k * 13 % E.length], c = { i, j, d, u: 26 + k * 7 % 16, arc: null, v: 0, wait: 0, x: 0, z: 0, h: 0, tone: k }; choose(c); put(c); return c; }); }
function drive(cars, dt, t, me, car, walkers) { // me = you on foot, or null. car = yours
  const cross = walkers.filter(w => w.cross); for (const c of cars) {
    const s = Math.sin(c.h), k = Math.cos(c.h), L = len(c.d), T = TURN[c.turn], [a, b] = DIR[c.d], ni = c.i + a, nj = c.j + b, turned = DIR[(c.d + { S: 0, R: 1, L: 3 }[c.turn]) % 4]; let gap = 99, top = 9, soft = 99; const see = (o, far, wide) => { const x = o.x - c.x, z = o.z - c.z, f = x * s + z * k; return f > 0 && f < far && Math.abs(x * k - z * s) < wide ? f : 0; }; let f;
    if (f = see(car, 14, 2)) gap = Math.min(gap, f - 5.6); if (me && (f = see(me, 10, 1.6))) gap = Math.min(gap, f - 3.8); for (const w of cross) if (f = see(w, 7, 1.7)) gap = Math.min(gap, f - 3.6);
    for (const o of cars) if (o !== c) { const same = Math.cos(o.h - c.h); if (same > .5) { if (f = see(o, 26, 1.6)) gap = Math.min(gap, f - 5.8); } else if (same > -.4 && (f = see(o, 9, 1.9))) soft = Math.min(soft, f - 5); }
    if (soft < 1) { c.wait += dt; if (c.wait > 4) soft = 99; } else c.wait = Math.max(0, c.wait - dt * .7); gap = Math.min(gap, soft);
    const line = L - STOP - c.u; if (c.arc === null && line > -.3) { const now = light(ni, nj, t)[c.d % 2][c.turn === 'L' ? 'left' : 'go'], full = line < 6 && cars.some(o => o !== c && o.v < 1.5 && hyp(o.x - VR[ni] - turned[0] * 11, o.z - HR[nj] - turned[1] * 11) < 4.4 && Math.cos(o.h - Math.atan2(turned[0], turned[1])) > .5); if (now === 'red' || now === 'yellow' && line > c.v * c.v / 11 || full) gap = Math.min(gap, line); }
    if (T) { const left = L - T.u - c.u; if (c.arc === null) { if (left < 25) top = Math.min(top, Math.sqrt(T.v * T.v + 6 * Math.max(0, left))); } else top = T.v; const hold = c.arc === null ? left + (c.turn === 'L' ? 2.5 : 0) : (c.turn === 'L' ? 2.5 : .2) - c.arc; if (hold < 9 && hold > -.7) { const [e, g] = DIR[(DIR.indexOf(turned) + 1) % 4], x = VR[ni] + turned[0] * 6.3 + e * OUT, z = HR[nj] + turned[1] * 6.3 + g * OUT; if (cross.concat(me || []).some(w => { const d = hyp(w.x - x, w.z - z); return d < 2.6 || w.cross && d < 7 && (x - w.x) * Math.sin(w.h) + (z - w.z) * Math.cos(w.h) > 0; })) gap = Math.min(gap, hold); } }
    const v = Math.min(top, Math.sqrt(10 * Math.max(0, gap - .25))); c.v = v < c.v ? Math.max(v, c.v - 13 * dt) : Math.min(v, c.v + 4 * dt); if (c.v < .05 && v < .05) c.v = 0; let m = c.v * dt;
    if (c.arc === null) { c.u += m; if (T && c.u >= L - T.u) { c.arc = c.u - L + T.u; } else if (!T && c.u >= L) { c.u -= L; next(c); } } else c.arc += m; if (c.arc !== null) { const T = TURN[c.turn], n = T.r * PI / 2; if (c.arc >= n) { const u = T.end + c.arc - n; next(c); c.u = u; c.arc = null; } } put(c);
  }
}
/* ---------- people on the pavement ---------- */
const EDGE = 6.45, block = (i, j) => { const x0 = VR[i] + EDGE, z0 = HR[j] + EDGE, w = VR[i + 1] - VR[i] - 2 * EDGE, d = HR[j + 1] - HR[j] - 2 * EDGE; return { x0, z0, x1: x0 + w, z1: z0 + d, w, d, len: 2 * (w + d), at: [0, w, w + d, 2 * w + d] }; };
const spot = (B, q, o) => { q = (q % B.len + B.len) % B.len; if (q < B.w) return [B.x0 + q, B.z0 + o, PI / 2]; if ((q -= B.w) < B.d) return [B.x1 - o, B.z0 + q, 0]; if ((q -= B.d) < B.w) return [B.x1 - q, B.z1 - o, -PI / 2]; return [B.x0 + o, B.z1 - (q - B.w), PI]; };
/* at each corner, for both ways round the block: which way you were going, and the corner of the next block you come out at */
const OVER = { 1: [[3, 3], [0, 0], [1, 1], [2, 2]], '-1': [[2, 1], [3, 2], [0, 3], [1, 0]] };
const crew = (i, j) => i === 1 && j === 1 ? 9 : i && i < 3 ? 14 : 10; // how many people walk round a block
function makeWalkers() { const L = [], h = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); }; for (let i = 0; i < VR.length - 1; i++) for (let j = 0; j < HR.length - 1; j++) { const B = block(i, j); for (let k = 0; k < crew(i, j); k++) { const w = { i, j, d: h(k, i * 2 + j) * B.len, dir: k % 2 ? 1 : -1, v: 1.05 + h(k + i, j) * .55, o: k % 2 ? .28 : -.28, back: h(k, 7 + i) * .8, s: h(k, 5) * 9, go: true, wait: null, cross: null }; [w.x, w.z, w.h] = spot(B, w.d, w.o); if (w.dir < 0) w.h += PI; L.push(w); } } return L; }
function walk(L, dt, t, me, cars) { for (const w of L) { const B = block(w.i, w.j), step = w.v * dt; w.go = false;
    if (w.cross) { const c = w.cross; c.k += Math.max(w.v, 1.8) * dt; w.s += Math.max(w.v, 1.8) * dt; w.go = true; const q = Math.min(1, c.k / c.n); w.x = c.x0 + (c.x1 - c.x0) * q; w.z = c.z0 + (c.z1 - c.z0) * q; if (q === 1) { w.i = c.i; w.j = c.j; w.d = c.d; w.cross = null; } continue; }
    if (w.wait) { if (light(w.wait.a, w.wait.b, t)[w.wait.go % 2].walk === 1 && (w.wait.hold -= dt) <= 0) { const c = w.wait, N = block(c.i, c.j), d = N.at[c.to] + w.dir * .3, p = spot(N, d, w.o), n = hyp(p[0] - w.x, p[1] - w.z), x = w.x + (p[0] - w.x) * 2.6 / n, z = w.z + (p[1] - w.z) * 2.6 / n; if (cars && cars.some(q => q.v > .2 && hyp(q.x - x, q.z - z) < 5.4)) continue; /* let a car that is turning finish */ w.cross = { x0: w.x, z0: w.z, x1: p[0], z1: p[1], n: hyp(p[0] - w.x, p[1] - w.z), k: 0, i: c.i, j: c.j, d }; w.wait = null; } continue; }
    if (me && hyp(me.x - w.x, me.z - w.z) < 1.1) continue; w.go = true; w.s += step; const was = w.d; w.d += w.dir * step; const e = B.at.findIndex(q => { const p = q - w.dir * (w.back + .02), a = ((p - was) * w.dir % B.len + B.len) % B.len; return a < step; });
    if (e >= 0 && Math.random() < .45) { const [g, to] = OVER[w.dir][e], i = w.i + DIR[g][0], j = w.j + DIR[g][1]; if (i >= 0 && i < VR.length - 1 && j >= 0 && j < HR.length - 1) w.wait = { i, j, to, go: g, a: w.i + (e === 1 || e === 2 ? 1 : 0), b: w.j + (e > 1 ? 1 : 0), hold: Math.random() * .7 }; }
    const p = spot(B, w.d, w.o); w.x = p[0]; w.z = p[1]; const h = w.dir > 0 ? p[2] : p[2] + PI, r = Math.atan2(Math.sin(h - w.h), Math.cos(h - w.h)); w.h += r * Math.min(1, dt * 7); } }
const POLES = []; for (let i = 0; i < VR.length; i++) for (let j = 0; j < HR.length; j++) DIR.forEach(([a, b], d) => { const [e, f] = DIR[(d + 1) % 4]; POLES.push({ i, j, d, x: VR[i] + a * 7.8 + e * 5.6, z: HR[j] + b * 7.8 + f * 5.6 }); }); // on the far side, at the right: the lights for who drives in direction d
const T = { VR, HR, crew, light, DIR, lane, makeCars, drive, makeWalkers, walk, POLES, HALF, STOP, len }; root.STREETS = T; if (typeof module !== 'undefined') module.exports = T;
})(typeof globalThis !== 'undefined' ? globalThis : this);
