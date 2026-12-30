/* Your diner without you. With a cook on the payroll the staff run the place: they open up, work the till, order groceries and put them away.
   And you can come in as a guest: be shown to a table, order from your own menu and have it brought to you. The rules only, so it also runs in Node. The menu card is in ownscreen.js. */
(function (root) {
'use strict';
const G = root.G, { DISH, ITEMS, SEATS, DESK, TILL, PORCH, MOST, FEE, UPS, clamp } = G, P = G.Sim.prototype, hyp = Math.hypot, own = (T, k) => Object.prototype.hasOwnProperty.call(T, k), low = d => DISH[d].name.toLowerCase();
const OPENS = 420, LOW = 14, FULL = 44, KEEP = 40, MOSTEAT = 4, BITES = 3; // 7:00, order more below this many portions, up to this many, dollars they never spend, things you can order, bites in each

/* ---------- the staff run it ---------- */
Object.defineProperty(P, 'runs', { get() { return this.s.auto !== false && this.crew('cook') > 0; } });
P.letRun = function (on) { this.s.auto = !!on; this.say(on ? 'Your staff run the diner now. They open at 7:00, work the till and order the groceries.' : 'You run the diner yourself again: the sign, the till and the groceries are yours.'); this.save(); };
const flip = P.flip; P.flip = function (on) { this.s.autoDay = this.s.day; return flip.call(this, on); }; // whoever turned the sign today, it stays that way
P.asWaiter = function (w, dt) { // no waiter yet: the cook brings it round too
  const L = this.staff.filter(q => q.k === 'cook' && (q === w || q.pid)); for (const q of L) q.k = 'waiter'; try { work.call(this, w, dt); } finally { for (const q of L) q.k = 'cook'; }
};
const post = P.post; P.post = function (w) { return G.ROLES[w.k].includes(w.id) ? post.call(this, w) : post.call(this, { k: 'cook', id: w.id }); };
P.sendStaff = function (w, to, look, act, ok, tag) { if (this.staff.some(q => q !== w && q.tag === tag)) return false; w.tag = tag; w.path = this.route(w, to); w.turn = Math.atan2(look.x - to.x, look.z - to.z); w.job = { do: act, ok }; return true; };
P.staffTill = function (w) { // unless you stand there yourself
  const g = this.line()[0], me = () => this.where === 'diner' && !this.p.sit && !this.p.in && hyp(this.p.x - TILL.by.x, this.p.z - TILL.by.z) < 1.6; if (!g || !g.ready || me()) return false; if (g.due === undefined) g.due = this.t; if (this.t - g.due < 2) return false;
  return this.sendStaff(w, TILL.by, TILL, () => this.ring(), () => this.line()[0] === g && g.ready, 'till');
};
P.putAway = function (w) {
  const S = this.s; if (!S.porch.length || this.p.hands.some(h => h.dl) || !(this.porchT > 5)) return false; const by = { x: PORCH.x - .2, z: PORCH.z - .9 };
  return this.sendStaff(w, by, PORCH, () => { const L = S.porch.splice(0), left = []; for (const k of L) { if (!own(ITEMS, k) || (S.stock[k] || 0) >= this.cap) { left.push(k); continue; } S.stock[k] = (S.stock[k] || 0) + ITEMS[k].n; } S.porch.push(...left); this.porchT = left.length ? -120 : 0; this.fx('bag', PORCH.x, PORCH.z); this.restock(); this.count(); this.save(); }, () => S.porch.length > 0, 'porch');
};
const work = P.work; P.work = function (w, dt) {
  if (!this.runs || w.k === 'host') return work.call(this, w, dt); const solo = w.k === 'cook' && !this.crew('waiter'), idle = !w.path.length && !w.job && !(w.wait > 0);
  if (idle && !w.hands.length && !w.pid) { if ((solo || w.k === 'waiter') && this.staffTill(w)) return; if (w.k === 'cook' && this.putAway(w)) return; }
  if (solo && idle && w.pid) return this.asWaiter(w, dt);
  work.call(this, w, dt); if (!solo || !idle || w.hands.length || w.tag) return; // nothing to cook: see to the guests
  const was = [w.path, w.job, w.turn]; w.path = []; w.job = null; this.asWaiter(w, dt); if (!w.job) [w.path, w.job, w.turn] = was;
};
P.groceries = function () { // what the kitchen would order now
  const S = this.s, use = new Set(S.menu.flatMap(d => Object.keys(DISH[d].use))), have = k => (S.stock[k] || 0) + S.trunk.filter(q => q === k).length * ITEMS[k].n, L = [...use].filter(k => own(ITEMS, k) && ITEMS[k].price > 0 && !(G.CROP && G.CROP[k])).map(k => ({ k, n: have(k) })), top = Math.min(FULL, this.cap), C = {}; if (!L.some(q => q.n < LOW)) return C;
  let left = MOST, cash = S.cash - KEEP - FEE; for (;;) { const q = L.filter(q => q.n + ITEMS[q.k].n <= top && this.price(q.k) <= cash).sort((a, b) => a.n - b.n)[0]; if (!q || !left) return C; C[q.k] = (C[q.k] || 0) + 1; q.n += ITEMS[q.k].n; cash -= this.price(q.k); left--; }
};
P.manage = function () { // looked at every two seconds
  const S = this.s; if (!S.open && S.autoDay !== S.day && S.min >= OPENS && S.min < 1320 && S.menu.some(d => this.stocked(d))) { this.flip(true); this.say('Your staff opened the diner.'); }
  if (S.open && !S.order && !S.porch.length && !(this.courier && this.courier.full)) { const C = this.groceries(); if (Object.keys(C).length) { const n = this.ev.length, c = this.orderSum(C).all; if (!this.sendOrder(C)) { this.ev = this.ev.filter((e, i) => i < n || e.k !== 'say'); this.say('The kitchen ordered groceries for $' + c + '.'); } } }
};
const buy = P.buy; P.buy = function (kind, id) { const was = this.runs, no = buy.call(this, kind, id); if (!no && !was && this.runs) this.say('With a cook the diner runs without you. Go out, or sit down as a guest and order something.'); return no; };
const sleep = P.sleep; P.sleep = function (out) { // the staff finish the evening while you sleep
  const S = this.s; if (!out && this.runs && S.open && S.min >= 1080 && S.min < 1380) { const T = this.traffic, W = this.walkers, n = this.ev.length, was = S.log.served; this.leaveSeat(); this.traffic = []; this.walkers = []; for (let i = 0; i < 9000 && S.min < 1425 && (S.open || this.guests.length); i++) this.step(.08); this.traffic = T; this.walkers = W; this.ev.length = Math.min(n, this.ev.length); this.eve = S.log.served - was; }
  const r = sleep.call(this, out), e = this.ev.filter(e => e.k === 'night').pop(); if (e && this.eve) { e.sum.news = ['Your staff kept the diner open and served ' + this.eve + ' more after you went to bed.', e.sum.news].filter(Boolean).join(' '); } this.eve = 0; this.hush = 0; return r;
};

/* ---------- you as a guest. You are one of the guests, but nobody draws you and you do not pay ---------- */
Object.defineProperty(P, 'mine', { get() { return this.guests.find(g => g.you) || null; } });
P.canDine = function () { return this.runs && this.s.open && (this.where === 'diner' || this.onPatio) && !this.p.in && !this.p.hands.length && !this.mine; };
P.newMine = function (seat) { const p = this.p, id = this.id++, g = { id, pid: id, size: 1, first: true, you: 1, seat, x: p.x, z: p.z, h: p.yaw, far: -80, state: 'in', tone: 1, t: 0, walk: 0, path: [], pick: [], at: this.t }; this.guests.push(g); return g; };
P.mySpots = function () { return this.spots([{ id: -1 }]); };
P.askTable = function () { const L = this.mySpots(), b = L.filter(i => SEATS[i].t >= 0), i = b.length > 1 || !L.length ? b[0] : L[0]; if (i === undefined) return this.say('Every table is taken. Try again in a moment.'); const g = this.newMine(i); g.desk = 2; this.say('One moment, somebody will show you to your seat.'); };
P.takeSeat = function (i) { if (!this.mine && !SEATS[i]) return; const g = this.mine || this.newMine(i), q = SEATS[g.seat]; g.desk = 0; g.x = q.x; g.z = q.z; g.h = q.face; g.path = []; if (g.state === 'in') g.state = 'sit'; this.sitOn({ x: q.x, z: q.z, h: q.face }, q.stool ? 1.42 : 1.2); this.p.sit.own = 1; if (g.state === 'sit') this.ev.push({ k: 'open', menu: 'mymenu' }); };
P.leaveSeat = function () { const g = this.mine; if (!g) return; this.guests = this.guests.filter(q => q !== g); if (g.items && g.items.some(o => o.got)) this.dirty[g.seat] = 1; if (this.p.sit && this.p.sit.own) this.standUp(); };
P.myPick = function (d) { const g = this.mine; if (!g || g.state !== 'sit' && g.state !== 'wait') return 'You have ordered already'; const i = g.pick.indexOf(d); if (i >= 0) { g.pick.splice(i, 1); return null; } if (!this.s.menu.includes(d) || !this.offer(d)) return 'That is not on today'; if (g.pick.length >= MOSTEAT) return 'That is more than you can eat'; g.pick.push(d); return null; };
P.myReady = function () { const g = this.mine; if (g && g.pick.length) g.state = 'wait'; };
const order = P.order; P.order = function (g) {
  if (!g.you) return order.call(this, g); g.items = []; const no = []; for (const d of g.pick) if (this.offer(d)) g.items.push({ dish: d, price: 0, left: BITES }); else no.push(low(d)); if (no.length) this.say('Sorry, we are out of ' + no.join(' and ') + '.');
  if (!g.items.length) { g.pick = []; g.items = null; g.state = 'sit'; return; } g.state = 'food'; this.fx('order', g.x, g.z); if (!no.length) this.say('Coming right up: ' + g.items.map(o => low(o.dish)).join(', ') + '.');
};
const leave = P.leave; P.leave = function (g, stars) { if (g.you) { this.say('The kitchen ran out of what you ordered.'); return this.leaveSeat(); } return leave.call(this, g, stars); };
P.nextBite = function () { const g = this.mine, L = g && g.items ? g.items.filter(o => o.got && o.left > 0) : []; return L.length ? L.reduce((a, o) => o.left > a.left ? o : a) : null; };
P.bite = function () {
  const g = this.mine, o = this.nextBite(); if (!o) return; o.left--; this.fx(DISH[o.dish].c === 'drink' ? 'pour' : 'pick', this.p.x, this.p.z); if (g.items.some(o => !o.got || o.left > 0)) return;
  const meal = g.items.some(o => DISH[o.dish].c.includes('main')), S = this.s, had = this.treated('cheer'); this.guests = this.guests.filter(q => q !== g); this.dirty[g.seat] = 1; this.p.sit.own = 0; if (meal) (S.treat || (S.treat = {})).cheer = S.day; this.say(meal ? 'That was good, and it was on the house. ' + (had ? 'Your staff are proud of it.' : G.PEP.cheer + '.') : 'That hit the spot. It was on the house.'); this.save();
};
const seated = P.seated; P.seated = function () {
  const g = this.p.sit.own && this.mine; if (!g) return seated.call(this); const p = this.p, x = p.x + Math.sin(p.yaw) * .7, z = p.z + Math.cos(p.yaw) * .7, up = { alt: () => this.leaveSeat(), altText: 'Leave the table' }, to = (text, act, o = up) => ({ id: 'mine', x, z, y: .9, text, act, ...o }), card = () => this.ev.push({ k: 'open', menu: 'mymenu' }), o = this.nextBite();
  if (g.state === 'sit') return to('Look at the menu', card); if (g.state === 'wait') return to('Waiting for somebody to take your order', null, { alt: card, altText: 'Look at the menu again' }); if (o) return to((DISH[o.dish].c === 'drink' ? 'Take a sip of your ' : 'Take a bite of your ') + low(o.dish) + (o.left < BITES ? ' (' + o.left + ' left)' : ''), () => this.bite());
  const book = Object.keys(this.s.books).length; return to('Waiting for your ' + g.items.filter(o => !o.got).map(o => low(o.dish)).join(', '), null, book ? { alt: () => this.ev.push({ k: 'open', menu: 'read' }), altText: 'Read a book' } : up);
};
const dinerThings = P.dinerThings; P.dinerThings = function (put, box, plate) {
  const S = this.s, g = this.mine; dinerThings.call(this, (id, x, z, y, text, act, alt, o) => { if (o && o.guest && g && o.guest === g.id) return; if (id === 'sign' && this.crew('cook')) return put(id, x, z, y, text, act, () => this.letRun(!this.runs), { ...o, altText: this.runs ? 'Run the diner yourself' : 'Let the staff run the diner' }); put(id, x, z, y, text, act, alt, o); }, box, plate);
  if (g && !this.p.sit && !(g.desk > 1 && g.state === 'in')) { const q = SEATS[g.seat]; put('myseat', q.x, q.z, .8, g.state === 'in' ? 'Sit down here' : 'Sit down again', () => this.takeSeat(g.seat), null, { r: 2.6 }); }
  if (!this.canDine() || S.greet && !this.has('host')) return; if (this.has('host')) { if (!this.waiting().length) put('table', DESK.x, DESK.z, 1.1, 'Ask for a table', () => this.askTable()); } else for (const i of this.mySpots()) { const q = SEATS[i]; put('sit' + i, q.x, q.z, .7, 'Sit down as a guest', () => this.takeSeat(i), null, { r: 1.7 }); }
};
const news = P.tradeNews; P.tradeNews = function () { const g = this.mine; if (g && g.state === 'in') return g.desk ? ['A table for one', 'Wait by the desk. Somebody comes to show you the way.'] : ['Follow the hostess', 'You are at ' + this.seatName(g) + '. Press E there to sit down.']; return news.call(this); };
const step = P.step; P.step = function (dt, inp) {
  step.call(this, dt, inp); const p = this.p; if (this.runs) { this.porchT = this.s.porch.length ? (this.porchT || 0) + dt : 0; if ((this.manT = (this.manT || 0) + dt) > 2) { this.manT = 0; this.manage(); } }
  const g = this.mine; if (!g) { if (p.sit && p.sit.own) p.sit.own = 0; return; } if (g.desk === 3 && this.staff.every(w => w.k !== 'host')) g.desk = 0; if (g.path.length) { g.path = []; g.t = 0; } if (g.state === 'in') { g.x = p.x; g.z = p.z; }
  const sit = p.sit && p.sit.own; g.away = sit ? 0 : (g.away || 0) + dt; if (!sit && (this.where !== 'diner' && !this.onPatio || p.in || g.state === 'sit' || g.state === 'wait' || g.away > 90)) this.leaveSeat();
};

/* ---------- where your groceries are. A tick on the list only stays while they are really somewhere, and what you carry is saved too ---------- */
P.whereIs = function (k) { const S = this.s, is = q => q === k || !!ITEMS[q] && ITEMS[q].base === k; return this.p.hands.some(h => h.k === 'box' && is(h.item)) ? 'in your hands' : S.paid.some(is) ? 'paid, not in the car yet' : S.trunk.some(is) ? 'in the trunk of your car' : S.porch.some(is) ? 'inside the kitchen door' : S.order && S.order.L.some(is) ? 'on its way' : ''; };
P.carried = function () { this.s.carry = this.p.hands.filter(h => h.k === 'box').map(h => [h.item, h.dl ? 1 : 0]); };
const count = P.count; P.count = function () { count.call(this); for (const q of this.s.list) q.got = !!this.whereIs(q.k); };
const save = P.save; P.save = function () { this.carried(); return save.call(this); };

/* ---------- saving ---------- */
const load = G.load; G.load = t => { const n = load(t); if (!n) return n; let o; try { o = JSON.parse(t); } catch (e) { return n; } n.auto = o.auto !== false; n.autoDay = Number.isFinite(o.autoDay) ? clamp(o.autoDay, 0, 1e5) : 0; n.carry = []; if (Array.isArray(o.carry)) for (const q of o.carry.slice(0, 12)) if (Array.isArray(q) && own(ITEMS, q[0])) (q[1] === 1 ? n.porch : n.trunk).push(q[0]); /* what you had in your hands */ return n; };
for (const k in UPS) if (UPS[k].role === 'waiter') UPS[k].desc = UPS[k].desc.replace('The till is yours.', 'Works the till too once you have a cook.'); for (const k in UPS) if (UPS[k].role === 'cook') UPS[k].desc = UPS[k].desc.replace(' $60 a day.', ' With a cook the diner runs without you. $60 a day.');
Object.assign(G, { MOSTEAT, BITES });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
