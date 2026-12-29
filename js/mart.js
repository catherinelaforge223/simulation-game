/* Dottie's Mart: the shop at the gas station. Buy snacks, drinks and odds and ends, and use them from your bag (B) whenever you like.
   The rules only, so it also runs in Node. What it looks like and the screens are in martlooks.js. */
(function (root) {
'use strict';
const G = root.G, { SOLID, clamp, inside } = G, P = G.Sim.prototype, own = (T, k) => Object.prototype.hasOwnProperty.call(T, k);
const MART = { x0: 162, x1: 180, z0: 37, z1: 45.5, h: 4.2, door: { x: 171, z: 45.5 } }, MTILL = { x: 177.2, z: 43.2 }, BAGMAX = 20;
{ const { x0, x1, z0, z1, h, door: D } = MART, w = .3, put = (a, b, c, d, y = h) => SOLID.push({ kind: 'place', x0: a, z0: b, x1: c, z1: d, h: y }); put(x0, z0, x0 + w, z1); put(x1 - w, z0, x1, z1); put(x0, z0, x1, z0 + w); put(x0, z1 - w, D.x - .86, z1); put(D.x + .86, z1 - w, x1, z1);
  put(x0 + w, z0 + w, x1 - w, z0 + 1.1, 2.2); put(164.5, 40.6, 169, 41.4, 1.4); put(MTILL.x - .9, MTILL.z - .3, MTILL.x + .9, MTILL.z + .3, 1.1); }
G.WAYS.push({ id: 'gasmart', x: MART.door.x, z: MART.z1 - .15, ax: 'z', r: 2, w: 1 });

const item = (cat, name, price, col, text, fx) => ({ cat, name, price, col, text, fx });
const SNACK = {
  cola: item('drink', 'Cola', 2, '#b93a2c', 'Ice cold.', 'pep'), water: item('drink', 'Bottled water', 1, '#7fc4e0', 'Plain and cold.', 'calm'), icedcoffee: item('drink', 'Iced coffee', 3, '#8a5a34', 'For a long day.', 'pep'), lemonade: item('drink', 'Lemonade', 2, '#f2d84a', 'Sharp and sweet.', 'cheer'), energy: item('drink', 'Energy drink', 3, '#3fae6a', 'Fizzy and loud.', 'pep'),
  chips: item('snack', 'Potato chips', 2, '#e8a83a', 'Salt and crunch.', 'cheer'), choc: item('snack', 'Chocolate bar', 2, '#5a3424', 'A small treat.', 'cheer'), pretzels: item('snack', 'Pretzels', 2, '#c98a4c', 'Twisted and salted.', 'calm'), cookies: item('snack', 'Cookies', 3, '#d9b07a', 'A packet of six.', 'cheer'), icecream: item('snack', 'Ice cream bar', 3, '#f2c4d3', 'Eat it quickly.', 'cheer'), jerky: item('snack', 'Beef jerky', 4, '#7a2f28', 'Chewy.', 'pep'), sandwich: item('snack', 'Sandwich', 5, '#e2c48a', 'Ham and cheese.', 'calm'),
  gum: item('stuff', 'Chewing gum', 1, '#6ec8b0', 'Mint.', 'calm'), paper: item('stuff', 'Newspaper', 2, '#d8d4c8', 'News from around town.'), fuelcan: item('stuff', 'Fuel can', 14, '#c8372f', 'Puts a quarter of a tank in your car, wherever it is.') };
for (const k in SNACK) SNACK[k].id = k;
const NEWS = ['Second Chances puts out a different rare find every week.', 'Needle Drop says a good record makes home feel like home.', 'The Paper Crane: a cookbook read to the end teaches you something for the diner.', 'Gardeners ask drivers to watch for loose dogs.', 'Greenleaf Market reminds shoppers that it delivers.'];
G.TESTCASH = Math.ceil((G.TESTCASH + 2 * BAGMAX * 14) / 1e4) * 1e4;

Object.defineProperty(P, 'bag', { get() { return this.s.bag || (this.s.bag = {}); } });
P.bagCount = function () { return Object.values(this.bag).reduce((a, n) => a + n, 0); };
P.buySnack = function (k) { if (!own(SNACK, k)) return 'There is no such thing'; const I = SNACK[k], S = this.s; if (this.bagCount() >= BAGMAX) return 'Your bag is full'; if (S.cash < I.price) return 'You need $' + Math.ceil(I.price - S.cash) + ' more'; S.cash -= I.price; S.log.other += I.price; this.bag[k] = (this.bag[k] || 0) + 1; this.fx('cash', this.p.x, this.p.z, { n: -I.price }); this.say(I.name + ' is in your bag. Press B to use it.'); this.save(); return null; };
P.useSnack = function (k) {
  if (!own(SNACK, k) || !(this.bag[k] > 0)) return 'You do not have that'; const I = SNACK[k], S = this.s;
  if (k === 'fuelcan') { if (S.fuel > 98.5) return 'Your tank is full'; S.fuel = Math.min(100, S.fuel + 25); this.fx('pump', this.p.x, this.p.z); this.say('You poured the fuel can into your tank.'); }
  else if (k === 'paper') { this.say('The paper says: ' + NEWS[(S.day - 1) % NEWS.length]); }
  else { this.fx(I.cat === 'drink' ? 'pour' : 'pick', this.p.x, this.p.z); const was = this.treated(I.fx); (S.treat || (S.treat = {}))[I.fx] = S.day; this.say(I.name + '. ' + (was ? 'You feel as good as before.' : G.PEP[I.fx] + '.')); }
  if (!--this.bag[k]) delete this.bag[k]; this.save(); return null;
};
const load = G.load; G.load = t => { const n = load(t); if (!n) return n; n.bag = {}; let o; try { o = JSON.parse(t); } catch (e) { return n; } let room = BAGMAX; if (o.bag && typeof o.bag === 'object') for (const k in SNACK) if (own(o.bag, k) && Number.isFinite(o.bag[k])) { const q = Math.floor(clamp(o.bag[k], 0, room)); if (q) { n.bag[k] = q; room -= q; } } return n; };

const where = Object.getOwnPropertyDescriptor(P, 'where').get; Object.defineProperty(P, 'where', { get() { const w = where.call(this); return w === 'town' && inside(MART, this.p) ? 'gasmart' : w; } });
const things = P.things; P.things = function () {
  const p = this.p, L = things.call(this); if (p.in || p.sit || this.where !== 'gasmart') return L; const put = (id, x, z, y, text, cat) => L.push({ id, x, z, y, text, act: () => this.ev.push({ k: 'open', menu: 'mart', id: cat }), r: 2.4 });
  put('m-drink', 167, MART.z0 + 1.1, 1.3, 'Open the drinks fridge', 'drink'); put('m-drink2', 174.5, MART.z0 + 1.1, 1.3, 'Open the drinks fridge', 'drink'); put('m-snack', 166.75, 41.4, 1.1, 'Look at the snacks', 'snack'); put('m-till', MTILL.x, MTILL.z, 1.2, 'Ask at the counter', 'stuff'); return L;
};
Object.assign(G, { MART, MTILL, SNACK, BAGMAX });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
