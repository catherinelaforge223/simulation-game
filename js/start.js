/* How a new game starts: $40,000 and one business of your own. The diner is for sale like the others when you did not begin with it.
   While S.theirs is 1 the diner belongs to somebody else: jobs.js then runs it by itself, and you go there to eat. The rules only, so it also runs in Node. */
(function (root) {
'use strict';
const G = root.G, P = G.Sim.prototype, own = (T, k) => Object.prototype.hasOwnProperty.call(T, k), START = 40000, COST = 35000;
const count = o => Object.values(o).reduce((a, v) => a + v, 0);
/* first = the first days, one thing at a time: what it says, and when it is done */
const BIZ = {
  diner: { name: 'The diner', kind: 'Diner', map: 'Diner', where: 'diner', buy: 'buyDiner', text: 'Take orders, cook, serve and clear up. Build it out with tables, machines and staff.' },
  alley: { name: 'Spare Time Lanes', kind: 'Bowling alley', map: 'Bowling', where: 'alley', buy: 'buyAlley', text: 'Check groups in, free stuck pins, oil the lanes, and bowl for free.', first: [
    ['Check in your first group', 'Wait behind or in front of the front desk. When a group comes in, look at the desk and press E. They come from 10:00.', s => s.alley.games > 0], ['Look at the books', 'Press Q at the front desk. There you set the price, hire people and buy new things for the lanes.', s => s.alley.staff.length + s.alley.up.length > 0 || s.alley.games > 5]] },
  crane: { name: 'The Paper Crane', kind: 'Bookstore', map: 'Books', where: 'books', buy: 'buyCrane', text: 'Fill the shelves, help people find a book, and work the till.', first: [
    ['Sell your first book', 'People come from 9:00. Stand at the till and press E when somebody wants to pay. Help the ones with a question.', s => s.crane.sold > 0], ['Order new books', 'Press Q at the till and choose Order books. The van brings a box, and you carry it to the right shelf.', s => s.crane.van.length + s.crane.box.length > 0 || s.crane.sold > 30]] },
  crust: { name: 'Sunny Crust Bakery', kind: 'Bakery', map: 'Bakery', where: 'crust', buy: 'buyCrust', text: 'Mix, knead, shape and bake everything yourself, and sell it warm.', first: [
    ['Bake something', 'The recipe book is in the kitchen. Choose a recipe and follow the steps. A tray that is done goes in the glass case.', s => s.crust.made > 0 || count(s.crust.n) > 0], ['Sell it', 'People come from 7:00 to 19:00. Stand at the counter and press E to pack what they want.', s => s.crust.sold > 0]] },
  drop: { name: 'Needle Drop', kind: 'Record store', map: 'Records', where: 'records', buy: 'buyDrop', text: 'Buy and sell records, clean old ones, and find the song somebody is humming.', first: [
    ['Sell your first record', 'People come from 10:00. Stand behind the till and press E when somebody wants to pay. Somebody with a ? wants to ask or sell you something.', s => s.drop.sold > 0], ['Buy a used record', 'Some people bring one along. Look at them, press E and name a price.', s => s.drop.bought > 0], ['Clean it', 'The cleaning bench is in the back on the right. Then it goes in the used crate, where people find it.', s => !s.drop.dirty.length]] },
  petal: { name: 'Petal & Stem', kind: 'Flower shop', map: 'Flowers', where: 'bloom', buy: 'buyPetal', text: 'Make bouquets by hand just as people ask, and keep the flowers fresh.', first: [
    ['Make your first bouquet', 'People come from 9:00. Somebody with a ? at the workbench wants a bouquet. Ask what they want, and take those flowers from the buckets.', s => s.petal.made > 0], ['Give the flowers water', 'Do it every day at the tall buckets along the left wall. Then far fewer wilt at night.', s => s.petal.wet > 0], ['Fill the stand', 'When nobody asks, make a bouquet you like and put it on the stand by the window.', s => s.petal.stand.length > 0 || s.petal.made > 3]] },
  grocer: { name: 'Greenleaf Market', kind: 'Supermarket', map: 'Shop', where: 'shop', buy: 'buyGrocer', text: 'Order boxes, fill the shelves, set the prices and scan at the till.', first: [
    ['Serve your first customer', 'People come from 7:00. Stand behind the till, press E to scan every item, then take their money.', s => s.grocer.served > 0], ['Order boxes', 'Press E at the till while nobody is waiting, or Q, and choose Order boxes. The truck puts them on the pallet by the carts.', s => s.grocer.van.length + s.grocer.box.length > 0], ['Fill a shelf', 'Pick up a box from the pallet when the truck has been, and carry it to its own shelf.', s => !!s.depot.held || s.grocer.sold > 60]] },
};
for (const k in BIZ) BIZ[k].id = k;

G.startGame = (name, k) => { // a new game with a business. For the diner nothing else changes: it is the game as it always was, with more money
  if (!own(BIZ, k)) k = 'diner'; const st = G.hardState(name); delete st.hard; delete st.work; Object.assign(st, { cash: START, start: k }); const s = new G.Sim(st), no = s[BIZ[k].buy](); if (no) throw Error(no); s.s.log.other = 0; return s.s;
};
P.noDiner = function () { return !this.s.theirs ? 'Yours' : this.s.cash < COST ? 'You need $' + Math.ceil(COST - this.s.cash).toLocaleString('en-US') + ' more' : null; };
P.buyDiner = function () { // you get the rooms, the counter and the first machines. The old owner takes the staff along
  const no = this.noDiner(); if (no) return no; const S = this.s, n = G.newState(S.name); if (this.mine && this.p.sit) this.standUp(); S.cash -= COST; S.log.other += COST;
  for (const k of ['stock', 'menu', 'prices', 'ups', 'layout', 'star', 'open', 'clocked', 'special', 'pies', 'fresh', 'reg', 'auto', 'greet', 'list']) S[k] = n[k]; S.hints = 1; if (S.hard) S.theirs = 0; else delete S.theirs; this.guests = []; this.pups = []; this.staff = []; this.dirty = {}; this.pass = []; this.warm = { warm: [], case: [], pizza: [] }; for (const q of this.st) q.jobs = [];
  delete S.full; this.fullMenu(); this.arrange(); this.hire(); this.ev.push({ k: 'menu' }); this.fx('cash', this.p.x, this.p.z, { n: -COST }); this.say('The diner is yours! Open it at the sign by the door, and look at the office board in the kitchen.'); this.ev.push({ k: 'built', kind: 'diner' }); this.save(); return null;
};
P.bizGoal = function () { // what to do now, for somebody with a shop and no diner
  const S = this.s, B = own(BIZ, S.start || '') && BIZ[S.start]; if (!B || !B.first || !this[S.start].own) return null; while ((S.step || 0) < B.first.length && B.first[S.step || 0][2](this)) S.step = (S.step || 0) + 1;
  const q = B.first[S.step || 0]; if (!q) return S.day === 1 ? this.s.min >= 1080 ? ['Go home and sleep', 'From 18:00 you can sleep. Home is blue on the map. At night you get the money from the till.'] : ['You are doing well', 'Keep it running, or drive around town. The other businesses are for sale too: look for the red signs in the windows.'] : null;
  if (this.where === B.where) return [q[0], q[1]]; if (this.where === 'home') return ['Go to work', 'Go out of your door and down the hall to the elevator. Press E in it. Your yellow car is outside, just to the right.']; return this.p.in ? ['Drive to ' + B.name, 'It says ' + B.map + ' on the map. Hold W to go, S to brake. Drive on the right.'] : ['Go to ' + B.name, 'It says ' + B.map + ' on the map. Look at your yellow car and press E to drive.'];
};
const load = G.load; G.load = t => { const n = load(t); if (!n) return n; let o; try { o = JSON.parse(t); } catch (e) { return n; } delete n.start; delete n.step; if (typeof o.start === 'string' && own(BIZ, o.start)) { n.start = o.start; n.step = Number.isInteger(o.step) && o.step > 0 && o.step < 9 ? o.step : 0; } return n; };
const things = P.things; P.things = function () {
  const L = things.call(this), p = this.p; if (!this.s.theirs || p.in || p.sit || this.where !== 'diner') return L; L.push({ id: 'dinerbuy', x: G.TILL.x, z: G.TILL.z, y: 1.2, text: 'Ask about buying the diner', act: () => this.ev.push({ k: 'open', menu: 'dinerbuy' }), r: 2.6 }); return L;
};
const shopping = P.shopping; P.shopping = function () { const L = shopping.call(this); return this.s.theirs ? L.filter(q => !G.ITEMS[q.k] || G.ITEMS[q.k].pet) : L; }; // you do not shop for somebody else's diner
G.TESTCASH += 2 * COST;
Object.assign(G, { BIZ, DINERCOST: COST, STARTCASH: START });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
