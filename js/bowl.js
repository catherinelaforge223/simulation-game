/* Spare Time Lanes: how a ball rolls and pins fall, the score sheet, a food bar, two arcade games and a claw machine. The rules only, so it also runs in Node.
   Your game, the other people and the business are in alley.js. What it looks like and the arcade screens are in bowllooks.js. */
(function (root) {
'use strict';
const G = root.G, { SOLID, clamp, inside } = G, P = G.Sim.prototype, own = (T, k) => Object.prototype.hasOwnProperty.call(T, k), hyp = Math.hypot;
const ALLEY = { x0: 6, x1: 26, z0: -28, z1: -12, h: 3.5, door: { x: 16, z: -12 } }, LANES = [8, 10.4, 12.8, 15.2, 17.6], FOUL = -17, ABAR = { x: 24.2, z0: -19.6, z1: -14.4 }, CABS = [{ id: 'mole', x: 19.9, z: -27 }, { id: 'catch', x: 21.3, z: -27 }, { id: 'claw', x: 23.6, z: -26.6 }];
const DESK = { x0: 19.4, x1: 21.6, z0: -18.2, z1: -17.55 }, BALLRACKS = [9.2, 11.6, 14, 16.4], BALLRACKZ = -16.1; // the front desk with the shoes behind it, and the ball racks between the lanes
const GAME = 8, PLAY = 1, CLAW = 2;
{ const s = SOLID.find(s => s.kind === 'house' && s.x0 === ALLEY.x0 && s.z0 === ALLEY.z0); s.open = 1; s.up = 'never'; s.sign = 'Spare Time Lanes';
  const { x0, x1, z0, z1, h, door: D } = ALLEY, w = .3, put = (a, b, c, d, y = h) => SOLID.push({ kind: 'place', x0: a, z0: b, x1: c, z1: d, h: y }); put(x0, z0, x0 + w, z1); put(x1 - w, z0, x1, z1); put(x0, z0, x1, z0 + w); put(x0, z1 - w, D.x - .86, z1); put(D.x + .86, z1 - w, x1, z1);
  put(x0 + w, z0 + w, 18.8, FOUL, .3); put(DESK.x0, DESK.z0, DESK.x1, DESK.z1, 1.1); put(DESK.x0, -19.55, DESK.x1, -19.2, 1.7); for (const x of BALLRACKS) put(x - .22, BALLRACKZ - .5, x + .22, BALLRACKZ + .5, .8); for (const x of LANES.slice(0, 3)) put(x - .85, -13.2, x + .85, -12.75, .5); put(ABAR.x - .35, ABAR.z0, ABAR.x + .35, ABAR.z1, 1.1); for (const c of CABS) put(c.x - (c.id === 'claw' ? .7 : .45), c.z - .45, c.x + (c.id === 'claw' ? .7 : .45), c.z + .45, 1.9);
  for (const q of SOLID.filter(q => q.kind === 'prop' && q.x1 > x0 && q.x0 < x1 && q.z1 > z1 && q.z0 < -9)) Object.assign(q, { kind: 'gone', k: '', x0: 9e3, x1: 9e3, z0: 9e3, z1: 9e3 }); }
G.WAYS.push({ id: 'alley', x: ALLEY.door.x, z: ALLEY.z1 - .15, ax: 'z', r: 2, w: 1 });

/* ---------- bowling. Seen from above, in metres: x to the right, y down the lane from the foul line. Pins and ball are circles ---------- */
const HEAD = 8.4, SPOT = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) SPOT.push([(i - r / 2) * .305, HEAD + r * .264]);
const PINR = .06, EDGE = .53, SIDE = .74, PIT = HEAD + 1.15, HERTZ = 60; // half a lane, the walls beside the pins, where the pins drop off, pictures a second
/* m: kilos, v: how fast you can throw it, hook: how much it curves, r: its size */
const BALLS = { light: { name: 'Light ball', kg: 4, m: 4.2, v: 1.08, hook: 1.25, r: .106, col: '#e8742c' }, medium: { name: 'Medium ball', kg: 5.5, m: 5.6, v: 1, hook: 1, r: .108, col: '#2f6fa8' }, heavy: { name: 'Heavy ball', kg: 7, m: 7.2, v: .9, hook: .8, r: .109, col: '#8a2f6a' } };
/* up: which pins are standing. T: { x where it leaves your hand, a the angle, power 0 to 1, spin -1 to 1, ball, bump, oil 0 to 1 }. Gives back the pins left and the pictures of the roll */
function roll(up, T, rnd = Math.random) {
  const K = BALLS[T.ball] || BALLS.medium, pw = clamp(T.power, 0, 1), wild = Math.max(0, pw - .92) * .5, a = clamp(T.a || 0, -.35, .35) + (rnd() - .5) * (.006 + wild), spin = clamp(T.spin || 0, -1, 1), oil = T.oil === undefined ? 1 : T.oil, vy = (4.6 + 4 * pw) * K.v;
  const B = { x: clamp(T.x, -.5, .5), y: .1, vx: Math.tan(a) * vy, vy, r: K.r, m: K.m, on: 1 }, pins = SPOT.map(([x, y], i) => ({ x, y, vx: 0, vy: 0, r: PINR, m: 1.5, on: up[i] ? 1 : 0, down: 0, dir: 0, hop: 0 })), F = [], hits = [], dt = 1 / 240; let still = 0, turned = 0, early = 0;
  for (let n = 0; n < 2400 && still < 60; n++) {
    const t = n * dt; if (B.on) { const f = clamp((B.y - (2.4 + 2 * oil)) / 1.6, 0, 1); if (!B.gutter) B.vx += spin * K.hook * 2.1 * f * dt; B.vy *= 1 - .035 * dt; B.x += B.vx * dt; B.y += B.vy * dt; turned += B.vy * dt / B.r;
      if (!B.gutter && Math.abs(B.x) > EDGE - (T.bump ? B.r : 0)) { const s = Math.sign(B.x); if (T.bump) { B.x = s * (EDGE - B.r); B.vx = -Math.abs(B.vx) * .7 * s; } else if (B.y < HEAD + .9) { B.gutter = s; B.vx = 0; if (B.y < HEAD - .1) { early = 1; hits.push([t, 'gutter']); } } } if (B.gutter) B.x += (B.gutter * .66 - B.x) * Math.min(1, dt * 14); if (B.y > PIT + .1) B.on = 0; }
    if (B.y > HEAD - .4) { let go = 0;
      const L = pins.filter(o => o.on); for (const o of L) { if (o.vx || o.vy) { o.x += o.vx * dt; o.y += o.vy * dt; const k = Math.max(0, 1 - 3 * dt); o.vx *= k; o.vy *= k; if (Math.abs(o.x) > SIDE) { o.x = Math.sign(o.x) * SIDE; o.vx *= -.55; } if (hyp(o.vx, o.vy) > .12) go = 1; else o.vx = o.vy = 0; if (o.y > PIT) o.on = 0; } }
      if (B.on && !B.gutter) L.push(B);
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const p = L[i], q = L[j], dx = q.x - p.x, dy = q.y - p.y, d = hyp(dx, dy), reach = p.r + q.r + (q === B ? 0 : ((p.down && t - p.down > .05) + (q.down && t - q.down > .05)) * .02); // a falling pin reaches further than a standing one
        if (!d || d > reach) continue; const nx = dx / d, ny = dy / d, v = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny; if (v <= 0) continue; const J = (q === B ? 1.68 : 1.55) * v / (1 / p.m + 1 / q.m), e = (rnd() - .5) * .35; p.vx -= J / p.m * (nx - ny * e); p.vy -= J / p.m * (ny + nx * e); q.vx += J / q.m * (nx - ny * e); q.vy += J / q.m * (ny + nx * e); if (hits.length < 30) hits.push([t, 'pin', v]);
        for (const o of [p, q]) if (o !== B && !o.down && hyp(o.vx, o.vy) > .22) { o.down = t || dt; o.dir = Math.atan2(o.vx, o.vy); o.hop = Math.min(1.5, hyp(o.vx, o.vy) * .32) * rnd(); } }
      still = go || B.on ? 0 : still + 1; }
    if (n % (240 / HERTZ) === 0) F.push({ b: B.on ? [B.x, B.y, B.gutter ? -.07 : 0, turned] : null, p: pins.map(o => { if (!o.on) return null; const u = o.down ? t - o.down : 0, f = Math.min(1, u / .34); return [o.x, o.y, f * f, o.dir, Math.max(0, o.hop * u - 4.9 * u * u)]; }) });
  }
  return { up: pins.map(p => !!(p.on && !p.down)), frames: F, hits, gutter: !!early };
}
/* the score sheet: rolls are the pins of every ball. Gives ten running totals (null where it is not known yet) */
function score(R) {
  const out = []; let i = 0, sum = 0; for (let f = 0; f < 10; f++) { let n = null; if (R[i] === 10) { if (R.length > i + 2) n = 10 + R[i + 1] + R[i + 2]; i += 1; } else if (R.length > i + 1) { if (R[i] + R[i + 1] === 10) { if (R.length > i + 2) n = 10 + R[i + 2]; } else n = R[i] + R[i + 1]; i += 2; } else i += 2; if (n === null) { while (out.length < 10) out.push(null); break; } out.push(sum += n); }
  return out;
}
/* which frame and ball comes next, and whether the pins are set up again. null = the game is over */
function turn(R) {
  let i = 0; for (let f = 0; f < 9; f++) { if (i >= R.length) return { f, ball: 0, fresh: true }; if (R[i] === 10) { i++; continue; } if (i + 1 >= R.length) return { f, ball: 1, fresh: false }; i += 2; }
  const T = R.slice(i); if (!T.length) return { f: 9, ball: 0, fresh: true }; if (T.length === 1) return { f: 9, ball: 1, fresh: T[0] === 10 }; if (T.length === 2 && T[0] + T[1] >= 10) return { f: 9, ball: 2, fresh: T[1] === 10 || T[0] + T[1] === 10 }; return null;
}

