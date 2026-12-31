/* The sign by the door of every shop: turn it to open or close a shop of yours. And the cart return outside the supermarket. The rules only, so it also runs in Node; shopsignslooks.js draws them. */
(function (root) {
'use strict';
const G = root.G, { SOLID, WAGON, inside } = G, P = G.Sim.prototype, hyp = Math.hypot;
/* x, out, in = where it hangs: the face on the street and the face in the shop. dir = which way the street is. get, set, on = is it yours, open it, open hours */
const own = (key, name, set, hours, opens) => ({ key, name, has: S => !!S[key].own, open: S => !!S[key].open, set: (S, on) => S[set](on), hours: S => S[hours](), opens });
const SIGNS = [
  { ...own('alley', 'Spare Time Lanes', 'alleyOpen', 'alleyHours', 600), x: 14.3, out: -12.13, in: -12.16, dir: 1 }, { ...own('crane', 'The Paper Crane', 'craneOpen', 'craneHours', 540), x: 58.14, out: -11.87, in: -11.89, dir: 1 },
  { ...own('crust', 'Sunny Crust Bakery', 'crustOpen', 'crustHours', 420), x: 148.2, out: 13.9, in: 14.33, dir: -1 }, { ...own('grocer', 'Greenleaf Market', 'grocerOpen', 'grocerHours', 420), x: 83.15, out: 46.72, in: 45.8, dir: 1 }];
for (const [key, x, out, into, dir] of [['drop', 103.86, -12.13, -12.16, 1], ['petal', 165.5, -14.14, -14.16, 1], ['mud', 186.3, -14.14, -14.16, 1], ['find', 83.86, -12.13, -12.16, 1], ['dot', 172.6, 45.35, 45.38, 1], ['chic', 136.95, 37.87, 37.83, 1], ['shear', -56.4, 16.54, 16.57, -1], ['tails', -78.4, 16.54, 16.57, -1], ['clover', 138.7, -8.2, -8.2, 1]]) {
  const D = G.KEEP[key]; SIGNS.push({ key, name: D.name, has: S => !!D.of(S).own, open: S => !!D.of(S).open, set: (S, on) => D.open(S, on), hours: S => D.hours(S), opens: D.opens, x, out, in: into, dir, post: key === 'clover' }); }
const clock = m => (m / 60 | 0) + ':' + String(m % 60).padStart(2, '0');
P.signOn = function (q) { return q.hours(this) && (!q.has(this) || q.open(this)); }; // what the sign says
P.turnSign = function (key) {
  const q = SIGNS.find(q => q.key === key); if (!q) return 'There is no such shop'; if (!q.has(this)) return 'It is not your shop'; const on = !q.open(this); q.set(this, on); this.fx('sign', q.x, q.out);
  this.say(!on ? q.name + ' is closed. Who is inside can finish.' : q.hours(this) ? q.name + ' is open.' : q.name + ' opens at ' + clock(q.opens) + '.'); return null;
};

/* ---------- the cart return, in the first bay by the right side of the car park ---------- */
const RACK = { x: 94, x0: 93.2, x1: 94.8, z0: 48.7, z1: 52, most: 6 };
for (const x of [RACK.x0, RACK.x1]) SOLID.push({ kind: 'prop', k: 'rack', x0: x - .05, x1: x + .05, z0: RACK.z0, z1: RACK.z1, h: 1 }); SOLID.push({ kind: 'prop', k: 'rack', x0: RACK.x0 + .06, x1: RACK.x1 - .06, z0: RACK.z0, z1: RACK.z0 + 1.1, h: 1 }); // the carts that stand in it
Object.defineProperty(P, 'racked', { get() { return this._racked === undefined ? 2 : this._racked; }, set(n) { this._racked = Math.max(0, Math.min(RACK.most, n)); } });
P.returnCart = function () { // push it in, or put the basket on top
  const S = this.s, k = S.wagon; if (!k) return 'You have no cart'; if (S.paid.length) return 'Put the groceries in your car first'; if (this.cartSum().n) return 'Pay first'; if (k === 'cart') this.racked++; S.wagon = ''; this.fx('cart', RACK.x, RACK.z0); this.say(k === 'cart' ? 'You brought the cart back.' : 'You left the basket at the cart return.'); return null;
};
const things = P.things; P.things = function () {
  const p = this.p, L = things.call(this); if (p.in || p.sit || p.z > 200) return L; const S = this.s, box = p.hands.length;
  for (const q of SIGNS) { if (!q.has(this) || Math.abs(p.x - q.x) > 4) continue; const o = Math.abs(p.z - q.out) > 4 ? 0 : q.dir * (p.z - (q.out + q.in) / 2) > 0 ? q.out : q.in; if (!o || box) continue; L.push({ id: 'sign-' + q.key, x: q.x, z: o, y: q.post ? 1.2 : 1.58, text: (q.open(this) ? 'Close ' : 'Open ') + q.name + (q.open(this) && !q.hours(this) ? ' (opens by itself at ' + clock(q.opens) + ')' : ''), act: () => this.turnSign(q.key), r: 2 }); }
  if (this.where === 'town' && hyp(p.x - RACK.x, p.z - RACK.z1) < 5) { const say = no => { if (no) this.say(no + '.'); }, w = S.wagon; if (w) L.push({ id: 'rack', x: RACK.x, z: RACK.z0 + 1.6, y: .8, text: S.paid.length ? 'Put the groceries in your car first' : 'Return the ' + WAGON[w].name, act: S.paid.length ? null : () => say(this.returnCart()), r: 3.2 }); else if (!box && this.racked) L.push({ id: 'rack', x: RACK.x, z: RACK.z0 + 1.2, y: .8, text: 'Take a cart', act: () => { this.racked--; this.grab('cart'); }, r: 2.6 }); }
  return L;
};
Object.assign(G, { SHOPSIGNS: SIGNS, RACK });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
