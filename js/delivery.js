/* Delivery orders: the phone rings while the diner is open, the cashier takes the order (or you do, if you have none), the kitchen packs it and your driver takes it out.
   Also the two people for it, a cashier and a delivery driver. The rules only, so it also runs in Node. */
(function (root) {
'use strict';
const G = root.G, { UPS, ROLES, DISH, TILL, PIECES } = G, P = G.Sim.prototype, hyp = Math.hypot;
UPS.cashier = { name: 'Cashier', role: 'cashier', cost: 350, star: 2.6, wage: 40, desc: 'Stays at the till, takes the money and answers the phone for delivery orders. $40 a day.' };
UPS.driver = { name: 'Delivery driver', role: 'driver', cost: 450, star: 2.8, wage: 50, desc: 'With a cook in the kitchen, the phone starts ringing with delivery orders, and this one takes them out. $50 a day.' };
ROLES.cashier = ['cashier']; ROLES.driver = ['driver'];
G.TESTCASH = Math.ceil((G.TESTCASH + 2 * (UPS.cashier.cost + UPS.driver.cost)) / 1e4) * 1e4;
const FEE = 4, RING = 40, DOOR = { x: -80, z: -11.7 }, low = d => DISH[d].name.toLowerCase(), list = o => o.L.map(low).join(', ');

Object.defineProperty(P, 'deliveries', { get() { return this._del || (this._del = []); }, set(v) { this._del = v; } });
P.delivering = function () { return this.crew('driver') > 0 && this.crew('cook') > 0; };
P.phoneOrder = function (rnd = Math.random) { // a new call, if the kitchen can make something
  const can = this.s.menu.filter(d => !DISH[d].slices && this.offer(d) && this.stocked(d)); if (!can.length) return null; const L = []; for (let i = 1 + Math.floor(rnd() * 3); i > 0; i--) L.push(can[Math.floor(rnd() * can.length)]);
  const o = { L, sum: L.reduce((a, d) => a + this.ask(d), 0) + FEE, state: 'ringing', t: 0 }; this.deliveries.push(o); this.fx('ding', TILL.x, TILL.z); return o;
};
P.takePhone = function (by) { // the kitchen starts on it
  const o = this.deliveries.find(o => o.state === 'ringing'); if (!o) return false; const S = this.s, need = {}; for (const d of o.L) for (const [k, n] of Object.entries(DISH[d].use)) need[k] = (need[k] || 0) + n;
  if (Object.entries(need).some(([k, n]) => (S.stock[k] || 0) < n)) { this.deliveries.splice(this.deliveries.indexOf(o), 1); this.say('A delivery order was turned down. The kitchen is short of ingredients.'); return false; }
  for (const [k, n] of Object.entries(need)) S.stock[k] -= n; this.count(); o.state = 'packing'; o.t = (10 + Math.max(...o.L.map(d => DISH[d].t || 0))) / Math.sqrt(this.crew('cook') || 1);
  this.say((by ? 'Your cashier took' : 'You took') + ' a delivery order: ' + list(o) + '. $' + o.sum + '.'); return true;
};
const phone = function (S, dt) {
  const L = this.deliveries; if (S.open && this.delivering()) { if ((this.phoneT = (this.phoneT === undefined ? 12 : this.phoneT) - dt) <= 0) { this.phoneT = 55 + Math.random() * 60; if (L.length < 3) { const o = this.phoneOrder(); if (o && !this.crew('cashier')) this.say('The phone is ringing: a delivery order. Answer it at the till.'); } } }
  for (const o of [...L]) {
    if (o.state === 'ringing') { o.t += dt; if (this.crew('cashier') && o.t > 3) this.takePhone(true); else if (o.t > RING) { L.splice(L.indexOf(o), 1); this.say('Nobody answered the phone. That delivery order went elsewhere.'); } }
    else if (o.state === 'packing' && (o.t -= dt) <= 0) { o.state = 'ready'; this.fx('plate', TILL.x, TILL.z); }
    else if (o.state === 'out' && (!this.staff.some(w => w.k === 'driver' && w.order === o))) L.splice(L.indexOf(o), 1); // the driver was let go
  }
};
const step = P.step; P.step = function (dt, inp) { step.call(this, dt, inp); phone.call(this, this.s, dt); };
const post = P.post; P.post = function (w) { if (w.k === 'cashier') return TILL.by; if (w.k === 'driver') return TILL.line[3]; return post.call(this, w); };
const staffTill = P.staffTill; P.staffTill = function (w) { return this.crew('cashier') ? false : staffTill.call(this, w); };
const work = P.work; P.work = function (w, dt) {
  if (w.k !== 'cashier' && w.k !== 'driver') return work.call(this, w, dt);
  if (w.k === 'driver' && w.away > 0) { if ((w.away -= dt) <= 0) { const o = w.order, i = this.deliveries.indexOf(o); w.away = 0; w.order = null; if (i >= 0) { this.deliveries.splice(i, 1); const tip = Math.round((o.sum - FEE) * .15), S = this.s; S.cash += o.sum + tip; S.log.in += o.sum; S.log.tips += tip; this.fx('cash', DOOR.x, DOOR.z, { n: o.sum + tip }); this.say('Delivered: ' + list(o) + '. $' + o.sum + ' and a $' + tip + ' tip.'); this.save(); } } return; }
  if (w.path.length || w.job || w.wait > 0) return work.call(this, w, dt); w.walk = 0; const by = this.post(w), go = (p, turn, act) => { w.path = this.route(w, p); w.turn = turn; w.job = { do: act }; };
  if (w.k === 'driver') { const o = w.order || this.deliveries.find(o => o.state === 'ready'); if (o) { w.order = o; o.state = 'out'; return go(TILL.by, 0, () => go(DOOR, 0, () => { w.away = 25 + Math.random() * 20; })); } }
  if (hyp(w.x - by.x, w.z - by.z) > .3) return go(by, w.k === 'cashier' ? Math.atan2(TILL.x - by.x, TILL.z - by.z) : 0, () => {});
  if (w.k === 'cashier') { const g = this.line()[0], me = this.where === 'diner' && !this.p.sit && !this.p.in && hyp(this.p.x - by.x, this.p.z - by.z) < .8; if (g && g.ready && !me) { if (g.due === undefined) g.due = this.t; if (this.t - g.due > 1.5) this.ring(); } }
};
const sleep = P.sleep; P.sleep = function (...a) { const r = sleep.apply(this, a); this.deliveries = []; this.phoneT = undefined; for (const w of this.staff) { w.away = 0; w.order = null; } return r; };
const things = P.things; P.things = function () {
  const L = things.call(this), p = this.p; if (p.in || p.sit || this.where !== 'diner' || !this.deliveries.some(o => o.state === 'ringing')) return L;
  L.push({ id: 'phone', x: TILL.by.x, z: TILL.by.z, y: 1.2, text: 'Answer the phone', act: () => this.takePhone(false), r: 2.2 }); return L;
};
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
