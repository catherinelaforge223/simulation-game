/* The patio: tables outside, west of the diner, where guests may bring their dogs. It moves along when you build on, and the lot it stands on was a pharmacy once.
   The rules only, so it also runs in Node. patiolooks.js draws it. The seats are in SEATS after all the others, with out = 1, and t goes on after the last table inside. */
(function (root) {
'use strict';
const G = root.G, { SOLID, SEATS, TABLES, WESTS, WAYS, DOORS, DINER, clamp, wrap, sits } = G, P = G.Sim.prototype, hyp = Math.hypot, rnd = Math.random, PI = Math.PI;
{ const s = SOLID.find(s => s.kind === 'house' && s.x0 === -110 && s.z0 === -26); Object.assign(s, { kind: 'gone', lost: 1, k: '', shop: 0, x0: 9e3, x1: 9e3, z0: 9e3, z1: 9e3 }); } // it stays in the list, so everything else keeps its look
/* all x are from the west wall of the diner. The way in is in the middle of the front, the dogs' garden at the back */
const YARD = { x0: -8.9, x1: -1.25, z0: -25.5, z1: -10, mid: -5.05, gate: .95, rail: -20.75 }, SIGN = { x: YARD.mid + 1.75, z: -9.75 }, BOWLS = { x: -2.5, z: -20.35 }, WALK = -8.35, UP = ['!exp1', 'exp1!exp2', 'exp2'], FIRST = TABLES.length;
const SETS = [[-7.4, -12.5, 4], [-2.7, -12.5, 4], [-7.4, -15.5, 2], [-7.4, -18.5, 4], [-2.7, -18.2, 4]].map(([x, z, n]) => ({ x, z, n, d: x < YARD.mid ? -1 : 1 })); // d = which side is away from the way through
/* the door from the dining room. The end wall is in two parts now, with the door between them */
const DOOR = { z: -15.95, w: .65 }, ENDS = SOLID.filter(s => s.kind === 'wing' && s.z0 === DINER.z0 && s.z1 === DINER.z1); for (const s of ENDS) { SOLID.push({ ...s, z0: DOOR.z + DOOR.w }); s.z1 = DOOR.z - DOOR.w; }
WAYS.push({ id: 'patio', x: WESTS[0] + .15, z: DOOR.z, ax: 'x', r: 1.7, w: .75 }); WESTS.forEach((w, i) => DOORS.push({ x0: w, z0: DOOR.z - DOOR.w, x1: w + 1.25, z1: DOOR.z + DOOR.w, name: 'the door to the patio', up: UP[i] })); // nothing may stand in the way
WESTS.forEach((w, i) => { const Y = YARD, up = UP[i], add = (k, x0, z0, x1, z1, h) => SOLID.push({ kind: 'prop', k, x0: w + x0, x1: w + x1, z0, z1, h, r: 0, up });
  add('pfence', Y.x0 + .1, Y.z1 - .12, Y.mid - Y.gate, Y.z1 + .12, .95); add('pfence', Y.mid + Y.gate, Y.z1 - .12, -.35, Y.z1 + .12, .95); add('pfence', Y.x0 - .1, Y.z0 - .1, Y.x0 + .1, Y.z1 + .12, .95); add('pfence', Y.x0 + .1, Y.z0 - .1, -1.1, Y.z0 + .1, .95); // round it
  add('pfence', Y.x0 + .1, Y.rail - .08, Y.mid - Y.gate, Y.rail + .08, .8); add('pfence', Y.mid + Y.gate, Y.rail - .08, -1.1, Y.rail + .08, .8); add('phydrant', -6.95, -23.35, -6.65, -23.05, .7);
  for (const t of SETS) add('ptable', t.x - .42, t.z - .42, t.x + .42, t.z + .42, .76); });
SETS.forEach((t, k) => { for (const [a, b, r, look] of [[-1, 0, 0, PI / 2], [1, 0, 0, -PI / 2], [0, 1, 3, PI], [0, -1, 1, 0]].slice(0, t.n)) SEATS.push({ out: 1, set: t, t: FIRST + k, pc: '', a, b, at: [a * .88, b * .88], plate: [(a || 1) * .27, 0], look, face: wrap(look), r, by: [], up: 0 }); });
const OUT = SEATS.filter(q => q.out), place = w => { for (const q of OUT) { const t = q.set; q.tx = w + t.x; q.tz = t.z; q.x = q.tx + q.a * .88; q.z = t.z + q.b * .88; q.px = q.tx + q.a * .27; q.pz = t.z + q.b * .27; q.go = { x: w + YARD.mid + t.d * .8, z: t.z + .35 }; const lane = t.z + (q.b < 0 ? -1.45 : 1.2); q.way = [{ x: w + YARD.mid, z: lane }, { x: q.x, z: lane }]; } }; // way = round the table to the chair
place(WESTS[0]);
const tableOf = i => SETS[SEATS[i].t - FIRST];

/* ---------- open or closed ---------- */
Object.defineProperty(P, 'cold', { get() { return this.season === 3; } }); // winter
Object.defineProperty(P, 'patioOn', { get() { return this.s.patio !== false && !this.cold; } });
P.isOut = function (p, m = 0) { const w = this.west; return p.x > w + YARD.x0 - m && p.x < w - .3 && p.z > YARD.z0 - m && p.z < YARD.z1 + m; };
Object.defineProperty(P, 'onPatio', { get() { return !this.p.in && this.isOut(this.p, 1.6); } }); // you, or right by it

/* ---------- finding a way: from the dining room through the door, from the street through the gate ---------- */
const route = P.route; P.route = function (a, b) {
  const A = this.isOut(a), B = this.isOut(b); if (!A && !B) return route.call(this, a, b); const m = this.west + YARD.mid, near = p => OUT.find(q => hyp(q.x - p.x, q.z - p.z) < .3), into = p => { const q = near(p); return [...(q ? q.way : [{ x: m, z: p.z }]), { x: p.x, z: p.z }].map(v => ({ ...v })); }, from = into(a).reverse().slice(1);
  if (A && B) return [...from, ...into(b)]; const gate = [{ x: m, z: -10.8 }, { x: m, z: WALK }], side = [{ x: m, z: DOOR.z }, { x: this.west - .7, z: DOOR.z }, { x: this.west + .85, z: DOOR.z }], door = { x: -80.6, z: WALK - .1 }, o = A ? b : a;
  if (o.z < DINER.z1 && o.x > this.west) return A ? [...from, ...side, ...route.call(this, side[2], b)] : [...route.call(this, a, side[2]), side[1], side[0], ...into(b)];
  return A ? [...from, ...gate, door, ...route.call(this, door, b)] : [...route.call(this, a, door), { ...gate[1] }, gate[0], ...into(b)];
};
const arrange = P.arrange; P.arrange = function (...a) {
  arrange.apply(this, a); const w = this.west, was = this.patW, d = this.doors.find(d => d.id === 'patio'); place(w); this.patW = w; d.x = w + .15; if (was === undefined || was === w) return; // you built on: everybody out there moves up
  for (const g of this.guests) { if (!SEATS[g.seat] || !SEATS[g.seat].out) continue; if (g.state === 'out') { g.gone = true; continue; } const q = SEATS[g.seat]; if (sits(g)) { g.x = q.x; g.z = q.z; } else { g.x = w + YARD.mid; g.z = -10.8; g.path = this.route(g, q); } } this.guests = this.guests.filter(g => !g.gone); this.pups = [];
};

/* ---------- who sits outside ---------- */
const spots = P.spots; P.spots = function (M) { return spots.call(this, M).concat(this.freeOut(M).map(L => L[0])); };
P.freeOut = function (M = []) { // the tables outside that are free and big enough
  if (!this.patioOn) return []; const mine = new Set(M.map(g => g.id)), used = new Set(this.guests.filter(g => !mine.has(g.id) && g.state !== 'out' && g.state !== 'till').map(g => g.seat)); return SETS.map((t, k) => SEATS.map((q, i) => i).filter(i => SEATS[i].t === FIRST + k)).filter(L => L.length >= M.length && L.every(i => !used.has(i) && !this.dirty[i]));
};
const spot = P.spot; P.spot = function (i) { return SEATS[i] && SEATS[i].out ? 'a table on the patio' : spot.call(this, i); };
const seatName = P.seatName; P.seatName = function (g) { const q = SEATS[g.seat]; return q.out ? 'patio table ' + (q.t - FIRST + 1) : seatName.call(this, g); };
const NAMES = ['Biscotti', 'Maple', 'Otis', 'Hazel', 'Rufus', 'Dolly', 'Gus', 'Poppy', 'Louie', 'Ginger', 'Hank', 'Penny'], BREEDS = ['golden', 'corgi', 'lab', 'husky', 'dalmatian', 'dachshund', 'collie'], MOST = 3, A = { golden: 'golden retriever', lab: 'Labrador' };
P.roomOut = function () { return (this.runs ? Math.max(1, this.crew('waiter')) : 3 + this.crew('waiter')) - new Set(this.guests.filter(g => SEATS[g.seat].out && !g.you && g.state !== 'out').map(g => g.pid)).size; }; // as many parties as can be looked after
P.arriveOut = function () { if (this.roomOut() < 1) return 0; // a party that wants to sit in the sun, often with a dog. They pick a table themselves
  const T = this.freeOut(); if (!T.length) return 0; const n = Math.min(Math.max(...T.map(L => L.length)), 1 + (rnd() < .68) + (rnd() < .22) + (rnd() < .1)), fit = T.filter(L => L.length >= n), least = Math.min(...fit.map(L => L.length)), L = fit.filter(L => L.length === least), seats = L[rnd() * L.length | 0].slice(0, n), pid = this.id, west = rnd() < .5, w = this.west;
  seats.forEach((i, k) => { const g = { id: this.id++, pid, size: n, first: !k, seat: i, x: west ? -111.4 : -63 + k * .8, z: west ? -33 - k * .8 : -7.9 + (k % 2) * .5, h: west ? 0 : -PI / 2, far: west ? -111.4 : -50, state: 'in', tone: rnd() * 1e6 | 0, t: 0, walk: 0 }, q = SEATS[i]; g.path = [...(west ? [{ x: -111.4, z: WALK }] : []), { x: w + YARD.mid, z: WALK }, { x: w + YARD.mid, z: -10.8 }, ...q.way.map(v => ({ ...v })), { x: q.x, z: q.z }]; this.guests.push(g); });
  const taken = this.pups.map(d => d.breed), free = BREEDS.filter(b => !taken.includes(b)); if (this.pups.length < MOST && rnd() < .62) { const names = NAMES.filter(n => !this.pups.some(d => d.name === n)), g = this.guests.find(g => g.pid === pid && g.first); this.pups.push({ pid, i: this.id++, breed: free[rnd() * free.length | 0], name: names[rnd() * names.length | 0], x: g.x, z: g.z, h: g.h, go: 0, pet: 0, happy: false, mode: 'stand', t: 0, wet: 0, set: tableOf(seats[0]) }); }
  return n;
};
const arrive = P.arrive; P.arrive = function (want) { // some like it outside, and when it is full inside the others take the patio too
  const own = want === undefined && this.patioOn; if (own && rnd() < (this.runs ? .22 : .36)) { const n = this.arriveOut(); if (n) return n; } const n = arrive.call(this, want); return n || !own ? n : this.arriveOut();
};
const crowd = P.crowd; P.crowd = function () { return crowd.call(this) * (this.patioOn ? 1.12 : 1); };

/* ---------- they leave the money on the table, so nobody has to run to the till ---------- */
const finish = P.finish; P.finish = function (g) { const M = this.mates(g), out = SEATS[g.seat].out; if (out && this.has('host')) for (const q of M) q.met = 1; /* she waves from the door */ finish.call(this, g); if (out) for (const q of M) if (q.state === 'till') this.payup(q); };
const leave = P.leave; P.leave = function (g, stars) {
  const q = SEATS[g.seat]; if (!q || !q.out || g.you) return leave.call(this, g, stars); leave.call(this, g, stars); const m = this.west + YARD.mid, west = g.far < -100, o = { x: g.x, z: g.z }; g.path = [...(this.isOut(o) ? this.toGate(o) : []), { x: this.isOut(o) ? m : g.x, z: WALK }, ...(west ? [{ x: -111.4, z: WALK }, { x: -111.4, z: -40 }] : [{ x: g.far, z: -7.9 }])];
};
P.toGate = function (p) { const m = this.west + YARD.mid, q = OUT.find(q => hyp(q.x - p.x, q.z - p.z) < .3); return [...(q ? q.way.slice().reverse().map(v => ({ ...v })) : [{ x: m, z: p.z }]), { x: m, z: -10.8 }]; };
const payup = P.payup; P.payup = function (g) { const d = this.pups.find(d => d.pid === g.pid); if (d) { if (d.wet) { g.xt = (g.xt || 0) + 2; g.xs = (g.xs || 0) + .15; } if (d.loved) g.xt = (g.xt || 0) + 1; } return payup.call(this, g); }; // a dog that was looked after

/* ---------- the dogs ---------- */
const SIP = 12, small = d => ['corgi', 'dachshund'].includes(d.breed);
P.bowlsFill = function () { this.s.dogbowl = 100; this.fx('pour', this.west + BOWLS.x, BOWLS.z); };
P.dogPlace = d => ({ x: d.set.x + d.set.d * 1.08, z: d.set.z - 1.45, h: -d.set.d * PI / 2 }); // beside the table, its bowl in front of it. x from the wall
P.pupStep = function (dt) {
  const p = this.p, foot = !p.in && p.z < 200; if (!this.pups.length) return; this.pups = this.pups.filter(d => this.guests.some(g => g.pid === d.pid));
  for (const d of this.pups) {
    const M = this.guests.filter(g => g.pid === d.pid), o = M.find(g => g.first) || M[0], sat = sits(o), q = this.dogPlace(d), turn = (h, k) => { d.h = wrap(d.h + wrap(h - d.h) * Math.min(1, dt * k)); }; d.pet = Math.max(0, d.pet - dt); d.go = 0; d.sat = sat; d.own = o.id; const near = foot ? hyp(p.x - d.x, p.z - d.z) : 99; d.happy = d.pet > 0 || near < 1.9;
    if (d.pet > 0) { turn(Math.atan2(p.x - d.x, p.z - d.z), 7); d.mode = 'sit'; continue; }
    const s = Math.sin(o.h), c = Math.cos(o.h), to = sat ? { x: this.west + q.x, z: q.z } : { x: o.x - s * .35 + c * .62, z: o.z - c * .35 - s * .62 }, dx = to.x - d.x, dz = to.z - d.z, l = hyp(dx, dz); // by the owner's side on the way, by the table after that
    if (l > (sat || d.moving ? .06 : .3)) { const v = Math.min(l / Math.max(dt, 1e-3), sat ? 1.3 : clamp(l * 3, .6, 3.4)); d.moving = 1; d.x += dx / l * v * dt; d.z += dz / l * v * dt; d.go = v; turn(l > .25 ? Math.atan2(dx, dz) : sat ? q.h : o.h, 8); d.mode = 'stand'; d.t = 0; continue; }
    d.moving = 0; if (!sat) { turn(o.h, 6); d.mode = 'stand'; continue; } turn(q.h, 5); const was = d.t; d.t += dt; const u = d.t % 46, water = (this.s.dogbowl ?? 100) > 0; // sits, drinks, lies down
    if (u > 5 && u < 12 && (water || d.drink)) { if (!d.drink) { d.drink = 1; d.wet = 1; this.s.dogbowl = Math.max(0, (this.s.dogbowl ?? 100) - SIP); } d.mode = 'eat'; } else { d.drink = 0; d.mode = u < 18 ? 'sit' : 'lie'; } if (!water && !d.wet && was < 20 && d.t >= 20) { d.sad = 1; this.say(d.name + ' looks at an empty bowl on the patio.'); }
  }
};
const step = P.step; P.step = function (dt, inp) {
  step.call(this, dt, inp); this.pupStep(dt); const S = this.s; if (S.bowlDay !== S.day) { S.bowlDay = S.day; S.dogbowl = 100; } else if (S.dogbowl < 25 && this.runs) S.dogbowl = 100; // your staff see to it
};

/* ---------- what you can do there ---------- */
const dinerThings = P.dinerThings; P.dinerThings = function (put, box, plate) {
  dinerThings.call(this, put, box, plate); if (!this.onPatio) return; const S = this.s, w = this.west, n = Math.round(S.dogbowl ?? 100);
  put('patio', w + SIGN.x, SIGN.z, 1.1, this.cold ? 'Too cold to sit outside. The patio opens again in spring' : this.patioOn ? 'Close the patio' : 'Open the patio', this.cold ? null : () => { S.patio = !this.patioOn; this.fx('sign', w + SIGN.x, SIGN.z); this.say(S.patio ? 'The patio is open. Dogs are welcome.' : 'The patio is closed. Guests out there can finish.'); this.save(); }, null, { r: 2 });
  if (!box && !plate) put('bowls', w + BOWLS.x, BOWLS.z, .5, n > 95 ? 'The dog bowls are full of fresh water' : 'Fill the dog bowls (' + n + '% left)', n > 95 ? null : () => { this.bowlsFill(); this.say('Fresh water for the dogs.'); this.save(); }, null, { r: 2.2 });
  for (const d of this.pups) if (hyp(d.x - this.p.x, d.z - this.p.z) < 3) put('pup' + d.i, d.x, d.z, .45, 'Pet ' + d.name + ' the ' + (A[d.breed] || d.breed), () => this.petPup(d), null, { r: 2 });
  if (this.has('host') && !S.theirs && this.canDine()) for (const i of this.mySpots()) if (SEATS[i].out) put('sit' + i, SEATS[i].x, SEATS[i].z, .7, 'Sit down as a guest', () => this.takeSeat(i), null, { r: 1.7 }); // out here you pick your own table
};
P.petPup = function (d) { d.pet = 2.6; this.fx('woof', d.x, d.z, { small: small(d) }); if (!d.loved) { d.loved = 1; this.say(d.name + ' likes you.'); } };

/* ---------- a new game, and saving ---------- */
const load = G.load; G.load = t => { const n = load(t); if (!n) return n; let o; try { o = JSON.parse(t); } catch (e) { return n; } n.patio = o.patio !== false; n.dogbowl = typeof o.dogbowl === 'number' && Number.isFinite(o.dogbowl) ? clamp(o.dogbowl, 0, 100) : 100; n.bowlDay = Number.isFinite(o.bowlDay) ? o.bowlDay : 0; return n; };
G.PATIO = { ...YARD, DOOR, SETS, SIGN, BOWLS, UP, FIRST };
})(typeof window === 'undefined' ? global : window);
