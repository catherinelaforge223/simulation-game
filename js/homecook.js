/* Eating and cooking at home. You need two meals a day. What you did not eat at home or in your own diner you buy as takeout, and that costs more.
   Groceries for home come from the supermarket: they go from your car into your own pantry, apart from what is in the diner. The rules only, so it also runs in Node; the screens are in homecooklooks.js. */
(function (root) {
'use strict';
const G = root.G, { DISH, ITEMS, clamp, HOME_DOOR } = G, P = G.Sim.prototype, own = (T, k) => Object.prototype.hasOwnProperty.call(T, k), hyp = Math.hypot, low = k => ITEMS[k].name.toLowerCase();
const MEALS = 2, TAKEOUT = 12, CHEAP = 5, ROOM = 48, BOXES = 4, SPARE = 60; // meals a day, what a meal costs when you buy it, and in hard mode, where you live on a small paycheck, portions of one thing in your pantry, leftovers in the fridge, money that takeout never touches
const step = (say, does, zone, wide) => ({ say, does, zone, wide }); // what to do, the word on the button, where the green part of the bar begins and how wide it is
const COOK = { // what you can cook at home, what it does for you, and the three things you have to do well
  eggs: ['pep', step('The butter is melting. Crack the eggs when it foams.', 'Crack', 44, 20), step('Take them off before the yolks go hard.', 'Take off', 58, 18), step('Catch the toast.', 'Catch', 66, 18)],
  omelet: ['pep', step('Beat the eggs until they are smooth.', 'Stop beating', 46, 20), step('Put the cheese on while the top is still soft.', 'Add cheese', 36, 18), step('Fold it over.', 'Fold', 56, 16)],
  pancakes: ['cheer', step('Stir the batter. A few lumps are fine.', 'Stop stirring', 40, 20), step('Bubbles on top. Flip!', 'Flip', 52, 16), step('Golden on both sides?', 'Take off', 62, 18)],
  waffles: ['cheer', step('Stir the batter until it is smooth.', 'Stop stirring', 48, 20), step('Pour just enough into the iron.', 'Stop pouring', 60, 16), step('No more steam. Open it!', 'Open', 68, 18)],
  cheese: ['calm', step('Butter the bread to the edges.', 'Done', 50, 22), step('The first side is brown. Flip!', 'Flip', 46, 16), step('The cheese is melting.', 'Take off', 60, 18)],
  soup: ['calm', step('Soften the onions. Not brown!', 'Add tomatoes', 34, 18), step('Let it simmer.', 'Turn it down', 52, 20), step('Stir in the milk.', 'Stop pouring', 44, 16)],
  salad: ['pep', step('Chop the lettuce.', 'Chop', 42, 20), step('Slice the tomatoes.', 'Slice', 54, 18), step('A little dressing.', 'Stop pouring', 30, 16)],
  club: ['cheer', step('Fry the chicken until it is golden.', 'Take off', 60, 18), step('Toast the bread.', 'Catch', 50, 18), step('Stack it, and one straight cut.', 'Cut', 45, 12)],
  mac: ['calm', step('Boil the pasta. It should still have a little bite.', 'Drain', 58, 18), step('Melt the cheese into the milk.', 'Stop stirring', 48, 18), step('Fold it all together.', 'Done', 40, 22)],
  spaghetti: ['cheer', step('Roll the meatballs, all the same size.', 'Done', 48, 20), step('Brown them on every side.', 'Add sauce', 56, 18), step('Boil the spaghetti. Not too soft!', 'Drain', 62, 16)],
  tacos: ['cheer', step('Brown the meat with a bit of spice.', 'Take off', 54, 18), step('Warm the tortillas.', 'Flip', 40, 16), step('Fill them. Not too full!', 'Stop', 50, 18)],
  burger: ['cheer', step('The pan is hot. In goes the patty.', 'Flip', 50, 18), step('Pink in the middle.', 'Take off', 60, 16), step('Toast the bun.', 'Catch', 44, 18)],
  pizza: ['cheer', step('Stretch the dough.', 'Stop', 52, 20), step('Spread the sauce, not too close to the edge.', 'Stop', 60, 16), step('The cheese bubbles.', 'Take out', 66, 18)],
  fish: ['pep', step('Dip the fish in the batter.', 'Lift out', 40, 20), step('Fry the potatoes first.', 'Take out', 54, 18), step('Now the fish, until it is crisp.', 'Take out', 64, 16)],
  steak: ['cheer', step('A very hot pan. Flip it once.', 'Flip', 50, 16), step('Butter on top.', 'Take off', 58, 14), step('Let the meat rest.', 'Cut', 70, 18)],
  pepperoni: ['cheer', step('Stretch the dough.', 'Stop', 52, 20), step('Sauce, cheese, and pepperoni all the way to the edge.', 'Stop', 58, 16), step('The pepperoni curls up and the cheese bubbles.', 'Take out', 66, 18)],
  veggie: ['pep', step('Slice the tomatoes and onions, nice and thin.', 'Done', 46, 20), step('Stretch the dough.', 'Stop', 52, 18), step('The crust is getting brown.', 'Take out', 64, 18)],
  hotdog: ['cheer', step('Roll the hot dogs around in the pan.', 'Take off', 56, 18), step('Toast the buns.', 'Catch', 46, 18), step('One line of mustard.', 'Stop', 38, 16)],
  chicken: ['pep', step('Fry the potatoes first.', 'Take out', 54, 18), step('Now the chicken, until it is crisp.', 'Take out', 64, 16), step('A little salt.', 'Stop', 32, 16)],
  pie: ['calm', step('Roll out the crust.', 'Stop', 50, 20), step('Fill it with apples.', 'Stop', 60, 18), step('It smells of cinnamon.', 'Take out', 68, 18)],
  cherry: ['cheer', step('Roll out the crust.', 'Stop', 50, 20), step('Cook the cherries until they are thick.', 'Take off', 56, 18), step('The juice bubbles through the top.', 'Take out', 68, 16)],
  pumpkin: ['calm', step('Roll out the crust.', 'Stop', 50, 20), step('Stir the pumpkin and milk until it is smooth.', 'Stop stirring', 48, 20), step('Only the middle still wobbles.', 'Take out', 64, 16)],
  sundae: ['cheer', step('Let the ice cream get a little soft.', 'Scoop', 34, 18), step('Pour the chocolate sauce.', 'Stop pouring', 52, 18), step('Whipped cream. Higher!', 'Stop', 66, 16)] };
const NEEDED = new Set(Object.keys(COOK).flatMap(d => Object.keys(DISH[d].use))), plain = k => own(ITEMS, k) && k.startsWith('f:') ? k.slice(2) : k, eatable = k => NEEDED.has(plain(k)); // fresh bread is bread
const count = v => Number.isFinite(v) ? v : 0;

Object.defineProperty(P, 'food', { get() { const S = this.s, F = S.home1 || (S.home1 = {}); F.pantry = F.pantry || {}; F.left = F.left || []; F.want = F.want || []; if (F.day !== S.day) { F.day = S.day; F.ate = 0; } return F; } }); // your pantry, leftovers, shopping list and what you ate today
Object.defineProperty(P, 'takeout', { get() { return this.s.hard ? CHEAP : TAKEOUT; } });
P.homeCost = d => Object.entries(DISH[d].use).reduce((a, [k, n]) => a + ITEMS[k].price / ITEMS[k].n * n, 0); // what the groceries for it cost
P.homeMiss = function (d) { const F = this.food; return Object.entries(DISH[d].use).filter(([k, n]) => count(F.pantry[k]) < n).map(([k]) => k); };
P.homeKitchen = function () { const w = this.where; return w === 'home' || w === 'house'; };
/* groceries: from your car, if it is outside, or from your hands */
P.carHome = function () { const p = this.where === 'home' ? HOME_DOOR : this.p; return hyp(this.car.x - p.x, this.car.z - p.z) < 50; };
P.toBring = function () { return this.p.hands.filter(h => h.k === 'box' && eatable(h.item)).map(h => h.item).concat(this.carHome() ? this.s.trunk.concat(this.s.paid).filter(eatable) : []); };
P.bringIn = function (k) { // one pack, or everything that fits
  if (!this.homeKitchen()) return 'Do that at home'; const F = this.food, S = this.s, L = k ? [k] : this.toBring(), got = []; if (!L.length) return 'There are no groceries to bring in';
  for (const i of L) {
    if (!eatable(i)) continue; const id = plain(i), n = ITEMS[i].n; if (count(F.pantry[id]) + n > ROOM) continue; const h = this.p.hands.findIndex(h => h.k === 'box' && h.item === i), near = this.carHome(), t = near ? S.trunk.indexOf(i) : -1, b = near ? S.paid.indexOf(i) : -1;
    if (h >= 0) this.p.hands.splice(h, 1); else if (t >= 0) S.trunk.splice(t, 1); else if (b >= 0) S.paid.splice(b, 1); else continue; F.pantry[id] = count(F.pantry[id]) + n; F.want = F.want.filter(q => q !== id); got.push(id);
  }
  if (!got.length) return 'Your pantry is full'; this.fx('pick', this.p.x, this.p.z); this.say('In your pantry: ' + [...new Set(got)].map(low).join(', ') + '.'); this.save(); return null;
};
const unpack = P.unpack; P.unpack = function (L) { // what you carry in: pet things as always, groceries into the pantry, and what you cannot use here stays in your hands
  const pets = L.filter(k => ITEMS[k].pet), F = this.food, got = [], rest = []; if (pets.length) unpack.call(this, pets); for (const i of L) { if (ITEMS[i].pet) continue; const id = plain(i), n = ITEMS[i].n; if (!eatable(i) || count(F.pantry[id]) + n > ROOM) { rest.push(i); continue; } F.pantry[id] = count(F.pantry[id]) + n; F.want = F.want.filter(q => q !== id); got.push(id); }
  if (got.length) { this.fx('pick', this.p.x, this.p.z); this.say('In your pantry: ' + [...new Set(got)].map(low).join(', ') + '.'); } if (rest.length) { this.p.hands.push(...rest.map(item => ({ k: 'box', item }))); const no = rest.filter(i => !eatable(i)); this.say(no.length ? 'You have no recipe at home for: ' + [...new Set(no)].map(low).join(', ') + '.' : 'Your pantry is full.'); } if (got.length) this.save();
};
const frame = P.step; P.step = function (dt, inp) { // through your own front door
  frame.call(this, dt, inp); const w = this.where, was = this._hk; this._hk = w; if (w === 'house' && was && was !== w && !this.p.in && this.p.hands.some(h => h.k === 'box')) this.unpack(this.p.hands.splice(0).map(h => h.item));
};
P.wantHome = function (d) { // what is missing for a dish goes on your shopping list
  if (!own(COOK, d)) return 'There is no such dish'; const F = this.food, L = this.homeMiss(d).filter(k => !F.want.includes(k)); if (!L.length) return 'That is on your list already'; F.want.push(...L); this.say('On your shopping list: ' + L.map(low).join(', ') + '. Greenleaf Market has ' + (L.length > 1 ? 'them.' : 'it.')); this.save(); return null;
};
const shopping = P.shopping; P.shopping = function () { const S = this.s, L = shopping.call(this); for (const k of this.food.want) if (!L.some(q => q.k === k)) L.push({ k, got: S.trunk.includes(k) || S.paid.includes(k), n: S.cart[k] || 0, home: 1 }); return L; };
/* cooking and eating */
P.ateMeal = function (fx) { const F = this.food, was = this.treated(fx); F.ate = Math.min(9, F.ate + 1); (this.s.treat || (this.s.treat = {}))[fx] = this.s.day; return was ? '' : ' ' + G.PEP[fx] + '.'; };
P.cookHome = function (d, good) { // good = how many of the three steps went well. All three: enough for another day
  if (!own(COOK, d)) return 'There is no such dish'; if (!this.homeKitchen()) return 'Do that at home'; const F = this.food, no = this.homeMiss(d); if (no.length) return 'You have no ' + no.map(low).join(' and no '); for (const [k, n] of Object.entries(DISH[d].use)) if (!(F.pantry[k] -= n)) delete F.pantry[k];
  const more = this.ateMeal(COOK[d][0]), extra = good >= 3 && F.left.length < BOXES; if (extra) F.left.push(d); this.fx('ding', this.p.x, this.p.z); this.say(DISH[d].name + (good >= 3 ? ', cooked just right.' : good ? ', and it tastes good.' : '. A bit burnt, but it fills you up.') + more + (extra ? ' There is a box left over in the fridge.' : '')); this.save(); return null;
};
P.eatLeft = function (i) { const F = this.food, d = F.left[i]; if (!d) return 'There is nothing left'; if (!this.homeKitchen()) return 'Do that at home'; F.left.splice(i, 1); this.fx('pick', this.p.x, this.p.z); this.say(DISH[d].name + ', warmed up. Just as good the second time.' + this.ateMeal(COOK[d][0])); this.save(); return null; };
const bite = P.bite; P.bite = function (...a) { // a meal in the diner counts too
  const g = this.mine, r = bite.apply(this, a); if (g && g.items && !this.guests.includes(g) && g.items.some(o => DISH[o.dish].c.includes('main'))) this.food.ate = Math.min(9, this.food.ate + 1); return r;
};
const sleep = P.sleep; P.sleep = function (...a) { // what you did not eat you bought on the way
  const S = this.s, day = S.day, ate = this.food.ate, n = this.ev.length, r = sleep.apply(this, a); if (S.day === day) return r; const e = this.ev.slice(n).find(e => e.k === 'night'), h = S.history[S.history.length - 1], cost = Math.floor(clamp(S.cash - SPARE, 0, Math.max(0, MEALS - ate) * this.takeout)); // your last money is for groceries
  if (cost > 0) { S.cash -= cost; if (e) { e.sum.takeout = cost; e.sum.net -= cost; e.sum.cash = S.cash; } if (h) h.net -= cost; if (!S.home1.told) { S.home1.told = 1; this.say('You ate takeout today. It is cheaper to cook in your own kitchen. Bring groceries home from the supermarket.'); } this.save(); } return r;
};
const load = G.load; G.load = t => {
  const n = load(t); if (!n) return n; let o; try { o = JSON.parse(t).home1; } catch (e) { return n; } n.home1 = { pantry: {}, left: [], want: [], day: n.day, ate: 0 }; if (!o || typeof o !== 'object') return n; const F = n.home1;
  if (o.pantry && typeof o.pantry === 'object') for (const k of NEEDED) if (own(o.pantry, k) && Number.isFinite(o.pantry[k])) { const v = Math.floor(clamp(o.pantry[k], 0, ROOM)); if (v) F.pantry[k] = v; }
  if (Array.isArray(o.left)) F.left = o.left.filter(d => typeof d === 'string' && own(COOK, d)).slice(0, BOXES); if (Array.isArray(o.want)) F.want = [...new Set(o.want)].filter(k => NEEDED.has(k)); if (o.day === n.day && Number.isFinite(o.ate)) F.ate = Math.floor(clamp(o.ate, 0, 9)); if (o.told) F.told = 1; return n;
};
Object.assign(G, { HOMECOOK: COOK, HOMEMEALS: MEALS, TAKEOUT });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
