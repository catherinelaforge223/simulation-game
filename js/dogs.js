/* Lost dogs: once a day a dog gets out of its garden. Find it, put it on the lead and bring it home. The rules only, so it also runs in Node. How dogs look is in yards.js.
   A loose dog keeps to the pavement of one block (loop and q, see loopAt in sim.js). It runs off when you run at it or drive up to it, and once more for fun. Food in your hands brings it to you. */
(function (root) {
'use strict';
const G = root.G, { DOGS, LOTS, loopAt, wrap, DISH } = G, P = G.Sim.prototype, hyp = Math.hypot, rnd = Math.random, abs = Math.abs, SMALL = ['corgi', 'dachshund'];
const LIVES = [0, 2, 8, 3, 4, 5]; // which house with a garden each of the first six dogs lives in
const KIND = { golden: 'golden retriever', dalmatian: 'dalmatian', husky: 'husky', corgi: 'corgi', collie: 'collie', dachshund: 'dachshund' };
const PLACES = [['the park', 0, 35], ['your diner', -80, -14], ['the supermarket', 80, 46], ['the gas station', 171, 47.5], ['your apartment', -80, 56], ['the shops in the middle of town', 0, -18], ['the shops in the east', 80, -18], ['the houses in the north', 0, -60], ['the houses in the northwest', -85, -60], ['the houses in the northeast', 85, -60], ['the clothing store', 140, 40], ['the empty lots in the east', 165, -30], ['the empty lots in the east', 172, 35]];
const door = i => { const l = LOTS[LIVES[i]]; return { x: l.door, z: l.h.z0 }; }, place = (x, z) => PLACES.reduce((a, b) => hyp(b[1] - x, b[2] - z) < hyp(a[1] - x, a[2] - z) ? b : a)[0], at = (L, q) => { const [x, z, h] = loopAt(L, q, 0); return { x, z, h }; };
const food = h => h.k === 'plate' && DISH[h.dish] && !DISH[h.dish].drink;

P.lose = function (i, L, q) { // dog i gets out. Without a place it picks one some way from its home
  if (this.stray) return null; if (i === undefined) { do i = rnd() * LIVES.length | 0; while (i === this.lastDog); } const D = door(i), d = this.dogs[i];
  for (let k = 0; k < 60 && !L; k++) { const l = [rnd() * (G.VR.length - 1) | 0, rnd() * (G.HR.length - 1) | 0], u = rnd() * 280, a = at(l, u), m = hyp(a.x - D.x, a.z - D.z); if (m > 45 && m < 130 && hyp(a.x - this.p.x, a.z - this.p.z) > 25) { L = l; q = u; } } if (!L) return null;
  const a = at(L, q), s = this.stray = { i, d, L, q, base: q, to: q, mode: 'loose', ran: 0, wait: 1, bark: 3, day: this.s.day, seen: false, trail: [], home: D, near: place(a.x, a.z), off: [(rnd() - .5) * 22, (rnd() - .5) * 22] }; Object.assign(d, { x: a.x, z: a.z, h: a.h, pet: 0, to: null, go: 0, hide: false, ride: false });
  this.owner = { x: D.x + .9, z: D.z - 1.1, h: Math.PI, turn: Math.PI, walk: 0, path: [], hands: [], tone: 31.7 + i * 5.3 }; this.say(d.name + ' the ' + KIND[d.breed] + ' got out of the garden! Last seen near ' + s.near + '. It is pink on the map.'); this.fx('woof', d.x, d.z, { small: SMALL.includes(d.breed), v: .35 }); return s;
};
P.foundDog = function () { // on the lead
  const s = this.stray, d = s.d, k = this.p.hands.findIndex(food); if (k < 0 && !s.ran) { this.bolt(); this.say(d.name + ' thinks this is a game! Try again.'); return; }
  if (k >= 0) { const h = this.p.hands.splice(k, 1)[0]; this.say(d.name + ' gets the ' + DISH[h.dish].name.toLowerCase() + ', and you get ' + d.name + '. Bring it home: the pink house on the map.'); } else this.say('You have ' + d.name + ' on the lead. Bring it home: the pink house on the map. It can ride in your car.');
  s.mode = 'lead'; s.trail = []; d.pet = 1.5; this.fx('woof', d.x, d.z, { small: SMALL.includes(d.breed) });
};
P.bolt = function () { const s = this.stray, p = this.p, far = u => { const a = at(s.L, u); return hyp(a.x - p.x, a.z - p.z); }, m = 20 + rnd() * 8; s.ran++; s.to = s.base = s.q + (far(s.q + m) > far(s.q - m) ? m : -m); s.fast = true; s.d.pet = 0; this.fx('woof', s.d.x, s.d.z, { small: SMALL.includes(s.d.breed) }); };
P.bringHome = function () {
  const s = this.stray, d = s.d, S = this.s, n = 40 + 10 * Math.min(8, S.dogs); S.dogs++; S.dogDay = S.day; S.cash += n; S.log.tips += n; S.log.stars.push(5); S.star = Math.min(5, S.star + (5 - S.star) * .03); this.fx('cash', s.home.x, s.home.z, { n, stars: 5 }); this.fx('woof', d.x, d.z, { small: SMALL.includes(d.breed) });
  this.say(d.name + ' is home! You get $' + n + ', and they tell everybody how nice your diner is.'); this.dogEnd(true); this.save();
};
P.dogEnd = function (paid) { const d = this.stray.d, b = d.box; Object.assign(d, { hide: true, ride: false, go: 0, to: null, pet: 0 }); d.x = (b[0] + b[2]) / 2; d.z = (b[1] + b[3]) / 2; for (let k = 0; k < 40 && G.dogBlocked(d.x, d.z); k++) { d.x = b[0] + rnd() * (b[2] - b[0]); d.z = b[1] + rnd() * (b[3] - b[1]); } this.inside = { d, t: 20 }; this.lastDog = this.stray.i; this.stray = null; this.ownerT = paid ? 12 : 0; this.nextDog = null; };

const dog = P.dog; P.dog = function (d, dt) { if (!this.stray || this.stray.d !== d) return d.hide ? undefined : dog.call(this, d, dt); this.strayMove(dt); };
P.strayMove = function (dt) {
  const s = this.stray, d = s.d, p = this.p, out = this.where === 'town', near = hyp(p.x - d.x, p.z - d.z), turn = (h, k) => { d.h += wrap(h - d.h) * Math.min(1, dt * k); }; d.go = 0; d.pet = Math.max(0, d.pet - dt);
  if (s.mode === 'loose') {
    if (near < 24) s.seen = true; d.happy = near < 6; if ((s.bark -= dt) < 0) { s.bark = 5 + rnd() * 4; if (near < 50) this.fx('woof', d.x, d.z, { small: SMALL.includes(d.breed), v: 1 - near / 55 }); }
    const smell = !p.in && near < 16 && p.hands.some(food); if (smell && !s.fast) { let m = 1e9; for (let u = -16; u <= 16; u += .5) { const a = at(s.L, s.q + u), l = hyp(a.x - p.x, a.z - p.z); if (l < m) { m = l; s.to = s.q + u; } } if (abs(s.to - s.q) < .8 || near < 1.4) s.to = s.q; s.base = s.to; }
    else if (!s.fast && (p.in ? near < 6 && abs(this.car.v) > 2 : near < 7 && p.moving > 4.5)) this.bolt(); else if (!s.fast && near < 6) s.to = s.q; // it stands still and looks at you
    else if (abs(s.to - s.q) < .1) { s.fast = false; if ((s.wait -= dt) < 0) { s.wait = 1 + rnd() * 4; s.to = s.base + (rnd() - .5) * 9; } }
    const l = s.to - s.q; if (abs(l) < .1) { s.fast = false; if (near < 9) turn(Math.atan2(p.x - d.x, p.z - d.z), 7); return; } const v = s.fast ? 7.2 : smell ? 3 : 1.4; s.q += Math.sign(l) * Math.min(abs(l), v * dt); const a = at(s.L, s.q), k = Math.min(1, dt * 14); turn(a.h + (l < 0 ? Math.PI : 0), 9); d.x += (a.x - d.x) * k; d.z += (a.z - d.z) * k; d.go = v; return;
  }
  d.happy = true; if (p.in) { d.ride = true; d.x = this.car.x; d.z = this.car.z; d.h = this.car.h; s.trail = []; return; } if (d.ride) { d.ride = false; d.x = p.x - Math.sin(p.yaw) * .9; d.z = p.z - Math.cos(p.yaw) * .9; s.trail = []; }
  if (!out) { s.trail = []; if (!s.told && this.where !== 'home') { s.told = true; this.say(d.name + ' waits outside.'); } return; } s.told = false; if (near > 9) { d.x = p.x - Math.sin(p.yaw) * 1.1; d.z = p.z - Math.cos(p.yaw) * 1.1; s.trail = []; return; }
  const T = s.trail, e = T[T.length - 1]; if (!e || hyp(e.x - p.x, e.z - p.z) > .3) T.push({ x: p.x, z: p.z }); if (near < 1.3) { if (!p.moving) turn(Math.atan2(p.x - d.x, p.z - d.z), 5); while (T.length > 2) T.shift(); return; } if (d.pet > 0) return; // it walks where you walked, so it never gets stuck
  let m = Math.min(near - 1.2, Math.min(6.4, 1.2 + near * 1.5) * dt); d.go = m / Math.max(dt, 1e-3); while (T.length && m > 0) { const q = T[0], x = q.x - d.x, z = q.z - d.z, l = hyp(x, z); if (l > .02) turn(Math.atan2(x, z), 9); if (l <= m) { d.x = q.x; d.z = q.z; m -= l; T.shift(); } else { d.x += x / l * m; d.z += z / l * m; m = 0; } }
};
const things = P.things; P.things = function () {
  const L = things.call(this).filter(t => { const m = /^dog(\d+)$/.exec(t.id); return !m || !this.dogs[m[1]].hide && !(this.stray && this.stray.i === +m[1]); }), s = this.stray; if (!s || this.p.in || this.where !== 'town') return L; const p = this.p, d = s.d, near = hyp(p.x - d.x, p.z - d.z), add = (id, x, z, y, text, act, r) => L.push({ id, x, z, y, text, act, r });
  if (s.mode === 'loose') { if (near < 3.2) { const k = p.hands.find(food); add('stray', d.x, d.z, .5, k ? 'Give ' + d.name + ' the ' + DISH[k.dish].name.toLowerCase() : 'Put ' + d.name + ' on the lead', () => this.foundDog(), 2.3); } }
  else if (hyp(p.x - s.home.x, p.z - s.home.z) < 5) add('doghome', s.home.x, s.home.z, 1.2, near < 6 ? 'Bring ' + d.name + ' home' : d.name + ' is not with you', near < 6 ? () => this.bringHome() : null, 3); else if (near < 3) add('stray', d.x, d.z, .5, 'Pet ' + d.name, () => { d.pet = 2; this.fx('woof', d.x, d.z, { small: SMALL.includes(d.breed) }); }, 1.6); return L;
};
const step = P.step; P.step = function (dt, inp) {
  step.call(this, dt, inp); const S = this.s, m = S.min; if (this.inside && (this.inside.t -= dt) < 0) { this.inside.d.hide = false; this.inside = null; } if (this.owner && !this.stray && (this.ownerT -= dt) < 0) this.owner = null;
  if (this.stray) { if (this.stray.day !== S.day) { this.say(this.stray.d.name + ' found its own way home.'); this.dogEnd(); } return; }
  if (this.planned !== S.day || this.nextDog === null) { this.planned = S.day; const again = S.dogDay === S.day; this.nextDog = S.test ? m + (again ? 60 : 20) : again || S.day < 2 ? 1e9 : Math.max(m + 15, 660 + rnd() * 420); } // one a day from the second day on, and more often in test mode
  if (m >= this.nextDog && m < 1290 && this.p.z < 200 && !this.co) { this.nextDog = 1e9; this.lose(); }
};
P.dogNews = function () { const s = this.stray; if (!s) return null; const n = s.d.name; return s.mode === 'loose' ? ['Lost dog: ' + n, 'A ' + KIND[s.d.breed] + ', last seen near ' + s.near + ' (pink on the map). Walk up to it, do not run. A plate of food helps. No hurry: it is out until you go to sleep.'] : ['Bring ' + n + ' home', 'The pink house on the map. ' + n + ' follows you, and can ride in your car.']; };
Object.assign(G, { LIVES });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
