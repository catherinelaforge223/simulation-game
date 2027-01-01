/* Pine Hollow, the little town in the mountains, between the red bridge and the lodge: Summit Gas, Timberline Market, The Iron Skillet (a steakhouse you sit down in), Bear & Pine (warm clothes) and seven lots for a house of your own. The rules only, so it also runs in Node.
   The land and the streets are in mountains.js. How the shops work is in seatown.js: both towns share it. What it looks like is in hilltownlooks.js. */
(function (root) {
'use strict';
const G = root.G, { SOLID, WEAR } = G, Q = G.PEAKS, T = Q.TOWN, F = G.SEATOWN, H = G.HOUSE, P = G.Sim.prototype, PI = Math.PI, hyp = Math.hypot, { spot, block, sew, at, face, TABLES } = F;
const high = (q, y) => Object.assign(q, { y }), SHOPS = { steak: high(spot(41.5, -292.5, 17, 13, 1, 4.2, 'The Iron Skillet', 660, 1320), 19), bear: high(spot(77, -291.5, 12, 11, 1, 3.9, 'Bear & Pine', 540, 1200), 19), trade: high(spot(61, -292, 16, 12, 1, 4, 'Timberline Market', 420, 1320), 19), peakgas: high(spot(54.4, -267.4, 11, 7, -1, 3.4, 'Summit Gas', 360, 1439), 19) };
Object.assign(F.ALL, SHOPS); const put = (x0, z0, x1, z1, h, k = 'in') => SOLID.push({ kind: 'peak', k, x0, z0, x1, z1, h });
for (const s of Object.values(SHOPS)) { const a = s.w / 2, b = s.d / 2, w = .3; block(s, -a, -b, a, -b + w, s.h); block(s, -a, -b, -a + w, b, s.h); block(s, a - w, -b, a, b, s.h); block(s, -a, b - w, -1.15, b, s.h); block(s, 1.15, b - w, a, b, s.h); }

/* ---------- the steakhouse: the tables stand like those by the sea, and where the lobsters swim there, the fire burns here ---------- */
const FIRST = F.SEATS.length; for (const [t, e] of [[0, -1], [3, -1], [5, 1], [6, 1]]) { const [u, v] = TABLES[t]; F.SEATS.push({ ...at(SHOPS.steak, u, v + e * .85), n: t, e, shop: 'steak', h: face(SHOPS.steak, e < 0 ? 0 : PI), table: at(SHOPS.steak, u, v) }); }
for (const [u, v] of TABLES) block(SHOPS.steak, u - .5, v - 1.1, u + .5, v + 1.1, .9); block(SHOPS.steak, -5.2, -3.3, 5.2, -2.6, 1.1); block(SHOPS.steak, 6.1, -3.8, 8.1, -2.5, 3);
const dish = (name, text, price, fx) => ({ name, text, price, fx }), MENU = { stack: dish('Mountain burger', 'Two patties, cheese, and a pickle on top.', 15, 'pep'), stew: dish('Hunter stew', 'Cooked all day, with bread.', 16, 'calm'), ribs: dish('Smoky ribs', 'A whole rack. Ask for more napkins.', 22, 'cheer'), sirloin: dish('Sirloin steak', 'From the open fire, with a baked potato.', 27, 'pep'), tbone: dish('Big T-bone', 'It hangs over the plate on both sides.', 44, 'cheer') };
F.MENUS.steak = MENU; Object.assign(F.DISH, MENU);

/* ---------- the other shops ---------- */
for (const [u0, v0, u1, v1, h] of [[-7.2, -5.7, -.8, -4.8, 2.2], [.9, -5.5, 6.5, -4.5, 1.2], [-4.6, -1.55, 0, -.65, 1.6], [-7.7, -1.3, -6.8, 2.1, 1.8], [-5.9, 2.4, -2.5, 3.5, 1], [3.5, 1.45, 5.7, 2.15, 1.1], [2, -2.3, 4.8, -1.2, 1]]) block(SHOPS.trade, u0, v0, u1, v1, h);
const cut = { t: 3 }, warm = (k, id, name, cost, as, c, o) => sew(k, id, name, cost, as, c, { ...cut, ...o });
warm('shirt', 'lumber', 'Lumberjack shirt', 32, 'flannel', [['#b8382e', '#1f1c1b'], ['#2f5d47', '#1f1c1b'], ['#d9a13a', '#3a2a1c']]); warm('shirt', 'fairisle', 'Snowflake sweater', 48, 'knit', [['#27456b', '#f4f1ea'], ['#a3302c', '#f4f1ea'], ['#2f5d47', '#f4f1ea']], { fine: { pat: 1 } }); warm('shirt', 'puffer', 'Puffy winter jacket', 88, 'hoodie', [['#e8863a', '#2b3a44'], ['#3a7aa8', '#f2c338'], ['#7a3a6a', '#f4f1ea']]); warm('shirt', 'ranger', 'Ranger shirt', 40, 'button', [['#8a8a56', '#4a3a24'], ['#c9b483', '#4a3a24']]); warm('shirt', 'sheep', 'Sheepskin coat', 145, 'denim', [['#8a5a34', '#f3e6c8'], ['#4a3428', '#e6d6b8']]);
warm('pants', 'hike', 'Hiking pants', 42, 'cargo', [['#6a6a4a', '#4a4a32'], ['#8a7452', '#5a4a34'], ['#3f4a52', '#2a3238']]); warm('pants', 'snow', 'Snow pants', 58, 'sweat', [['#27456b', '#f2c338'], ['#1f2226', '#e8863a'], ['#a3302c', '#f4f1ea']]); warm('pants', 'cord', 'Thick wool trousers', 44, 'khaki', [['#6a4a34', '#6a4a34'], ['#4a5a4a', '#4a5a4a']]); warm('pants', 'kilt', 'Warm plaid skirt', 38, 'plaid', [['#a3302c', '#1f3a2c'], ['#27456b', '#d9a13a']]);
warm('shoes', 'trek', 'Hiking boots', 64, 'boot', [['#8a5a34', '#c8372f'], ['#4a4a42', '#f2c338']]); warm('shoes', 'fur', 'Snow boots', 54, 'boot', [['#d9c9a6', '#f4f1ea'], ['#3a4a5a', '#e9eef2']]); warm('shoes', 'camp', 'Camp slippers', 18, 'clog', [['#a3302c', '#f3e6c8'], ['#2f5d47', '#f3e6c8']]);
warm('hat', 'pom', 'Ski hat', 20, 'beanie', [['#a3302c', '#f4f1ea'], ['#27456b', '#f2c338'], ['#2f5d47', '#f4f1ea']]); warm('hat', 'scout', 'Ranger hat', 46, 'cowboy', [['#8a7452', '#4a3a24'], ['#4a5a3a', '#2a2a1c']]); warm('hat', 'peakcap', 'Pine Hollow cap', 18, 'ball', [['#2f5d47', '#f3e6c8'], ['#8a5a34', '#f3e6c8']]);
warm('eyes', 'goggle', 'Snow shades', 38, 'sun', [['#e8863a', '#3a2a5a'], ['#f4f1ea', '#c8372f'], ['#22262a', '#3fa08a']]); warm('apron', 'smith', 'Grill apron', 30, 'leather', [['#6a4228', '#d9a13a'], ['#33291f', '#c8372f']]);
const RACKS = F.RACKS, S0 = SHOPS.bear; for (const r of RACKS) { const a = r.r ? .35 : r.w / 2, b = r.o ? .5 : r.r ? r.w / 2 : r.v < -4 ? .45 : .5; block(S0, r.u - a, r.v - b, r.u + a, r.v + b, 1.4); } block(S0, 3.1, 1.15, 4.9, 1.85, 1.1); block(S0, 3.3, -2.75, 5.7, -2.65, 2.3);
const FIT = (() => { const a = at(S0, 4.6, -4), c = at(S0, 1.75, -3.6); return { x: a.x, z: a.z, cx: c.x, cz: c.z, y: 19 }; })();
const PUMPS = [{ x: 64.4, z: -268.6 }, { x: 72.4, z: -268.6 }], FP = F.PUMPS.length, YARD = { x0: 60.4, x1: 76.6, z0: -275, z1: -264, y: 19 }; F.PUMPS.push(...PUMPS); for (const q of PUMPS) put(q.x - .55, q.z - 2, q.x + .55, q.z + 2, 2);
{ const s = SHOPS.peakgas; block(s, 1.7, -1.25, 4.1, -.55, 1.1); block(s, -5.2, -3.2, -1, -2.4, 2.2); block(s, -3.6, -.5, -1.6, .2, 1.4); }

/* ---------- seven lots: two on Timber Lane, two by the road with a view of the bridge, and three on Ridge Street ---------- */
const COST = 25000, LOTS = [[16, -20, -267.1, 18, 3.5], [17, -41, -267.1, 18, 3.5], [18, 59, -228.1, 15, 3.5], [19, 80, -231.9, 15.2, 4.5], [20, 113, -265.5, 20, 3.5], [21, 135, -265.5, 20, 3.5], [22, 157, -265.5, 20, 3.5]].map(([n, x, z, y, m]) => ({ n, x, z, y, x0: x - 10, x1: x + 10, z0: z - 12.1, z1: z + 12.1, cost: COST, peak: 1, out: m })); for (const l of LOTS) { H.LOTS.push(l); T.PARK.push([l.x0, l.z0 - l.out, l.x1, l.z1]); }

/* ---------- the square with the wooden bear, benches, lamps ---------- */
const BEAR = { x: 31, z: -279.5 }, BENCHES = [[28.2, -279.5, PI / 2], [31, -283.6, 0], [57, -285.2, 0], [70.6, -285, 0]], LAMPS = [[36.2, -273.4], [34.4, -284.6], [51.6, -285.2], [70.9, -284.8], [84.8, -286.4], [48.9, -271.2], [78, -273.6], [4.2, -286.4], [-25, -292.4], [8.8, -262], [-52.6, -281.6]], LOGS = [[28.6, -274.6], [30, -285.4]], ARCH = { x: 42, z: -256, w: 7.2 };
put(BEAR.x - .9, BEAR.z - .9, BEAR.x + .9, BEAR.z + .9, 3, 'bear'); for (const [x, z, h] of BENCHES) { const s = Math.abs(Math.sin(h)) > .5; put(x - (s ? .35 : .9), z - (s ? .9 : .35), x + (s ? .35 : .9), z + (s ? .9 : .35), .8, 'bench'); } for (const [x, z] of LAMPS) put(x - .12, z - .12, x + .12, z + .12, 4, 'lamp'); for (const [x, z] of LOGS) put(x - .65, z - .4, x + .65, z + .4, .6, 'box');

for (const e of [-1, 1]) put(ARCH.x + e * ARCH.w - .4, ARCH.z - .4, ARCH.x + e * ARCH.w + .4, ARCH.z + .4, 6, 'post');
for (const [x, z, h, w] of [[49.2, -261.6, 8, 2], [56.6, -261, 9, 2.1], [35, -267, 8.4, 2], [29, -268, 9.4, 2.2], [34.4, -259.6, 7.6, 1.9], [27.4, -290.6, 9, 2.1], [29, -297, 10, 2.3], [-24.8, -294.6, 8.6, 2], [-10, -293.8, 9.4, 2.2], [9.6, -270, 8, 1.9], [10, -288, 9, 2.1], [47.2, -222, 8.6, 2], [92, -233, 9, 2.1], [70, -260, 7.6, 1.9]]) { Q.TREES.push([x, z, h, w, 7 * Q.TREES.length]); put(x - .3, z - .3, x + .3, z + .3, 5, 'tree'); }

/* ---------- what you can do: the same as by the sea ---------- */
const things = P.things; P.things = function () {
  const L = things.call(this), p = this.p; if (p.in || p.sit || p.x < 24 || p.x > 88 || p.z > -258 || p.z < -302 || this.high || this.angler) return L;
  return this.shopThings(L, { eat: 'steak', wear: 'bear', shop: 'trade', gas: 'peakgas', pumps: [FP, FP + 1], rack: 'peakrack', fit: 'peakfit', racks: RACKS, cook: '"Take a seat, anywhere you like! The fire is hot, and the steaks are big."', hello: '"It gets cold at the top. Take something warm with you!"', till: '"Fresh from the valley this morning. Take what you need, then come to me."' });
};
const folk = G.seaFolk; G.seaFolk = (L, sit, stand) => { folk(L, sit, stand); const n = L.length, line = (a, o, v, d) => L.push({ m: 'line', a, d, v, o }); for (let k = 0; k < 4; k++) line([50, -284.9, 84, -285.2], k % 2 ? .35 : -.35, .95 + k * .08, k * 17); for (let k = 0; k < 2; k++) line([-8, -291.5, -32, -291.5], k ? .3 : -.3, 1, k * 13); sit(28.2, -279.1, PI / 2, .5); sit(57.4, -285.2, 0, .5); for (const [x, z, h] of [[33.4, -277.4, -2.3], [32.6, -276.4, 2.9], [74, -285.4, .4], [46, -285.2, -.4], [60.6, -271.6, 2.2]]) stand(x, z, h); L.forEach((q, i) => { if (i >= n) q.sea = 1; }); };
G.TESTCASH = Math.ceil((G.TESTCASH + 2 * COST + 2 * Object.values(WEAR).flat().filter(o => o.t === 3).reduce((a, o) => a + o.cost, 0)) / 1e4) * 1e4;

G.HILLTOWN = { SHOPS, MENU, FIRST, FP, FIT, RACKS, PUMPS, YARD, LOTS, COST, BEAR, BENCHES, LAMPS, LOGS, ARCH }; void hyp;
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
