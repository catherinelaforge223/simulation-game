/* Greenleaf Market as your own shop: order boxes, fill the shelves, set the prices, scan what people buy, take their cash or their card, mop up, hire people.
   The rules only, so it also runs in Node. The people, the cashier and the self-checkout are in market.js. What you see is in grocerlooks.js, the screens are in grocerscreen.js. */
(function (root) {
'use strict';
const G = root.G, { ITEMS, SHELVES, SELF, SOLID, PACE, clamp, wrap } = G, P = G.Sim.prototype, hyp = Math.hypot, rnd = Math.random, own = (T, k) => Object.prototype.hasOwnProperty.call(T, k), low = id => ITEMS[id].name.toLowerCase();
const COST = 40000, OPENS = 420, SHUTS = 1320, BOX = 12, ROOM = 24, MORE = 40, VAN = 25, FAST = 8, MOSTBOX = 40, HANDFUL = 4, PATIENCE = 90; // 7:00 to 22:00, packs in a box, on a shelf, on a deeper one, minutes until the truck comes
const GOODS = SHELVES.map(q => q.id), WHOLE = Object.fromEntries(GOODS.map(k => [k, Math.max(1, Math.round(ITEMS[k].price * .66 * BOX))])), PALLET = { x: 91.6, z: 43.95 };
SOLID.push({ kind: 'bay', x0: PALLET.x - .72, x1: PALLET.x + .72, z0: PALLET.z - .5, z1: PALLET.z + .5, h: .6 });
const STAFF = { till: { name: 'Cashier', wage: 75, text: 'Works the till, so the market also earns money while you are away.' }, stock: { name: 'Stock clerk', wage: 70, text: 'Orders what runs low and fills the shelves.' }, clean: { name: 'Cleaner', wage: 45, text: 'Mops up what people spill, so nobody slips and nobody grumbles.' } };
const UPS = { shelves: { name: 'Deeper shelves', cost: 3200, text: 'Room for ' + MORE + ' packs of everything instead of ' + ROOM + '.' }, self: { name: 'Self-checkouts for everybody', cost: 4500, text: 'People with a small basket scan it themselves. Shorter lines, less scanning for you.' }, dock: { name: 'A loading dock', cost: 2400, text: 'The truck is here in ' + FAST + ' minutes instead of ' + VAN + '.' }, flyer: { name: 'A flyer in every mailbox', cost: 2000, text: 'A quarter more people come in.' }, cards: { name: 'Greenleaf cards', cost: 2600, text: 'People collect points, and take one more thing home.' } };

/* ---------- what is saved ---------- */
const each = v => Object.fromEntries(GOODS.map(k => [k, v(k)])), fresh = () => ({ own: 0, open: 1, staff: [], up: [], n: each(() => 14), p: each(k => ITEMS[k].price), box: [], van: [], rep: 3, till: 0, took: 0, sold: 0, served: 0, lost: 0, last: 0 });
Object.defineProperty(P, 'grocer', { get() { return this.s.grocer || (this.s.grocer = fresh()); } });
const load = G.load; G.load = t => {
  const n = load(t); if (!n) return n; const A = n.grocer = fresh(); let o; try { o = JSON.parse(t).grocer; } catch (e) { return n; } if (!o || typeof o !== 'object' || !o.own) return n; const fin = v => typeof v === 'number' && Number.isFinite(v), num = (v, d, a, b) => fin(v) ? Math.round(clamp(v, a, b)) : d, list = (L, T) => Array.isArray(L) ? [...new Set(L.filter(k => typeof k === 'string' && own(T, k)))] : [], obj = v => v && typeof v === 'object' ? v : {};
  A.own = 1; A.open = o.open === 0 ? 0 : 1; A.staff = list(o.staff, STAFF); A.up = list(o.up, UPS); const top = A.up.includes('shelves') ? MORE : ROOM, N = obj(o.n), C = obj(o.p); for (const k of GOODS) { A.n[k] = num(N[k], 0, 0, top); A.p[k] = num(C[k], ITEMS[k].price, least(k), ITEMS[k].price * 3); }
  const boxes = L => (Array.isArray(L) ? L : []).filter(q => q && typeof q.k === 'string' && own(WHOLE, q.k)).slice(0, MOSTBOX); A.box = boxes(o.box).map(q => ({ k: q.k, n: num(q.n, BOX, 1, BOX) })); A.van = boxes(o.van).map(q => ({ k: q.k, t: num(q.t, 0, 0, VAN) })); A.rep = fin(o.rep) ? clamp(o.rep, 1, 5) : 3; for (const k of ['till', 'took', 'sold', 'served', 'lost']) A[k] = num(o[k], 0, 0, 1e9); A.last = num(o.last, 0, -1e6, 1e6); return n;
};
const least = k => Math.max(1, Math.ceil(WHOLE[k] / BOX)); // you cannot sell below what it costs you

/* ---------- now: held = the box in your hands, spill = puddles, clerk = the stock clerk on his way ---------- */
Object.defineProperty(P, 'depot', { get() { return this._depot || (this._depot = { held: null, spill: [], next: 1, id: 1, clerk: null, t: 0, ct: 0 }); } });
P.grocerRoom = function () { return this.grocer.up.includes('shelves') ? MORE : ROOM; };
P.grocerHours = function () { return this.s.min >= OPENS && this.s.min < SHUTS; };
P.grocerStar = function (v) { const A = this.grocer; if (A.own) A.rep = clamp(A.rep + v * (v > 0 ? (5 - A.rep) / 2 : (A.rep - 1) / 2), 1, 5); };
const price = P.price; P.price = function (id) { return this.grocer.own && own(WHOLE, id) ? this.grocer.p[id] : price.call(this, id); };
P.fairPrice = function (id) { return price.call(this, id); }; // what other shops ask today
P.grocerRate = function () { // people in a minute
  const A = this.grocer, h = this.s.min / 60, base = h < 9 ? 1 / 17 : h < 12 ? 1 / 12 : h < 16 ? 1 / 14 : h < 20 ? 1 / 9 : 1 / 18, full = GOODS.filter(k => A.n[k] > 0).length / GOODS.length; return base * (this.weekday > 4 ? 1.3 : 1) * (.4 + .2 * A.rep) * (.35 + .65 * full) * (A.up.includes('flyer') ? 1.25 : 1);
};
P.grocerTakes = function (id) { // somebody stands before it: do they take it?
  const A = this.grocer; if (!A.n[id]) { this.grocerStar(-.02); return false; } const dear = A.p[id] / ITEMS[id].price; if (dear > 1.12 && rnd() > Math.pow(1.12 / dear, 3)) { this.grocerStar(-.015); return false; } if (dear < .9) this.grocerStar(.004); A.n[id]--; return true;
};
P.grocerSale = function (L) { const A = this.grocer, c = L.reduce((a, k) => a + A.p[k], 0); A.till += c; A.sold += L.length; A.served++; this.grocerStar(.01); return c; };
const wants = A => { const n = 2 + Math.floor(rnd() * 3) + (A.up.includes('cards') ? 1 : 0), L = GOODS.slice(), W = []; while (W.length < n) { const k = L.splice(Math.floor(rnd() * L.length), 1)[0]; if (ITEMS[k].price > 30 && rnd() < .6) continue; W.push(k); } return W; };
P.grocerAway = function (m) { const A = this.grocer, B = this.depot; if (!A.own || !A.open || !A.staff.includes('till') || !this.grocerHours()) return; B.next -= m * this.grocerRate(); while (B.next <= 0) { B.next += .4 + rnd() * 1.2; const L = wants(A).filter(k => this.grocerTakes(k)); if (L.length) this.grocerSale(L); else { A.lost++; this.grocerStar(-.03); } } };
P.grocerComing = function (k) { const A = this.grocer; return A.box.filter(q => q.k === k).reduce((a, q) => a + q.n, 0) + A.van.filter(q => q.k === k).length * BOX; };
P.grocerTick = function (m) { // the truck, the stock clerk, the cleaner
  const A = this.grocer, B = this.depot; if (!A.own) return; for (const q of A.van) q.t -= m; const L = A.van.filter(q => q.t <= 0); if (L.length) { A.van = A.van.filter(q => q.t > 0); A.box.push(...L.map(q => ({ k: q.k, n: BOX }))); if (this.where === 'shop') { this.fx('load', PALLET.x, PALLET.z); if (!A.staff.includes('stock')) this.say('The truck brought ' + L.length + (L.length > 1 ? ' boxes. They are' : ' box. It is') + ' on the pallet by the carts.'); } this.save(); }
  if (B.spill.length) { this.grocerStar(-.003 * m * B.spill.length); if (A.staff.includes('clean') && (B.ct += m) > 4) { B.ct = 0; B.spill.shift(); } }
  if (!A.staff.includes('stock') || !this.grocerHours() || (B.t += m) < 3) return; B.t = 0; const top = this.grocerRoom(), b = A.box.filter(q => A.n[q.k] < top).sort((a, c) => A.n[a.k] - A.n[c.k])[0]; if (b) { const n = Math.min(b.n, 8, top - A.n[b.k]); A.n[b.k] += n; b.n -= n; if (!b.n) A.box.splice(A.box.indexOf(b), 1); B.to = b.k; }
  const k = GOODS.filter(k => A.n[k] + this.grocerComing(k) < top * .6).sort((a, c) => A.n[a] - A.n[c])[0]; if (k && A.box.length + A.van.length < MOSTBOX) { const c = WHOLE[k]; if (A.till >= c) A.till -= c; else if (this.s.cash >= c + 200) { this.s.cash -= c; this.s.log.other += c; } else return; A.van.push({ k, t: this.grocerVan() }); }
};
P.grocerVan = function () { return this.grocer.up.includes('dock') ? FAST : VAN; };

/* ---------- what you do ---------- */
P.noGrocer = function () { return this.grocer.own ? 'Yours' : this.s.cash < COST ? 'You need $' + Math.ceil(COST - this.s.cash).toLocaleString('en-US') + ' more' : null; };
P.buyGrocer = function () { const no = this.noGrocer(); if (no) return no; const S = this.s, A = this.grocer; S.cash -= COST; S.log.other += COST; A.own = 1; this.shoppers = []; this.lane = null; this.nextS = 1; this.fx('cash', this.p.x, this.p.z, { n: -COST }); this.say('Greenleaf Market is yours! People come from 7:00 to 22:00. Stand behind the till to scan, and keep the shelves full.'); this.save(); return null; };
P.grocerOrder = function (C) { const S = this.s, A = this.grocer, L = GOODS.flatMap(k => Array(clamp(Math.floor(C[k] || 0), 0, 9)).fill(k)), c = L.reduce((a, k) => a + WHOLE[k], 0); if (!A.own) return 'It is not your market'; if (!L.length) return 'Choose a box first'; if (A.box.length + A.van.length + L.length > MOSTBOX) return 'There is no room for more than ' + MOSTBOX + ' boxes'; if (S.cash < c) return 'You need $' + Math.ceil(c - S.cash) + ' more'; S.cash -= c; S.log.other += c; const t = this.grocerVan(); A.van.push(...L.map(k => ({ k, t }))); this.fx('cash', this.p.x, this.p.z, { n: -c }); this.say('Ordered. The truck comes in about ' + t + ' minutes.'); this.save(); return null; };
P.liftBox = function () { const A = this.grocer, B = this.depot; if (B.held || !A.box.length) return; if (this.s.wagon) return this.say('Put your ' + this.s.wagon + ' back first.'); if (this.p.hands.length) return this.say('Your hands are full.'); B.held = A.box.shift(); this.fx('bag', this.p.x, this.p.z); };
P.setBox = function () { const B = this.depot; if (!B.held) return; this.grocer.box.unshift(B.held); B.held = null; this.fx('bag', this.p.x, this.p.z); this.save(); };
P.stockShelf = function () { const A = this.grocer, B = this.depot, h = B.held; if (!h) return; const n = Math.min(HANDFUL, h.n, this.grocerRoom() - A.n[h.k]); if (n <= 0) return this.say('This shelf is full.'); A.n[h.k] += n; h.n -= n; this.fx('pick', this.p.x, this.p.z); if (!h.n) { B.held = null; this.fx('ding', this.p.x, this.p.z); this.save(); } };
P.grocerPrice = function (k, n) { if (this.grocer.own && own(WHOLE, k)) this.grocer.p[k] = clamp(Math.round(n), least(k), ITEMS[k].price * 3); };
P.grocerStaff = function (k) { const A = this.grocer; if (!A.own || !own(STAFF, k)) return; const i = A.staff.indexOf(k); if (i >= 0) A.staff.splice(i, 1); else A.staff.push(k); this.save(); };
P.grocerWages = function () { return this.grocer.staff.reduce((a, k) => a + STAFF[k].wage, 0); };
P.noGrocerUp = function (k) { const A = this.grocer; return !A.own || !own(UPS, k) ? 'It is not your market' : A.up.includes(k) ? 'Yours' : this.s.cash < UPS[k].cost ? 'You need $' + Math.ceil(UPS[k].cost - this.s.cash) + ' more' : null; };
P.grocerUp = function (k) { const no = this.noGrocerUp(k); if (no) return no; const S = this.s; S.cash -= UPS[k].cost; S.log.other += UPS[k].cost; this.grocer.up.push(k); this.fx('cash', this.p.x, this.p.z, { n: -UPS[k].cost }); this.save(); return null; };
P.grocerOpen = function (on) { const A = this.grocer; if (!A.own) return; A.open = on ? 1 : 0; this.save(); };
P.grocerTill = function () { const A = this.grocer, n = A.till; if (!A.own || !n) return; A.till = 0; A.took += n; this.s.cash += n; this.fx('cash', this.p.x, this.p.z, { n }); this.save(); };
P.mopUp = function (id) { const B = this.depot, q = B.spill.find(q => q.id === id); if (!q) return; this.fx('pick', q.x, q.z); if (--q.n <= 0) { B.spill.splice(B.spill.indexOf(q), 1); this.grocerStar(.02); this.fx('ding', q.x, q.z); } };

/* ---------- at the till: scan everything, then cash or card ---------- */
P.manTill = function () { const A = this.grocer; return !!A.own && !A.staff.includes('till'); };
P.laneOwn = function (L, dt) { // nobody scans but you
  if (!L.who || !this.manTill()) return false; L.scan = L.scan || 0; L.wait = (L.wait || 0) + dt; L.t = Math.min(L.t + dt, L.scan * PACE + .3); if (L.wait > PATIENCE && !L.scan) { for (const k of L.items) this.grocer.n[k] = Math.min(this.grocerRoom(), this.grocer.n[k] + 1); this.grocer.lost++; this.grocerStar(-.09); if (this.where === 'shop') this.say('Somebody got tired of waiting at the till.', 'bad'); L.items = []; L.none = 1; this.laneDone(L); } return true;
};
P.scanNext = function () { const L = this.lane; if (!L || !L.who || !this.manTill() || L.scan >= L.items.length) return; L.scan = (L.scan || 0) + 1; this.fx('beep', 74, 42.5); if (L.scan < L.items.length) return; const total = L.items.reduce((a, k) => a + this.grocer.p[k], 0); let given = 0; if (rnd() < .5) { const bills = [5, 10, 20, 50, 100].filter(v => v >= total); given = bills.length ? bills[Math.min(bills.length - 1, rnd() < .25 ? 1 : 0)] : Math.ceil(total / 50) * 50; } L.pay = { total, given, hand: 0, typed: '' }; };
const settle = (s, n) => { const L = s.lane; s.grocer.till -= n; L.done = 1; s.laneDone(L); s.save(); }; // n = what you gave away
P.changeAdd = function (v) { const q = this.lane && this.lane.pay; if (!q || !q.given || ![1, 5, 10, 20].includes(v)) return; q.hand = Math.min(200, q.hand + v); this.fx('pick', 74, 42.5); };
P.changeClear = function () { const q = this.lane && this.lane.pay; if (q) { q.hand = 0; q.typed = ''; } };
P.changeGive = function () { const q = this.lane && this.lane.pay; if (!q || !q.given) return false; const over = q.hand - (q.given - q.total); if (over < 0) { this.say('"Sorry, I get a little more back than that."', 'bad'); this.grocerStar(-.02); return false; } if (over) this.say('That was $' + over + ' too much. "Oh! Thank you!"', 'bad'); else this.grocerStar(.03); this.fx('cash', 74, 42.5, { n: q.total - over }); settle(this, over); return true; };
P.cardKey = function (d) { const q = this.lane && this.lane.pay; if (!q || q.given || !/^\d$/.test(d)) return; q.typed = (q.typed + d).replace(/^0+/, '').slice(0, 4); this.fx('pick', 74, 42.5); };
P.cardPay = function () { const q = this.lane && this.lane.pay; if (!q || q.given) return false; if (+q.typed !== q.total) { q.typed = ''; this.fx('burnt', 74, 42.5); this.say('The card machine says no. Look at the total again.', 'bad'); return false; } this.grocerStar(.03); this.fx('cash', 74, 42.5, { n: q.total }); settle(this, 0); return true; };
const laneDone = P.laneDone; P.laneDone = function (L) { if (this.grocer.own && L.who && L.items.length) this.grocerSale(L.items); laneDone.call(this, L); };

/* ---------- the people in market.js ask these ---------- */
const shopper = P.shopper; P.shopper = function (mid) { const g = shopper.call(this, mid); if (this.grocer.own) { const first = g.want[0]; g.want = [first, ...wants(this.grocer).filter(k => k !== first)].slice(0, 5); } return g; };
P.shopperTakes = function (g) { const id = g.want.shift(), A = this.grocer; if (!A.own) return void g.got.push(id); if (this.grocerTakes(id)) g.got.push(id); if (this.depot.spill.length < 4 && rnd() < .035) this.depot.spill.push({ id: this.depot.id++, x: g.x + (rnd() - .5) * .8, z: g.z + .55, n: 3, a: rnd() * 6 }); };
P.shopperEmpty = function () { const A = this.grocer; if (A.own) { A.lost++; this.grocerStar(-.03); if (this.where === 'shop' && rnd() < .5) this.say('Somebody left with nothing: too expensive, or sold out.'); } };
P.shopperSelf = function (g) { if (!this.grocer.own || !this.grocer.up.includes('self') || g.got.length > 4 || rnd() < .2) return -1; return SELF.findIndex((m, i) => !(this.co && this.co.i === i) && !this.shoppers.some(o => o.self === i)); };
P.shopperPaid = function (g) { if (this.grocer.own) { this.grocerSale(g.got); if (this.where === 'shop') this.fx('beep', g.x, g.z); } };
P.shopperGap = function () { return this.grocer.own ? G.STORY / this.grocerRate() * (.5 + rnd()) * (this.where === 'shop' ? .7 : 1) : 14 + rnd() * 16; };
P.shopperMost = function (h) { const A = this.grocer; return !A.own ? h > 7 && h < 21 ? 5 : 2 : !A.open || !this.grocerHours() || this.manTill() && this.where !== 'shop' ? 0 : 9; };
P.shoppersGo = function () { // nobody is looking any more: whoever holds something pays or puts it back
  const A = this.grocer; if (!A.own) return; for (const g of this.shoppers) if (g.got.length && !g.bag) { if (this.manTill()) for (const k of g.got) A.n[k] = Math.min(this.grocerRoom(), A.n[k] + 1); else this.grocerSale(g.got); }
};
const pay = P.pay; P.pay = function () { if (this.manTill() && this.lane && this.lane.who) return this.say('Somebody is at the till. Serve them first, or use the self-checkout.'); pay.call(this); };
const paid = P.paid; P.paid = function (L, x, z) { const A = this.grocer; if (A.own) for (const k of L) if (own(WHOLE, k)) { A.n[k] = Math.max(0, A.n[k] - 1); A.till += A.p[k]; } paid.call(this, L, x, z); }; // what you buy yourself goes into your own till

/* ---------- every moment, and the night ---------- */
P.clerkWalk = function (dt) { // the stock clerk goes to the shelf that was filled last
  const B = this.depot; if (!this.grocer.staff.includes('stock')) { B.clerk = null; return; } const c = B.clerk || (B.clerk = { id: 1, tone: 52, x: 88.25, z: 40.3, h: 0, walk: 0, path: [], state: '' }); if (B.to && B.to !== c.at) { c.at = B.to; const q = SHELVES.find(q => q.id === B.to); c.path = G.MWAY(c, { x: q.x + .5, z: q.z + 1.02 }); }
  let d = 1.5 * dt; while (d > 0 && c.path.length) { const g = c.path[0], x = g.x - c.x, z = g.z - c.z, l = hyp(x, z); if (l <= d) { c.x = g.x; c.z = g.z; c.path.shift(); d -= l; c.walk += l; } else { c.x += x / l * d; c.z += z / l * d; c.walk += d; c.h += clamp(wrap(Math.atan2(x, z) - c.h), -8 * dt, 8 * dt); d = 0; } } if (!c.path.length) c.h += clamp(wrap(Math.PI - c.h), -6 * dt, 6 * dt);
};
const step = P.step; P.step = function (dt, inp) {
  const was = this.s.min, day = this.s.day, A = this.grocer, B = this.depot; step.call(this, dt, inp); if (this.s.day !== day || !A.own) return; const m = clamp(this.s.min - was, 0, 5); if (B.held && this.where !== 'shop') { this.setBox(); this.say('You left the box in the market.'); } this.grocerTick(m); if (hyp(this.p.x - 80, this.p.z - 36) < 75) this.clerkWalk(dt); else this.grocerAway(m);
};
const sleep = P.sleep; P.sleep = function (out) {
  const S = this.s, A = this.grocer, day = S.day; if (!A.own || !out && S.min < 1080 && S.min >= 300) return sleep.call(this, out); this.shoppersGo(); this.shoppers = []; this.lane = null; if (this.depot.held) this.setBox(); const was = S.min; for (; S.min < SHUTS && S.min >= 300; S.min += 1) { this.grocerTick(1); this.grocerAway(1); } S.min = was; const pay = A.till - this.grocerWages(); S.cash += pay;
  const r = sleep.call(this, out); if (S.day === day) { S.cash -= pay; return r; } this._depot = null; const all = pay + A.took, e = this.ev.filter(e => e.k === 'night').pop(); A.till = 0; A.took = 0; A.last = all; if (e) { e.sum.grocer = all; e.sum.net += all; } const h = S.history[S.history.length - 1]; if (h) h.net += all; A.box.push(...A.van.map(q => ({ k: q.k, n: BOX }))); A.van = []; this.save(); return r;
};

/* ---------- what you can point at ---------- */
const things = P.things; P.things = function () {
  const p = this.p, L = things.call(this); if (p.in || p.sit || this.where !== 'shop' || this.co || this.shift) return L; const A = this.grocer, B = this.depot, h = B.held, S = this.s, open = menu => () => this.ev.push({ k: 'open', menu }), t = L.find(t => t.id === 'till'); if (!A.own) { if (t && !t.alt) { t.alt = open('grocerbuy'); t.altText = 'Ask about buying the market'; } return L; }
  const put = (id, x, z, y, text, act, o) => L.push({ id, x, z, y, text, act, r: 2.4, ...o }); if (h) { const Q = L.filter(t => t.id === 'shelf-' + h.k || t.id === 'cool-' + h.k); L.length = 0; for (const q of Q) L.push({ ...q, text: 'Put ' + low(h.k) + ' on the shelf, ' + h.n + ' left in the box', act: () => this.stockShelf(), alt: null }); put('pallet', PALLET.x, PALLET.z, .5, 'Put the box down', () => this.setBox()); return L; }
  for (const q of L) { const k = q.id.startsWith('shelf-') ? q.id.slice(6) : q.id.startsWith('cool-') ? q.id.slice(5) : ''; if (!own(WHOLE, k)) continue; const left = A.n[k] - (S.cart[k] || 0); q.text += left > 0 ? '. ' + left + ' on the shelf' : '. Sold out'; if (left <= 0) q.act = null; if (!q.alt) { q.alt = () => this.ev.push({ k: 'open', menu: 'grocerprice', id: k }); q.altText = 'Change the price'; } }
  const N = this.lane, w = this.manTill() && N && N.who; if (t) { if (w) Object.assign(t, N.scan >= N.items.length && N.pay ? { text: N.pay.given ? 'Take the cash, $' + N.pay.given : 'Take the card', act: open('grocerpay') } : { text: 'Scan the ' + low(N.items[N.scan || 0]) + ', ' + ((N.scan || 0) + 1) + ' of ' + N.items.length, act: () => this.scanNext() }); else if (!S.wagon) Object.assign(t, { text: 'Run the market', act: open('grocerown') }); if (w || S.wagon) { t.alt = open('grocerown'); t.altText = 'Run the market'; } }
  if (A.box.length && !S.wagon) put('pallet', PALLET.x, PALLET.z, .6, 'Pick up a box of ' + low(A.box[0].k) + ' (' + A.box[0].n + ')', () => this.liftBox(), A.box.length > 1 ? { alt: () => { A.box.push(A.box.shift()); this.fx('pick', p.x, p.z); }, altText: 'Look at another box, ' + A.box.length + ' in all' } : {}); for (const q of B.spill) put('spill' + q.id, q.x, q.z, .05, 'Mop up the puddle', () => this.mopUp(q.id), { r: 2 }); return L;
};
G.TESTCASH += 2 * (COST + Object.values(UPS).reduce((a, u) => a + u.cost, 0));
Object.assign(G, { GROCERCOST: COST, GROCERSTAFF: STAFF, GROCERUPS: UPS, GOODS, WHOLESALE: WHOLE, GROCERBOX: BOX, PALLET, GROCERLEAST: least });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
