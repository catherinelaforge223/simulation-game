/* Greenleaf Market: where everything stands, the customers, the cashier and the self-checkout. The rules only, so it also runs in Node. How it looks is in store.js.
   The self-checkout: take something out of your cart, move it over the scanner, put it in the bag, and pay when the cart is empty. Until you pay everything still counts as in your cart (s.cart), so walking away or stopping loses nothing. */
(function (root) {
'use strict';
const G = root.G, { ITEMS, SHELVES, SELF, SECTIONS, SHOP, LOT, clamp, wrap, inside } = G, P = G.Sim.prototype, hyp = Math.hypot, rnd = Math.random, low = id => ITEMS[id].name.toLowerCase();
const ROWS = [28.9, 32.7, 36.5, 40.3], AISLES = [71.75, 77.25, 82.75, 88.25], near = (L, v) => L.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a), PACE = .8; // seconds to scan one thing
/* the cold cabinets along the walls hold the same as the shelves next to them: [what, from z, to z] */
const COOL = [['milk', 'eggs', 'cheese', 'mozz'], ['soda', 'soda', 'dough', 'icecream']].flatMap((L, w) => L.map((id, i) => ({ id, x: w ? SHOP.x1 - .75 : SHOP.x0 + .75, f: w ? -1 : 1, z0: 25.4 + i * 3.6, z1: 25.4 + (i + 1) * 3.6 - .12, z: 27.2 + i * 3.6 })));
const LINE = k => k < 3 ? { x: 73.6 - k * .95, z: 43.95 } : { x: 70.75, z: 43.95 - (k - 2) * .95 }, spot = id => { const q = SHELVES.find(q => q.id === id); return { x: q.x + (rnd() - .5) * (q.half ? .9 : 2), z: q.z + 1.02 }; };
const way = (a, b) => { const r = near(ROWS, a.z), q = near(ROWS, b.z), L = [{ x: a.x, z: r }]; if (r !== q) { const x = near(AISLES, (a.x + b.x) / 2); L.push({ x, z: r }, { x, z: q }); } return L.concat({ x: b.x, z: q }, { x: b.x, z: b.z }); };
const IN = [{ x: 81.3, z: 47.6 }, { x: 81.2, z: 43.6 }, { x: 80, z: 40.3 }], TO_TILL = [{ x: 70.75, z: 40.3 }, { x: 70.75, z: 43.95 }], OUT = [{ x: 76.4, z: 43.8 }, { x: 78.9, z: 44.4 }, { x: 78.8, z: 47.7 }];

/* ---------- customers: they come in, take a few things, check out and leave ---------- */
P.shopper = function (mid) { // mid = already between the shelves
  const all = SHELVES.map(q => q.id), want = []; for (let n = 2 + (rnd() * 3 | 0); n; n--) want.push(all.splice(rnd() * all.length | 0, 1)[0]);
  const g = { id: 'shop' + this.id++, tone: 1 + rnd() * 900, want, got: [], h: Math.PI, walk: 0, path: [], state: 'go', t: 0, v: 1.15 + rnd() * .35, side: rnd() < .5 ? -1 : 1 }, a = spot(want[0]);
  if (mid) { Object.assign(g, a, { state: 'look', t: 1 + rnd() * 5 }); } else { g.x = 81.3 + g.side * 13; g.z = 47.7; g.path = [...IN, ...way(IN[2], a)]; } this.shoppers.push(g); return g;
};
P.customers = function (dt) {
  const p = this.p, by = hyp(p.x - 80, p.z - 36) < 75; if (!by) { this.shoppersGo(); this.shoppers = []; this.lane = null; this.nextS = 0; return; } if (!this.shoppers.length && !this.nextS) { for (let i = 0; i < Math.min(3, this.shopperMost(this.s.min / 60) || (this.grocer.own ? 0 : 3)); i++) this.shopper(1); this.nextS = 12; }
  const h = this.s.min / 60; if ((this.nextS -= dt) <= 0) { if (this.shoppers.length < this.shopperMost(h)) this.shopper(); this.nextS = this.shopperGap(); }
  const L = this.lane; if (L && this.laneOwn(L, dt)) { /* you are the cashier: grocer.js */ } else if (L) { const n = Math.floor(L.t / PACE); L.t += dt; if (Math.floor(L.t / PACE) > n && n < L.items.length) this.fx('beep', 74, 42.5); if (L.t > L.items.length * PACE + 1.4) this.laneDone(L); }
  const Q = this.shoppers.filter(g => g.state === 'line'), you = p.z < 200 && !p.in && this.s.wagon && this.cartSum().n && hyp(p.x - 73.5, p.z - 43.6) < 3.4; // they let you go first
  Q.forEach((g, k) => { const q = LINE(k); if (g.k !== k) { g.k = k; g.path = g.path.length > 1 ? g.path.slice(0, -1).concat(q) : [q]; } if (!g.path.length) g.face = k < 3 ? 1.57 : 0; if (!k && !g.path.length && !this.lane && !you) { g.state = 'pay'; g.face = Math.PI; this.lane = { who: g, items: g.got.slice(), t: 0 }; } });
  for (const g of this.shoppers) {
    if (g.path.length) { const q = g.path[0], dx = q.x - g.x, dz = q.z - g.z, d = hyp(dx, dz), a = Math.atan2(dx, dz); g.h = wrap(g.h + wrap(a - g.h) * Math.min(1, dt * 8)); const ahead = o => { const x = o.x - g.x, z = o.z - g.z; return hyp(x, z) < .85 && Math.abs(wrap(Math.atan2(x, z) - a)) < .8; }; if (!p.in && ahead(p) && (g.held = (g.held || 0) + dt) < 3) continue; if (g.held >= 3 && !ahead(p)) g.held = 0; const m = Math.min(d, g.v * dt); if (d > .001) { g.x += dx / d * m; g.z += dz / d * m; } g.walk += m; if (d - m < .02) g.path.shift(); if (g.path.length) continue; g.walk = 0; if (g.state === 'out') g.gone = true; else if (g.state === 'go') { g.state = 'look'; g.t = 2.5 + rnd() * 4; g.face = Math.PI; } continue; }
    if (g.face !== undefined) g.h = wrap(g.h + wrap(g.face - g.h) * Math.min(1, dt * 6));
    if (g.state === 'look' && !p.in && hyp(p.x - g.x, p.z - g.z) < 1) { const q = SHELVES.reduce((a, b) => hyp(b.x - g.x, b.z + 1 - g.z) < hyp(a.x - g.x, a.z + 1 - g.z) ? b : a), s = g.x + (g.x < p.x ? -1 : 1) * dt * 1.6; if (Math.abs(s - q.x) < 1.7) g.x = s; } // they make room for you
    if (g.state === 'look' && (g.t -= dt) <= 0) { this.shopperTakes(g); if (g.want.length) { g.path = way(g, spot(g.want[0])); g.state = 'go'; } else if (!g.got.length) { this.shopperEmpty(); g.state = 'out'; g.path = [...way(g, IN[2]), ...OUT.slice(1), { x: 78.8 + g.side * 14, z: 47.7 }]; } else if ((g.self = this.shopperSelf(g)) >= 0) { const m = SELF[g.self]; g.state = 'self'; g.t = 2 + g.got.length * 1.3; g.path = [...way(g, { x: m.x, z: 40.3 }), { x: m.x, z: m.z - 1.12 }]; g.face = 0; } else { g.state = 'line'; g.k = -1; g.path = [...way(g, { x: 70.75, z: 40.3 }).slice(0, -1), ...TO_TILL.slice(1), LINE(0)]; } }
    if (g.state === 'self' && (g.t -= dt) <= 0) { this.shopperPaid(g); g.self = -1; g.bag = 1; g.state = 'out'; g.path = [{ x: g.x, z: 40.3 }, IN[2], ...OUT.slice(1), { x: 78.8 + g.side * 14, z: 47.7 }]; }
  }
  this.shoppers = this.shoppers.filter(g => !g.gone);
};

P.laneDone = function (L) { if (L.who) { L.who.state = 'out'; L.who.bag = L.none ? 0 : 1; if (L.none) L.who.got = []; L.who.path = [...OUT, { x: 78.8 + L.who.side * 14, z: 47.7 }]; } this.lane = null; };

/* ---------- the self-checkout ---------- */
P.coLeft = function () { const n = { ...this.s.cart }, C = this.co; if (C) { for (const k of C.bag) n[k]--; if (C.hand) n[C.hand]--; } return Object.entries(n).flatMap(([k, q]) => Array(Math.max(0, q)).fill(k)); }; // what is still in the cart
P.coSum = function () { const C = this.co; return C ? C.bag.reduce((a, k) => a + this.price(k), 0) + (C.hand && C.ok ? this.price(C.hand) : 0) : 0; };
P.coStart = function (i) { if (this.noPay()) return; const p = this.p, m = SELF[i]; this.co = { i, hand: null, ok: false, bag: [], t: 0 }; p.x = m.x; p.z = m.z - 1.12; p.yaw = 0; this.fx('beep', m.x, m.z); this.say('Take something out, move it over the scanner, then put it in the bag.'); };
P.coStop = function () { const C = this.co; if (!C) return; this.co = null; if (C.bag.length || C.hand) this.say('Everything is back in your ' + (this.s.wagon || 'cart') + '.'); };
P.coTake = function () { const C = this.co, L = this.coLeft(); if (!C || C.hand || !L.length) return; C.hand = L[0]; C.ok = false; C.t = 0; this.fx('pick', SELF[C.i].x, SELF[C.i].z); };
P.coScan = function () { const C = this.co; if (!C || !C.hand || C.ok) return; C.ok = true; C.flash = this.t; this.fx('beep', SELF[C.i].x, SELF[C.i].z); };
P.coBag = function () { const C = this.co; if (!C || !C.hand) return; if (!C.ok) { this.fx('burnt', SELF[C.i].x, SELF[C.i].z); return this.say('Unexpected item in the bagging area. Scan it first.', 'bad'); } C.bag.push(C.hand); C.hand = null; C.ok = false; this.fx('bag', SELF[C.i].x, SELF[C.i].z); };
P.coPay = function () { const C = this.co; if (!C || C.hand || this.coLeft().length || this.noPay()) return; const m = SELF[C.i]; this.co = null; this.paid(C.bag, m.x, m.z); };

const things = P.things; P.things = function () {
  const L = things.call(this), p = this.p, S = this.s; if (p.in || this.where !== 'shop') return L; const put = (id, x, z, y, text, act, alt, o) => L.push({ id, x, z, y, text, act, alt, ...o }), C = this.co;
  if (C) {
    const m = SELF[C.i], left = this.coLeft(), n = left.length, back = { altText: 'Stop, and put it all back in your ' + S.wagon, r: 2 }, stop = () => this.coStop(), cart = S.wagon === 'cart'; L.length = 0;
    if (!C.hand && n) put('co-take', m.x + (cart ? 1 : .42), cart ? m.z - .85 : m.z, cart ? .85 : 1.05, 'Take out the ' + low(left[0]) + (n > 1 ? ' (' + n + ' to go)' : ', the last one'), () => this.coTake(), stop, back);
    if (C.hand && !C.ok) put('co-scan', m.x, m.z, .95, 'Scan the ' + low(C.hand) + ': $' + this.price(C.hand), () => this.coScan(), stop, back);
    if (C.hand) put('co-bag', m.x - .45, m.z, 1, C.ok ? 'Put the ' + low(C.hand) + ' in the bag' : 'Scan the ' + low(C.hand) + ' before you bag it', () => this.coBag(), stop, back);
    put('co-pay', m.x, m.z + .1, 1.5, n || C.hand ? 'Total so far: $' + this.coSum() : 'Pay $' + this.coSum() + ' by card', n || C.hand ? null : () => this.coPay(), stop, back); return L;
  }
  for (const q of COOL) { const t = L.find(t => t.id === 'shelf-' + q.id); if (t) L.push({ ...t, id: 'cool-' + q.id, x: q.x, z: q.z, y: 1.2 }); }
  const c = this.cartSum(); SELF.forEach((m, i) => put('self' + i, m.x, m.z, 1.2, c.n ? 'Self-checkout: scan and bag it yourself ($' + c.c + ')' : S.paid.length ? 'All paid. Take it to your car' : S.wagon ? 'Your ' + S.wagon + ' is empty' : 'Take a basket or a cart first', () => this.coStart(i), null, { r: 2.3 }));
  return L;
};
const step = P.step; P.step = function (dt, inp) {
  step.call(this, dt, inp); this.customers(dt); const C = this.co; if (!C) return; const m = SELF[C.i], p = this.p;
  if (p.in || this.where !== 'shop' || !this.s.wagon || hyp(p.x - m.x, p.z - m.z) > 1.75) return this.coStop(); C.t += dt; if (C.hand && !C.ok && C.t > .3) { const f = this.focus(); if (f && f.id === 'co-scan') this.coScan(); } // moving it over the glass is enough
};
Object.assign(G, { COOL, PACE, MWAY: way });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
