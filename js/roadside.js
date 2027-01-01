/* The two stops halfway along the country roads: Sunflower Stop on the way to the sea and Pinecone Stop on the way to the mountains. Each is a gas station with a small restaurant built onto it, and both are open day and night. The rules only, so it also runs in Node.
   How a gas station and a restaurant work is in seatown.js, the ground they stand on is in journey.js, what they look like is in roadsidelooks.js. */
(function (root) {
'use strict';
const G = root.G || require('./sim.js'), { SOLID } = G, F = G.SEATOWN, R = G.TRIP, P = G.Sim.prototype, PI = Math.PI, hyp = Math.hypot, { spot, block, at, face } = F;
const TABLES = [[-5, 2], [-2.7, 2], [2.7, 2], [5, 2]], STOOLS = [-3, -1.5, 0, 1.5, 3], SHOPS = {}, STOPS = {}, dish = (name, text, price, fx) => ({ name, text, price, fx });
const MENU = {
  sea: { sunrise: dish('All-day breakfast', 'Eggs, bacon and toast, at any hour.', 12, 'pep'), melt: dish('Tuna melt', 'Hot, with cheese that runs.', 11, 'calm'), basket: dish('Chicken basket', 'Crisp chicken and a pile of fries.', 14, 'pep'), cherrypie: dish('Cherry pie and ice cream', 'For when the road was long.', 10, 'cheer') },
  peaks: { lumberjack: dish('Lumberjack breakfast', 'Pancakes, eggs and sausages on one plate.', 15, 'pep'), chili: dish('Bowl of chili', 'Warms you up to your toes.', 11, 'calm'), meatloaf: dish('Meatloaf and mash', 'With gravy. Just like at home.', 14, 'calm'), berrypie: dish('Blueberry pie', 'The berries grow behind the house.', 10, 'cheer') },
};
/* the walls, tables and chairs of a small restaurant of 13 by 10 metres; gives the number of its first chair */
const walls = s => { const a = s.w / 2, b = s.d / 2, w = .3; block(s, -a, -b, a, -b + w, s.h); block(s, -a, -b, -a + w, b, s.h); block(s, a - w, -b, a, b, s.h); block(s, -a, b - w, -1.15, b, s.h); block(s, 1.15, b - w, a, b, s.h); };
const diner = (E, k) => { walls(E); for (const [u, v] of TABLES) block(E, u - .5, v - 1.1, u + .5, v + 1.1, .9); block(E, -4.6, -3.25, 4.6, -2.6, 1.1); const first = F.SEATS.length; TABLES.forEach(([u, v], t) => { const e = t % 3 ? 1 : -1; F.SEATS.push({ ...at(E, u, v + e * .85), n: t, e, shop: k, h: face(E, e < 0 ? 0 : PI), table: at(E, u, v) }); }); return first; };
for (const T of R.TRIPS) {
  const q = T.stop, sea = T.k === 'sea', gas = sea ? 'seastop' : 'peakstop', eat = sea ? 'seagrill' : 'peakgrill', put = (u, v, w, d, h, name) => Object.assign(spot(q.x + q.f * u, q.z - q.f * v, w, d, q.f, h, name, 0, 1e6), { y: q.y });
  const K = SHOPS[gas] = put(-6.5, 27, 11, 7, 3.4, sea ? 'Sunflower Gas' : 'Pinecone Gas'), E = SHOPS[eat] = put(5.5, 28.5, 13, 10, 3.9, sea ? 'Sunflower Diner' : 'Pinecone Grill'); F.ALL[gas] = K; F.ALL[eat] = E; F.MENUS[eat] = MENU[T.k]; Object.assign(F.DISH, MENU[T.k]);
  walls(K); const first = diner(E, eat);
  block(K, 1.7, -1.25, 4.1, -.55, 1.1); block(K, -5.2, -3.2, -1, -2.4, 2.2); block(K, -3.6, -.5, -1.6, .2, 1.4);
  const PUMPS = [-4.4, 4.4].map(u => ({ x: q.x + u, z: q.z - q.f * 12 })), fp = F.PUMPS.length; F.PUMPS.push(...PUMPS); for (const p of PUMPS) SOLID.push({ kind: 'sea', k: 'pump', x0: p.x - .55, x1: p.x + .55, z0: p.z - 2, z1: p.z + 2, h: 2 });
  STOPS[T.k] = { T, gas, eat, first, fp, PUMPS, x: q.x, z: q.z - q.f * 19 };
}
const near = S => STOPS[S.p.x > 2000 ? 'peaks' : 'sea'];
const things = P.things; P.things = function () {
  const L = things.call(this), p = this.p; if (p.in || p.sit || p.x < 900 || p.z > 199 || this.high || this.angler) return L; const A = near(this); if (hyp(p.x - A.x, p.z - A.z) > 34) return L;
  return this.shopThings(L, { eat: A.eat, gas: A.gas, pumps: [A.fp, A.fp + 1], cook: A.gas === 'seastop' ? '"Sit down, sit down! We never close. The coffee is always on."' : '"Come in and warm up! We are open all night, for everybody on the road."' });
};
G.ROADSIDE = { SHOPS, STOPS, MENU, TABLES, STOOLS, diner, near };
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);
