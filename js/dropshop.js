/* Needle Drop as a shop of your own: sell new records, buy used ones from people who bring them in, clean them and sell them on, find out which song somebody is humming, and choose what plays in the store.
   The rules only, so it also runs in Node. What every shop does is in keeper.js; the records and posters for your home are in records.js. */
(function (root) {
'use strict';
const G = root.G, { SOLID, ALBUM, RECORDS: R, RBINS, RTILL, RDECK, clamp } = G, P = G.Sim.prototype, rnd = Math.random, PI = Math.PI, KINDS = Object.keys(ALBUM), pick = L => L[Math.floor(rnd() * L.length)];
const MOSTUSED = 24, MOSTDIRT = 8, WIPES = 3, CRATE = { x: 104.2, z: -21 }, BENCH = { x: 108.3, z: -25.4 }, POST = { x: 95.05, z: -17 }, BOXES = { x: 95.75, z: -13.5 }, SELLS = { x: 105.1, z: -16.6 }, ASKS = { x: 102.6, z: -17.3 }, AISLE = 101.1;
for (const [x, z, w, d, h] of [[CRATE.x, CRATE.z, .55, 1.5, 1], [BENCH.x, BENCH.z, .4, .9, 1.1]]) SOLID.push({ kind: 'place', x0: x - w, x1: x + w, z0: z - d, z1: z + d, h });
const T = Object.fromEntries(KINDS.map(k => [k, { name: ALBUM[k].style, price: ALBUM[k].price, cost: Math.round(ALBUM[k].price * .55) * 10 }]));
const STAFF = { till: { name: 'Cashier', wage: 65, text: 'Works the till, so the store also earns money while you are away.' }, stock: { name: 'Stock clerk', wage: 60, text: 'Orders records when a bin runs low, and fills the bins.' }, buyer: { name: 'Record buyer', wage: 70, text: 'Buys used records from people for a fair price, cleans them and puts them in the crate.' } };
const UPS = { bins: { name: 'Deeper bins', cost: 2200, text: 'Room for 34 records of every style instead of 20.' }, window: { name: 'A spinning window', cost: 1500, text: 'Lights and turning records in the window bring more people in.' }, booth: { name: 'Listening corner', cost: 1800, text: 'Headphones on the wall. People who listen first buy more at once.' }, machine: { name: 'Record washing machine', cost: 1400, text: 'A used record is clean in one go instead of three.' }, stage: { name: 'A small stage', cost: 2600, text: 'A band plays on Friday and Saturday from 17:00. The store fills up.' } };

/* used records: g the style, q how good it is (1 to 5), r rare, i which one */
const ONE = ['Paper', 'Midnight', 'Silver', 'Hollow', 'Golden', 'Distant', 'Velvet', 'Broken', 'Electric', 'Lonely', 'Summer', 'Northern'], TWO = ['Radio', 'Harbor', 'Avenue', 'Letters', 'Weather', 'Mirrors', 'Station', 'Garden', 'Horses', 'Lights', 'Rooms', 'Rivers'], GRADE = ['', 'Badly scratched', 'Worn', 'Good', 'Very good', 'Like new'];
const title = u => ONE[u.i % 12] + ' ' + TWO[(u.i / 12 | 0) % 12], top = u => Math.round(T[u.g].price * (u.r ? 4.5 : 1.15)), worth = u => Math.max(1, Math.round(top(u) * [0, .18, .38, .6, .82, 1][u.q])), find = () => ({ g: pick(KINDS), q: 1 + Math.floor(rnd() * 5), r: rnd() < .09 ? 1 : 0, i: Math.floor(rnd() * 144) });
const offers = u => [.12, .25, .4, .6].map(f => Math.max(1, Math.round(top(u) * f))); // what you can say, next to what a perfect one brings
const band = S => S.drop.up.includes('stage') && (S.weekday === 4 || S.weekday === 5) && S.s.min >= 1020 && S.s.min < 1200;
const slot = k => { const i = KINDS.indexOf(k), q = RBINS[i >> 2]; return { x: q.x + (i % 4 - 1.5) * .82, z: q.z }; };
const sell = (D, S, u, n) => { const A = S.drop; if (A.used.length >= MOSTUSED) return false; A.used.push(u); return true; };

const D = G.keeper({ key: 'drop', where: 'records', name: 'Needle Drop', cost: 35000, opens: 600, shuts: 1200, T, door: { x: 102, z: -12 }, boxn: 10, first: 12, room: 20, more: 34, bigger: 'bins', STAFF, UPS, mid: { x: 102, z: -20 }, exit: { x: 102, z: -12.4 }, boxes: BOXES, till: RTILL, counter: 'rtill', unit: 'records',
  line: Object.assign(k => [106.8 - k * .9, -14.25], { h: PI / 2 }), spot: k => { const q = slot(k); return { x: q.x + (rnd() - .5) * .3, z: q.z + .98, h: PI }; }, shelf: k => ({ ...slot(k), y: 1.1 }), route: (a, b) => [{ x: AISLE, z: a.z }, { x: AISLE, z: b.z }, { x: b.x, z: b.z }],
  say: { van: 'They are by the window.', yours: 'Needle Drop is yours! People come from 10:00 to 20:00, to buy records and to sell you theirs. Press Q at the counter to run the store.', fill: t => 'Put records in the bin: ' + t.name, self: 'Take a record home' },
  fresh: () => ({ used: [], dirty: [], spin: '', bought: 0 }), now: () => ({ wipe: 0 }),
  load(A, o, { num, kind }) { const L = (v, n) => (Array.isArray(v) ? v : []).filter(u => u && typeof u === 'object' && kind(u.g)).slice(0, n).map(u => ({ g: u.g, q: num(u.q, 3, 1, 5), r: u.r === 1 ? 1 : 0, i: num(u.i, 0, 0, 143) })); A.used = L(o.used, MOSTUSED); A.dirty = L(o.dirty, MOSTDIRT); A.spin = kind(o.spin) ? o.spin : ''; A.bought = num(o.bought, 0, 0, 1e9); },
  weight: (D, S, k) => S.drop.spin === k ? 1.9 : 1, rate: (D, S) => band(S) ? 1.8 : 1, most: (D, S) => D.up(S, 'booth') ? 2.9 : 2.2,
  undo: (D, S, b) => { if (!b.u) return false; S.drop.used.push(b.u); return true; },
  comes(D, S, q) {
    const A = S.drop, B = D.now(S), here = S.where === 'records'; if (!A.own) return false; const r = rnd();
    if (r < .24 && (here || D.has(S, 'buyer')) && A.dirty.length < MOSTDIRT && !B.folk.some(o => o.deal)) { const u = find(); q.deal = { u, min: Math.max(1, Math.round(worth(u) * (.3 + rnd() * .28))), tries: 2 }; D.go(S, q, { ...SELLS, h: PI / 2 }, 'sell'); return true; }
    if (r < .42 && here && !B.folk.some(o => o.ask)) { q.ask = { g: q.g, L: [q.g, ...KINDS.filter(k => k !== q.g).sort(() => rnd() - .5).slice(0, 2)].sort(() => rnd() - .5) }; D.go(S, q, { ...ASKS, h: 0 }, 'ask'); return true; }
    if (A.used.length && rnd() < Math.min(.5, .12 + A.used.length * .035)) { D.go(S, q, { x: CRATE.x - .9, z: CRATE.z - 1.1 + rnd() * 2.2, h: PI / 2 }, 'dig'); return true; } return false; },
  stands(D, S, q) {
    if (q.st === 'dig' && q.t > (q.wait || (q.wait = 5 + rnd() * 6))) { const A = S.drop, L = A.used; q.wait = 0; if (L.length && rnd() < .85) { const i = L.findIndex(u => u.r && rnd() < .6), u = L.splice(i >= 0 ? i : Math.floor(rnd() * L.length), 1)[0]; q.bag.push({ g: u.g, n: 1, p: worth(u), u }); } q.left = rnd() < .4 ? 2 : 1; D.next(S, q); return true; }
    if (q.st === 'sell') { if (D.has(S, 'buyer') && q.t > 7) D.trade(S, q.id, Math.max(q.deal.min, Math.round(worth(q.deal.u) * .45)), 1); else if (q.t > 45) { q.deal = null; D.star(S, -.03); D.leave(S, q); } return true; }
    if (q.st === 'ask') { if (q.t > 45) { q.ask = null; D.star(S, -.04); D.leave(S, q); } return true; } return false; },
  away(D, S) { // nobody sees it
    const A = S.drop; if (D.has(S, 'buyer') && rnd() < .2 && A.dirty.length < MOSTDIRT) { const u = find(), n = Math.round(worth(u) * .33); if (A.till >= n) { A.till -= n; A.dirty.push(u); A.bought++; } return true; }
    if (A.used.length && rnd() < Math.min(.4, .1 + A.used.length * .03)) { const u = A.used.splice(Math.floor(rnd() * A.used.length), 1)[0]; D.sale(S, [{ g: u.g, n: 1, p: worth(u) }]); return true; } return false; },
  clerk(D, S) { const A = S.drop; if (D.has(S, 'buyer') && A.dirty.length && sell(D, S, A.dirty[0])) A.dirty.shift(); },
  things(D, S, L, put, open) {
    const A = S.drop, B = D.now(S), ready = st => B.folk.find(q => q.st === st && !q.path.length), a = ready('sell'), b = ready('ask'), u = A.dirty[0]; if (a && a.deal && !D.has(S, 'buyer')) put('dropsell', a.x, a.z, 1.5, 'Look at the record they brought', open('dropdeal', a.id), { r: 2.8 }); if (b && b.ask) put('dropask', b.x, b.z, 1.5, 'Which song are they humming?', open('dropask', b.id), { r: 2.8 });
    if (u) put('dropwash', BENCH.x, BENCH.z, 1.1, (D.up(S, 'machine') ? 'Wash ' : 'Wipe ') + '"' + title(u) + '"' + (D.up(S, 'machine') ? '' : ', ' + (B.wipe + 1) + ' of ' + WIPES), () => D.wash(S), { r: 2.3 }); if (A.used.length) put('dropused', CRATE.x, CRATE.z, 1, 'Look through the used records (' + A.used.length + ')', open('dropused'), { r: 2.2 });
    const d = L.find(t => t.id === 'deck'); if (d) { d.alt = open('dropspin'); d.altText = 'Choose the music for the store'; } }
});
D.trade = (S, id, n, quiet) => { // you name a price for their record
  const A = S.drop, q = D.now(S).folk.find(q => q.id === id && q.deal), s = S.s; if (!q || !Number.isFinite(n) || n < 1) return 'They have left'; if (A.dirty.length >= MOSTDIRT) return 'The cleaning bench is full. Clean some records first'; if (s.cash < n) return 'You need $' + Math.ceil(n - s.cash) + ' more';
  if (n < q.deal.min) { if (--q.deal.tries > 0) { q.t = 0; return 'They were hoping for a little more'; } q.deal = null; D.star(S, -.015); D.leave(S, q); return 'They would rather keep it'; }
  s.cash -= n; s.log.other += n; A.dirty.push(q.deal.u); A.bought++; D.star(S, n > q.deal.min * 1.5 ? .04 : .015); if (!quiet) { S.fx('cash', S.p.x, S.p.z, { n: -n }); S.say('You bought "' + title(q.deal.u) + '". Clean it at the bench in the back, then it goes in the used crate.'); } q.deal = null; q.t = 0; D.leave(S, q); S.save(); return null;
};
D.pass = (S, id) => { const q = D.now(S).folk.find(q => q.id === id && q.deal); if (q) { q.deal = null; D.leave(S, q); } };
D.guess = (S, id, g) => { // the tune they hum
  const q = D.now(S).folk.find(q => q.id === id && q.ask); if (!q) return; const right = q.ask.g === g; q.ask = null; q.g = g; q.left = 1; if (right) { q.happy = 1; D.star(S, .08); S.fx('hello', S.p.x, S.p.z); S.say('"Yes! That is the one! I have had it in my head for a week."'); } else if (rnd() < .5) { D.star(S, -.03); S.say('"No, that is not it. Never mind."'); return D.leave(S, q); } else S.say('"Hm, not that one, but I like it."'); D.go(S, q, D.spot(g), 'look');
};
D.wash = S => { const A = S.drop, B = D.now(S), u = A.dirty[0]; if (!u) return; if (A.used.length >= MOSTUSED) return S.say('The used crate is full. Sell some first.', 'bad'); S.fx('wash', S.p.x, S.p.z); if (++B.wipe < WIPES && !D.up(S, 'machine')) return; B.wipe = 0; A.dirty.shift(); A.used.push(u); S.fx('ding', S.p.x, S.p.z); S.say('"' + title(u) + '" shines again. It is in the used crate for $' + worth(u) + '.'); S.save(); };
D.play = (S, k) => { if (S.drop.own) { S.drop.spin = k && T[k] ? k : ''; S.save(); } };
P.buyDrop = function () { return D.buy(this); };
const buy = P.buyRecord; P.buyRecord = function (k) { const A = this.drop; if (!A.own || !Object.prototype.hasOwnProperty.call(T, k)) return buy.call(this, k); if (this.records.includes(k)) return 'You have that one already'; if (!A.n[k]) return 'The bin is empty'; A.n[k]--; this.records.push(k); this.fx('pick', this.p.x, this.p.z); this.say(ALBUM[k].name + ' is yours.'); this.ev.push({ k: 'records' }); this.save(); return null; }; // your own records cost you nothing
Object.assign(D, { title, worth, best: top, offers, GRADE, band, slot, CRATE, BENCH, POST, BOXES, MOSTUSED, MOSTDIRT, WIPES }); G.DROP = D;
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
