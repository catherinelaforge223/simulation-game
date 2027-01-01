/* Second Gear Motors, the car dealership by Fountain Circle: drive in, trade in the car you came with, and drive out in another.
   S.myRide is your car: { k: which one of CARS, col: a number in its colors }, k is '' when you only have a pickup. The pickup keeps its own place (S.truck, pickup.js), so you can have one of each.
   To sell another car: add a line to CARS here, and how it is drawn to MAKE in dealerlooks.js. The rules only, so it also runs in Node. */
(function (root) {
'use strict';
const G = root.G || require('./sim.js'), P = G.Sim.prototype, F = G.SEATOWN, B = G.BUILDER, T = G.PICKUP, hyp = Math.hypot, own = (A, k) => Object.prototype.hasOwnProperty.call(A, k), money = n => '$' + Math.ceil(n).toLocaleString('en-US');
const COLORS = [['Honey gold', '#d9a13a'], ['Brick red', '#8f2f2a'], ['River blue', '#2f5c73'], ['Cream', '#e8e3d6'], ['Dusk blue', '#4a5f8a'], ['Moss green', '#5d7448'], ['Graphite', '#2a2e31'], ['Plum', '#7a4a5a']];
const CARS = {
  hatch: { name: 'Hatchback', text: 'Small and easy to park. The car everybody starts with.', price: 2400, cap: 30, packs: 24, colors: COLORS },
  wagon: { name: 'Station wagon', text: 'Longer, with twice the room in the back.', price: 3800, cap: 60, packs: 42, colors: COLORS, up: 'van' }, // up: the same as this upgrade on the office board
  pickup: { name: 'Ironhorse pickup', text: 'Four doors, fat tires and a big bed for hauling.', price: T.COST, cap: T.CAP, packs: T.PACKS, colors: T.PAINTS, truck: 1 } };
const WORTH = .7, SHOP = F.spot(297, -74, 18, 12, 1, 4.4, 'Second Gear Motors', 480, 1200), LOT = { x0: 285, x1: 318.5, z0: -67.6, z1: -46 }, DESK = [5, -2.2];
const SHOW = [{ k: 'wagon', col: 2, x: 289.4, z: -50.4, h: Math.PI - .5 }, { k: 'pickup', col: 1, x: 295.6, z: -50.4, h: Math.PI - .5 }, { k: 'hatch', col: 1, x: 301.8, z: -50.4, h: Math.PI - .5 }, { k: 'hatch', col: 5, x: 292.6, z: -74.4, h: .7, in: 1 }]; // the cars you can look at, the last one inside
F.ALL.dealer = SHOP;
{ const s = SHOP, a = s.w / 2, b = s.d / 2, w = .3, q = (...o) => F.block(s, ...o); q(-a, -b, a, -b + w, s.h); q(-a, -b, -a + w, b, s.h); q(a - w, -b, a, b, s.h); q(-a, b - w, -1.15, b, s.h); q(1.15, b - w, a, b, s.h); q(DESK[0] - 1.6, DESK[1] - .45, DESK[0] + 1.6, DESK[1] + .45, 1.1); q(7.6, 1.2, 8.6, 4.6, .9); q(-6.7, -2.5, -2.1, 1.7, 1.6); }
for (const c of SHOW) if (!c.in) { const r = c.k === 'pickup' ? 1.9 : 1.6, l = Math.cos(c.h); for (const o of [-l * 1.3, 0, l * 1.3]) G.SOLID.push({ kind: 'sea', k: 'forsale', x0: c.x + Math.tan(c.h) * o - r * .72, x1: c.x + Math.tan(c.h) * o + r * .72, z0: c.z + o - .8, z1: c.z + o + .8, h: 1.6 }); }

/* ---------- the car you have ---------- */
const fresh = () => ({ k: 'hatch', col: 0 }), ups = (S, k) => { const L = S.s.ups, U = CARS.wagon.up, i = L.indexOf(U); if (CARS[k] && CARS[k].up) { if (i < 0) L.push(U); } else if (i >= 0) L.splice(i, 1); };
Object.defineProperty(P, 'myRide', { get() { return this.s.myRide || (this.s.myRide = { ...fresh(), k: this.s.ups.includes('van') ? 'wagon' : 'hatch' }); } });
const now = S => S.truck.on ? { k: 'pickup', col: S.truck.col } : S.myRide, value = S => Math.round(CARS[now(S).k].price * WORTH / 10) * 10;
const cap = Object.getOwnPropertyDescriptor(P, 'trunkCap').get; Object.defineProperty(P, 'trunkCap', { configurable: true, get() { return this.s.truck && this.s.truck.on ? cap.call(this) : (CARS[this.myRide.k] || CARS.hatch).cap; } });
const buy = P.buy; P.buy = function (kind, id) { const r = buy.call(this, kind, id); if (!r && kind === 'up' && id === 'van') { const q = this.myRide; if (q.k) q.k = 'wagon'; else this.s.myRide = { k: 'wagon', col: 0 }; } return r; }; // the office board makes a wagon of it

/* ---------- trading ---------- */
const D = { SHOP, SHOPS: { dealer: SHOP }, LOT, SHOW, DESK, CARS, COLORS, WORTH, now, value };
D.here = S => S.car.x > LOT.x0 - 2 && S.car.x < LOT.x1 + 2 && S.car.z > LOT.z0 - 2 && S.car.z < LOT.z1 + 3;
D.pay = (S, k) => CARS[k].price - value(S); // below zero: you get money
D.no = (S, k, col) => {
  const C = own(CARS, k) && CARS[k], me = now(S), W = S.house.site || S.house.add; if (!C || !Number.isInteger(col) || !own(C.colors, col)) return 'We do not have that one'; if (me.k === k && me.col === col) return 'You drive this one'; if (!D.here(S)) return 'Park your car on our lot first';
  if (C.truck && !S.truck.on && S.truck.own) return 'You have a pickup at home already'; if (!C.truck && S.truck.on && S.myRide.k) return 'You have a car at home already. Come with that one to trade it in';
  if (S.s.trunk.length + S.s.paid.length > C.cap) return 'You have too many groceries in your car for this one'; if (W && B.packs(W.car) > C.packs) return 'You have too much building material in your car for this one';
  const c = D.pay(S, k); return S.s.cash < c ? 'You need ' + money(c - S.s.cash) + ' more' : null;
};
D.trade = (S, k, col) => {
  const no = D.no(S, k, col); if (no) return no; const C = CARS[k], c = D.pay(S, k), A = S.truck, was = CARS[now(S).k].name.toLowerCase(), h = S.car.h; S.s.cash -= c; S.s.log.other += c; S.fx('cash', S.p.x, S.p.z, { n: -c });
  if (C.truck) { if (!A.on) S.s.myRide = { k: '', col: 0 }; Object.assign(A, { own: 1, on: 1, col }); } else { if (A.on) Object.assign(A, { own: 0, on: 0, col: 0 }); S.s.myRide = { k, col }; } ups(S, S.myRide.k); S.lid = false; S.car.v = 0;
  if (S.hits(S.car.x, S.car.z, h)) [S.car.x, S.car.z, S.car.h] = [310, -56, Math.PI / 2]; /* a longer one needs room */ S.unstick(); S.say('"Deal! We keep your ' + was + '. Here are the keys to your ' + C.name.replace(/^[HS]/, t => t.toLowerCase()) + '." What was in it is in the new one now.'); S.save(); return null;
};
const noSwap = T.noSwap; T.noSwap = S => S.truck.own && !S.myRide.k ? 'You have only one car' : S.truck.on && S.s.trunk.length + S.s.paid.length > CARS[S.myRide.k].cap ? 'First take some groceries out of the truck bed' : noSwap(S);

/* ---------- where you can drive, and what you can press ---------- */
const beyond = G.beyond; G.beyond = (x, z, car) => beyond(x, z, car) || !!car && x > LOT.x0 && x < LOT.x1 + 3.5 /* over the sidewalk, to the street */ && z > LOT.z0 && z < LOT.z1;
const things = P.things; P.things = function () {
  const L = things.call(this), p = this.p; if (p.in || p.sit || p.z > -30 || p.z < -104 || p.x < 270 || p.x > 330) { const t = !p.in && this.truck.own && !this.myRide.k && L.find(t => t.id === 'car'); if (t && /^Take your/.test(t.altText || '')) { delete t.alt; delete t.altText; } return L; }
  const open = id => () => this.seaOpen('dealer') ? this.ev.push({ k: 'open', menu: 'dealer', id }) : this.say(this.seaHours('dealer')); SHOW.forEach((c, i) => { if (hyp(p.x - c.x, p.z - c.z) < 5) L.push({ id: 'forsale' + i, x: c.x, z: c.z, y: .9, r: 4, text: CARS[c.k].name + ', ' + money(CARS[c.k].price), act: open(c.k) }); });
  const d = F.at(SHOP, ...DESK); if (hyp(p.x - d.x, p.z - d.z) < 5) L.push({ id: 'dealer', x: d.x, z: d.z, y: 1.1, r: 2.8, text: 'Trade in your car', act: open() }); return L;
};
const load = G.load; G.load = t => { const n = load(t); if (!n) return n; n.myRide = { ...fresh(), k: n.ups.includes('van') ? 'wagon' : 'hatch' }; let o; try { o = JSON.parse(t).myRide; } catch (e) { return n; } if (o && typeof o === 'object') { if (o.k === '' && n.truck.own && n.truck.on) n.myRide.k = ''; else if (typeof o.k === 'string' && own(CARS, o.k) && !CARS[o.k].truck) n.myRide.k = o.k; if (Number.isInteger(o.col) && own(COLORS, o.col)) n.myRide.col = o.col; const van = n.ups.includes(CARS.wagon.up); if (van) n.myRide.k = 'wagon'; else if (n.myRide.k === 'wagon') n.myRide.k = 'hatch'; /* the list of upgrades decides */ } return n; };
const newState = G.newState; G.newState = (...a) => Object.assign(newState(...a), { myRide: fresh() }); G.DEALER = D;
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