/* ---------- the food bar ---------- */
const food = (name, price, col, text, fx) => ({ name, price, col, text, fx });
const LANEFOOD = { nachos: food('Loaded nachos', 6, '#e8a83a', 'Cheese on every one.', 'cheer'), hotdog: food('Lane dog', 4, '#b95a32', 'With mustard.', 'cheer'), pretzel: food('Warm pretzel', 3, '#a9713f', 'Big and salty.', 'calm'), fries: food('Basket of fries', 4, '#f2d24a', 'Hot from the fryer.', 'calm'), slush: food('Blue slush', 3, '#4fa8e0', 'Watch out for brain freeze.', 'pep'), soda: food('Fountain soda', 2, '#8a3a2a', 'Extra fizz.', 'pep') };
P.laneFood = function (k) { if (!own(LANEFOOD, k)) return 'There is no such thing'; const F = LANEFOOD[k], S = this.s; if (S.cash < F.price) return 'You need $' + Math.ceil(F.price - S.cash) + ' more'; S.cash -= F.price; S.log.other += F.price; const was = this.treated(F.fx); (S.treat || (S.treat = {}))[F.fx] = S.day; this.fx('cash', this.p.x, this.p.z, { n: -F.price }); this.say(F.name + '. ' + (was ? 'You feel as good as before.' : G.PEP[F.fx] + '.')); this.save(); return null; };

