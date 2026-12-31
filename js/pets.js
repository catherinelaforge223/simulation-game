/* Pets: the animal shelter across the street from the diner, the dogs and cats you can adopt, what they need, and the pet supplies in the supermarket. The rules only, so it also runs in Node. How it all looks is in petlooks.js (the animals) and shelter.js (the rest).
   s.pets = { own: [{ id, name, food, water, fun, bond, brush }], sup: { dogfood: meals, ... }, stuff: ['bowls', ...], box: how clean the litter box is, out: who is with you }. Food, water and fun go from 0 to 100. A pet never gets ill or runs away: a sad one is just sad, and a happy one makes your home nicer. */
(function (root) {
'use strict';
const G = root.G, { ITEMS, SOLID, SHOP, HOMES, HOMEZ, HOME_DOOR, STORY, clamp, wrap, inside } = G, P = G.Sim.prototype, hyp = Math.hypot, rnd = Math.random, abs = Math.abs;

/* ---------- who lives in the shelter ---------- */
const PETS = [
  { id: 'pirate', name: 'Pirate', kind: 'dog', sex: 'he', breed: 'bulldog mix', fee: 60, text: 'One blue eye, one brown eye, and always smiling. Loves tunnels, and loves people even more.' },
  { id: 'bear', name: 'Bear', kind: 'dog', sex: 'he', breed: 'big shepherd mix', fee: 60, text: 'A gentle giant with a brindle mask. Sits next to you in the kitchen and waits, very politely, for a snack.' },
  { id: 'rosie', name: 'Rosie', kind: 'dog', sex: 'she', breed: 'beagle', fee: 50, text: 'Follows her nose wherever it goes. Usually to the food.' },
  { id: 'scout', name: 'Scout', kind: 'dog', sex: 'she', breed: 'shepherd', fee: 55, text: 'Clever and watchful. Brings back every ball you throw.' },
  { id: 'truffle', name: 'Truffle', kind: 'dog', sex: 'he', breed: 'poodle mix', fee: 55, text: 'All curls. Thinks he is a lap dog, whatever his size.' },
  { id: 'pip', name: 'Pip', kind: 'dog', sex: 'she', breed: 'terrier', fee: 45, small: 1, text: 'Small dog, big opinions. Never sits still for long.' },
  { id: 'pumpkin', name: 'Pumpkin', kind: 'cat', sex: 'he', breed: 'orange tabby', fee: 40, text: 'Purrs like a small tractor. Has never said no to dinner.' },
  { id: 'mittens', name: 'Mittens', kind: 'cat', sex: 'she', breed: 'black and white cat', fee: 40, text: 'Four white socks and very good manners.' },
  { id: 'smokey', name: 'Smokey', kind: 'cat', sex: 'he', breed: 'gray cat', fee: 40, text: 'Quiet. Sits in the window and judges the traffic.' },
  { id: 'clementine', name: 'Clementine', kind: 'cat', sex: 'she', breed: 'calico', fee: 45, text: 'Every color at once. Chases anything on a string.' },
  { id: 'juniper', name: 'Juniper', kind: 'cat', sex: 'she', breed: 'Siamese', fee: 45, text: 'Talks all day long, and expects an answer.' },
  { id: 'midnight', name: 'Midnight', kind: 'cat', sex: 'he', breed: 'black cat', fee: 35, text: 'Brings good luck, whatever people say. The shelter staff\'s favorite.' }];
const PET = Object.fromEntries(PETS.map(p => [p.id, p])), ROOM = [2, 3, 4, 6]; // how many pets fit in each home

/* ---------- pet supplies. They are bought like groceries, but they go home with you ---------- */
const SUP = { // n = how often you can use it (once, if it stays), for = dog or cat, toy = to throw
  dogfood: { name: 'Dog food', price: 12, n: 10, col: '#b5532f', for: 'dog', text: '10 meals' }, catfood: { name: 'Cat food', price: 10, n: 10, col: '#3f7a8a', for: 'cat', text: '10 meals' }, treats: { name: 'Treats', price: 5, n: 12, col: '#d99a2c', text: '12 treats' }, bowls: { name: 'Food and water bowls', price: 9, col: '#4a7fb0', text: 'to eat and drink from' },
  leash: { name: 'Leash', price: 8, col: '#c8372f', for: 'dog', text: 'so your dog can come along' }, brush: { name: 'Brush', price: 7, col: '#8a5aa0', text: 'for a shiny coat' }, litter: { name: 'Litter box', price: 16, col: '#7d8f9c', for: 'cat', text: 'with litter' },
  dogbed: { name: 'Dog bed', price: 28, col: '#7a4a6a', for: 'dog', text: 'soft and round' }, catbed: { name: 'Cat basket', price: 22, col: '#b98a4e', for: 'cat', text: 'with a cushion' }, scratch: { name: 'Scratching post', price: 24, col: '#b0905f', for: 'cat', text: 'better than your sofa' },
  ball: { name: 'Bouncy ball', price: 4, col: '#e0483a', toy: 1, text: 'a toy to throw' }, rope: { name: 'Rope toy', price: 5, col: '#3f8a6a', for: 'dog', toy: 1, text: 'a toy to throw' }, mouse: { name: 'Toy mouse', price: 4, col: '#8d8a94', for: 'cat', toy: 1, text: 'a toy to chase' }, yarn: { name: 'Ball of yarn', price: 3, col: '#c0579a', for: 'cat', toy: 1, text: 'a toy to chase' } };
for (const k in SUP) Object.defineProperty(ITEMS, k, { value: { ...SUP[k], n: SUP[k].n || 1, pet: 1 }, enumerable: false }); // so carts, tills, bags and the trunk know them, but the kitchen does not
const LOOK = Object.keys(SUP), PETSHELF = LOOK.map((id, i) => ({ id, x: [73.3, 80.8][i / 7 | 0] + .43 + (i % 7) * .84, z: 24.62 })), usesUp = id => SUP[id].n > 1; for (const x of [73.3, 80.8]) SOLID.push({ kind: 'bay', x0: x, x1: x + 5.9, z0: 24.3, z1: 24.98, h: 1.9 });

/* ---------- the shelter: the shop across the street from the diner is one now ---------- */
const PAWS = { x0: -92.5, x1: -67.5, z0: 12 + G.BACK, z1: 23 + G.BACK, h: 4.4, door: { x: -80, z: 12 + G.BACK }, desk: { x: -72.6, z: 15.6 + G.BACK }, gate: 19.7 + G.BACK }, PENW = (PAWS.x1 - PAWS.x0 - .6) / 12, PENS = PETS.map((p, i) => ({ id: p.id, x: PAWS.x0 + .3 + (i + .5) * PENW, z0: PAWS.gate + .15, z1: PAWS.z1 - .3 }));
{ const B = PAWS, w = .3, put = (x0, z0, x1, z1, h) => SOLID.push({ kind: 'paws', x0, z0, x1, z1, h }), old = SOLID.find(s => s.kind === 'house' && s.x0 === B.x0 && s.z0 === 12 && s.x1 === B.x1); Object.assign(old, { kind: 'paws', shop: 0, z0: B.gate, z1: B.z1, h: B.h }); // the pens and the wall behind them
  put(B.x0, B.z0, B.x0 + w, B.gate, B.h); put(B.x1 - w, B.z0, B.x1, B.gate, B.h); put(B.x0, B.z0, -81.1, B.z0 + w, 1); put(-78.9, B.z0, B.x1, B.z0 + w, 1); put(B.desk.x - 1.5, B.desk.z - .35, B.desk.x + 1.5, B.desk.z + .35, 1.1); put(-91.9, B.z0 + 1.4, -91.1, B.z0 + 4.2, .9); put(-86.6, B.z0 + 2.6, -84.4, B.z0 + 4.6, .5);
  let n = 0; for (const s of SOLID) if (s.kind === 'prop' && s.k === 'cafe' && s.x0 > B.x0 - 1 && s.x1 < B.x1 + 1 && s.z0 > 9 && s.z1 < B.z0) { const x = (s.x0 + s.x1) / 2; if (abs(x - B.door.x) < 3) { s.x0 = s.x1 = x; s.z1 = s.z0 = B.z0; s.k = 'none'; continue; } const k = n++ % 2 ? 'bench' : 'planter', W = k === 'bench' ? 1.8 : 1.7; Object.assign(s, { k, r: 2, x0: x - W / 2, x1: x + W / 2, z0: B.z0 - .85, z1: B.z0 - .25, h: .8 }); } }
G.WAYS.push({ id: 'paws', x: PAWS.door.x, z: PAWS.z0 + .15, ax: 'z', r: 2, w: 1.15 });

const where = Object.getOwnPropertyDescriptor(P, 'where').get; Object.defineProperty(P, 'where', { get() { const w = where.call(this); return w === 'town' && inside(PAWS, this.p) ? 'shelter' : w; } });

/* ---------- saving ---------- */
const fresh = () => ({ own: [], sup: {}, stuff: [], box: 100, out: '', told: false });
G.petLoad = o => {
  const n = fresh(), num = (v, d, a, b) => typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : d; if (!o || typeof o !== 'object') return n;
  if (Array.isArray(o.own)) for (const q of o.own) if (q && Object.prototype.hasOwnProperty.call(PET, q.id) && !n.own.some(e => e.id === q.id)) n.own.push({ id: q.id, name: nice(q.name) || PET[q.id].name, food: num(q.food, 60, 0, 100), water: num(q.water, 60, 0, 100), fun: num(q.fun, 60, 0, 100), bond: num(q.bond, 10, 0, 100), brush: num(q.brush, 0, 0, 1e5) });
  if (o.sup && typeof o.sup === 'object') for (const k in SUP) if (usesUp(k)) { const v = num(o.sup[k], 0, 0, 999) | 0; if (v) n.sup[k] = v; }
  if (Array.isArray(o.stuff)) n.stuff = LOOK.filter(k => !usesUp(k) && o.stuff.includes(k)); n.box = num(o.box, 100, 0, 100); n.told = o.told === true; if (n.own.some(q => q.id === o.out) && PET[o.out].kind === 'dog') n.out = o.out; return n;
};
const nice = t => String(t || '').replace(/[<>&"]/g, '').trim().slice(0, 14);

/* ---------- how a pet is doing ---------- */
P.pet = function (id) { return this.s.pets.own.find(q => q.id === id); };
P.gotten = function (id) { const S = this.s; return S.pets.stuff.includes(id) || S.trunk.includes(id) || S.paid.includes(id) || this.p.hands.some(h => h.item === id); }; // yours, or on its way home
P.petNice = function (q) { const T = this.s.pets.stuff, dog = PET[q.id].kind === 'dog', has = k => T.includes(k); return [has(dog ? 'dogbed' : 'catbed'), dog ? has('leash') : has('litter') && this.s.pets.box > 20, dog || has('scratch'), has('brush'), LOOK.some(k => SUP[k].toy && (SUP[k].for || PET[q.id].kind) === PET[q.id].kind && has(k))].filter(Boolean).length / 5; };
P.petMood = function (q) { return Math.round((q.food * .35 + q.water * .25 + q.fun * .4) * .8 + this.petNice(q) * 20); };
P.petSays = function (q) { const c = PET[q.id].kind === 'cat'; return q.food < 25 ? 'hungry' : q.water < 25 ? 'thirsty' : q.fun < 25 ? 'bored' : c && this.s.pets.stuff.includes('litter') && this.s.pets.box < 20 ? 'waiting for a clean litter box' : (m => m > 80 ? 'very happy' : m > 55 ? 'happy' : 'all right')(this.petMood(q)); };
const comfort = Object.getOwnPropertyDescriptor(P, 'comfort').get; Object.defineProperty(P, 'comfort', { get() { return comfort.call(this) + this.petCosy(); } });
P.petCosy = function () { return Math.round(this.s.pets.own.reduce((a, q) => a + this.petMood(q) * .08, 0)); }; // a happy pet is worth 8 comfort

/* ---------- adopting ---------- */
P.noAdopt = function (id) { const S = this.s, F = S.pets; return this.pet(id) ? 'Yours' : F.own.length >= ROOM[S.home] ? 'Your ' + HOMES[S.home].name.toLowerCase() + ' has room for ' + ROOM[S.home] + ' pets' : F.out ? this.pet(F.out).name + ' is with you now. Go home first, so everybody can settle in' : this.p.hands.length || S.wagon ? 'Your hands are full' : S.cash < PET[id].fee ? 'You need $' + (PET[id].fee - S.cash) + ' more' : null; };
P.adopt = function (id, name) {
  const no = this.noAdopt(id); if (no) return no; const S = this.s, D = PET[id], q = { id, name: nice(name) || D.name, food: 70, water: 70, fun: 60, bond: 10, brush: 0 }; S.cash -= D.fee; S.log.other += D.fee; S.pets.own.push(q); S.pets.out = id; this.mate = null; const e = this.pen(id); if (D.kind === 'dog') this.mateAt(e.x, PAWS.gate - .7);
  this.fx('cash', this.p.x, this.p.z, { n: -D.fee }); this.talk(id); this.say(q.name + ' is part of the family now! ' + (D.kind === 'dog' ? 'The shelter lends you a leash. Take ' + q.name + ' home, on foot or in your car.' : 'You have ' + q.name + ' in a carrier. Take ' + (D.sex === 'he' ? 'him' : 'her') + ' home, on foot or in your car.')); this.save(); return null;
};
P.rename = function (id, t) { const q = this.pet(id); if (q && nice(t)) { q.name = nice(t); this.save(); } };
P.talk = function (id, v) { const D = PET[id], q = this.petSpot(id) || this.p; this.fx(D.kind === 'dog' ? 'woof' : 'meow', q.x, q.z, { small: D.small, v: v || .6, tone: LOOK.length + PETS.indexOf(D) }); };
P.pen = function (id) { return (this.kept || (this.kept = PENS.map(e => ({ ...e, h: Math.PI, go: 0, z: e.z0 + .8, y: 0, pet: 0, rest: rnd() * 4, to: null, mode: 'sit' })))).find(e => e.id === id); };
P.petSpot = function (id) { const F = this.s.pets; return !this.pet(id) ? this.pen(id) : F.out === id && this.where !== 'home' ? this.mate : this.where === 'home' ? this.pals().find(r => r.id === id) : null; };

/* ---------- in the shelter: they walk about their pens, and come to the gate when you do ---------- */
P.penStep = function (dt) {
  const p = this.p; if (p.z > 200 || hyp(p.x - PAWS.door.x, p.z - PAWS.z0 - 5) > 26) return; for (const e of PENS) { const r = this.pen(e.id); if (this.penEmpty(e.id)) continue; r.pet = Math.max(0, r.pet - dt); r.go = 0; const near = !p.in && this.where === 'shelter' && abs(p.x - e.x) < 1.7 && p.z > PAWS.gate - 2.6, face = a => { r.h = wrap(r.h + wrap(a - r.h) * Math.min(1, dt * 7)); };
    if (near && !r.near) { r.near = true; if (rnd() < .5) this.talk(e.id, .3); } else if (!near) r.near = false; if (near) r.to = [clamp(p.x, e.x - .5, e.x + .5), e.z0 + .55]; else if (!r.to && (r.rest -= dt) < 0) { r.rest = 2 + rnd() * 7; r.mode = rnd() < .45 ? 'lie' : rnd() < .6 ? 'sit' : 'stand'; if (r.mode !== 'lie') r.to = [e.x + (rnd() - .5) * 1, e.z0 + .55 + rnd() * 1]; }
    if (!r.to) { if (r.pet) r.mode = 'sit'; continue; } const dx = r.to[0] - r.x, dz = r.to[1] - r.z, l = hyp(dx, dz); if (l < .06) { r.to = null; if (near) { r.mode = PET[e.id].kind === 'dog' && !r.pet ? 'stand' : 'sit'; face(Math.atan2(p.x - r.x, p.z - r.z)); r.to = null; } continue; } const v = near ? 1.6 : .7, m = Math.min(l, v * dt); r.x += dx / l * m; r.z += dz / l * m; r.go = v; r.mode = 'walk'; face(Math.atan2(dx, dz)); }
};

/* ---------- who comes along: a dog on the leash, or a cat in its carrier ---------- */
P.mateAt = function (x, z) { this.mate = { id: this.s.pets.out, x, z, h: this.p.yaw, go: 0, pet: 0, trail: [], ride: false, mode: 'stand' }; };
P.mateStep = function (dt) {
  const F = this.s.pets, q = F.out && this.pet(F.out), p = this.p, w = this.where; if (!q || this.homely) { this.mate = null; return; } if (PET[q.id].kind === 'cat') { this.mate = null; return; } const back = m => { const x = p.x - Math.sin(p.yaw) * m, z = p.z - Math.cos(p.yaw) * m, L = this.solids(); return L.some(s => this.has(s.up) && x > s.x0 - .15 && x < s.x1 + .15 && z > s.z0 - .15 && z < s.z1 + .15) ? [p.x, p.z] : [x, z]; }; if (!this.mate || this.mate.id !== q.id) this.mateAt(...back(.9));
  const d = this.mate, turn = (h, k) => { d.h = wrap(d.h + wrap(h - d.h) * Math.min(1, dt * k)); }; d.go = 0; d.pet = Math.max(0, d.pet - dt); if (p.in) { Object.assign(d, { ride: true, x: this.car.x, z: this.car.z, h: this.car.h, trail: [] }); return; } if (d.ride) { d.ride = false; [d.x, d.z] = back(.9); d.trail = []; }
  const near = hyp(p.x - d.x, p.z - d.z), T = d.trail; if (w === 'diner' || w === 'shop') { T.length = 0; d.mode = 'sit'; if (!d.told) { d.told = true; this.say(q.name + ' waits outside for you.'); } return; } d.told = false; if (near > 9) { [d.x, d.z] = back(1.1); T.length = 0; return; } q.fun = Math.min(100, q.fun + p.moving * dt * .14); q.bond = Math.min(100, q.bond + p.moving * dt * .01);
  const e = T[T.length - 1]; if (!e || hyp(e.x - p.x, e.z - p.z) > .3) T.push({ x: p.x, z: p.z }); if (near < 1.25) { if (!p.moving) turn(Math.atan2(p.x - d.x, p.z - d.z), 5); while (T.length > 2) T.shift(); d.mode = d.pet > 0 ? 'sit' : 'stand'; return; } if (d.pet > 0) return;
  let m = Math.min(near - 1.15, Math.min(6.4, 1.2 + near * 1.5) * dt); d.go = m / Math.max(dt, 1e-3); d.mode = 'walk'; while (T.length && m > 0) { const c = T[0], x = c.x - d.x, z = c.z - d.z, l = hyp(x, z); if (l > .02) turn(Math.atan2(x, z), 9); if (l <= m) { d.x = c.x; d.z = c.z; m -= l; T.shift(); } else { d.x += x / l * m; d.z += z / l * m; m = 0; } }
};
P.along = function (id) { const F = this.s.pets, q = this.pet(id); if (F.out === id) { F.out = ''; this.say(q.name + ' stays at home.'); } else if (PET[id].kind !== 'dog') return 'Cats would rather stay at home'; else if (!F.stuff.includes('leash')) return 'You need a leash. Greenleaf Market has them'; else { F.out = id; this.say(q.name + ' comes along when you go out.'); } this.save(); return null; };

/* ---------- at home ---------- */
const homeFurn = P.homeFurn; P.homeFurn = function () { // the pet things stand where nothing else does
  const L = homeFurn.call(this), F = this.s.pets, H = HOMES[this.s.home], w = H.w / 2, d = H.d / 2, Z = HOMEZ, big = this.s.home > 1, put = (k, x, z, sx, sz, o) => { if (F.stuff.includes(k)) L.push({ k, x, z, w: sx, d: sz, solid: 0, pet: 1, ...o }); };
  put('bowls', -w + 1.15, Z + d - .3, .7, .3); put('litter', -w + 1.98, Z + d - .34, .6, .45, { solid: 1 }); put('dogbed', w - 1.3, Z + d - .5, 1, .8); put('scratch', -w + .32, Z - (big ? .95 : .78), .5, .5, { solid: 1 }); put('catbed', -w + .36, Z - (big ? 1.7 : .12), .6, .6); return L;
};
P.homeFree = function (x, z, r = .16) { const H = HOMES[this.s.home]; return abs(x) < H.w / 2 - .22 && abs(z - HOMEZ) < H.d / 2 - .22 && !this.homeBlock().some(f => x > f.x - f.w / 2 - r && x < f.x + f.w / 2 + r && z > f.z - f.d / 2 - r && z < f.z + f.d / 2 + r); };
P.homeBlock = function () { const k = this.s.home + ':' + this.s.furn.join() + this.s.pets.stuff.join(); if (this.blockK !== k) { this.blockK = k; this.blockL = this.homeFurn().filter(f => f.solid && f.k !== 'litter').map(f => f.k === 'dining' ? { ...f, w: 1.9 } : f.k === 'desk' ? { ...f, d: f.d + 1.2, z: f.z + .5 } : f.k === 'sofa' ? { ...f, x: f.x + .35, w: f.w + 1 } : f); this.gridH = null; } return this.blockL; }; // chairs and the coffee table are in the way too
P.homeWay = function (a, b) { // round the furniture, on a grid of a quarter of a metre
  this.homeBlock(); const H = HOMES[this.s.home], nx = Math.floor(H.w * 4), nz = Math.floor(H.d * 4), X = i => -H.w / 2 + .125 + i * .25, Y = j => HOMEZ - H.d / 2 + .125 + j * .25, g = this.gridH || (this.gridH = Array.from({ length: nx * nz }, (_, n) => this.homeFree(X(n % nx), Y(n / nx | 0)))), near = p => { let k = -1, m = 1e9; g.forEach((o, n) => { if (!o) return; const l = hyp(X(n % nx) - p.x, Y(n / nx | 0) - p.z); if (l < m) { m = l; k = n; } }); return k; }, s = near(a), t = near(b), from = new Int32Array(nx * nz).fill(-2), Q = [s]; if (s < 0 || t < 0) return null; from[s] = -1;
  for (let h = 0; h < Q.length && from[t] === -2; h++) { const c = Q[h], i = c % nx, j = c / nx | 0; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = i + u, z = j + v, n = z * nx + x; if (x < 0 || z < 0 || x >= nx || z >= nz || !g[n] || from[n] !== -2 || u && v && (!g[j * nx + x] || !g[z * nx + i])) continue; from[n] = c; Q.push(n); } } if (from[t] === -2) return null;
  const R = []; for (let c = t; c >= 0 && c !== s; c = from[c]) R.unshift({ x: X(c % nx), z: Y(c / nx | 0) }); const e = { x: X(t % nx), z: Y(t / nx | 0) }; if (hyp(b.x - e.x, b.z - e.z) < .7) R.push({ x: b.x, z: b.z }); return R;
};
P.somewhere = function () { const H = HOMES[this.s.home]; for (let k = 0; k < 60; k++) { const x = (rnd() - .5) * (H.w - .7), z = HOMEZ + (rnd() - .5) * (H.d - .7); if (this.homeFree(x, z, k < 40 ? .36 : .22)) return { x, z }; } return { x: 0, z: HOMEZ }; };
P.pals = function () { // the pets that are at home, where they are now
  const O = this.s.pets.own, L = this.palL || (this.palL = []); for (const q of O) if (!L.some(r => r.id === q.id)) L.push({ id: q.id, ...this.somewhere(), h: rnd() * 6 - 3, go: 0, y: 0, pet: 0, mode: 'sit', t: 1 + rnd() * 4, path: [] }); if (L.length !== O.length) this.palL = L.filter(r => O.some(q => q.id === r.id)); return this.palL;
};
P.palGo = function (r, b, next, v) { const L = this.homeWay(r, b); if (!L) { r.mode = 'sit'; r.t = 2; return false; } r.path = L; r.next = next || 'sit'; r.v = v || (PET[r.id].kind === 'cat' ? .75 : .95); r.mode = 'walk'; r.t = 0; return true; };
P.bedOf = function (id) { const k = PET[id].kind + 'bed'; return this.homeFurn().find(f => f.k === k); };
P.palStep = function (dt) {
  const p = this.p, S = this.s, F = S.pets, late = S.min >= 1290 || S.min < 380, T = this.toy;
  if (T) { T.t += dt; if (T.by && T.held) { T.x = T.by.x + Math.sin(T.by.h) * .34; T.z = T.by.z + Math.cos(T.by.h) * .34; T.y = PET[T.by.id].kind === 'cat' ? .17 : .36; } else if (T.t < T.T) { const u = T.t / T.T; T.x = T.x0 + (T.x1 - T.x0) * u; T.z = T.z0 + (T.z1 - T.z0) * u; T.y = Math.max(.06, u < .62 ? 1.2 * (1 - (u / .62) ** 2) + .3 * Math.sin(u / .62 * 3.14) : .32 * Math.sin((u - .62) / .38 * 3.14)); if (T.b < 1 && u > .62) { T.b = 1; this.fx(SUP[T.k].for === 'cat' ? 'step' : 'boing', T.x, T.z); } } else T.y = .06; }
  this.pals().forEach((r, i) => {
    const q = this.pet(r.id), cat = PET[r.id].kind === 'cat', near = hyp(p.x - r.x, p.z - r.z), face = (a, k = 7) => { r.h = wrap(r.h + wrap(a - r.h) * Math.min(1, dt * k)); }, me = () => face(Math.atan2(p.x - r.x, p.z - r.z)); r.pet = Math.max(0, r.pet - dt); r.go = 0; r.t -= dt;
    if (r.path.length) { let m = r.v * dt; r.go = r.v; if (r.next === 'eat' && !T) {} while (r.path.length && m > 0) { const c = r.path[0], x = c.x - r.x, z = c.z - r.z, l = hyp(x, z); if (l > .02) face(Math.atan2(x, z), 10); if (l <= m) { r.x = c.x; r.z = c.z; m -= l; r.path.shift(); } else { r.x += x / l * m; r.z += z / l * m; m = 0; } } if (r.path.length) return; r.go = 0; r.mode = r.next; r.t = { eat: 5, sleep: 25 + rnd() * 40, sit: 3 + rnd() * 5, lie: 8 + rnd() * 12, scratch: 4, box: 4, look: 3 + rnd() * 3 }[r.mode] || 2; }
    if (T && T.by === r) { if (r.mode === 'grab') { T.held = true; r.mode = 'stand'; const a = this.homeWay(r, { x: p.x + Math.sin(p.yaw) * .9, z: p.z + Math.cos(p.yaw) * .9 }); if (a) { r.path = a; r.next = 'give'; r.v = cat ? 1.7 : 2.4; } else r.mode = 'give'; } else if (r.mode === 'give') { T.held = false; T.by = null; T.x = r.x + Math.sin(r.h) * .4; T.z = r.z + Math.cos(r.h) * .4; if (!this.homeFree(T.x, T.z, .05)) { T.x = r.x; T.z = r.z; } T.y = .06; T.t = T.T = 0; r.mode = 'sit'; r.t = 6; q.fun = Math.min(100, q.fun + 20); q.bond = Math.min(100, q.bond + 2); this.talk(r.id, .35); } else if (T.t > .25 && !r.path.length) { if (!this.palGo(r, { x: T.x1, z: T.z1 }, 'grab', cat ? 2.8 : 3.4)) { T.by = null; r.mode = 'sit'; } } return; }
    if (r.pet > 0) { if (r.mode !== 'sleep') { r.mode = 'sit'; me(); } return; } if (r.mode === 'eat') { const B = this.homeFurn().find(f => f.k === 'bowls'); if (B) face(Math.atan2(B.x - r.x, B.z - r.z)); if (r.t > 0) return; } if (r.mode === 'sit' && near < 3 || r.mode === 'look') me(); if (r.t > 0) return;
    const bed = this.bedOf(r.id), at = b => ({ x: b.x, z: b.z }), k = rnd(); if (late && bed && r.mode !== 'sleep') { const n = this.pals().slice(0, i).filter(o => PET[o.id].kind === PET[r.id].kind).length; if (!n) return void this.palGo(r, at(bed), 'sleep'); } if (late) { r.mode = 'sleep'; r.t = 40; return; }
    if ((q.food < 25 || q.water < 25) && k < .5) { const B = this.homeFurn().find(f => f.k === 'bowls'); if (k < .25 && B) this.palGo(r, { x: B.x, z: B.z - .55 }, 'look'); else this.palGo(r, { x: p.x + (rnd() - .5) * 1.4, z: p.z + (rnd() - .5) * 1.4 }, 'look'); this.talk(r.id, .3); return; }
    if (k < .16 && bed) return void this.palGo(r, at(bed), 'sleep'); if (k < .26 && cat && F.stuff.includes('scratch')) { const c = this.homeFurn().find(f => f.k === 'scratch'); return void this.palGo(r, { x: c.x + .45, z: c.z }, 'scratch'); } if (k < .45) return void this.palGo(r, { x: p.x + (rnd() - .5) * 2, z: p.z + (rnd() - .5) * 2 }, 'look'); if (k < .8) return void this.palGo(r, this.somewhere(), rnd() < .5 ? 'sit' : 'lie'); r.mode = rnd() < .5 ? 'lie' : 'sit'; r.t = 5 + rnd() * 9; });
};

/* ---------- looking after them ---------- */
P.petFeed = function () { // fills the food bowls: one meal for everybody who can eat something
  const F = this.s.pets, L = [], no = new Set(); if (!F.stuff.includes('bowls')) return 'You need bowls. Greenleaf Market has them'; for (const q of F.own) { if (q.food > 85) continue; const k = PET[q.id].kind + 'food'; if (!(F.sup[k] > 0)) { no.add(k); continue; } F.sup[k]--; q.food = 100; q.bond = Math.min(100, q.bond + 1); L.push(q); } if (L.length) { this.fx('kibble', this.p.x, this.p.z); this.bowlT = 60; this.toBowl(L); }
  if (no.size) return 'You are out of ' + [...no].map(k => SUP[k].name.toLowerCase()).join(' and ') + '. Greenleaf Market has it'; if (!L.length) return F.own.length > 1 ? 'Nobody is hungry' : F.own[0].name + ' is not hungry'; this.say(L.map(q => q.name).join(' and ') + (L.length > 1 ? ' have' : ' has') + ' dinner.'); this.save(); return null;
};
P.petWater = function () { const F = this.s.pets; if (!F.stuff.includes('bowls')) return 'You need bowls. Greenleaf Market has them'; const L = F.own.filter(q => q.water < 85); for (const q of F.own) q.water = 100; this.fx('pour', this.p.x, this.p.z); this.toBowl(L); this.save(); return null; };
P.toBowl = function (L) { if (!this.homely) return; const B = this.homeFurn().find(f => f.k === 'bowls'); L.forEach((q, i) => { const r = this.pals().find(r => r.id === q.id); if (r && !(this.toy && this.toy.by === r)) this.palGo(r, { x: B.x + (i % 3 - (Math.min(3, L.length) - 1) / 2) * .4, z: B.z - (PET[q.id].kind === 'cat' ? .34 : .46) - (i / 3 | 0) * .5 }, 'eat', 1.8); }); };
P.petTreat = function (id) { const F = this.s.pets, q = this.pet(id); if (!(F.sup.treats > 0)) return 'You are out of treats. Greenleaf Market has them'; F.sup.treats--; q.food = Math.min(100, q.food + 6); q.fun = Math.min(100, q.fun + 10); q.bond = Math.min(100, q.bond + 2); this.love(id, 2.5); return null; };
P.petBrush = function (id) { const q = this.pet(id); if (!this.s.pets.stuff.includes('brush')) return 'You need a brush. Greenleaf Market has them'; if (q.brush === this.s.day) return q.name + ' already shines. Once a day is enough'; q.brush = this.s.day; q.fun = Math.min(100, q.fun + 12); q.bond = Math.min(100, q.bond + 4); this.love(id, 3); this.save(); return null; };
P.love = function (id, t) { const r = this.petSpot(id); if (r) { r.pet = t || 2; r.path = r.path ? [] : undefined; } if (PET[id].kind === 'cat') this.fx('purr', this.p.x, this.p.z); else this.talk(id, .5); };
P.petStroke = function (id) { const q = this.pet(id), r = this.petSpot(id); if (q && !(r.pet > 0)) { q.fun = Math.min(100, q.fun + 2); q.bond = Math.min(100, q.bond + .5); } this.love(id); };
P.toss = function (k) { // throw a toy: one of them runs after it and brings it back
  const F = this.s.pets, p = this.p, who = this.pals().filter(r => (SUP[k].for || PET[r.id].kind) === PET[r.id].kind).sort((a, b) => this.pet(a.id).fun - this.pet(b.id).fun)[0]; if (!who) return 'Nobody here wants to play with that'; if (this.toy && this.toy.by) return 'Wait until the toy is back'; let b = null, best = -1e9; for (let i = 0; i < 40; i++) { const q = this.somewhere(), a = abs(wrap(Math.atan2(q.x - p.x, q.z - p.z) - p.yaw)), l = hyp(q.x - p.x, q.z - p.z), v = -a * 1.4 - abs(l - 3.2); if (v > best && this.homeWay(who, q)) { best = v; b = q; } } if (!b) return 'There is no room to throw';
  this.toy = { k, x: p.x, z: p.z, y: 1.2, x0: p.x + Math.sin(p.yaw) * .4, z0: p.z + Math.cos(p.yaw) * .4, x1: b.x, z1: b.z, t: 0, T: .55 + hyp(b.x - p.x, b.z - p.z) * .13, b: 0, by: who, held: false }; who.path = []; who.mode = 'stand'; who.pet = 0; this.fx('throw', p.x, p.z); return null;
};
P.toyAt = function (k) { if (this.toy && this.toy.k === k) return this.toy; const H = HOMES[this.s.home], i = LOOK.filter(k => SUP[k].toy).indexOf(k); return { x: H.w / 2 - .95 - i * .3, z: HOMEZ + H.d / 2 - 1.12 - (i % 2) * .16, y: .06 }; };
P.unpack = function (L) { // what you carried home
  const F = this.s.pets, W = []; for (const k of L) { if (usesUp(k)) F.sup[k] = Math.min(999, (F.sup[k] || 0) + SUP[k].n); else if (!F.stuff.includes(k)) F.stuff.push(k); if (!W.includes(k)) W.push(k); } if (!W.length) return; this.homeWalls(); this.unstick(); this.say('You unpack: ' + W.map(k => SUP[k].name.toLowerCase()).join(', ') + '.'); this.fx('load', this.p.x, this.p.z); this.ev.push({ k: 'pets' }); this.save();
};
P.noUp = function () { // why you cannot go up with what you carry
  const H = this.p.hands; if (!H.length) return ''; if (!H.every(h => h.k === 'box')) return 'Your hands are full.'; if (!H.some(h => ITEMS[h.item].pet)) return 'These groceries are for the diner.'; return H.some(h => !ITEMS[h.item].pet) ? 'Some of this is for the diner. Put that back in the trunk.' : '';
};
const goHome = P.goHome; P.goHome = function () { // straight home, without the elevator
  const no = this.noUp(); if (no) return this.say(no); const L = this.p.hands.splice(0).map(h => h.item); goHome.call(this); this.palL = null; this.toy = null; if (L.length) this.unpack(L); this.homePet();
};
P.homePet = function () { // who came along is home too
  const F = this.s.pets, q = F.out && this.pet(F.out); if (!q) return; const r = this.pals().find(r => r.id === q.id); Object.assign(r, { x: .5, z: HOMEZ + HOMES[this.s.home].d / 2 - 1.7, h: 0, mode: 'look', t: 2 });
  if (!F.stuff.includes('leash') || PET[q.id].kind === 'cat') { F.out = ''; const D = PET[q.id], miss = ['bowls', D.kind + 'food', D.kind + 'bed'].filter(k => !F.stuff.includes(k) && !F.sup[k]); this.say('Welcome home, ' + q.name + '!' + (miss.length ? ' Greenleaf Market has what ' + D.sex + ' needs: ' + miss.map(k => SUP[k].name.toLowerCase()).join(', ') + '. Look for the purple signs.' : '')); this.save(); }
};

/* ---------- time ---------- */
const step = P.step; P.step = function (dt, inp) {
  step.call(this, dt, inp); const F = this.s.pets; this.penStep(dt); if (!F.own.length) return; const m = dt / STORY; let cats = 0; for (const q of F.own) { q.food = Math.max(5, q.food - m * .045); q.water = Math.max(5, q.water - m * .055); q.fun = Math.max(5, q.fun - m * .045); if (PET[q.id].kind === 'cat') cats++; } if (cats && F.stuff.includes('litter')) F.box = Math.max(0, F.box - m * .035 * cats); if (this.bowlT > 0) this.bowlT -= dt;
  if (this.homely) this.palStep(dt); this.mateStep(dt); if ((this.askT = (this.askT || 0) - dt) < 0) { this.askT = 20; const T = this.toldPet || (this.toldPet = {}); for (const q of F.own) { const w = this.petSays(q), bad = /hungry|thirsty|bored/.test(w); if (bad && T[q.id] !== w) { T[q.id] = w; this.say(q.name + ' is ' + w + '.'); break; } if (!bad) T[q.id] = ''; } }
};
const sleep = P.sleep; P.sleep = function (out) { const d = this.s.day; sleep.call(this, out); const F = this.s.pets; if (this.s.day === d) return; for (const q of F.own) { q.food = Math.max(5, q.food - 18); q.water = Math.max(5, q.water - 20); q.fun = Math.max(5, q.fun - 8); } if (!F.told) { F.told = true; if (!F.own.length) this.say('Would you like some company? The animal shelter is across the street from your diner. It is purple on the map.'); } this.palL = null; this.toy = null; if (F.out && (PET[F.out].kind === 'cat' || !F.stuff.includes('leash'))) F.out = ''; this.save(); };
const larder = P.larder; P.larder = function () { const S = this.s, T = S.trunk; S.trunk = T.filter(k => !ITEMS[k].pet); const r = larder.call(this); S.trunk = T; return r; };
const boot = P.boot; P.boot = function () { // at home you take out the pet things, elsewhere the groceries
  const S = this.s, p = this.p; if (!this.lid || S.paid.length || S.wagon || p.hands.length || !S.trunk.length) return boot.call(this); const at = this.byHome(45), A = S.trunk.filter(k => !!ITEMS[k].pet === at), B = S.trunk.filter(k => !!ITEMS[k].pet !== at); if (!A.length || !B.length) return boot.call(this); S.trunk = A; boot.call(this); S.trunk.push(...B);
};
const shopping = P.shopping; P.shopping = function () { const L = shopping.call(this), S = this.s, F = S.pets, box = k => S.paid.includes(k) || S.trunk.includes(k), add = k => { if (!L.some(q => q.k === k)) L.push({ k, got: box(k), n: S.cart[k] || 0, low: usesUp(k) ? 1 : 0 }); }; for (const q of F.own) if (!((F.sup[PET[q.id].kind + 'food'] || 0) > 3)) add(PET[q.id].kind + 'food'); if (F.own.length && !F.stuff.includes('bowls')) add('bowls'); return L; };

P.petNews = function () { // what the note at the top says about them
  const F = this.s.pets, q = F.out && this.pet(F.out), w = this.where; if (q && !this.homely && (PET[q.id].kind === 'cat' || !F.stuff.includes('leash'))) return ['Take ' + q.name + ' home', 'Your home is blue on the map. ' + (PET[q.id].kind === 'cat' ? q.name + ' is in the carrier.' : q.name + ' follows you.') + ' You can go by car.']; if (!F.own.length) return null; const bad = F.own.filter(q => /^(hungry|thirsty|bored|waiting)/.test(this.petSays(q)));
  if (this.homely) return bad.length ? ['Your pets', bad.map(q => q.name + ' is ' + this.petSays(q) + '.').join(' ')] : null; const L = this.shopping().filter(e => ITEMS[e.k].pet && !e.got); return w !== 'shop' && L.length ? ['Shopping for ' + (F.own.length > 1 ? 'your pets' : F.own[0].name), 'Greenleaf Market has ' + L.map(e => SUP[e.k].name.toLowerCase()).join(' and ') + ', along the back wall. The pet things go to your home, not to the diner.'] : null;
};

/* ---------- everything you can point at ---------- */
const things = P.things; P.things = function () {
  const L = things.call(this), S = this.s, p = this.p, w = this.where, F = S.pets, put = (id, x, z, y, text, act, alt, o) => L.push({ id, x, z, y, text, act, alt, ...o }), tell = f => () => { const no = f(); if (no) this.say(no + '.'); }, open = id => () => this.ev.push({ k: 'open', menu: 'pet', id }); if (p.in) return L;
  if (w === 'shop') { const wag = G.WAGON[S.wagon], why = S.co || this.co; if (why) return L; for (const q of PETSHELF) { const I = ITEMS[q.id], n = S.cart[q.id] || 0, one = !usesUp(q.id), mine = one && this.gotten(q.id); put('shelf-' + q.id, q.x, q.z, 1, I.name + ', ' + I.text + ', $' + this.price(q.id) + (this.deal(q.id) ? ', on offer today' : '') + (mine ? '. You already have ' + (q.id === 'bowls' ? 'them' : 'one') : n ? '. In your ' + (wag || G.WAGON.basket).name + (one ? '' : ': ' + n) : ''), mine ? null : () => { if (!wag) return this.say('Take a basket or a cart first. They are by the door.'); if (one && n) return this.say('One is enough.'); if (this.cartSum().n + S.paid.length >= wag.cap) return this.say('The ' + wag.name + ' is full.'); S.cart[q.id] = n + 1; this.fx('pick', q.x, q.z); }, n ? () => { if (n > 1) S.cart[q.id] = n - 1; else delete S.cart[q.id]; this.fx('pick', q.x, q.z); } : null, { r: 2.2, altText: 'Put ' + (one ? 'it' : 'one') + ' back', item: q.id }); } return L; }
  if (w === 'shelter') { put('desk', PAWS.desk.x, PAWS.desk.z, 1.2, 'Ask who is looking for a home', () => this.ev.push({ k: 'open', menu: 'shelter' }), null, { r: 2.6 }); for (const D of PETS) if (!this.penEmpty(D.id)) { const e = this.pen(D.id); if (abs(p.x - e.x) < 2.6) put('pen-' + D.id, e.x, PAWS.gate, .9, 'Meet ' + D.name + ' the ' + D.breed, open(D.id), () => { e.pet = 2.5; this.love(D.id, 2.5); }, { r: 2.3, altText: 'Pet ' + D.name }); } }
  if (w === 'town' && hyp(p.x - PAWS.door.x, p.z - PAWS.z0) < 30 || w === 'shelter' || w === 'town') { const m = this.mate; if (m && !m.ride && hyp(p.x - m.x, p.z - m.z) < 2.2) put('mate', m.x, m.z, .5, 'Pet ' + this.pet(m.id).name, () => this.petStroke(m.id), open(m.id), { r: 1.7, altText: 'How is ' + this.pet(m.id).name + '?' }); }
  const box = p.hands.length && p.hands[0].k === 'box', pets = box && p.hands.some(h => ITEMS[h.item].pet); if (pets) for (const t of L) if (t.id === 'fridge' || t.id === 'pantry') { t.text = 'The pet things go to your home'; t.act = null; }
  for (const t of L) { if (t.id === 'trunk' && this.lid && !S.paid.length && !box && !S.wagon && !p.hands.length && S.trunk.length) { const n = S.trunk.filter(k => ITEMS[k].pet).length; if (n && (n === S.trunk.length || this.byHome(45))) t.text = 'Take the pet things out of the trunk (' + n + ')'; } }
  return w === 'home' ? this.petThings(L) : L;
};
P.petThings = function (L) { // your own animals and their things, wherever you live
  const S = this.s, p = this.p, F = S.pets, put = (id, x, z, y, text, act, alt, o) => L.push({ id, x, z, y, text, act, alt, ...o }), tell = f => () => { const no = f(); if (no) this.say(no + '.'); }, open = id => () => this.ev.push({ k: 'open', menu: 'pet', id }); if (!F.own.length && !F.stuff.length) return L;
  for (const r of this.pals()) { const q = this.pet(r.id); if (hyp(p.x - r.x, p.z - r.z) < 2.6) put('pet-' + r.id, r.x, r.z, .35, 'Pet ' + q.name + ' (' + this.petSays(q) + ')', () => this.petStroke(r.id), open(r.id), { r: 2.1, altText: 'Look after ' + q.name }); } const F1 = this.homeFurn(), by = k => F1.find(f => f.k === k);
  { const B = by('bowls'); if (B && F.own.length) { const T = ['dogfood', 'catfood'].filter(k => F.own.some(q => PET[q.id].kind === SUP[k].for)), low = F.own.some(q => q.water < 85); put('bowls', B.x, B.z, .1, 'Fill the food bowl (' + T.map(k => (F.sup[k] || 0) + ' × ' + SUP[k].name.toLowerCase()).join(', ') + ')', tell(() => this.petFeed()), tell(() => this.petWater()), { r: 2, altText: low ? 'Give fresh water' : 'The water is still fresh' }); } }
  { const B = by('litter'); if (B) put('litter', B.x, B.z, .2, F.box < 80 ? 'Clean the litter box' : 'The litter box is clean', F.box < 80 ? () => { F.box = 100; this.fx('kibble', B.x, B.z); this.save(); } : null, null, { r: 1.8 }); }
  for (const k of LOOK) if (SUP[k].toy && F.stuff.includes(k) && !(this.toy && this.toy.by)) { const a = this.toyAt(k); put('toy-' + k, a.x, a.z, .1, 'Throw the ' + SUP[k].name.toLowerCase(), tell(() => this.toss(k)), null, { r: 1.9 }); } return L;
};
Object.assign(G, { PETS, PET, PETROOM: ROOM, SUP, PETSHELF, PAWS, PENS, petFresh: fresh });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
