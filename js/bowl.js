/* Spare Time Lanes: ten-pin bowling, a food bar, two arcade games and a claw machine. The rules only, so it also runs in Node.
   What it looks like and the games on screen are in bowllooks.js. */
(function (root) {
'use strict';
const G = root.G, { SOLID, clamp, inside } = G, P = G.Sim.prototype, own = (T, k) => Object.prototype.hasOwnProperty.call(T, k), hyp = Math.hypot;
const ALLEY = { x0: 6, x1: 26, z0: -28, z1: -12, h: 3.5, door: { x: 16, z: -12 } }, LANES = [8, 10.4, 12.8], FOUL = -17, ABAR = { x: 24.2, z0: -19.6, z1: -14.4 }, CABS = [{ id: 'mole', x: 18.6, z: -27 }, { id: 'catch', x: 20.6, z: -27 }, { id: 'claw', x: 23.4, z: -26.6 }];
const GAME = 8, PLAY = 1, CLAW = 2;
{ const s = SOLID.find(s => s.kind === 'house' && s.x0 === ALLEY.x0 && s.z0 === ALLEY.z0); s.open = 1; s.up = 'never'; s.sign = 'Spare Time Lanes';
  const { x0, x1, z0, z1, h, door: D } = ALLEY, w = .3, put = (a, b, c, d, y = h) => SOLID.push({ kind: 'place', x0: a, z0: b, x1: c, z1: d, h: y }); put(x0, z0, x0 + w, z1); put(x1 - w, z0, x1, z1); put(x0, z0, x1, z0 + w); put(x0, z1 - w, D.x - .86, z1); put(D.x + .86, z1 - w, x1, z1);
  put(x0 + w, z0 + w, 14, FOUL, .3); put(ABAR.x - .35, ABAR.z0, ABAR.x + .35, ABAR.z1, 1.1); for (const c of CABS) put(c.x - (c.id === 'claw' ? .7 : .45), c.z - .45, c.x + (c.id === 'claw' ? .7 : .45), c.z + .45, 1.9);
  for (const q of SOLID.filter(q => q.kind === 'prop' && q.x1 > x0 && q.x0 < x1 && q.z1 > z1 && q.z0 < -9)) Object.assign(q, { kind: 'gone', k: '', x0: 9e3, x1: 9e3, z0: 9e3, z1: 9e3 }); }
G.WAYS.push({ id: 'alley', x: ALLEY.door.x, z: ALLEY.z1 - .15, ax: 'z', r: 2, w: 1 });

/* ---------- bowling. Pins and ball are circles seen from above, in metres ---------- */
const SPOT = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) SPOT.push([(i - r / 2) * .305, 3 + r * .264]);
const PINR = .06, BALLR = .109;
/* aim: -1 to 1 across the lane, power: 0 to 1. up: which pins are standing. Gives back the pins left and the frames of the roll */
function roll(up, aim, power, rnd = Math.random) {
  const B = { x: clamp(aim, -1, 1) * .55 + (rnd() - .5) * .07, y: 0, vx: (rnd() - .5) * .08, vy: 4 + 3 * clamp(power, 0, 1), r: BALLR, m: 5, on: 1 }, pins = SPOT.map(([x, y], i) => ({ x, y, vx: 0, vy: 0, r: PINR, m: 1.4, on: up[i] ? 1 : 0, down: 0 })), F = [], dt = 1 / 240;
  if (Math.abs(B.x) > .53) B.gutter = 1;
  for (let t = 0; t < 720; t++) {
    const L = [B, ...pins].filter(o => o.on);
    for (const o of L) { o.x += o.vx * dt; o.y += o.vy * dt; if (o !== B) { const k = Math.max(0, 1 - 2.2 * dt); o.vx *= k; o.vy *= k; } }
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a === B && B.gutter) continue; const dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy), reach = a.r + b.r + (a === B ? 0 : .035); // a falling pin reaches further than a standing one
      if (!d || d > reach) continue; const nx = dx / d, ny = dy / d, v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (v <= 0) continue; const J = 1.75 * v / (1 / a.m + 1 / b.m), e = (rnd() - .5) * .25; a.vx -= J / a.m * nx; a.vy -= J / a.m * ny; b.vx += J / b.m * (nx - ny * e); b.vy += J / b.m * (ny + nx * e); }
    for (const p of pins) if (p.on && !p.down && hyp(p.vx, p.vy) > .25) p.down = 1;
    if (B.y > 4.3) B.on = 0;
    if (t % 6 === 0) F.push({ b: B.on ? [B.gutter ? Math.sign(B.x) * .62 : B.x, B.y] : null, p: pins.map(p => p.on ? [p.x, p.y, p.down] : null) });
  }
  return { up: pins.map(p => !!(p.on && !p.down)), frames: F };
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
const ALL = () => Array(10).fill(true);
P.bowlStart = function () { const S = this.s; if (this.lane && turn(this.lane.rolls)) return null; if (S.cash < GAME) return 'You need $' + Math.ceil(GAME - S.cash) + ' more'; S.cash -= GAME; S.log.other += GAME; this.lane = { rolls: [], up: ALL() }; this.fx('cash', this.p.x, this.p.z, { n: -GAME }); this.save(); return null; };
P.bowlRoll = function (aim, power) {
  const L = this.lane, T = L && turn(L.rolls); if (!T) return null; if (T.fresh) L.up = ALL(); const had = L.up.filter(Boolean).length, r = roll(L.up, aim, power), down = had - r.up.filter(Boolean).length; r.was = L.up; L.up = r.up; L.rolls.push(down); r.down = down; r.strike = had === 10 && down === 10; r.spare = !r.strike && down === had && had > 0;
  if (!turn(L.rolls)) { const total = score(L.rolls)[9]; r.total = total; if (total > (this.s.bowlBest || 0)) { this.s.bowlBest = total; r.best = true; } this.save(); } return r;
};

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
  LANES.forEach((x, i) => put('lane' + i, x, FOUL + .2, .7, this.lane && turn(this.lane.rolls) ? 'Go on with your game' : 'Bowl a game, $' + GAME, 'bowl')); put('lanebar', ABAR.x - .4, -17, 1.2, 'Order at the food bar', 'alleybar');
  put('mole', CABS[0].x, CABS[0].z + .5, 1.3, 'Play Mole Bonk, $' + PLAY, 'mole'); put('catch', CABS[1].x, CABS[1].z + .5, 1.3, 'Play Star Catcher, $' + PLAY, 'catch'); put('claw', CABS[2].x, CABS[2].z + .5, 1.3, 'Try the claw machine, $' + CLAW, 'claw'); return L;
};
Object.assign(G, { ALLEY, LANES, FOUL, ABAR, CABS, LANEFOOD, PLUSH, BOWL: { roll, score, turn, GAME, PLAY, CLAW } });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