/* ---------- the arcade ---------- */
const PLUSH = { bear: { name: 'Little bear', col: '#a9713f' }, duck: { name: 'Yellow duck', col: '#f2d24a' }, frog: { name: 'Green frog', col: '#5fae52' }, bunny: { name: 'Pink bunny', col: '#f0a8c0' }, whale: { name: 'Blue whale', col: '#4f86c8' }, cat: { name: 'Grey cat', col: '#9aa0a8' }, robot: { name: 'Tin robot', col: '#8fb8c8' }, rocket: { name: 'Toy rocket', col: '#d8473a' }, globe: { name: 'Snow globe', col: '#bfe4f2' }, car: { name: 'Race car', col: '#e8742c' }, trophy: { name: 'Golden trophy', col: '#f0c23a', rare: 1 } }, MOSTPLUSH = 12;
const PILE = ['bear', 'robot', 'duck', 'rocket', 'bunny', 'globe'], draw = rnd => { const all = Object.keys(PLUSH), L = all.filter(k => !PLUSH[k].rare); return rnd() < .08 ? 'trophy' : L[Math.floor(rnd() * L.length)]; }; // one in about twelve is the trophy
P.coin = function (n) { const S = this.s; if (S.cash < n) return 'You need $' + Math.ceil(n - S.cash) + ' more'; S.cash -= n; S.log.other += n; this.fx('cash', this.p.x, this.p.z, { n: -n }); this.save(); return null; };
P.clawPile = function () { return this._pile2 || (this._pile2 = PILE.map((k, i) => ({ k, x: .1 + i * .16 }))); };
P.clawGrab = function (x, rnd = Math.random) { // where the claw comes down, 0 to 1
  const L = this.clawPile(), near = L.slice().sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0], off = near ? Math.abs(near.x - x) : 1; if (off > .07 || rnd() > .85 - off * 7) return null;
  const P0 = this.s.plush || (this.s.plush = []); if (P0.length >= MOSTPLUSH) P0.shift(); P0.push(near.k); L.splice(L.indexOf(near), 1); L.push({ k: draw(rnd), x: near.x }); const got = this.s.got || (this.s.got = []); if (!got.includes(near.k)) got.push(near.k); this.ev.push({ k: 'records' }); this.save(); return near.k;
};
P.arcadeBest = function (id, n) { const B = this.s.arcade || (this.s.arcade = {}); if (n > (B[id] || 0)) { B[id] = n; this.save(); return true; } return false; };

