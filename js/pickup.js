/* The pickup truck: for sale in front of Hammer & Oak. It holds much more than your car. You keep both, and change at home.
   The rules only, so it also runs in Node. What it looks like is in pickuplooks.js, the driving is in sim.js. */
(function (root) {
'use strict';
const G = root.G || require('./sim.js'), P = G.Sim.prototype, B = G.BUILDER, hyp = Math.hypot, own = (T, k) => Object.prototype.hasOwnProperty.call(T, k);
const COST = 8500, PAINTJOB = 300, CAP = 90, PACKS = 64, PAINTS = [['Night black', '#14171b'], ['Barn red', '#8f2620'], ['Snow white', '#e9e8e2'], ['Lake blue', '#274a6e'], ['Forest green', '#2f4a38'], ['Desert sand', '#b09a72']], SALE = { x: 187.2, z: 12.7, h: 0 }, fresh = () => ({ own: 0, on: 0, col: 0 });
G.SOLID.push({ kind: 'sea', k: 'pickup', x0: SALE.x - 1.05, x1: SALE.x + 1.05, z0: SALE.z - 2.65, z1: SALE.z + 2.65, h: 2 });
Object.defineProperty(P, 'truck', { get() { return this.s.truck || (this.s.truck = fresh()); } });
const over = (k, f) => { const was = Object.getOwnPropertyDescriptor(P, k).get; Object.defineProperty(P, k, { configurable: true, get() { const v = was.call(this); return this.s.truck && this.s.truck.on ? f(v) : v; } }); };
over('trunkCap', v => Math.max(v, CAP)); over('tail', () => 2.85); over('nose', () => 1.72); // what it holds, where you load it, how far it reaches to the front and the back
const hold = B.hold; B.hold = S => S.truck.on ? PACKS : hold(S);
const money = n => '$' + Math.ceil(n).toLocaleString('en-US'), pay = (S, c) => { S.s.cash -= c; S.s.log.other += c; if (c) S.fx('cash', S.p.x, S.p.z, { n: -c }); }, here = S => hyp(S.car.x - SALE.x, S.car.z - SALE.z) < 40, clear = (S, on) => { const T = S.truck, was = T.on; T.on = on; const no = S.hits(S.car.x, S.car.z, S.car.h); T.on = was; return !no; };
const Q = { COST, PAINTJOB, CAP, PACKS, PAINTS, SALE };
Q.noBuy = (S, c) => { const T = S.truck; return !PAINTS[c] ? 'There is no such color' : T.own && T.col === c ? 'Yours' : S.s.cash < (T.own ? PAINTJOB : COST) ? 'You need ' + money((T.own ? PAINTJOB : COST) - S.s.cash) + ' more' : null; };
Q.buy = (S, c) => { const no = Q.noBuy(S, c); if (no) return no; const T = S.truck, first = !T.own; pay(S, first ? COST : PAINTJOB); T.own = 1; T.col = c; if (first && here(S) && clear(S, 1)) { T.on = 1; S.lid = false; S.unstick(); S.say('The pickup is yours! It stands where your car was. We bring your car home. Change there whenever you like: look at it and press Q.'); } else S.say(first ? 'The pickup is yours! It waits at your home. Look at your car there and press Q.' : 'A new color. It looks good on you!'); S.save(); return null; };
Q.noSwap = S => { const T = S.truck, W = S.house.site || S.house.add; if (!T.own) return 'You have only one car'; if (!S.byHome(45)) return 'You can only change at home'; if (T.on && S.s.trunk.length + S.s.paid.length > (S.has('van') ? 60 : 30)) return 'First take some groceries out of the truck bed'; if (T.on && W && B.packs(W.car) > hold({ trunkCap: S.has('van') ? 60 : 30 })) return 'First unload the building materials'; return clear(S, T.on ? 0 : 1) ? null : 'There is not enough room here'; };
Q.swap = S => { const no = Q.noSwap(S); if (no) return no; S.truck.on = S.truck.on ? 0 : 1; S.lid = false; S.fx('door', S.car.x, S.car.z); S.unstick(); S.say(S.truck.on ? 'You take the pickup.' : 'You take your car.'); S.save(); return null; };
const things = P.things; P.things = function () {
  const L = things.call(this), p = this.p, T = this.truck; if (p.in || p.sit || p.z > 199) return L; if (T.on) for (const t of L) { if (t.id === 'trunk') { t.text = t.text.replace('Open the trunk', 'Open the tailgate').replace('Close the trunk', 'Close the tailgate').replace('the trunk', 'the truck bed'); if (t.altText) t.altText = 'Close the tailgate'; } else if (t.id === 'car') t.text = t.text.replace('the trunk', 'the truck bed'); }
  if (T.own) { const t = L.find(t => t.id === 'car'); if (t && !t.alt && this.byHome(45)) { t.alt = () => { const no = Q.swap(this); if (no) this.say(no + '.'); }; t.altText = T.on ? 'Take your car' : 'Take your pickup'; } }
  if (hyp(p.x - SALE.x, p.z - SALE.z) < 5) L.push({ id: 'pickup', x: SALE.x, z: SALE.z, y: 1.1, text: T.own ? 'Choose a new color for your pickup' : 'This pickup is for sale, ' + money(COST), act: () => this.seaOpen('tools') ? this.ev.push({ k: 'open', menu: 'pickup' }) : this.say(this.seaHours('tools')), r: 4 }); return L;
};
const load = G.load; G.load = t => { const n = load(t); if (!n) return n; const T = n.truck = fresh(); let o; try { o = JSON.parse(t).truck; } catch (e) { return n; } if (o && typeof o === 'object' && o.own) { T.own = 1; T.on = o.on ? 1 : 0; T.col = Number.isInteger(o.col) && own(PAINTS, o.col) ? o.col : 0; } return n; };
const newState = G.newState; G.newState = (...a) => Object.assign(newState(...a), { truck: fresh() }); G.TESTCASH += 10000; G.PICKUP = Q;
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
