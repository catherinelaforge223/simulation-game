/* Today's special and the grocery computer. The rules only, so it also runs in Node. How it looks is in counter.js.
   The special: one entree, one side, one drink and one dessert from your own menu, for one price.
   The computer: groceries at today's market prices, brought to the kitchen door for a small fee. */
(function (root) {
'use strict';
const G = root.G, { DISH, ITEMS, PIECES, clamp, wrap } = G, P = G.Sim.prototype, hyp = Math.hypot, own = (T, k) => Object.prototype.hasOwnProperty.call(T, k);
const COURSE = { main: 'Entree', side: 'Side', drink: 'Drink', dessert: 'Dessert' }, CS = Object.keys(COURSE), course = (d, c) => own(DISH, d) && DISH[d].c.split(' ').includes(c), OFF = .85; // what the special usually costs, next to the four apart
const FEE = 15, MOST = 24, WAIT = 48, PORCH = { x: -72.05, z: -20.32 }; // the fee for one delivery, how much fits in one, seconds until it comes, where it is put down
const WAY = [[-60, -6.5], [-69.5, -6.5], [-69.5, -21.5], [-72.05, -21.5], [-72.05, -20.95]].map(([x, z]) => ({ x, z }));

/* ---------- today's special ---------- */
P.spDishes = function (c) { return this.s.menu.filter(d => course(d, c)); };
P.spParts = function () { const q = this.s.special; return q ? CS.map(c => q[c]).filter(d => d && this.s.menu.includes(d)) : []; };
P.spFull = function () { return this.spParts().length === 4; };
P.spSum = function () { return this.spParts().reduce((a, d) => a + this.ask(d), 0); };
P.spPrice = function () { const n = this.spSum(), q = this.s.special; return q && q.price ? clamp(q.price, 1, n) : Math.max(1, Math.round(n * OFF)); };
P.spOn = function () { return !!this.s.special && this.s.special.on && this.spFull(); };
P.spOut = function () { return this.spParts().filter(d => this.sold(d) || !this.st.some(s => s.kind === DISH[d].at && this.has(s.up))); }; // what is missing from it
P.spNew = function () { return this.spOn() && this.s.special.day === this.s.day; }; // chosen today
P.spSold = function () { const q = this.s.special; return q && q.sold && q.sold[0] === this.s.day ? q.sold[1] : 0; };
P.spSet = function (c, d) { // choose one course. The same one again changes nothing
  if (!own(COURSE, c) || !course(d, c) || !this.s.menu.includes(d)) return; const q = this.s.special || (this.s.special = { on: false, day: 0, price: 0, sold: [0, 0] }); if (q[c] === d) return; q[c] = d; q.price = 0; if (c === 'side' && q.main === d) delete q.main; if (c === 'main' && q.side === d) delete q.side; if (q.on) { q.day = this.s.day; if (!this.spFull()) q.on = false; } this.spKeep();
};
P.spBoard = function (on) { const q = this.s.special; if (!q) return; q.on = !!on && this.spFull(); if (q.on) { const k = CS.map(c => q[c]).join(); if (q.was !== k) { q.was = k; q.day = this.s.day; } } this.spKeep(); };
P.spCharge = function (n) { const q = this.s.special; if (!q || !Number.isFinite(n) || !this.spFull()) return; q.price = clamp(Math.round(n), 1, this.spSum()); this.spKeep(); };
P.spKeep = function () { this.ev.push({ k: 'menu' }); this.save(); };
P.spWish = function () { // how many of the guests want it: more on its first day, and more when it is a bargain
  if (!this.spOn()) return 0; const p = this.spPrice(), sum = this.spSum(), usual = this.spParts().reduce((a, d) => a + DISH[d].price, 0) * OFF, days = this.s.day - this.s.special.day; return clamp((days < 1 ? .28 : days < 2 ? .2 : .14) + (1 - p / sum) * .8, 0, .6) * Math.min(1, (usual / p) ** 1.6);
};
P.spTake = function (g) { // one guest takes it. Everything has to be there
  if (!this.spOn() || Math.random() >= this.spWish()) return false; g.items = []; for (const d of this.spParts()) { if (!this.offer(d)) { g.items = []; return false; } g.items.push({ dish: d }); }
  const p = this.spPrice(), sum = this.spSum(); let left = p; g.items.forEach((o, i) => { o.price = i < 3 ? Math.min(left, Math.round(this.ask(o.dish) * p / sum)) : left; left -= o.price; }); g.special = 1; const q = this.s.special; q.sold = [this.s.day, this.spSold() + 1]; g.state = 'food'; this.fx('order', g.x, g.z); return true;
};
const order = P.order; P.order = function (g) { if (!this.spTake(g)) order.call(this, g); };
const crowd = P.crowd; P.crowd = function () { return crowd.call(this) * (this.spNew() ? 1.1 : 1); }; // something new on the board brings people in

/* ---------- groceries by computer ---------- */
P.orderSum = function (C) { let n = 0, c = 0; for (const k in C) if (own(ITEMS, k) && C[k] > 0) { n += C[k]; c += C[k] * this.price(k); } return { n, c, all: n ? c + FEE : 0 }; };
P.noOrder = function (C) { const q = this.orderSum(C); return this.s.order ? 'Wait for the delivery that is on its way' : this.s.porch.length ? 'Put away the last delivery first' : !q.n ? 'Choose something first' : q.n > MOST ? 'One delivery holds ' + MOST + ' items' : this.s.cash < q.all ? 'You need ' + '$' + Math.ceil(q.all - this.s.cash) + ' more' : null; };
P.sendOrder = function (C) {
  const no = this.noOrder(C); if (no) return no; const S = this.s, q = this.orderSum(C), L = Object.keys(ITEMS).flatMap(k => Array(C[k] > 0 ? C[k] : 0).fill(k)); S.cash -= q.all; S.log.food += q.all; S.order = { L, t: WAIT }; for (const e of S.list) if (C[e.k]) e.got = true; this.fx('cash', this.p.x, this.p.z, { n: -q.all }); this.say('Ordered for $' + q.all + '. It comes to the kitchen door in about half an hour.'); this.save(); return null;
};
P.putDown = function () { const S = this.s; if (!S.order) return; S.porch.push(...S.order.L); S.order = null; this.fx('bag', PORCH.x, PORCH.z); this.fx('hello', PORCH.x, PORCH.z); this.say('Your groceries are here, inside the kitchen door.'); this.save(); };
P.courierStep = function (dt) {
  const S = this.s, p = this.p, c = this.courier; if (S.order && !c && (S.order.t -= dt) <= 0) { if (hyp(p.x + 75, p.z + 18) > 70) return this.putDown(); this.courier = { id: 7, tone: 311 + S.day, x: WAY[0].x, z: WAY[0].z, h: -Math.PI / 2, walk: 0, path: WAY.slice(1), full: 1, t: 0 }; return; } if (!c) return;
  if (c.path.length) { const q = c.path[0], dx = q.x - c.x, dz = q.z - c.z, d = hyp(dx, dz), a = Math.atan2(dx, dz); c.h = wrap(c.h + wrap(a - c.h) * Math.min(1, dt * 8)); const px = p.x - c.x, pz = p.z - c.z, ahead = !p.in && hyp(px, pz) < .85 && Math.abs(wrap(Math.atan2(px, pz) - a)) < .8; if (ahead && (c.held = (c.held || 0) + dt) < 2.5) return; if (!ahead) c.held = 0; const m = Math.min(d, 2 * dt); if (d > .001) { c.x += dx / d * m; c.z += dz / d * m; } c.walk += m; if (d - m < .02) c.path.shift(); return; }
  c.walk = 0; if (!c.full) { this.courier = null; return; } c.h = wrap(c.h - c.h * Math.min(1, dt * 8)); if ((c.t += dt) > .7) { c.full = 0; this.putDown(); c.path = WAY.slice(0, -1).reverse(); }
};
P.fromPorch = function () { // like the trunk: as much as you can carry, or put it back
  const S = this.s, p = this.p, box = p.hands.length && p.hands[0].k === 'box'; if (p.hands.length && !box) return this.say('Put the plates down first.'); if (box) { while (p.hands.length) S.porch.push(p.hands.pop().item); this.fx('bag', p.x, p.z); return; }
  const n = this.has('trolley') ? 12 : 6; S.porch.sort((a, b) => (ITEMS[a].cold || 0) - (ITEMS[b].cold || 0)); while (S.porch.length && p.hands.length < n) p.hands.push({ k: 'box', item: S.porch.pop(), dl: 1 }); this.fx('bag', p.x, p.z);
};
P.restock = function () { const S = this.s, L = S.out.filter(d => this.enough(d)); if (!L.length) return; S.out = S.out.filter(d => !L.includes(d)); this.ev.push({ k: 'menu' }); this.say('Back on the menu: ' + L.map(d => DISH[d].name.toLowerCase()).join(', ') + '.'); }; // what was delivered counts right away

const things = P.dinerThings; P.dinerThings = function (put, box, plate) {
  things.call(this, put, box, plate); const S = this.s, q = PIECES.pc; put('pc', q.x, q.z, 1.05, S.order ? 'Computer: your groceries are on their way' : 'Computer: order groceries', () => this.ev.push({ k: 'open', menu: 'order' }));
  if (S.porch.length || box && this.p.hands.some(h => h.dl)) put('porch', PORCH.x, PORCH.z, .35, plate ? 'Put the plates down first' : box ? 'Put back in the bags' : 'Take the groceries (' + S.porch.length + ' left)', () => this.fromPorch(), null, { r: 2.2 });
};
const step = P.step; P.step = function (dt, inp) { step.call(this, dt, inp); this.courierStep(dt); };
const sleep = P.sleep; P.sleep = function (out) { const day = this.s.day; sleep.call(this, out); if (this.s.day === day) return; if (this.s.order) { this.s.porch.push(...this.s.order.L); this.s.order = null; this.save(); } this.courier = null; };

G.ordersLoad = (o, n) => { // from a save, checked. A delivery that was on its way is at the door
  const L = v => Array.isArray(v) ? v.filter(k => own(ITEMS, k)) : [], q = o.special; n.porch = L(o.porch).concat(L(o.order && o.order.L)).slice(0, 60); n.order = null; n.special = null;
  if (q && typeof q === 'object') { const s = { on: q.on === true, day: Number.isFinite(q.day) ? q.day : 0, price: Number.isFinite(q.price) ? clamp(Math.round(q.price), 0, 1e4) : 0, sold: Array.isArray(q.sold) && q.sold.length === 2 && q.sold.every(Number.isFinite) ? q.sold.slice() : [0, 0] }; if (typeof q.was === 'string') s.was = q.was.slice(0, 80); for (const c of CS) if (course(q[c], c) && n.menu.includes(q[c])) s[c] = q[c]; if (CS.some(c => !s[c]) || s.main === s.side) s.on = false; n.special = s; }
};
Object.assign(G, { COURSE, FEE, MOST, PORCH, COURIERWAY: WAY });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
