/* The Paper Crane as a real shop: people come in, look round, ask you for a book, take some and stand in line. You can buy the store and run it: order boxes, fill the shelves, set prices, work the till, hire people.
   The rules only, so it also runs in Node. The books you read yourself and the cafe are in books.js. What you see is in bookshoplooks.js, the screens are in bookshopscreen.js. */
(function (root) {
'use strict';
const G = root.G, { BOOKS, SOLID, clamp, wrap } = G, P = G.Sim.prototype, hyp = Math.hypot, rnd = Math.random, own = (T, k) => Object.prototype.hasOwnProperty.call(T, k), pick = L => L[Math.floor(rnd() * L.length)], PI = Math.PI;
const COST = 30000; // what the store costs
const OPENS = 540, SHUTS = 1200, BOX = 12, ROOM = 24, MORE = 40, VAN = 25, MOSTBOX = 24, HANDFUL = 3; // 9:00 to 20:00, books in a box, on a shelf, on a bigger one, minutes until the van comes, boxes that fit in the corner, books you put away at once
/* price: what people think is right. row: the aisle you stand in, spot: where people look at the shelf, face: which way */
const GENRE = {
  cooking: { name: 'Cooking', price: 26, x0: 60.4, x1: 66, z: -19.9, row: -17.9, spot: -19.3, face: PI, ask: ['My soup tastes of nothing. Can a book help?', 'I promised to bake a cake. I have never baked a cake.', 'What do I do with eleven courgettes?'] },
  travel: { name: 'Travel', price: 18, x0: 60.4, x1: 66, z: -20.5, row: -21.7, spot: -21.05, face: 0, ask: ['Two weeks off and no idea where to go.', 'I want to see a volcano. A safe one.', 'Which trains go to the sea?'] },
  stories: { name: 'Stories', price: 14, x0: 60.4, x1: 66, z: -22.9, row: -21.7, spot: -22.35, face: PI, ask: ['Something to make me forget the bus ride.', 'I want to cry a little, but have it end well.', 'A thick novel for a rainy weekend, please.'] },
  history: { name: 'History', price: 20, x0: 60.4, x1: 66, z: -23.5, row: -25.5, spot: -24.05, face: 0, ask: ['Who built all those castles, and why so cold?', 'My father wants to know what really happened.', 'Something with kings, and how it went wrong.'] },
  poetry: { name: 'Poetry', price: 12, x0: 60.6, x1: 62.8, z: -27.4, row: -25.5, spot: -26.75, face: PI, ask: ['Short lines, big feelings.', 'I need a few good words for a wedding.', 'Something to read out loud by the window.'] },
  art: { name: 'Art', price: 32, x0: 63.2, x1: 65.2, z: -27.4, row: -25.5, spot: -26.75, face: PI, ask: ['A big one with paintings, for the table.', 'I want to learn to draw hands.', 'Why is that blue square so famous?'] },
  nature: { name: 'Nature', price: 22, x0: 65.6, x1: 67.6, z: -27.4, row: -25.5, spot: -26.75, face: PI, ask: ['There is a bird on my balcony. Which one?', 'What can I plant where the sun never comes?', 'Something about whales. Big ones.'] },
  kids: { name: 'Children', price: 10, x0: 68.4, x1: 68.4, za: -26, zb: -18, row: 0, spot: 67.7, face: PI / 2, ask: ['It is for my niece. She is five and likes dragons.', 'A story for bedtime, but not a scary one.', 'Something with many pictures and few words.'] } };
const KINDS = Object.keys(GENRE); for (const k of KINDS) GENRE[k].cost = Math.round(GENRE[k].price * .55) * BOX;
const STAFF = { till: { name: 'Cashier', wage: 65, text: 'Works the till, so the store also earns money while you are away.' }, stock: { name: 'Stock clerk', wage: 60, text: 'Orders books when a shelf runs low, fills the shelves and tidies up.' }, bar: { name: 'Barista', wage: 50, text: 'Sells coffee and cake to people who look round.' } };
const UPS = { shelves: { name: 'Deeper shelves', cost: 2400, text: 'Room for ' + MORE + ' books of every kind instead of ' + ROOM + '.' }, window: { name: 'A better window', cost: 1500, text: 'Lights and new books in the window bring more people in.' }, nook: { name: 'Beanbags by the tree', cost: 1200, text: 'Children stay, and so do their parents. Twice as many people want children\'s books.' }, machine: { name: 'A new coffee machine', cost: 1900, text: 'With a barista: people spend more in the cafe.' }, cards: { name: 'Reading cards', cost: 900, text: 'Ten stamps and a book is free. People buy more at once.' } };
const TREE = { x: 57.2, z: -21.9 }, TABLE = { x: 61.35, z: -15.9 }, BOXES = { x: 67.5, z: -13.75 };
SOLID.push({ kind: 'place', x0: TREE.x - .72, x1: TREE.x + .72, z0: TREE.z - .72, z1: TREE.z + .72, h: .5 }, { kind: 'place', x0: TABLE.x - .5, x1: TABLE.x + .5, z0: TABLE.z - .5, z1: TABLE.z + .5, h: .8 });

/* ---------- what is saved ---------- */
const each = v => Object.fromEntries(KINDS.map(k => [k, v(k)])), fresh = () => ({ own: 0, open: 1, staff: [], up: [], n: each(() => 14), price: each(k => GENRE[k].price), box: [], van: [], rep: 3, till: 0, took: 0, sold: 0, lost: 0, last: 0 });
Object.defineProperty(P, 'crane', { get() { return this.s.crane || (this.s.crane = fresh()); } });
const load = G.load; G.load = t => {
  const n = load(t); if (!n) return n; const A = n.crane = fresh(); let o; try { o = JSON.parse(t).crane; } catch (e) { return n; } if (!o || typeof o !== 'object' || !o.own) return n; const num = (v, d, a, b) => typeof v === 'number' && Number.isFinite(v) ? Math.round(clamp(v, a, b)) : d, list = (L, T) => Array.isArray(L) ? [...new Set(L.filter(k => typeof k === 'string' && own(T, k)))] : [], obj = v => v && typeof v === 'object' ? v : {};
  A.own = 1; A.open = o.open === 0 ? 0 : 1; A.staff = list(o.staff, STAFF); A.up = list(o.up, UPS); const top = A.up.includes('shelves') ? MORE : ROOM, N = obj(o.n), C = obj(o.price); for (const k of KINDS) { A.n[k] = num(N[k], 0, 0, top); A.price[k] = num(C[k], GENRE[k].price, 1, GENRE[k].price * 3); }
  const boxes = L => (Array.isArray(L) ? L : []).filter(q => q && typeof q.g === 'string' && own(GENRE, q.g)).slice(0, MOSTBOX); A.box = boxes(o.box).map(q => ({ g: q.g, n: num(q.n, BOX, 1, BOX) })); A.van = boxes(o.van).map(q => ({ g: q.g, t: num(q.t, 0, 0, VAN) })); A.rep = typeof o.rep === 'number' && Number.isFinite(o.rep) ? clamp(o.rep, 1, 5) : 3; for (const k of ['till', 'took', 'sold', 'lost']) A[k] = num(o[k], 0, 0, 1e9); A.last = num(o.last, 0, -1e6, 1e6); return n;
};

/* ---------- now: folk = the people in the store, held = the box in your hands, mess = books left lying about ---------- */
Object.defineProperty(P, 'shopIn', { get() { return this._shopIn || (this._shopIn = { folk: [], held: null, mess: [], next: 1, id: 1, on: 0 }); } });
P.craneRoom = function () { return this.crane.up.includes('shelves') ? MORE : ROOM; };
P.craneHours = function () { return this.s.min >= OPENS && this.s.min < SHUTS; };
P.craneStock = function (k) { return this.crane.own ? this.crane.n[k] : ROOM; };
P.craneTrend = function () { const w = Math.floor((this.s.day - 1) / 7); return KINDS[(w * 5 + 3) % KINDS.length]; }; // what everybody talks about this week
P.craneWant = function (not) { // which shelf somebody walks to
  const A = this.crane, W = KINDS.filter(k => k !== not).map(k => [k, (k === this.craneTrend() ? 2.6 : 1) * (k === 'kids' && A.up.includes('nook') ? 2 : 1) * (A.own ? Math.pow(GENRE[k].price / A.price[k], 1.7) : 1)]); let r = rnd() * W.reduce((a, q) => a + q[1], 0); for (const [k, w] of W) if ((r -= w) <= 0) return k; return W[0][0];
};
P.craneRate = function () { // people in a minute
  const A = this.crane, h = this.s.min / 60, base = h < 11 ? 1 / 30 : h < 14 ? 1 / 15 : h < 16 ? 1 / 22 : 1 / 13; if (!A.own) return 1 / 14; const dear = KINDS.reduce((a, k) => a + A.price[k] / GENRE[k].price, 0) / KINDS.length; return base * (this.weekday > 4 ? 1.3 : 1) * (.4 + .2 * A.rep) * (A.up.includes('window') ? 1.25 : 1) * Math.pow(1 / dear, 1.1);
};
P.craneStar = function (v) { const A = this.crane; if (A.own) A.rep = clamp(A.rep + v * (v > 0 ? (5 - A.rep) / 2 : (A.rep - 1) / 2), 1, 5); }; // harder to win the more you have
P.craneTake = function (k, most) { const A = this.crane; if (!A.own) return 1 + Math.floor(rnd() * most); const dear = A.price[k] / GENRE[k].price; if (dear > 1.1 && rnd() > Math.pow(1.1 / dear, 2.2)) { this.craneStar(-.03); return 0; } // too expensive
  const n = Math.min(A.n[k], 1 + Math.floor(rnd() * (most + (A.up.includes('cards') ? .7 : 0)))); A.n[k] -= n; return n; };
P.craneSale = function (bag) { // they pay
  const A = this.crane; if (!A.own) return 0; const c = bag.reduce((a, q) => a + q.n * A.price[q.g], 0), n = bag.reduce((a, q) => a + q.n, 0), cafe = A.staff.includes('bar') && rnd() < .45 ? A.up.includes('machine') ? 9 : 5 : 0; A.till += c + cafe; A.sold += n; this.craneStar(.012); return c;
};
P.craneAway = function (m) { // nobody sees it: somebody comes in, and either finds something or not
  const A = this.crane, B = this.shopIn; if (!A.own || !A.open || !A.staff.includes('till') || !this.craneHours()) return; B.next -= m * this.craneRate(); while (B.next <= 0) { B.next += .4 + rnd() * 1.2; const bag = []; let k = this.craneWant(); if (!A.n[k]) { this.craneStar(-.015); k = this.craneWant(k); } const n = this.craneTake(k, 2.4); if (n) bag.push({ g: k, n }); if (rnd() < .35) { const k2 = this.craneWant(k), n2 = this.craneTake(k2, 1.5); if (n2) bag.push({ g: k2, n: n2 }); } if (bag.length) this.craneSale(bag); else { A.lost++; this.craneStar(-.03); } }
};
P.craneTick = function (m) { // the van and the stock clerk
  const A = this.crane; if (!A.own) return; for (const q of A.van) q.t -= m; const L = A.van.filter(q => q.t <= 0); if (L.length) { A.van = A.van.filter(q => q.t > 0); A.box.push(...L.map(q => ({ g: q.g, n: BOX }))); if (this.where === 'books') { this.fx('load', BOXES.x, BOXES.z); this.say('The van brought ' + L.length + (L.length > 1 ? ' boxes' : ' box') + ' of books. They are by the window.'); } this.save(); }
  if (!A.staff.includes('stock') || !this.craneHours()) return; this.clerkT = (this.clerkT || 0) + m; if (this.clerkT < 3) return; this.clerkT = 0; const top = this.craneRoom(); this.shopIn.mess.splice(0, 1).forEach(q => { A.n[q.g] = Math.min(top, A.n[q.g] + 1); });
  const b = A.box.filter(q => A.n[q.g] < top).sort((a, c) => A.n[a.g] - A.n[c.g])[0]; if (b) { const n = Math.min(b.n, 6, top - A.n[b.g]); A.n[b.g] += n; b.n -= n; if (!b.n) A.box.splice(A.box.indexOf(b), 1); }
  const low = KINDS.filter(k => A.n[k] + this.craneComing(k) < top * .55).sort((a, c) => A.n[a] - A.n[c])[0]; if (low && A.box.length + A.van.length < MOSTBOX) { const c = GENRE[low].cost; if (A.till >= c) { A.till -= c; A.van.push({ g: low, t: VAN }); } else if (this.s.cash >= c + 200) this.craneOrder({ [low]: 1 }, 1); }
};
P.craneComing = function (k) { const A = this.crane; return A.box.filter(q => q.g === k).reduce((a, q) => a + q.n, 0) + A.van.filter(q => q.g === k).length * BOX; };

/* ---------- what you do ---------- */
P.noCrane = function () { return this.crane.own ? 'Yours' : this.s.cash < COST ? 'You need $' + Math.ceil(COST - this.s.cash).toLocaleString('en-US') + ' more' : null; };
P.buyCrane = function () { const no = this.noCrane(); if (no) return no; const S = this.s, A = this.crane; S.cash -= COST; S.log.other += COST; A.own = 1; this.shopIn.folk = []; this.fx('cash', this.p.x, this.p.z, { n: -COST }); this.say('The Paper Crane is yours! People come from 9:00 to 20:00. Work the till and keep the shelves full, or hire people who do.'); this.save(); return null; };
P.craneOrder = function (C, quiet) { // boxes of books: { kind: how many }
  const S = this.s, A = this.crane, L = KINDS.flatMap(k => Array(clamp(Math.floor(C[k] || 0), 0, 9)).fill(k)), c = L.reduce((a, k) => a + GENRE[k].cost, 0); if (!A.own) return 'It is not your store'; if (!L.length) return 'Choose a box first'; if (A.box.length + A.van.length + L.length > MOSTBOX) return 'There is no room for more than ' + MOSTBOX + ' boxes'; if (S.cash < c) return 'You need $' + Math.ceil(c - S.cash) + ' more';
  S.cash -= c; S.log.other += c; A.van.push(...L.map(g => ({ g, t: VAN }))); if (!quiet) { this.fx('cash', this.p.x, this.p.z, { n: -c }); this.say('Ordered. The van comes in about ' + VAN + ' minutes.'); } this.save(); return null;
};
P.grabBox = function (i = 0) { const A = this.crane, B = this.shopIn; if (B.held || !A.box[i]) return; B.held = A.box.splice(i, 1)[0]; this.fx('bag', this.p.x, this.p.z); };
P.dropBox = function () { const B = this.shopIn; if (!B.held) return; this.crane.box.unshift(B.held); B.held = null; this.fx('bag', this.p.x, this.p.z); this.save(); };
P.fillShelf = function () { const A = this.crane, B = this.shopIn, h = B.held; if (!h) return; const n = Math.min(HANDFUL, h.n, this.craneRoom() - A.n[h.g]); if (n <= 0) return this.say('This shelf is full.'); A.n[h.g] += n; h.n -= n; this.fx('pick', this.p.x, this.p.z); if (!h.n) { B.held = null; this.fx('ding', this.p.x, this.p.z); this.save(); } };
P.cranePrice = function (k, n) { if (this.crane.own && own(GENRE, k)) this.crane.price[k] = clamp(Math.round(n), 1, GENRE[k].price * 3); };
P.craneStaff = function (k) { const A = this.crane; if (!A.own || !own(STAFF, k)) return; const i = A.staff.indexOf(k); if (i >= 0) A.staff.splice(i, 1); else A.staff.push(k); this.save(); };
P.craneWages = function () { return this.crane.staff.reduce((a, k) => a + STAFF[k].wage, 0); };
P.noCraneUp = function (k) { const A = this.crane; return !A.own || !own(UPS, k) ? 'It is not your store' : A.up.includes(k) ? 'Yours' : this.s.cash < UPS[k].cost ? 'You need $' + Math.ceil(UPS[k].cost - this.s.cash) + ' more' : null; };
P.craneUp = function (k) { const no = this.noCraneUp(k); if (no) return no; const S = this.s; S.cash -= UPS[k].cost; S.log.other += UPS[k].cost; this.crane.up.push(k); this.fx('cash', this.p.x, this.p.z, { n: -UPS[k].cost }); this.save(); return null; };
P.craneOpen = function (on) { const A = this.crane; if (!A.own) return; A.open = on ? 1 : 0; this.save(); };
P.craneTill = function () { const A = this.crane, n = A.till; if (!A.own || !n) return; A.till = 0; A.took += n; this.s.cash += n; this.fx('cash', this.p.x, this.p.z, { n }); this.save(); };
const bagSum = P.bagSum; P.bagSum = function () { return this.crane.own ? 0 : bagSum.call(this); }; // your own books cost you nothing

/* ---------- people. They walk along the aisles, so nobody goes through a bookcase ---------- */
const WEST = 59.4, EAST = 67.4, GAP = 62.8, FRONT = -17.9, LINE = k => [65.2 - k * .85, -13.95], DOOR = [60, -12.35];
const rowOf = z => z > -20.2 ? FRONT : z > -23.2 ? -21.7 : -25.5;
P.craneRoute = function (a, b) { // corners on the way from a to b
  const L = [], add = (x, z) => L.push({ x, z }), out = q => q.z > -17; if (out(a) && out(b)) { add(a.x, -13.25); add(b.x, -13.25); } else if (out(a)) { const x = a.x < 62 ? WEST : GAP; add(a.x, -13.25); add(x, -13.25); add(x, FRONT); this.aisle(L, { x, z: FRONT }, b); } else if (out(b)) { this.aisle(L, a, { x: b.x < 62 ? WEST : GAP, z: FRONT }); const x = b.x < 62 ? WEST : GAP; add(x, -13.25); add(b.x, -13.25); } else this.aisle(L, a, b); add(b.x, b.z); return L.filter((q, i) => !i || hyp(q.x - L[i - 1].x, q.z - L[i - 1].z) > .02);
};
P.aisle = function (L, a, b) { const side = q => q.x > 66.6, ra = side(a) ? a.z : rowOf(a.z), rb = side(b) ? b.z : rowOf(b.z); L.push({ x: side(a) ? EAST : a.x, z: ra }); if (ra !== rb || side(a) !== side(b)) { const x = side(a) || side(b) || (a.x + b.x) / 2 > 63.3 ? EAST : WEST; L.push({ x, z: ra }, { x, z: rb }); } L.push({ x: side(b) ? EAST : b.x, z: rb }); };
P.craneSpot = function (k) { const D = GENRE[k]; return k === 'kids' ? { x: D.spot, z: D.za + .6 + rnd() * (D.zb - D.za - 1.2), h: D.face } : { x: D.x0 + .3 + rnd() * (D.x1 - D.x0 - .6), z: D.spot, h: D.face }; };
P.craneGo = function (q, b, st) { q.path = this.craneRoute(q, b); q.gh = b.h; q.st = st; q.t = 0; };
P.craneComes = function () { // somebody new at the door
  const A = this.crane, B = this.shopIn, q = { id: B.id++, tone: 1 + Math.floor(rnd() * 90), x: DOOR[0], z: DOOR[1], h: PI, walk: 0, path: [], bag: [], left: rnd() < .4 ? 2 : 1, state: '' }; q.g = this.craneWant(); if (A.own && this.where === 'books' && rnd() < .28 && !B.folk.some(o => o.ask)) { q.ask = { g: q.g, text: pick(GENRE[q.g].ask), at: 0, L: [q.g, ...KINDS.filter(k => k !== q.g).sort(() => rnd() - .5).slice(0, 2)].sort(() => rnd() - .5) }; this.craneGo(q, { x: 60.2 + rnd() * 3.5, z: -18.1, h: 0 }, 'ask'); } else this.craneGo(q, this.craneSpot(q.g), 'look'); B.folk.push(q); return q;
};
P.craneLine = function () { return this.shopIn.folk.filter(q => q.st === 'line').sort((a, b) => a.no - b.no); };
P.craneNext = function (q) { // done at this shelf: another one, the till, or home
  const B = this.shopIn; if (--q.left > 0) { q.g = this.craneWant(q.g); return this.craneGo(q, this.craneSpot(q.g), 'look'); } if (!q.bag.length) { this.crane.lost += this.crane.own ? 1 : 0; this.craneStar(-.04); return this.craneGo(q, { x: DOOR[0], z: DOOR[1], h: 0 }, 'out'); } q.no = B.id++; q.st = 'line'; q.t = 0; q.scan = 0; q.at = -1;
};
P.craneHelp = function (id, g) { // the book you suggest
  const q = this.shopIn.folk.find(q => q.id === id && q.ask); if (!q) return; const right = q.ask.g === g; q.ask = null; q.g = g; q.left = 1; if (right) { q.happy = 1; this.craneStar(.08); this.fx('hello', this.p.x, this.p.z); this.say('"That is exactly what I was looking for!"'); } else if (rnd() < .5) { this.craneStar(-.03); this.say('"Hm. Not quite. But thank you."'); return this.craneGo(q, { x: DOOR[0], z: DOOR[1], h: 0 }, 'out'); } else this.say('"Not what I meant, but let me have a look."'); this.craneGo(q, this.craneSpot(g), 'look');
};
P.scanBook = function () { const q = this.craneLine()[0]; if (!q || q.at !== 0 || q.path.length) return; const n = q.bag.reduce((a, b) => a + b.n, 0); if (q.scan < n) { q.scan++; this.fx('beep', this.p.x, this.p.z); return; } const c = this.craneSale(q.bag); q.paid = 1; if (this.crane.own) { this.fx('cash', BOOKS.till.x, BOOKS.till.z, { n: c }); if (q.happy) this.craneStar(.03); } this.craneGo(q, { x: DOOR[0], z: DOOR[1], h: 0 }, 'out'); };
P.craneFolk = function (dt) {
  const A = this.crane, B = this.shopIn, open = this.craneHours() && (!A.own || A.open), man = !A.own || A.staff.includes('till'); if (open && (man || this.where === 'books')) { B.next -= dt / G.STORY * this.craneRate() * (this.where === 'books' ? 1.8 : 1); /* a shop with you in it is a livelier one */ if (B.next <= 0) { B.next = .4 + rnd() * 1.2; if (B.folk.length < 9) this.craneComes(); } }
  const L = this.craneLine(); L.forEach((q, k) => { if (q.at !== k) { q.at = k; const [x, z] = LINE(k); q.path = hyp(q.x - x, q.z - z) < 4 && q.z > -14.5 ? [{ x, z }] : this.craneRoute(q, { x, z }); q.gh = k ? PI / 2 : PI; } });
  if (man && L[0] && !L[0].path.length && (B.scanT = (B.scanT || 0) + dt) > .9) { B.scanT = 0; const n = this.ev.length; this.scanBook(); if (this.where !== 'books') this.ev.length = n; else for (const e of this.ev.slice(n)) if (e.fx === 'cash') e.fx = 'pick'; }
  for (const q of B.folk) {
    let d = 1.45 * dt; while (d > 0 && q.path.length) { const g = q.path[0], x = g.x - q.x, z = g.z - q.z, l = hyp(x, z); if (l <= d) { q.x = g.x; q.z = g.z; q.path.shift(); d -= l; q.walk += l; } else { q.x += x / l * d; q.z += z / l * d; q.walk += d; q.h += clamp(wrap(Math.atan2(x, z) - q.h), -8 * dt, 8 * dt); d = 0; } } if (q.path.length) continue; if (q.st === 'out') { q.gone = 1; continue; } q.h += clamp(wrap(q.gh - q.h), -6 * dt, 6 * dt); q.t += dt;
    if (q.st === 'look' && q.t > (q.wait || (q.wait = 4 + rnd() * 5))) { q.wait = 0; const n = this.craneTake(q.g, q.happy ? 3 : 2.4); if (n) { q.bag.push({ g: q.g, n: q.happy && A.own ? n : n }); if (A.own && B.mess.length < 4 && A.n[q.g] && rnd() < .12) { A.n[q.g]--; B.mess.push({ g: q.g, x: q.x + (q.g === 'kids' ? -.5 : .35), z: q.z + (q.g === 'kids' ? .3 : Math.cos(q.h) * -.35), id: B.id++ }); } } else { this.craneStar(-.02); if (q.left < 2 && !q.tried) { q.tried = 1; q.left++; } } this.craneNext(q); }
    else if (q.st === 'ask' && q.t > 40) { q.ask = null; this.craneStar(-.05); this.craneGo(q, { x: DOOR[0], z: DOOR[1], h: 0 }, 'out'); } else if (q.st === 'line' && q.t > 75 && !q.scan) { for (const b of q.bag) if (A.own) A.n[b.g] = Math.min(this.craneRoom(), A.n[b.g] + b.n); A.lost += A.own ? 1 : 0; this.craneStar(-.09); if (A.own && this.where === 'books') this.say('Somebody got tired of waiting at the till.', 'bad'); this.craneGo(q, { x: DOOR[0], z: DOOR[1], h: 0 }, 'out'); }
  }
  B.folk = B.folk.filter(q => !q.gone);
};
P.nearCrane = function () { const p = this.p; return p.z < 200 && hyp(p.x - 60, p.z + 19) < 30; };

/* ---------- every moment, and the evening ---------- */
P.craneClear = function () { // the ones who are still there: whoever holds books pays or puts them back
  const A = this.crane, B = this.shopIn; for (const q of B.folk) if (q.bag.length && !q.paid && A.own) { if (A.staff.includes('till')) this.craneSale(q.bag); else for (const b of q.bag) A.n[b.g] = Math.min(this.craneRoom(), A.n[b.g] + b.n); } B.folk = [];
};
const step = P.step; P.step = function (dt, inp) {
  const was = this.s.min, day = this.s.day; step.call(this, dt, inp); if (this.s.day !== day) return; const B = this.shopIn, m = clamp(this.s.min - was, 0, 5); if (B.held && this.where !== 'books') { this.dropBox(); this.say('You left the box in the store.'); } this.craneTick(m); if (this.nearCrane()) { if (!B.on) { B.on = 1; if (this.craneHours() && (!this.crane.own || this.crane.open && this.crane.staff.includes('till'))) for (let i = 0; i < 3; i++) { const q = this.craneComes(); if (q.st !== 'look') continue; const e = q.path[q.path.length - 1]; q.x = e.x; q.z = e.z; q.path = []; q.h = q.gh; } } this.craneFolk(dt); } else { if (B.on) { B.on = 0; this.craneClear(); } this.craneAway(m); }
};
const sleep = P.sleep; P.sleep = function (out) {
  const S = this.s, A = this.crane, day = S.day; if (!out && S.min < 1080 && S.min >= 300) return sleep.call(this, out); this.craneClear(); this.shopIn.on = 0; if (this.shopIn.held) this.dropBox(); const was = S.min; let pay = 0; if (A.own) { for (; S.min < SHUTS; S.min += 1) { this.craneTick(1); this.craneAway(1); } S.min = was; pay = A.till - this.craneWages(); S.cash += pay; }
  const r = sleep.call(this, out); if (S.day === day) { S.cash -= pay; return r; } if (!A.own) return r; const all = pay + A.took, e = this.ev.filter(e => e.k === 'night').pop(); A.till = 0; A.took = 0; A.last = all; if (e) { e.sum.crane = all; e.sum.net += all; } const h = S.history[S.history.length - 1]; if (h) h.net += all; A.box.push(...A.van.map(q => ({ g: q.g, n: BOX }))); A.van = []; this.save(); return r;
};

/* ---------- what you can point at ---------- */
const things = P.things; P.things = function () {
  const p = this.p, L0 = things.call(this); if (p.in || p.sit || this.where !== 'books') return L0; const A = this.crane, B = this.shopIn, h = B.held, open = (menu, id) => () => this.ev.push({ k: 'open', menu, id }); let L = L0; const put = (id, x, z, y, text, act, o) => L.push({ id, x, z, y, text, act, r: 2.4, ...o }), T = BOOKS.till;
  if (!A.own) { const q = L.find(t => t.id === 'books'); if (q && !q.alt) { q.alt = open('cranebuy'); q.altText = 'Ask about buying the store'; } return L; }
  if (h) { const D = GENRE[h.g]; L = []; put('fill', clamp(p.x, D.x0, D.x1), h.g === 'kids' ? clamp(p.z, D.za, D.zb) : D.z, 1.1, 'Put books on the ' + D.name.toLowerCase() + ' shelf, ' + h.n + ' left in the box', () => this.fillShelf(), { r: 2 }); put('dropbox', BOXES.x, BOXES.z, .5, 'Put the box down', () => this.dropBox()); return L; }
  const q = this.craneLine()[0], ready = q && q.at === 0 && !q.path.length && !A.staff.includes('till'), n = ready ? q.bag.reduce((a, b) => a + b.n, 0) : 0, t = L.find(t => t.id === 'books'), run = { alt: open('craneown'), altText: 'Run the store' }; if (!this.pile.length) { L.splice(L.indexOf(t), 1); put('books', T.x, T.z, 1.2, ready ? q.scan < n ? 'Scan a book, ' + (q.scan + 1) + ' of ' + n : 'Take the money, $' + q.bag.reduce((a, b) => a + b.n * A.price[b.g], 0) : 'Run the store', ready ? () => this.scanBook() : open('craneown'), { r: 2.5, ...(ready ? run : { alt: open('bookshop'), altText: 'Take a book for yourself' }) }); }
  for (const q of B.folk) if (q.ask && q.st === 'ask' && !q.path.length) put('ask' + q.id, q.x, q.z, 1.5, 'Help this customer', open('craneask', q.id), { r: 2.6 });
  if (A.box.length) { const b = A.box[0], D = GENRE[b.g]; put('boxes', BOXES.x, BOXES.z, .5, 'Pick up a box of ' + D.name.toLowerCase() + ' books (' + b.n + ')', () => this.grabBox(), A.box.length > 1 ? { alt: () => { A.box.push(A.box.shift()); this.fx('pick', p.x, p.z); }, altText: 'Look at another box' } : {}); }
  for (const m of B.mess) put('mess' + m.id, m.x, m.z, .1, 'Put this book back', () => { B.mess.splice(B.mess.indexOf(m), 1); A.n[m.g] = Math.min(this.craneRoom(), A.n[m.g] + 1); this.craneStar(.01); this.fx('pick', p.x, p.z); }, { r: 1.9 });
  return L;
};
G.TESTCASH += 2 * (COST + Object.values(UPS).reduce((a, u) => a + u.cost, 0));
Object.assign(G, { CRANECOST: COST, GENRE, CRANESTAFF: STAFF, CRANEUPS: UPS, CRANETREE: TREE, CRANETABLE: TABLE, CRANEBOXES: BOXES, CRANEBOX: BOX, CRANEROOM: ROOM });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
