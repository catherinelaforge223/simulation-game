/* Copper Pot Kitchens: the kitchen shop next to the bowling alley. Better machines for the diner, appliances for your kitchen at home, and utensils.
   The rules only, so it also runs in Node. What it looks like and the screens are in cookshoplooks.js. */
(function (root) {
'use strict';
const G = root.G, { SOLID, inside } = G, P = G.Sim.prototype, own = (T, k) => Object.prototype.hasOwnProperty.call(T, k);
const COOKSHOP = { x0: 26.1, x1: 30.9, z0: -24, z1: -15, h: 3.5, door: { x: 28.5, z: -15 } }, KTILL = { x: 28.5, z: -22.2 }, KTABLE = { x: 28.5, z: -18.6 };
{ const s = SOLID.find(s => s.kind === 'house' && s.x0 === COOKSHOP.x0 && s.z0 === COOKSHOP.z0); s.open = 1; s.up = 'never'; s.sign = 'Copper Pot Kitchens';
  const { x0, x1, z0, z1, h, door: D } = COOKSHOP, w = .3, put = (a, b, c, d, y = h) => SOLID.push({ kind: 'place', x0: a, z0: b, x1: c, z1: d, h: y }); put(x0, z0, x0 + w, z1); put(x1 - w, z0, x1, z1); put(x0, z0, x1, z0 + w); put(x0, z1 - w, D.x - .86, z1); put(D.x + .86, z1 - w, x1, z1);
  put(x0 + w, z0 + w, x0 + w + .75, -16.4, 1.8); put(x1 - w - .8, z0 + w, x1 - w, -16.4, 1.8); put(KTILL.x - .8, KTILL.z - .3, KTILL.x + .8, KTILL.z + .3, 1.1); put(KTABLE.x - .35, KTABLE.z - .8, KTABLE.x + .35, KTABLE.z + .8, 1); }
G.WAYS.push({ id: 'cookshop', x: COOKSHOP.door.x, z: COOKSHOP.z1 - .15, ax: 'z', r: 2, w: 1 });

/* cat: diner = machines, tool = utensils for the diner, home = appliances for your kitchen, small = things for your counter.
   at = the machines it works on and fast = how long they still take. cosy = comfort at home. make = what you can make with it */
const KIT = {
  progrill: { cat: 'diner', name: 'Pro grill', price: 900, at: ['grill'], fast: .75, text: 'Every grill cooks a quarter faster.' }, turbofryer: { cat: 'diner', name: 'Turbo fryer', price: 850, at: ['fryer'], fast: .75, text: 'Every fryer is done a quarter faster.' },
  convection: { cat: 'diner', name: 'Convection oven', price: 950, at: ['oven'], fast: .7, need: 'oven', text: 'Pies and pizzas bake almost a third faster.' }, barista: { cat: 'diner', name: 'Barista coffee machine', price: 600, at: ['coffee'], fast: .5, text: 'Coffee pours twice as fast.' },
  blender: { cat: 'diner', name: 'Power blender', price: 380, at: ['shake'], fast: .6, text: 'Shakes and sundaes are ready sooner.' }, ecofridge: { cat: 'diner', name: 'Energy-saving fridge', price: 700, text: 'Gas and electricity cost $10 less every day.' },
  knives: { cat: 'tool', name: "Chef's knives", price: 140, at: ['prep'], fast: .7, text: 'Salads are chopped almost a third faster.' }, scale: { cat: 'tool', name: 'Kitchen scale', price: 160, text: 'Less is wasted: about one dish in eight uses up no groceries.' },
  china: { cat: 'tool', name: 'Diner china', price: 320, text: 'Food looks better on it, so reviews are a little better.' }, copperpans: { cat: 'tool', name: 'Copper pans', price: 240, text: 'They hang where guests can see them. Every table tips $2 more.' },
  hfridge: { cat: 'home', name: 'Retro fridge', price: 650, cosy: 6, text: 'Round corners and a chrome handle.' }, hrange: { cat: 'home', name: 'Gas range', price: 780, cosy: 7, text: 'A big oven and brass knobs.' }, dishwasher: { cat: 'home', name: 'Dishwasher', price: 480, cosy: 4, text: 'It does the dishes. You do not.' }, microwave: { cat: 'home', name: 'Microwave', price: 140, cosy: 2, text: 'Fits under the cupboards, over the stove.' },
  espresso: { cat: 'home', name: 'Espresso machine', price: 340, cosy: 4, make: { name: 'an espresso', fx: 'pep' }, text: 'Make an espresso at home.' }, mixer: { cat: 'home', name: 'Stand mixer', price: 260, cosy: 3, make: { name: 'a batch of cookies', fx: 'cheer' }, text: 'Bake cookies at home.' },
  kettle: { cat: 'small', name: 'Copper kettle', price: 45, cosy: 2, make: { name: 'a pot of tea', fx: 'calm' }, text: 'Make tea at home.' }, toaster: { cat: 'small', name: 'Red toaster', price: 50, cosy: 2, text: 'Two slices at a time.' }, block: { cat: 'small', name: 'Knife block', price: 60, cosy: 1, text: 'Five knives in a block of beech.' },
  spice: { cat: 'small', name: 'Spice rack', price: 35, cosy: 1, text: 'Eight little jars for the wall.' }, crock: { cat: 'small', name: 'Spoons and spatulas', price: 25, cosy: 1, text: 'In a crock by the sink.' }, bowl: { cat: 'small', name: 'Fruit bowl', price: 20, cosy: 1, text: 'It is always full.' } };
for (const k in KIT) KIT[k].id = k;
const FORDINER = k => KIT[k].cat === 'diner' || KIT[k].cat === 'tool', LESS = 10;
G.TESTCASH = Math.ceil((G.TESTCASH + 2 * Object.values(KIT).reduce((a, o) => a + o.price, 0)) / 1e4) * 1e4;

Object.defineProperty(P, 'kit', { get() { return this.s.kit || (this.s.kit = []); } });
P.hasKit = function (k) { return this.kit.includes(k) && !(this.s.theirs && FORDINER(k)); };
P.noKit = function (k) { // why you can't buy it, or null
  if (!own(KIT, k)) return 'There is no such thing'; const I = KIT[k], S = this.s; if (this.kit.includes(k)) return 'You have that one already'; if (S.theirs && FORDINER(k)) return 'The diner is not yours'; if (I.need && !this.has(I.need)) return 'You need an oven in the diner first'; return S.cash < I.price ? 'You need $' + Math.ceil(I.price - S.cash) + ' more' : null;
};
P.buyKit = function (k) {
  const no = this.noKit(k); if (no) return no; const I = KIT[k], S = this.s; S.cash -= I.price; S.log.other += I.price; this.kit.push(k); this.homeWalls(); this.fx('cash', this.p.x, this.p.z, { n: -I.price });
  this.say(I.name + (/s$/.test(I.name) ? ' are' : ' is') + ' yours. ' + (FORDINER(k) ? 'You will find it in the diner.' : 'You will find it in your kitchen at home.').replace('it', /s$/.test(I.name) ? 'them' : 'it')); this.ev.push({ k: 'records' }); this.save(); return null;
};
P.canMake = function () { return this.kit.filter(k => KIT[k].make); };
P.makeAtHome = function (k) { if (!own(KIT, k) || !KIT[k].make || !this.kit.includes(k)) return 'You have nothing to make that with'; const M = KIT[k].make, was = this.treated(M.fx); (this.s.treat || (this.s.treat = {}))[M.fx] = this.s.day; this.fx('pour', this.p.x, this.p.z); this.say('You made ' + M.name + '. ' + (was ? 'You feel as good as before.' : G.PEP[M.fx] + '.')); this.save(); return null; };

/* ---------- what it does ---------- */
const FAST = {}; for (const k in KIT) for (const a of KIT[k].at || []) FAST[a] = k;
const start = P.start; P.start = function (s, d) {
  const n = s.jobs.length, no = start.call(this, s, d); if (no) return no; const k = FAST[s.kind]; if (k && this.hasKit(k)) for (const j of s.jobs.slice(n)) j.T *= KIT[k].fast;
  if (this.hasKit('scale') && Math.random() < .125) { for (const [i, c] of Object.entries(G.DISH[d].use)) this.s.stock[i] = (this.s.stock[i] || 0) + c; this.count(); } return no;
};
const payup = P.payup; P.payup = function (g) { if (this.hasKit('copperpans')) g.xt = (g.xt || 0) + 2; if (this.hasKit('china')) g.xs = (g.xs || 0) + .15; return payup.call(this, g); };
const sleep = P.sleep; P.sleep = function (...a) { // the fridge that uses less
  const S = this.s, day = S.day, n = this.ev.length, r = sleep.apply(this, a); if (S.day === day || !this.hasKit('ecofridge')) return r; const e = this.ev.slice(n).find(e => e.k === 'night'), h = S.history[S.history.length - 1]; if (!e) return r;
  S.cash += LESS; e.sum.upkeep -= LESS; e.sum.net += LESS; e.sum.cash = S.cash; if (h) h.net = e.sum.net; S.best = Math.max(S.best, e.sum.net); this.save(); return r;
};
const comfort = Object.getOwnPropertyDescriptor(P, 'comfort').get; Object.defineProperty(P, 'comfort', { get() { return comfort.call(this) + this.kit.reduce((a, k) => a + (KIT[k].cosy || 0), 0); } });
const homeFurn = P.homeFurn; P.homeFurn = function () { const L = homeFurn.call(this); if (this.kit.includes('hfridge')) { const f = L.find(f => f.k === 'kitchen'); L.push({ k: 'hfridge', x: f.x, z: f.z - 1.66, w: .68, d: .66, solid: 1 }); const c = L.find(f => f.k === 'catbed'); if (c && this.s.home === 0) { c.x += .62; c.z -= .6; } else if (c && this.s.home === 1) c.z -= .1; /* the cat's bed makes room */ } return L; }; // next to the counter
const load = G.load; G.load = t => { const n = load(t); if (!n) return n; n.kit = []; let o; try { o = JSON.parse(t); } catch (e) { return n; } if (Array.isArray(o.kit)) n.kit = [...new Set(o.kit)].filter(k => typeof k === 'string' && own(KIT, k)); return n; };

/* ---------- what you can point at ---------- */
const where = Object.getOwnPropertyDescriptor(P, 'where').get; Object.defineProperty(P, 'where', { get() { const w = where.call(this); return w === 'town' && inside(COOKSHOP, this.p) ? 'cookshop' : w; } });
const things = P.things; P.things = function () {
  const p = this.p, L = things.call(this); if (p.in || p.sit) return L; const w = this.where, put = (id, x, z, y, text, menu, cat) => L.push({ id, x, z, y, text, act: () => this.ev.push({ k: 'open', menu, id: cat }), r: 2.2 });
  if (w === 'home' && this.canMake().length && !this.inLift() && p.z < G.HOMEZ + G.HOMES[this.s.home].d / 2) { const f = this.homeFurn().find(f => f.k === 'kitchen'); put('brew', f.x + .2, f.z, 1.05, 'Make something in your kitchen', 'brew'); }
  if (w !== 'cookshop') return L; for (const [i, z] of [-20.9, -17.6].entries()) { put('k-home' + i, 26.9, z, 1.1, 'Look at appliances for your home', 'cookshop', 'home'); put('k-diner' + i, 30.1, z, 1.1, 'Look at machines for the diner', 'cookshop', 'diner'); }
  put('k-tools', KTABLE.x, KTABLE.z, 1.05, 'Look at the utensils', 'cookshop', 'tool'); put('k-till', KTILL.x, KTILL.z, 1.2, 'Ask at the counter', 'cookshop', 'small'); return L;
};
Object.assign(G, { COOKSHOP, KTILL, KTABLE, KIT });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