/* ---------- saving ---------- */
const load = G.load; G.load = t => { const n = load(t); if (!n) return n; n.plush = []; n.got = []; n.arcade = {}; n.bowlBest = 0; let o; try { o = JSON.parse(t); } catch (e) { return n; } if (Array.isArray(o.plush)) n.plush = o.plush.filter(k => typeof k === 'string' && own(PLUSH, k)).slice(-MOSTPLUSH); n.got = [...new Set([...(Array.isArray(o.got) ? o.got.filter(k => typeof k === 'string' && own(PLUSH, k)) : []), ...n.plush])]; for (const k of ['mole', 'catch']) if (o.arcade && Number.isFinite(o.arcade[k])) n.arcade[k] = Math.floor(clamp(o.arcade[k], 0, 999)); if (Number.isFinite(o.bowlBest)) n.bowlBest = Math.floor(clamp(o.bowlBest, 0, 300)); return n; };

/* ---------- what you can point at ---------- */
const where = Object.getOwnPropertyDescriptor(P, 'where').get; Object.defineProperty(P, 'where', { get() { const w = where.call(this); return w === 'town' && inside(ALLEY, this.p) ? 'alley' : w; } });
P.prizeShelf = function () { const H = G.HOMES[this.s.home]; return { x: -H.w / 2 + .14, z: G.HOMEZ - H.d / 2 + 1.65 }; };
const things = P.things; P.things = function () {
  const p = this.p, L = things.call(this); if (!p.in && !p.sit && this.where === 'home' && !this.inLift() && p.z < G.HOMEZ + G.HOMES[this.s.home].d / 2 && (this.s.plush || []).length) { const q = this.prizeShelf(); L.push({ id: 'prizes', x: q.x, z: q.z, y: .9, text: 'Look at your prizes', act: () => this.ev.push({ k: 'open', menu: 'prizes' }), r: 2.4 }); }
  if (p.in || p.sit || this.where !== 'alley') return L; const put = (id, x, z, y, text, menu) => L.push({ id, x, z, y, text, act: () => this.ev.push({ k: 'open', menu }), r: 2.4 });
  put('lanebar', ABAR.x - .4, -17, 1.2, 'Order at the food bar', 'alleybar');
  put('mole', CABS[0].x, CABS[0].z + .5, 1.3, 'Play Mole Bonk, $' + PLAY, 'mole'); put('catch', CABS[1].x, CABS[1].z + .5, 1.3, 'Play Star Catcher, $' + PLAY, 'catch'); put('claw', CABS[2].x, CABS[2].z + .5, 1.3, 'Try the claw machine, $' + CLAW, 'claw'); return L;
};
Object.assign(G, { ALLEY, SHOEDESK: DESK, BALLRACKS, BALLRACKZ, LANES, FOUL, ABAR, CABS, LANEFOOD, PLUSH, BOWL: { roll, score, turn, BALLS, SPOT, HEAD, HERTZ, GAME, PLAY, CLAW } });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
