/* Spare Time Lanes, played for real: your ball, your turn and the people on the other lanes. And the alley as a business you can buy: guests, prices, staff, oil and machines that get stuck.
   The rules only, so it also runs in Node. How a ball rolls is in bowl.js. What you see is in alleylooks.js, the screens are in alleyscreen.js. */
(function (root) {
'use strict';
const G = root.G, { ALLEY, LANES, FOUL, SHOEDESK, BALLRACKS, BALLRACKZ, BOWL, clamp, wrap } = G, { roll, score, turn, BALLS, HERTZ, SPOT } = BOWL, P = G.Sim.prototype, hyp = Math.hypot, rnd = Math.random, own = (T, k) => Object.prototype.hasOwnProperty.call(T, k), ALL = () => Array(10).fill(true);
const COST = 25000; // what the alley costs
const OPENS = 600, SHUTS = 1440, PRICE = 8, TOP = 20, SWEEP = 2.6, STUCK = 3; // 10:00 to midnight, the usual price of a game, the highest one, seconds the machine needs, how often you pull at a stuck pin
const STAFF = { clerk: { name: 'Desk clerk', wage: 60, text: 'Checks guests in, so the alley also earns money while you are away.' }, tech: { name: 'Mechanic', wage: 50, text: 'Frees stuck pins and oils the lanes.' }, cook: { name: 'Snack cook', wage: 45, text: 'Sells food to people while they bowl.' } };
const UPS = { lane4: { name: 'Reopen lane 4', cost: 2500, text: 'Room for one more group.' }, lane5: { name: 'Reopen lane 5', cost: 3500, need: 'lane4', text: 'And one more.' }, balls: { name: 'New bowling balls', cost: 900, text: 'Guests enjoy their game more.' }, seats: { name: 'Soft seats', cost: 1400, text: 'Guests enjoy waiting for their turn.' }, grill: { name: 'A bigger grill', cost: 1800, text: 'With a snack cook: guests spend more on food.' }, games: { name: 'New arcade games', cost: 1600, text: 'Guests spend twice as much at the machines.' } };
const FOES = { rosa: { name: 'Rosa', skill: .3, tone: 14, text: 'She is just starting out.' }, mack: { name: 'Mack', skill: .62, tone: 33, text: 'He is here every week.' }, june: { name: 'June', skill: .9, tone: 52, text: 'She won the town cup.' } };
const NAMES = ['Ana', 'Ben', 'Cleo', 'Dan', 'Eve', 'Finn', 'Gus', 'Hana', 'Ivy', 'Jay', 'Kim', 'Leo', 'Mia', 'Ned', 'Oona', 'Pete', 'Quin', 'Ruth', 'Sam', 'Tess'];

/* ---------- what is saved ---------- */
const fresh = () => ({ own: 0, open: 1, price: PRICE, staff: [], up: [], oil: LANES.map(() => 100), jam: LANES.map(() => 0), rep: 3, till: 0, took: 0, games: 0, lost: 0, won: 0, last: 0 });
Object.defineProperty(P, 'alley', { get() { return this.s.alley || (this.s.alley = fresh()); } });
const load = G.load; G.load = t => {
  const n = load(t); if (!n) return n; const A = n.alley = fresh(); let o; try { o = JSON.parse(t).alley; } catch (e) { return n; } if (!o || typeof o !== 'object') return n; const num = (v, d, a, b) => typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : d, list = (L, T) => Array.isArray(L) ? [...new Set(L.filter(k => typeof k === 'string' && own(T, k)))] : [];
  A.own = o.own ? 1 : 0; A.open = o.open === 0 ? 0 : 1; A.price = Math.round(num(o.price, PRICE, 1, TOP)); A.staff = A.own ? list(o.staff, STAFF) : []; A.up = A.own ? list(o.up, UPS).filter((k, i, L) => !UPS[k].need || L.includes(UPS[k].need)) : []; A.rep = num(o.rep, 3, 1, 5); A.till = Math.round(num(o.till, 0, 0, 1e6)); A.took = Math.round(num(o.took, 0, 0, 1e6)); A.last = Math.round(num(o.last, 0, -1e6, 1e6)); for (const k of ['games', 'lost', 'won']) A[k] = Math.floor(num(o[k], 0, 0, 1e9));
  LANES.forEach((x, i) => { A.oil[i] = num(Array.isArray(o.oil) ? o.oil[i] : 100, 100, 0, 100); A.jam[i] = Math.round(num(Array.isArray(o.jam) && A.own ? o.jam[i] : 0, 0, 0, STUCK)); }); return n;
};

/* ---------- what is going on now. L = the lanes with who plays there, parties = who came in, folk = the people you see ---------- */
const lane = (x, i) => ({ i, x, ph: 'idle', t: 0, P: [], cur: 0, up: ALL(), was: ALL(), R: null, say: '', bump: 0, party: 0 });
Object.defineProperty(P, 'bowl', { get() { return this._bowl || (this._bowl = { L: LANES.map(lane), parties: [], folk: new Map(), next: 0, id: 1, me: -1, hand: null, hold: null, gone: 0 }); } });
P.laneOpen = function (i) { return i < 3 || this.alley.up.includes('lane' + (i + 1)); };
P.laneFree = function (i) { const B = this.bowl; return this.laneOpen(i) && B.me !== i && !this.alley.jam[i] && !B.parties.some(q => q.lane === i); };

/* ---------- a game: you, and somebody to play against ---------- */
P.bowlCost = function () { return this.alley.own ? 0 : BOWL.GAME; };
P.bowlStart = function (o = {}) {
  const S = this.s, B = this.bowl, c = this.bowlCost(); if (B.me >= 0) return null; if (this.shift) return 'You are at work'; if (S.cash < c) return 'You need $' + Math.ceil(c - S.cash) + ' more'; const i = (this.alley.own ? [1, 0, 2, 3, 4] : [1]).find(i => this.laneFree(i)); if (i === undefined) return 'All the lanes are busy. Try again in a moment';
  if (c) { S.cash -= c; S.log.other += c; this.fx('cash', this.p.x, this.p.z, { n: -c }); } const f = own(FOES, o.foe || '') ? FOES[o.foe] : null, L = B.L[i] = lane(LANES[i], i); L.P = [{ name: 'You', you: 1, rolls: [] }]; if (f) L.P.push({ name: f.name, tone: f.tone, skill: f.skill, rolls: [], id: 'foe' }); L.bump = o.bump ? 1 : 0; L.ph = 'wait'; B.me = i; B.gone = 0; B.hand = null;
  this.say('You are on lane ' + (i + 1) + '. Take a ball from the rack.'); this.save(); return null;
};
P.bowlQuit = function () { const B = this.bowl; if (B.me < 0) return; B.L[B.me] = lane(LANES[B.me], B.me); B.me = -1; B.hand = B.hold = null; B.folk.delete('foe'); };
P.myLane = function () { const B = this.bowl; return B.me < 0 ? null : B.L[B.me]; };
P.myTurn = function () { const L = this.myLane(); return !!L && L.ph === 'wait' && !!L.P[L.cur].you; };
const aim = p => Math.atan2(Math.sin(p.yaw), -Math.cos(p.yaw)); // 0 = straight down the lane, more = to the right
P.bowlReady = function () { const p = this.p, L = this.myLane(); return this.where === 'alley' && !!this.bowl.hand && this.myTurn() && !p.in && !p.sit && Math.abs(p.x - L.x) < .62 && p.z < -14.9 && Math.abs(aim(p)) < .5; };
P.bowlGrip = function () { const B = this.bowl; if (B.hold) return true; if (!this.bowlReady()) return false; B.hold = { t: 0, spin: 0 }; return true; }; // press: the swing starts
P.bowlSpin = function (px) { const h = this.bowl.hold; if (!h) return false; h.spin = clamp(h.spin + px * .007, -1, 1); return true; }; // the mouse to the side while you hold it
P.bowlPower = function () { const h = this.bowl.hold; return h ? .5 - .5 * Math.cos(h.t * 2.7) : 0; };
P.bowlLet = function (no) { // let go: off it rolls
  const B = this.bowl, h = B.hold, L = this.myLane(); if (!h) return; const power = this.bowlPower(); B.hold = null; if (no || !L || !B.hand || h.t < .08) return; const ball = B.hand; B.hand = null; this.throwBall(L, { x: this.p.x - L.x, a: aim(this.p), power, spin: h.spin, ball });
};
P.throwBall = function (L, T) {
  const q = L.P[L.cur]; T.bump = L.bump; T.oil = this.alley.own ? this.alley.oil[L.i] / 100 : 1; if (turn(q.rolls).fresh) L.up = ALL(); L.was = L.up; L.R = roll(L.up, T); L.R.ball = T.ball; L.ph = 'roll'; L.t = 0; L.hit = 0; this.laneFx('roll', L, { t: L.R.frames.findIndex(f => !f.b) / HERTZ });
};
P.laneFx = function (k, L, o = {}) { if (this.where !== 'alley') return; const mine = L.i === this.bowl.me, d = hyp(this.p.x - L.x, 0); this.fx(k, L.x, FOUL, { v: mine ? 1 : .4 / (1 + d * .15), ...o }); };
P.countPins = function (L) { // the pins have come to rest
  const q = L.P[L.cur], had = L.was.filter(Boolean).length, down = had - L.R.up.filter(Boolean).length, first = had === 10, T = turn(q.rolls); L.up = L.R.up; q.rolls.push(down); q.f = T.f;
  L.say = first && down === 10 ? 'STRIKE!' : !first && down === had ? 'SPARE!' : L.R.gutter && !down ? 'GUTTER' : down ? down + (down === 1 ? ' PIN' : ' PINS') : 'MISS'; L.ph = 'sweep'; L.t = 0; L.big = /!/.test(L.say) ? 1 : 0; if (L.big) this.laneFx('strike', L, { small: L.say === 'SPARE!' }); this.laneFx('sweep', L);
};
P.nextBall = function (L) {
  const q = L.P[L.cur], T = turn(q.rolls); if (T && T.f === q.f) { if (T.fresh) L.up = ALL(); L.ph = 'wait'; L.t = 0; return; }
  L.up = ALL(); const n = L.P.length; for (let k = 1; k <= n; k++) { const i = (L.cur + k) % n; if (turn(L.P[i].rolls)) { L.cur = i; L.ph = 'wait'; L.t = 0; return; } }
  L.ph = 'over'; L.t = 0; if (L.i === this.bowl.me) this.gameOver(L);
};
P.gameOver = function (L) {
  const me = L.P[0], foe = L.P[1], n = score(me.rolls)[9], S = this.s, best = n > (S.bowlBest || 0); if (best) S.bowlBest = n; const m = foe && score(foe.rolls)[9]; if (foe && n > m) this.alley.won++;
  L.say = !foe ? 'SCORE ' + n : n > m ? 'YOU WIN' : n === m ? 'A TIE' : foe.name.toUpperCase() + ' WINS'; L.big = !foe || n > m ? 1 : 0; this.say('Game over: ' + n + (foe ? ' against ' + m : '') + '.' + (foe ? n > m ? ' You beat ' + foe.name + '!' : n === m ? ' A tie.' : ' ' + foe.name + ' wins this one.' : '') + (best ? ' Your best yet!' : '')); if (L.big) this.laneFx('strike', L); this.save();
};
P.foeThrow = function (q, L) { // better players are closer to where they want to be
  const e = (1 - q.skill), n = L => (L[0] + L[1] + L[2] - 1.5) * .9, R = () => n([rnd(), rnd(), rnd()]), T = turn(q.rolls), left = SPOT.filter((s, i) => (T.fresh ? true : L.up[i])), first = left.length === 10; let x = .07, a = 0, spin = 0;
  if (first) { if (q.skill > .5) { x = .23; spin = -.6; } } else x = left.reduce((s, p) => s + p[0], 0) / left.length * (left.length > 3 ? .7 : 1);
  return { x: clamp(x + R() * .16 * e, -.5, .5), a: a + R() * .055 * e, power: clamp(.7 + R() * .3 * e, .2, .95), spin, ball: q.skill > .5 ? 'heavy' : 'light' };
};

/* ---------- the people you see ---------- */
const AISLE = -14.35, IN = [ALLEY.door.x, -12.35], walkTo = (o, x, z, h) => { if (o.gx === x && o.gz === z) return; o.gx = x; o.gz = z; o.gh = h; o.path = Math.abs(o.x - x) > .9 ? [{ x: o.x, z: AISLE }, { x, z: AISLE }, { x, z }] : [{ x, z }]; };
const SEAT = (i, k) => i < 3 ? [LANES[i] + (k ? .45 : -.45), -12.98, Math.PI, 1] : i === 3 ? [14.35 - k * .7, -14.9 + k * .1, Math.PI, 0] : [18.1 + k * .55, -14.7, Math.PI, 0], LINE = -16.62;
P.person = function (id, tone, at) { const F = this.bowl.folk; let o = F.get(id); if (!o) F.set(id, o = { id, tone, x: at[0], z: at[1], h: at[2] || Math.PI, path: [], walk: 0, state: '' }); return o; };
P.folkStep = function (dt) {
  const B = this.bowl, F = B.folk, seen = new Set(), out = [];
  const sitting = (q, L, k) => { const [x, z, h, sit] = SEAT(L.i, k), o = this.person(q.id, q.tone, B.born ? IN : [x, z, h]); seen.add(q.id); const up = L.cur === k && (['wait', 'aim', 'roll'].includes(L.ph) || L.ph === 'sweep' && L.big && L.t < 1.4); if (up) walkTo(o, L.x + (o.tone % 5 - 2) * .05, LINE, Math.PI); else walkTo(o, x, z, h); o.sit = !up && sit && !o.path.length ? 1 : 0; return o; };
  for (const L of B.L) L.P.forEach((q, k) => { if (!q.you) q.o = sitting(q, L, k); });
  let n = 0; for (const q of B.parties) if (q.lane < 0) for (let k = 0; k < Math.min(2, q.n); k++) { const id = 'g' + q.id + k, o = this.person(id, q.tones[k], B.born ? IN : [20.3 - n * .8, -16.9 + k * .75, Math.PI]); seen.add(id); o.sit = 0; walkTo(o, 20.3 - n * .8, -16.9 + k * .75, Math.PI); if (k || q.n < 2) n++; }
  B.born = 1; for (const [id, o] of F) { if (!seen.has(id)) { o.sit = 0; walkTo(o, ...IN, 0); if (!o.path.length) { out.push(id); continue; } } let d = 1.9 * dt; while (d > 0 && o.path.length) { const g = o.path[0], x = g.x - o.x, z = g.z - o.z, l = hyp(x, z); if (l <= d) { o.x = g.x; o.z = g.z; o.path.shift(); d -= l; o.walk += l; } else { o.x += x / l * d; o.z += z / l * d; o.walk += d; o.h += clamp(wrap(Math.atan2(x, z) - o.h), -9 * dt, 9 * dt); d = 0; } } if (!o.path.length) o.h += clamp(wrap(o.gh - o.h), -7 * dt, 7 * dt); } for (const id of out) F.delete(id);
};

/* ---------- the lanes ---------- */
P.laneStep = function (L, dt) {
  if (L.ph === 'idle') return; if (this.alley.jam[L.i] && L.i !== this.bowl.me && L.ph !== 'roll') { L.say = 'STUCK'; return; } L.t += dt; const q = L.P[L.cur];
  if (L.ph === 'wait') { if (q.you) return; if (q.o && !q.o.path.length && q.o.gz === LINE) { L.ph = 'aim'; L.t = 0; } }
  else if (L.ph === 'aim') { if (L.t > 1.5) this.throwBall(L, this.foeThrow(q, L)); }
  else if (L.ph === 'roll') { const H = L.R.hits.find(h => h[1] === 'pin'), g = L.R.hits.find(h => h[1] === 'gutter'); if (H && !(L.hit & 1) && L.t >= H[0]) { L.hit |= 1; this.laneFx('pins', L, { n: L.was.filter(Boolean).length - L.R.up.filter(Boolean).length }); } if (g && !(L.hit & 2) && L.t >= g[0]) { L.hit |= 2; this.laneFx('gutter', L); } if (L.t > L.R.frames.length / HERTZ + .35) this.countPins(L); }
  else if (L.ph === 'sweep') { if (L.t > SWEEP) this.nextBall(L); }
  else if (L.ph === 'over' && L.t > 9) { if (L.i === this.bowl.me) this.bowlQuit(); else { for (const q of L.P) q.rolls = []; L.cur = 0; L.up = ALL(); L.ph = 'wait'; L.t = 0; } }
};
P.nearAlley = function () { const p = this.p; return p.z < 200 && hyp(p.x - 16, p.z + 18) < 34; };
P.laneFolk = function () { // the people of a group on its lane
  const B = this.bowl; for (const L of B.L) { if (L.i === B.me) continue; const q = B.parties.find(q => q.lane === L.i); if ((q ? q.id : 0) === L.party) continue; const N = B.L[L.i] = lane(L.x, L.i); if (!q) continue; N.party = q.id; N.bump = q.kids; N.ph = 'wait'; N.P = q.tones.slice(0, Math.min(2, q.n)).map((tone, k) => ({ id: 'g' + q.id + k, name: q.names[k], tone, skill: .1 + (tone * 37 % 70) / 100, rolls: [] })); if (!B.born) N.t = 0; }
};

/* ---------- the business ---------- */
P.alleyHours = function () { return this.s.min >= OPENS && this.s.min < SHUTS; };
P.alleyRate = function () { // groups in a minute
  const A = this.alley, h = this.s.min / 60, base = h < 16 ? 1 / 42 : h < 22 ? 1 / 17 : 1 / 28; return base * (this.weekday > 4 ? 1.35 : 1) * (A.own ? Math.pow(PRICE / A.price, 1.15) * (.4 + .2 * A.rep) : .7);
};
P.partyOut = function (q, star) { const A = this.alley, B = this.bowl; B.parties.splice(B.parties.indexOf(q), 1); if (!A.own || star === undefined) return; A.rep = clamp(A.rep * .94 + star * .06, 1, 5); };
P.partyIn = function (q) { // they get a lane and pay
  const A = this.alley, i = (A.own ? [0, 2, 1, 3, 4] : [0, 2]).find(i => this.laneFree(i)); if (i === undefined) return 'All the lanes are busy'; q.lane = i; if (!A.own) return null; const extra = Math.round(q.n * ((A.staff.includes('cook') ? A.up.includes('grill') ? 5 : 3 : 0) + (A.up.includes('games') ? 2 : 1))); q.paid = q.n * A.price; A.till += q.paid + extra; A.games++; A.oil[i] = Math.max(0, A.oil[i] - 9 - rnd() * 6); if (rnd() < .11) q.jam = q.left * (.2 + rnd() * .6); return null;
};
P.checkIn = function () { const q = this.bowl.parties.find(q => q.lane < 0); if (!q) return; const no = this.partyIn(q); if (no) return this.say(no + '.', 'bad'); this.fx('cash', this.p.x, this.p.z, { n: q.paid }); this.say('A group of ' + q.n + ' is on lane ' + (q.lane + 1) + '. $' + q.paid + ' in the till.'); };
P.alleyTick = function (m) { // m minutes of the day
  const A = this.alley, B = this.bowl, S = this.s, open = this.alleyHours() && (!A.own || A.open), man = !A.own || A.staff.includes('clerk'), tech = A.staff.includes('tech'), slow = A.staff.includes('clerk') ? 18 : 1e9;
  if (open && (man || this.where === 'alley')) { B.next -= m * this.alleyRate(); if (B.next <= 0) { B.next = -Math.log(1 - rnd() * .95); const n = 1 + Math.floor(rnd() * 4), L = B.parties.filter(q => q.lane < 0); if (L.length < 3) { const i = Math.floor(rnd() * 90); B.parties.push({ id: B.id++, n, tones: [1 + i, 1 + (i * 7 + 13) % 90], names: [NAMES[i % 20], NAMES[(i + 7) % 20]], kids: rnd() < .25 ? 1 : 0, lane: -1, wait: 0, left: 40 + rnd() * 30, stuck: 0, jam: 0, paid: 0 }); if (A.own && !man) this.say('A group of ' + n + ' is waiting at the front desk.'); } else if (A.own) A.lost++; } }
  if (!open) { for (const q of B.parties.slice()) this.partyOut(q); }
  const w = B.parties.find(q => q.lane < 0); for (const q of B.parties.slice()) {
    if (q.lane < 0) { q.wait += m; if (q === w && man && q.wait > 1.5) this.partyIn(q); if (q.lane < 0 && q.wait > 26) { if (A.own) A.lost++; this.partyOut(q, 1.5); } continue; }
    if (A.own && A.jam[q.lane]) { q.stuck += m; if (q.stuck > (tech ? 5 : slow)) A.jam[q.lane] = 0; else if (q.stuck > 30) { A.till = Math.max(0, A.till - q.paid); A.lost++; this.partyOut(q, 1); } continue; }
    q.left -= m; if (q.jam && q.left < q.jam) { q.jam = 0; A.jam[q.lane] = STUCK; if (this.where === 'alley') this.say('Lane ' + (q.lane + 1) + ' is stuck.', 'bad'); continue; }
    if (q.left <= 0) this.partyOut(q, clamp(4.1 - (q.wait > 10 ? .7 : 0) - (q.stuck > 8 ? .8 : 0) - (A.oil[q.lane] < 30 ? 1.2 : 0) - (A.price - PRICE) * .15 + (A.up.includes('balls') ? .5 : 0) + (A.up.includes('seats') ? .5 : 0), 1, 5));
  }
  if (tech) LANES.forEach((x, i) => { if (A.oil[i] < 40 && this.laneFree(i)) A.oil[i] = 100; if (A.jam[i] && !B.parties.some(q => q.lane === i)) A.jam[i] = 0; });
};
P.freePins = function (i) { const A = this.alley; if (!A.jam[i]) return; A.jam[i]--; this.fx(A.jam[i] ? 'lid' : 'ding', this.p.x, this.p.z); if (!A.jam[i]) { this.say('Lane ' + (i + 1) + ' works again.'); this.save(); } };
P.oilLane = function (i) { const A = this.alley; if (!A.own || !this.laneFree(i)) return; A.oil[i] = 100; this.s.min += 5; this.bowl.L[i].oiled = this.t; this.fx('pour', this.p.x, this.p.z); this.say('Lane ' + (i + 1) + ' is oiled.'); this.save(); };
P.alleyWages = function () { return this.alley.staff.reduce((a, k) => a + STAFF[k].wage, 0); };
P.noAlley = function () { return this.alley.own ? 'Yours' : this.s.cash < COST ? 'You need $' + Math.ceil(COST - this.s.cash).toLocaleString('en-US') + ' more' : null; };
P.buyAlley = function () { const no = this.noAlley(); if (no) return no; const S = this.s, A = this.alley; S.cash -= COST; S.log.other += COST; this.bowlQuit(); this.bowl.parties = []; A.own = 1; A.rep = 3; this.fx('cash', this.p.x, this.p.z, { n: -COST }); this.say('Spare Time Lanes is yours! Guests come from 10:00 to midnight. Check them in at the front desk, or hire a clerk.'); this.save(); return null; };
P.noAlleyUp = function (k) { const A = this.alley, U = own(UPS, k) && UPS[k]; return !U || !A.own ? 'It is not your alley' : A.up.includes(k) ? 'Yours' : U.need && !A.up.includes(U.need) ? 'Needs: ' + UPS[U.need].name.toLowerCase() : this.s.cash < U.cost ? 'You need $' + Math.ceil(U.cost - this.s.cash) + ' more' : null; };
P.alleyUp = function (k) { const no = this.noAlleyUp(k); if (no) return no; const S = this.s; S.cash -= UPS[k].cost; S.log.other += UPS[k].cost; this.alley.up.push(k); this.fx('cash', this.p.x, this.p.z, { n: -UPS[k].cost }); this.save(); return null; };
P.alleyStaff = function (k) { const A = this.alley; if (!A.own || !own(STAFF, k)) return; const i = A.staff.indexOf(k); if (i >= 0) A.staff.splice(i, 1); else A.staff.push(k); this.save(); };
P.alleyPrice = function (n) { const A = this.alley; if (A.own) A.price = clamp(Math.round(n), 1, TOP); };
P.alleyOpen = function (on) { const A = this.alley; if (!A.own) return; A.open = on ? 1 : 0; this.save(); };
P.emptyTill = function () { const A = this.alley, n = A.till; if (!A.own || !n) return; A.till = 0; A.took += n; this.s.cash += n; this.fx('cash', this.p.x, this.p.z, { n }); this.save(); };

/* ---------- every moment ---------- */
const step = P.step; P.step = function (dt, inp) {
  const B = this.bowl, was = this.s.min, day = this.s.day; if (B.hold) { inp = { ...inp, x: 0, z: 0 }; B.hold.t += dt; if (!this.bowlReady()) B.hold = null; } step.call(this, dt, inp); if (this.s.day !== day) return;
  this.alleyTick(clamp(this.s.min - was, 0, 5)); if (this.shift && B.me >= 0) this.bowlQuit(); if (B.me >= 0) { const out = this.where !== 'alley'; if (out) { B.hand = B.hold = null; } B.gone = out ? B.gone + dt : 0; if (B.gone > 40) { this.bowlQuit(); this.say('You were away, so your lane went to somebody else.'); } }
  if (!this.nearAlley()) { if (B.born) { B.born = 0; B.folk.clear(); for (const L of B.L) if (L.i !== B.me) B.L[L.i] = lane(L.x, L.i); } return; } this.laneFolk(); this.folkStep(dt); for (const L of B.L) this.laneStep(L, dt);
};
const sleep = P.sleep; P.sleep = function (out) {
  const S = this.s, A = this.alley, day = S.day; if (!out && S.min < 1080 && S.min >= 300) return sleep.call(this, out); const was = S.min; let pay = 0;
  if (A.own) { const p = { x: this.p.x, z: this.p.z }; if (A.staff.includes('clerk')) for (; S.min < SHUTS; S.min += 1) this.alleyTick(1); S.min = was; Object.assign(this.p, p); pay = A.till - this.alleyWages(); S.cash += pay; }
  const r = sleep.call(this, out); if (S.day === day) { S.cash -= pay; return r; } this.bowlQuit(); this.bowl.parties = []; this.bowl.folk.clear(); this.bowl.born = 0; if (!A.own) return r;
  const e = this.ev.filter(e => e.k === 'night').pop(); const all = pay + A.took; /* with what you took out during the day */ A.till = 0; A.last = all; A.took = 0; if (e) { e.sum.alley = all; e.sum.net += all; } const h = S.history[S.history.length - 1]; if (h) h.net += all; if (A.staff.includes('tech')) { A.oil = LANES.map(() => 100); A.jam = LANES.map(() => 0); } this.save(); return r;
};

/* ---------- what you can point at ---------- */
const things = P.things; P.things = function () {
  const p = this.p, L = things.call(this); if (p.in || p.sit || this.where !== 'alley') return L; const A = this.alley, B = this.bowl, open = menu => () => this.ev.push({ k: 'open', menu }), put = (id, x, z, y, text, act, r = 2.4, alt = null, altText = '') => L.push({ id, x, z, y, text, act, r, alt, altText }); if (B.hold) return [];
  if (this.bowlReady()) return []; // the ball is all you think of
  const w = A.own && B.parties.find(q => q.lane < 0), D = SHOEDESK, x = (D.x0 + D.x1) / 2, mine = A.own ? [open('alleyown'), 'Run the alley'] : [open('alleybuy'), 'Ask about buying the alley']; put('shoedesk', x, D.z1, 1.1, w ? 'Check in a group of ' + w.n + ', $' + w.n * A.price : B.me >= 0 ? 'Your game' : 'Bowl a game' + (this.bowlCost() ? ', $' + this.bowlCost() : ''), w ? () => this.checkIn() : open('bowl'), 2.4, ...mine);
  if (B.me >= 0) { const rx = BALLRACKS[Math.min(B.me, 3)]; if (B.hand) put('putball', rx, BALLRACKZ, .8, 'Put the ball back', () => { B.hand = null; }, 1.9); else if (this.myTurn()) Object.entries(BALLS).forEach(([k, K], i) => put('ball' + k, rx, BALLRACKZ + .32 - i * .32, .8, 'Take the ' + K.name.toLowerCase() + ', ' + K.kg + ' kg', () => { B.hand = k; this.fx('pick', p.x, p.z); }, 2.2)); }
  LANES.forEach((x, i) => { const at = (t, act) => put('lane' + i, x, FOUL + .2, .4, t, act, 2); if (!this.laneOpen(i)) return at('Lane ' + (i + 1) + ' is closed', null); if (A.jam[i]) return at('Free the stuck pins (' + (STUCK - A.jam[i] + 1) + ' of ' + STUCK + ')', () => this.freePins(i)); if (!this.laneFree(i)) return; if (A.own && A.oil[i] < 80) return at('Oil lane ' + (i + 1) + ', ' + Math.round(A.oil[i]) + '% left', () => this.oilLane(i)); if (B.me < 0) at('Bowl a game' + (this.bowlCost() ? ', $' + this.bowlCost() : ''), open('bowl')); });
  return L;
};
G.TESTCASH += 2 * (COST + Object.values(UPS).reduce((a, u) => a + u.cost, 0));
Object.assign(G, { ALLEYCOST: COST, ALLEYSTAFF: STAFF, ALLEYUPS: UPS, FOES, ALLEYTOP: TOP, SWEEP });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
