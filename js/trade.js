/* Shopping in town and food that leaves the diner: the bakery, the farm stand, the farmers market on Saturday, and the phone orders you drive to people's houses.
   The rules only, so it also runs in Node. What it looks like is in places.js.
   Fresh things go in the fridge and the pantry with the rest, but every plate made with them brings a bigger tip. */
(function (root) {
'use strict';
const G = root.G, { DISH, ITEMS, SOLID, LOTS, PIECES, STORY, clamp } = G, P = G.Sim.prototype, hyp = Math.hypot, own = (T, k) => Object.prototype.hasOwnProperty.call(T, k), NICE = .12, RARER = .3, MOSTNICE = .5;
const near = (a, b, r) => hyp(a.x - b.x, a.z - b.z) < r;

/* ---------- what there is ---------- */
const hide = (k, v) => Object.defineProperty(ITEMS, k, { value: v, enumerable: false }), FRESH = ['bread', 'buns', 'dogbuns', 'eggs', 'milk', 'lettuce', 'tomato', 'potato', 'onion', 'apples', 'cherries', 'pumpkin', 'cheese', 'patty', 'steak', 'chicken'];
for (const k of FRESH) hide('f:' + k, { ...ITEMS[k], name: 'Fresh ' + ITEMS[k].name.toLowerCase(), base: k }); for (const d of G.PIES) hide('p:' + d, { name: 'Boxed ' + DISH[d].name.toLowerCase(), price: 26, n: G.SLICES, col: '#f2e3cc', pie: d });
const RARE = { 'r:syrup': { name: 'Maple syrup', price: 16, n: 8, col: '#a8561c', to: ['pancakes', 'shake', 'sundae', 'pumpkin'] }, 'r:mush': { name: 'Forest mushrooms', price: 18, n: 8, col: '#b08a64', cold: 1, to: ['burger', 'veggie', 'pizza', 'steak', 'eggs'] }, 'r:bacon': { name: 'Smoked bacon', price: 20, n: 8, col: '#b5433a', cold: 1, to: ['burger', 'eggs', 'cheese', 'hotdog', 'squash'] }, 'r:goat': { name: 'Goat cheese', price: 18, n: 8, col: '#f3efe4', cold: 1, to: ['salad', 'pizza', 'veggie', 'cheese'] } }, RARES = Object.keys(RARE);
for (const k of RARES) hide(k, { ...RARE[k], rare: 1 });
P.freshOf = function (k) { return this.s.fresh[k] || 0; };

/* ---------- the places. x, z = where you point, at = who sells, facing h ---------- */
const BAKERY = { x0: 137.6, x1: 150.8, z0: 14, z1: 22.8, h: 4.2 }, FARM = { x0: 137.5, x1: 147.5, z0: -20.4, z1: -16.6 }, MARKET = { x0: -28, x1: -11, z0: 12, z1: 24 }, STALLS = [[-24, 14.6], [-17.2, 14.6], [-24, 21], [-17.2, 21]], REACH = 48;
const STANDS = {
  bakery: { name: 'Sunny Crust Bakery', x: 144.2, z: 14.2, at: { x: 144.2, z: 15.6, h: Math.PI }, a: 360, b: 1140, text: 'Everything comes out of the oven here every morning.', goods: s => ['f:bread', 'f:buns', 'f:dogbuns'].map(k => [k, 1.25]).concat(G.PIES.filter(d => s.s.menu.includes(d)).map(d => ['p:' + d, 1])) },
  farm: { name: 'Clover Lane Farm Stand', x: 142.5, z: -16.7, at: { x: 142.5, z: -18.5, h: 0 }, a: 420, b: 1200, text: 'Picked this morning, and what grows in this season.', goods: s => [[Object.keys(G.CROP)[s.season], 1], ...['eggs', 'milk', 'lettuce', 'tomato', 'potato', 'onion', ['cherries', 'cherries', 'pumpkin', 'apples'][s.season], ['apples', 'apples', 'apples', 'pumpkin'][s.season]].map(k => ['f:' + k, 1.25])] },
  veg: { name: 'Market stall: vegetables', stall: 0, text: 'Straight from the fields, and cheaper than in the supermarket.', goods: () => ['lettuce', 'tomato', 'potato', 'onion', 'apples', 'cherries', 'pumpkin'].map(k => ['f:' + k, .7]) },
  meat: { name: 'Market stall: meat and cheese', stall: 1, text: 'From the farms round the town.', goods: () => ['patty', 'chicken', 'steak', 'cheese', 'eggs', 'milk'].map(k => ['f:' + k, .8]) },
  crop: { name: 'Market stall: in season', stall: 2, text: 'What this season is about, with fresh bread.', goods: s => [[Object.keys(G.CROP)[s.season], .65], ['f:bread', .8], ['f:buns', .8], ['f:dogbuns', .8]] },
  rare: { name: 'Market stall: rare finds', stall: 3, text: 'Something else every week. It goes into the dishes it suits, and guests love it.', goods: s => [0, 1].map(i => [RARES[(Math.floor((s.s.day - 1) / 7) + i * 2) % 4], 1]) } };
for (const k in STANDS) { const q = STANDS[k]; q.id = k; if (q.stall === undefined) continue; const [x, z] = STALLS[q.stall]; Object.assign(q, { x, z: z + .75, at: { x, z: z - .95, h: 0 }, a: 480, b: 960, sat: 1 }); }
const solid = (k, x0, z0, x1, z1, h, up) => SOLID.push({ kind: 'prop', k, x0, z0, x1, z1, h, ...(up ? { up } : {}) }); solid('bakery', BAKERY.x0, BAKERY.z0, BAKERY.x1, BAKERY.z1, 4.2); solid('farm', FARM.x0, FARM.z0, FARM.x1, FARM.z1, 3); solid('barn', 130.2, -32.4, 136.4, -26, 5); for (const [x, z] of STALLS) solid('market', x - 1.7, z - 1.4, x + 1.7, z + .6, 2.6, 'saturday');
solid('msign', -20.7, 10.1, -19.9, 10.5, 2.4); solid('yule', 7.2, 18.2, 8.8, 19.8, 7, 'winter');
Object.defineProperty(P, 'marketDay', { get() { return this.weekday === 5; } }); Object.defineProperty(P, 'marketOn', { get() { return this.weekday === 5 && this.s.min >= 480 && this.s.min < 960; } });
const has = P.has; P.has = function (u) { return u === 'saturday' ? this.marketOn : u === 'winter' ? this.season === 3 : has.call(this, u); };
P.standOpen = function (q) { return (!q.sat || this.marketDay) && this.s.min >= q.a && this.s.min < q.b; };
P.standPrice = function (id, f) { const I = ITEMS[id]; return Math.max(1, Math.round(I.price * f)); };
P.standGoods = function (k) { return STANDS[k].goods(this).map(([id, f]) => ({ id, price: this.standPrice(id, f) })); };
P.noStand = function (k, id) { // why you can't buy it, or null
  const S = this.s, q = STANDS[k], g = q && this.standGoods(k).find(g => g.id === id); if (!g || !this.standOpen(q)) return 'That is not for sale now'; if (!near(this.car, q, REACH)) return 'Park your car closer, so it can go in the trunk'; if (S.trunk.length + S.paid.length >= this.trunkCap) return 'The trunk is full'; if (S.cash < g.price) return 'You need $' + Math.ceil(g.price - S.cash) + ' more'; return null;
};
P.standBuy = function (k, id) { const no = this.noStand(k, id); if (no) return no; const S = this.s, g = this.standGoods(k).find(g => g.id === id), b = ITEMS[id].base || id; S.cash -= g.price; S.log.food += g.price; S.trunk.push(id); for (const e of S.list) if (e.k === b) e.got = true; this.fx('cash', STANDS[k].x, STANDS[k].z, { n: -g.price }); this.save(); return null; };

/* ---------- putting it away, and the plates that are made with it ---------- */
const shopping = P.shopping; P.shopping = function () { // what is in the car as fresh counts, and what the supermarket does not have is on the list too
  const S = this.s, box = S.trunk.concat(S.paid, this.p.hands.map(h => h.item)), L = shopping.call(this); for (const q of L) if (box.includes('f:' + q.k)) q.got = true; for (const k in G.CROP) if (!L.some(q => q.k === k) && (S.stock[k] || 0) < 8 && S.menu.some(d => DISH[d].use[k])) L.push({ k, got: box.includes(k), n: 0, low: 1 }); return L;
};
P.store = function (act) { // the fridge and the pantry take it as what it is. It stays fresh until it is used
  const S = this.s, p = this.p, was = p.hands, pies = was.filter(h => h.item && ITEMS[h.item].pie), F = was.filter(h => h.item && ITEMS[h.item].base); p.hands = was.filter(h => !pies.includes(h)); for (const h of F) { h.fr = h.item; h.dw = h.dl; h.item = ITEMS[h.item].base; h.dl = 1; } act();
  for (const h of F) { if (!p.hands.includes(h)) S.fresh[h.item] = this.freshOf(h.item) + ITEMS[h.item].n; h.item = h.fr; h.dl = h.dw; delete h.fr; delete h.dw; } for (const k of RARES) if (S.stock[k]) { S.fresh[k] = this.freshOf(k) + S.stock[k]; delete S.stock[k]; } p.hands.push(...pies); this.save();
};
P.boxedPies = function () { const p = this.p; let n = 0; for (const h of p.hands.filter(h => h.item && ITEMS[h.item].pie)) { const d = ITEMS[h.item].pie; if (this.slices(d) > G.SLICES) { this.say('There is enough ' + DISH[d].name.toLowerCase() + ' in there.'); continue; } p.hands.splice(p.hands.indexOf(h), 1); this.s.pies[d] = this.slices(d) + G.SLICES; this.nice(d, NICE, G.SLICES); n++; } if (!n) return; this.fx('plate', PIECES.pies.x, PIECES.pies.z); if (this.s.open) this.restock(); this.count(); this.save(); };
P.nice = function (d, b, n = 1) { const L = this.good[d] || (this.good[d] = []); for (let i = 0; i < n; i++) L.push(b); };
const start = P.start; P.start = function (s, d) { const no = start.call(this, s, d); if (no) return no; const S = this.s, D = DISH[d]; let b = 0; for (const [k, n] of Object.entries(D.use)) if (this.freshOf(k)) { S.fresh[k] = Math.max(0, S.fresh[k] - n); b += NICE; } const r = RARES.find(k => this.freshOf(k) && RARE[k].to.includes(d)); if (r) { S.fresh[r]--; b += RARER; } if (b) this.nice(d, Math.min(MOSTNICE, b), D.slices || 1); return no; };
const guest = P.guest; P.guest = function (g, who) { const L = this.mates(g).flatMap(q => (q.items || []).filter(o => !o.got)), r = guest.call(this, g, who); for (const o of L) if (o.got && this.good[o.dish] && this.good[o.dish].length) o.nice = this.good[o.dish].shift(); return r; };
const finish = P.finish; P.finish = function (g) { // fresh food, and food that fits the time of day, make a bigger tip
  const M = this.mates(g); finish.call(this, g); const pay = M.find(q => q.state === 'till' && q.xt === undefined); if (!pay) return; let x = 0, s = 0; for (const q of M) for (const o of q.items || []) { const c = o.price || this.ask(o.dish); x += c * (o.nice || 0) + (this.mealOf(o.dish) === this.meal ? c * .06 : 0); s = Math.max(s, o.nice || 0); } pay.xt = x; pay.xs = s * .6;
};

/* ---------- phone orders ---------- */
const HOMESTEADS = LOTS.map((l, i) => ({ i, x: l.door, z: l.h.z0 - .75, n: (i + 1) * 2 + ' North Avenue' })), FEEDEL = 6, RING = 26, MOSTMAIN = 3;
P.phoneAt = () => ({ x: -72.08, z: -25.62 }); P.bagAt = () => G.from(PIECES.counter, 5.02, .16);
P.delGuest = function () { const q = this.s.del; return q && q.st === 'cook' ? { id: -1, pid: q.pid, size: 1, seat: 0, state: 'food', del: 1, items: q.items } : null; }; // for the kitchen it is one more table
const along = f => function (...a) { const g = !this.withDel && this.delGuest(); if (!g) return f.apply(this, a); this.withDel = true; const G0 = this.guests; this.guests = G0.concat(g); const W = this.guests; try { return f.apply(this, a); } finally { this.guests = this.guests === W ? G0 : this.guests.filter(q => q !== g); this.withDel = false; } };
for (const k of ['want', 'asked', 'batch', 'tickets', 'choice']) P[k] = along(P[k]); const work = P.work, cook = along(work); P.work = function (w, dt) { return (w.k === 'cook' ? cook : work).call(this, w, dt); };
const instead = P.instead; P.instead = function (d) { const W = this.guests; this.guests = W.filter(g => !g.del); try { instead.call(this, d); } finally { this.guests = W; } }; // the phone order looks after itself, in delStep
const seatName = P.seatName; P.seatName = function (g) { return g.del ? 'the phone order' : seatName.call(this, g); };
P.delList = function (all) { const n = {}; for (const o of this.s.del ? this.s.del.items : []) if (all || !o.got) n[o.dish] = (n[o.dish] || 0) + 1; return Object.entries(n).map(([d, c]) => (c > 1 ? c + ' × ' : '') + DISH[d].name.toLowerCase()).join(', '); };
P.canPhone = function (d) { return DISH[d].c !== 'drink' && !DISH[d].slices && DISH[d].at !== 'shake' && this.offer(d); }; // what travels well
P.ringPhone = function () { this.ringing = RING; this.ringT = 0; this.say('The phone is ringing, on the kitchen wall by the office board.'); };
P.answer = function () {
  this.ringing = 0; const S = this.s, M = S.menu.filter(d => this.canPhone(d) && DISH[d].c.includes('main')), E = S.menu.filter(d => this.canPhone(d) && DISH[d].c.includes('side')), pick = L => { let r = Math.random() * L.reduce((a, d) => a + this.likes(d), 0); return L.find(d => (r -= this.likes(d)) <= 0) || L[0]; }; if (!M.length) return this.say('They wanted something hot, but there is nothing left to cook.', 'bad');
  const L = [], n = 1 + (Math.random() * MOSTMAIN | 0); for (let i = 0; i < n; i++) L.push(pick(M)); for (let i = 0; i < n; i++) if (E.length && Math.random() < .55) L.push(pick(E)); const h = HOMESTEADS[Math.random() * HOMESTEADS.length | 0]; S.del = { to: h.i, st: 'cook', pid: this.id++, t: 0, T: 0, wait: 0, tone: Math.random() * 1e4 | 0, items: L.map(d => ({ dish: d, price: this.ask(d) })) }; this.fx('hello', this.p.x, this.p.z); this.say('Phone order for ' + h.n + ': ' + this.delList() + '. Cook it, and pack it at the end of the counter.'); this.save();
};
P.delSum = function () { return this.s.del.items.reduce((a, o) => a + o.price, 0); };
P.pack = function () { // out of your hands, into the bag
  const q = this.s.del, h = this.p.hands; let n = 0; for (const o of q.items) { if (o.got) continue; const i = h.findIndex(e => e.dish === o.dish); if (i < 0) continue; h.splice(i, 1); o.got = true; const L = this.good[o.dish]; if (L && L.length) o.nice = L.shift(); n++; } if (!n) return; this.fx('bag', this.p.x, this.p.z); if (q.items.every(o => o.got)) { q.st = 'bag'; this.say('The phone order is packed. Take it to your car.'); } this.save();
};
P.takeBag = function () { const q = this.s.del, h = HOMESTEADS[q.to]; q.st = 'go'; q.t = 0; q.T = Math.round(55 + hyp(h.x + 66, h.z + 21) / 4.5); this.fx('bag', this.p.x, this.p.z); this.say('Drive to ' + h.n + '. It is marked on the map.'); this.save(); };
P.delWarm = function () { const q = this.s.del; return q && q.T ? clamp(1 - q.t / q.T, 0, 1) : 1; }; // 1 = just packed, 0 = cold
P.handOver = function () {
  const S = this.s, q = S.del, h = HOMESTEADS[q.to], sum = this.delSum(), w = this.delWarm(), nice = q.items.reduce((a, o) => a + o.price * (o.nice || 0), 0), tip = w > 0 ? Math.round(sum * (.2 + .3 * w) + nice) : 0; S.del = null; S.cash += sum + FEEDEL + tip; S.log.in += sum + FEEDEL; S.log.tips += tip; S.served++; S.log.served++; S.sent++; const e = {}; this.rate(e, w > 0 ? 4.2 + w * .7 : 2.6); this.fx('cash', h.x, h.z, { n: sum + FEEDEL + tip, stars: e.stars }); this.bye = { x: h.x, z: h.z, tone: q.tone, t: 4 };
  this.say(w > .5 ? 'Still hot! That makes $' + (sum + FEEDEL) + ', and a tip of $' + tip + '.' : w > 0 ? 'It is warm enough. That makes $' + (sum + FEEDEL) + ', and a tip of $' + tip + '.' : 'It is cold. They pay $' + (sum + FEEDEL) + ', but no tip.', w > 0 ? 'say' : 'bad'); this.nextRing = 130 + Math.random() * 110; this.save();
};
P.delStep = function (dt) {
  const S = this.s, q = S.del; if (this.bye && (this.bye.t -= dt) <= 0) this.bye = null;
  if (this.ringing > 0) { this.ringing -= dt; if ((this.ringT -= dt) <= 0) { this.ringT = 3.2; const f = this.phoneAt(); if (near(this.p, f, 26)) this.fx('phone', f.x, f.z); } if (!S.open || this.ringing <= 0) { this.ringing = 0; this.nextRing = 70 + Math.random() * 60; } }
  if (q && q.st === 'go') { const was = q.t; q.t += dt; if (was < q.T && q.t >= q.T) this.say('The phone order is cold now. Bring it anyway: they still pay for it.', 'bad'); }
  if (q && q.st === 'cook' && (q.wait += dt) > 1) { q.wait = 0; for (const o of q.items.slice()) if (!o.got && this.need(o.dish) > 0 && !this.stocked(o.dish)) { q.items.splice(q.items.indexOf(o), 1); this.say('You are out of what goes in the ' + DISH[o.dish].name.toLowerCase() + ', so it is off the phone order.', 'bad'); } if (!q.items.length) { S.del = null; this.nextRing = 120; } else if (q.items.every(o => o.got)) q.st = 'bag'; }
  if (!S.del && !this.ringing && S.open && S.min < 1300 && (S.day > 1 || S.served >= 8) && (this.nextRing -= dt) <= 0) { if (S.menu.some(d => this.canPhone(d) && DISH[d].c.includes('main'))) this.ringPhone(); else this.nextRing = 60; }
};

/* ---------- what you can point at ---------- */
const dinerThings = P.dinerThings; P.dinerThings = function (put, box, plate) {
  const p = this.p, S = this.s, pies = box ? p.hands.filter(h => ITEMS[h.item].pie) : [], F = this.phoneAt(), q = S.del;
  dinerThings.call(this, (id, x, z, y, text, act, alt, o) => { if (id === 'pc' && this.ringing) return; /* the phone hangs over it */ if (box && (id === 'fridge' || id === 'pantry')) return put(id, x, z, y, pies.length === p.hands.length ? 'This goes in the pie warmer, at the waitress station' : text, () => pies.length === p.hands.length ? this.say('Boxed pies go in the pie warmer.') : this.store(act), alt, o); if (id === 'pies' && pies.length) return put(id, x, z, y, 'Put the boxed ' + (pies.length > 1 ? 'pies' : 'pie') + ' in the warmer', () => this.boxedPies(), null, { ...o, altText: '' }); put(id, x, z, y, text, act, alt, o); }, box, plate);
  if (this.ringing) put('phone', F.x, F.z, 1.5, 'Answer the phone', () => this.answer(), () => { this.ringing = 0; this.nextRing = 150; this.say('You let it ring.'); }, { altText: 'Not now', r: 3 });
  if (q && q.st !== 'go') { const B = this.bagAt(), L = plate && q.items.some(o => !o.got && p.hands.some(h => h.dish === o.dish)); put('bag', B.x, B.z, 1.15, q.st === 'bag' ? 'Take the phone order to ' + HOMESTEADS[q.to].n : L ? 'Pack the phone order' : 'Waiting for the phone order: ' + this.delList(), q.st === 'bag' ? () => this.takeBag() : L ? () => this.pack() : null); }
};
const things = P.things; P.things = function () {
  const L = things.call(this), p = this.p, S = this.s; if (p.in || p.z > 200) return L; for (const k in STANDS) { const q = STANDS[k]; if (q.sat && !this.marketOn || !near(p, q, 6)) continue; const on = this.standOpen(q); L.push({ id: 'stand-' + k, x: q.x, z: q.z, y: 1.15, r: 3.4, text: on ? (q.sat ? 'Shop at the ' + q.name.toLowerCase() : 'Shop at ' + q.name) : 'Sold out for today. Open from ' + q.a / 60 + ':00 to ' + q.b / 60 + ':00', act: on ? () => { if (p.hands.length) return this.say('Your hands are full.'); this.ev.push({ k: 'open', menu: 'stand', id: k }); } : null }); }
  const q = S.del; if (q && q.st === 'go') { const h = HOMESTEADS[q.to]; if (near(p, h, 5)) L.push({ id: 'deliver', x: h.x, z: h.z, y: 1.3, r: 3, text: 'Hand over the food', act: () => this.handOver() }); } return L;
};
P.tradeNews = function () { // what to do next, for the note in the corner
  const S = this.s, q = S.del; if (q) { const h = HOMESTEADS[q.to]; return q.st === 'cook' ? ['Phone order', 'For ' + h.n + ': ' + this.delList() + '. Bring it to the brown bag at the end of the counter.'] : q.st === 'bag' ? ['Phone order is packed', 'Take the bag from the counter, then drive to ' + h.n + '.'] : [this.delWarm() > 0 ? 'Bring the food to ' + h.n : 'The food is cold', (this.delWarm() > 0 ? 'It is on the map. It stays warm for ' + Math.ceil((q.T - q.t) / 5) * 5 + ' seconds.' : 'Bring it to ' + h.n + ' anyway. They still pay for it.')]; }
  if (this.ringing) return ['The phone is ringing', 'It hangs on the kitchen wall by the office board.']; if (this.marketDay && S.min < 960 && this.where === 'town') return ['Farmers market today', S.min < 480 ? 'It opens at 8:00, in the park.' : 'In the park until 16:00. Fresh food for less, and something rare.']; return null;
};
const step = P.step; P.step = function (dt, inp) {
  const on = this.marketOn; step.call(this, dt, inp); this.delStep(dt); if (this.marketOn && !on && this.p.z < 200) { this.say('The farmers market is open, in the park.'); if (near(this.p, { x: -20, z: 18 }, 12)) this.unstick(); if (near(this.car, { x: -20, z: 18 }, 12)) { [this.car.x, this.car.z, this.car.h] = [-30, 5.4, Math.PI / 2]; this.car.v = 0; } }
};
const sleep = P.sleep; P.sleep = function (out) { const day = this.s.day; sleep.call(this, out); const S = this.s; if (S.day === day) return; this.good = {}; this.ringing = 0; this.nextRing = 60 + Math.random() * 90; this.bye = null; for (const h of S.trunk.slice()) if (!own(ITEMS, h)) S.trunk.splice(S.trunk.indexOf(h), 1); if (S.del) { S.del = null; this.say('The phone order was never brought, so they ate something else.', 'bad'); this.save(); } };
const load = G.load; G.load = t => { // from a save, checked
  const n = load(t); if (!n) return n; let o; try { o = JSON.parse(t); } catch (e) { return n; } n.fresh = {}; if (o.fresh && typeof o.fresh === 'object') for (const k of FRESH.concat(RARES)) if (own(o.fresh, k) && Number.isFinite(o.fresh[k])) n.fresh[k] = Math.floor(clamp(o.fresh[k], 0, FRESH.includes(k) ? n.stock[k] || 0 : 400)); n.sent = Number.isFinite(o.sent) ? Math.floor(clamp(o.sent, 0, 1e6)) : 0; n.del = null;
  const q = o.del; if (q && typeof q === 'object' && HOMESTEADS[q.to] && ['cook', 'bag', 'go'].includes(q.st) && Array.isArray(q.items)) { const L = q.items.filter(e => e && own(DISH, e.dish) && Number.isFinite(e.price)).slice(0, 8).map(e => ({ dish: e.dish, price: clamp(Math.round(e.price), 1, 300), got: q.st !== 'cook' || e.got === true })); if (L.length) n.del = { to: q.to, st: q.st, pid: 0, t: Number.isFinite(q.t) ? clamp(q.t, 0, 1e4) : 0, T: Number.isFinite(q.T) ? clamp(q.T, 0, 400) : 0, wait: 0, tone: Number.isFinite(q.tone) ? q.tone | 0 : 5, items: L }; } return n;
};
Object.assign(G, { FRESH, RARE, STANDS, STALLS, BAKERY, FARM, MARKET, HOMESTEADS, FEEDEL }); void STORY;
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
