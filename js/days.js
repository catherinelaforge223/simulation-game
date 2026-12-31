/* What changes with the day: the four seasons with their own dishes, breakfast, lunch and dinner, and the regulars, who come back and get to know you.
   The rules only, so it also runs in Node. What the seasons look like is in seasons.js. */
(function (root) {
'use strict';
const G = root.G, { DISH, ITEMS, SEATS, clamp } = G, P = G.Sim.prototype, own = (T, k) => Object.prototype.hasOwnProperty.call(T, k), low = d => DISH[d].name.toLowerCase();

/* ---------- the calendar. Day 1 is a Monday in spring, and a season is a week long ---------- */
const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'], LONG = 7;
const seasonOf = day => Math.floor((day - 1) / LONG) % 4, weekday = day => (day - 1) % 7;
Object.defineProperty(P, 'season', { get() { return seasonOf(this.s.day); } }); Object.defineProperty(P, 'weekday', { get() { return weekday(this.s.day); } });

/* ---------- four dishes that you only sell in their season. What goes in them comes from the farm stand and the farmers market ---------- */
const CROP = { berries: { name: 'Strawberries', price: 11, n: 8, col: '#d8283c', cold: 1, season: 0 }, lemons: { name: 'Lemons', price: 8, n: 8, col: '#f2d13c', season: 1 }, squash: { name: 'Winter squash', price: 11, n: 8, col: '#d98a2c', season: 2 }, cocoa: { name: 'Cocoa and marshmallows', price: 10, n: 8, col: '#6b3f28', season: 3 } };
for (const k in CROP) Object.defineProperty(ITEMS, k, { value: CROP[k], enumerable: false }); // the supermarket and its computer do not have them
Object.assign(DISH, {
  shortcake: { name: 'Strawberry shortcake', at: 'prep', t: 6, price: 10, use: { berries: 1, flour: 1, milk: 1 }, c: 'dessert', cost: 140, star: 2, season: 0 }, lemonade: { name: 'Fresh lemonade', at: 'soda', t: 3, price: 6, use: { lemons: 1 }, c: 'drink', cost: 110, star: 2, drink: 1, season: 1 },
  squash: { name: 'Squash hash and eggs', at: 'grill', t: 9, price: 15, use: { squash: 1, eggs: 1 }, c: 'main', cost: 180, star: 2, season: 2 }, cocoa: { name: 'Hot chocolate', at: 'coffee', t: 4, price: 6, use: { cocoa: 1, milk: 1 }, c: 'drink', cost: 110, star: 2, drink: 1, season: 3 } });
const SEASONAL = Object.keys(DISH).filter(d => DISH[d].season !== undefined);
P.seasonMenu = function () { // only what is in season is on the menu. The recipes stay yours
  const S = this.s; S.menu = S.menu.filter(d => !SEASONAL.includes(d)).concat(S.seas.filter(d => DISH[d].season === this.season)); S.out = S.out.filter(d => S.menu.includes(d)); S.list = S.list.filter(q => !CROP[q.k] || S.menu.some(d => DISH[d].use[q.k])); this.ev.push({ k: 'menu' });
};
const why = P.why; P.why = function (kind, id) { return kind === 'dish' && this.s.seas.includes(id) ? 'Yours' : why.call(this, kind, id); };
const buy = P.buy; P.buy = function (kind, id) { const no = buy.call(this, kind, id); if (!no && kind === 'dish' && SEASONAL.includes(id)) { this.s.seas.push(id); this.seasonMenu(); this.say(DISH[id].season === this.season ? low(id)[0].toUpperCase() + low(id).slice(1) + ' is on the menu. What goes in it is at the farm stand.' : 'You know how to make it now. It goes on the menu in ' + SEASONS[DISH[id].season].toLowerCase() + '.'); this.save(); } return no; };

/* ---------- breakfast, lunch and dinner ---------- */
const MEALS = [['Breakfast', 6, 11, ['eggs', 'pancakes', 'omelet', 'waffles', 'coffee', 'cocoa']], ['Lunch', 11, 16, ['burger', 'cheese', 'hotdog', 'salad', 'club', 'tacos', 'soup', 'fries', 'rings', 'soda', 'lemonade', 'shake']], ['Dinner', 16, 24, ['steak', 'chicken', 'spaghetti', 'mac', 'fish', 'pizza', 'veggie', 'pepperoni', 'squash', 'pie', 'cherry', 'pumpkin', 'shortcake', 'sundae']]].map(([name, a, b, of]) => ({ name, a, b, of }));
const mealAt = h => MEALS.findIndex(m => h < m.b), LIKE = { eggs: [4, .5, .35], pancakes: [4.5, .5, .4], coffee: [3.4, 1, 1], cocoa: [2.4, 1.6, 1.8], burger: [.7, 2.2, 1.3], cheese: [.8, 1.9, 1], hotdog: [.5, 2.1, 1], salad: [.5, 1.8, 1.3], fries: [.7, 1.8, 1.4], rings: [.5, 1.6, 1.4], soda: [.8, 1.7, 1.4], lemonade: [1, 2.6, 1.8], shake: [.6, 1.6, 1.3], steak: [.1, .5, 2.7], chicken: [.2, 1.1, 2.4], pizza: [.15, 1.2, 2], veggie: [.15, 1.1, 1.9], pepperoni: [.15, 1.1, 2], squash: [1.4, 1.5, 2.6], pie: [.5, .9, 1.4], cherry: [.5, .9, 1.4], pumpkin: [.5, .9, 1.5], shortcake: [.9, 1.4, 1.9], sundae: [.3, 1.1, 1.2], omelet: [3.6, .5, .35], waffles: [3.8, .5, .4], soup: [.3, 1.6, 1.4], club: [.4, 1.9, .9], tacos: [.2, 1.7, 1.8], mac: [.1, 1.2, 1.9], spaghetti: [.1, .8, 2.4], fish: [.1, 1, 2.3] };
Object.defineProperty(P, 'meal', { get() { return Math.max(0, mealAt((this.s.min / 60) % 24)); } });
P.likes = function (d) { const L = LIKE[d]; return L ? L[this.meal] : 1.3; }; // how much guests feel like it at this time of day
P.mealOf = d => MEALS.findIndex(m => m.of.includes(d));
const crowd = P.crowd; P.crowd = function () { const h = this.s.min / 60; return crowd.call(this) * (1 + .7 * Math.exp(-((h - 12.4) ** 2) / .35)); }; // everybody has the same lunch break
const arrive = P.arrive; P.arrive = function (want) { // alone at breakfast, with the family at dinner
  if (!want) { const m = this.meal, r = Math.random(); if (m === 0 && r < .45) want = 1; else if (m === 2 && r < .4) want = 2 + (Math.random() * 3 | 0); } return arrive.call(this, want);
};
const NOTE = [[660, 'Breakfast is over. Lunch guests want burgers, sandwiches and salads.'], [710, 'The noon rush is about to start.'], [960, 'Dinner time: bigger parties, who want steak, chicken and pizza.']];

/* ---------- the regulars ---------- */
// tone = what they look like, fav = what they order (the first that is on your menu), seat = the one they like, h = when they come, from = how many guests you have served before they find you
const REG = [
  { id: 'rosa', n: 'Rosa Delgado', tone: 31, fav: ['eggs', 'pancakes', 'cheese'], drink: ['coffee'], seat: 1, h: 7.6, from: 4, job: 'drives the number 12 bus', say: ['Morning! Eggs and coffee, that is all I need before my first round.', 'Number 12 was early today. Nobody believes me.', 'I tell my passengers about this place. The nice ones.', 'My son made the school play. He is a tree. A very good tree.', 'You know, this stool is the best seat on my whole route.'] },
  { id: 'walt', n: 'Walt Pickering', tone: 61, fav: ['cheese', 'burger', 'eggs'], drink: ['coffee', 'soda'], seat: 3, h: 9.4, from: 12, job: 'retired, fixes old radios', say: ['Is this seat taken? It is now.', 'I have a radio from 1948 on my table. It only plays the weather.', 'I got the 1948 one to sing this morning. Nearly dropped my screwdriver.', 'My wife loved a grilled cheese like yours. You would have liked each other.', 'If your jukebox ever coughs, you call me. Day or night.'] },
  { id: 'priya', n: 'Priya Anand', tone: 10, fav: ['salad', 'cheese', 'fries'], drink: ['lemonade', 'soda', 'coffee'], seat: 't0', h: 12.2, from: 25, job: 'teaches at the school', say: ['I have exactly thirty minutes and forty essays.', 'Somebody handed in a drawing of a horse. The subject was fractions.', 'I read the essays here. They get better marks after lunch.', 'The class wants a trip to your kitchen. I said I would ask.', 'Thirty children drew their favorite place. Six of them drew your diner.'] },
  { id: 'marcus', n: 'Marcus Bell', tone: 25, fav: ['burger', 'hotdog', 'steak'], drink: ['soda', 'shake'], seat: 2, h: 12.8, from: 40, job: 'builds houses on the east side', say: ['Something big, please. I carried bricks all morning.', 'See those empty lots in the east? We are waiting for somebody brave.', 'I built that wall behind you. Well, the one behind the one behind you.', 'My knees say rain. My knees are never wrong.', 'If you ever make this place bigger, I bring the crew. Family price.'] },
  { id: 'june', n: 'June Whitlock', tone: 63, fav: ['pie', 'cherry', 'pancakes', 'sundae', 'fries'], drink: ['coffee', 'cocoa'], seat: 't0', h: 15.1, from: 60, job: 'writes mystery novels', say: ['Do not mind me. I am only watching everybody.', 'Chapter four happens in a diner. Not this one. Somebody gets poisoned.', 'I changed the poison to a stolen recipe. It felt rude otherwise.', 'My editor says the diner is the best part of the book.', 'Page one: "For the one behind the counter." I hope you do not mind.'] },
  { id: 'theo', n: 'Theo Lindqvist', tone: 45, fav: ['fries', 'rings', 'hotdog', 'burger'], drink: ['shake', 'soda'], seat: 4, h: 16.3, from: 85, job: 'delivers the newspaper by bike', say: ['Fries, please! I rode the whole town twice.', 'I am saving for a new bike. This one squeaks at dogs.', 'The big yellow dog on North Avenue is my friend now. It took a month.', 'I put your diner on my route map. With a star.', 'I got the new bike! You are the first to see it. Look, no squeak.'] },
  { id: 'ines', n: 'Ines Okafor', tone: 46, fav: ['chicken', 'pizza', 'burger'], drink: ['soda', 'lemonade', 'coffee'], seat: 1, h: 18.4, from: 120, job: 'a nurse on the night shift', say: ['This is my breakfast. Do not tell anybody.', 'Quiet night yesterday. We never say that word at work.', 'I bring your coffee to the whole ward. You are famous on floor three.', 'A patient asked me for a burger like yours. That is a good sign.', 'Some nights are long. It helps that your sign is on when I walk by.'] },
  { id: 'gus', n: 'Gus Moreau', tone: 66, fav: ['steak', 'chicken', 'burger'], drink: ['coffee', 'soda'], seat: 't0', h: 19.6, from: 160, job: 'cooked in a grand hotel for forty years', say: ['Do not worry about me. I am only here to eat.', 'Hm. You rest the meat. Good.', 'In the hotel we needed three people for this plate. Three!', 'I never tell a cook how to cook. But a pinch more pepper.', 'Forty years I looked for a kitchen like this. It was round the corner.'] }];
const REGS = Object.fromEntries(REG.map(r => [r.id, r])), STEPS = [3, 7, 12, 18, 25], BOND = ['New face', 'Knows your name', 'Likes it here', 'A good friend', 'Nearly family', 'Best friend'], GIFT = 150;
const first = r => r.n.split(' ')[0];
P.bond = function (id) { const q = this.s.reg[id]; return q ? STEPS.filter(n => q.p >= n).length : 0; }; // 0 to 5
P.knows = function (id) { return !!this.s.reg[id]; };
const mix = (a, b) => { const v = Math.abs(Math.sin(a * 91.7 + b * 47.3)) * 9631.7; return v - Math.floor(v); };
P.regDay = function (r) { const i = REG.indexOf(r), d = this.s.day; return mix(d, i + 1) < .7 ? (r.h + (mix(d, i + 20) - .5) * .8) * 60 : -1; }; // when they come today, in minutes. -1 = not today
P.regCome = function () {
  const S = this.s; if (!S.open) return; for (const r of REG) {
    const q = S.reg[r.id], at = this.regDay(r); if (S.served < r.from || q && q.d === S.day || at < 0 || S.min < at || S.min > at + 75 || this.guests.some(g => g.reg === r.id)) continue; if (!r.fav.some(d => S.menu.includes(d) && this.offer(d))) continue;
    if (!arrive.call(this, 1)) return; const g = this.guests[this.guests.length - 1], used = i => this.dirty[i] || this.guests.some(q => q !== g && q.seat === i && q.state !== 'out' && q.state !== 'till'), i = typeof r.seat === 'number' ? r.seat : SEATS.findIndex(q => q.t === +r.seat.slice(1)), free = SEATS[i].t < 0 ? !used(i) : SEATS.every((q, k) => q.t !== SEATS[i].t || !used(k));
    g.reg = r.id; g.tone = r.tone; if (free && this.has(SEATS[i].up)) { g.seat = i; if (!g.desk) g.path = [{ x: -80, z: -7.9 }, ...this.route({ x: -80, z: -8.6 }, SEATS[i])]; } if (!q) S.reg[r.id] = { p: 0, v: 0, d: 0, c: 0 }; S.reg[r.id].d = S.day; if (!q) this.say(r.n + ' is here for the first time.'); return;
  }
};
const order = P.order; P.order = function (g) { // what they always have
  const r = REGS[g.reg], ok = d => this.s.menu.includes(d) && this.offer(d), f = r && r.fav.find(ok); if (!f) return order.call(this, g); g.items = [{ dish: f }]; const c = r.drink.find(ok); if (c) g.items.push({ dish: c }); for (const o of g.items) o.price = this.ask(o.dish); g.state = 'food'; this.fx('order', g.x, g.z);
};
P.canChat = function (g) { const r = REGS[g.reg]; return !!r && ['wait', 'food', 'eat', 'done'].includes(g.state) && this.s.reg[r.id].c !== this.s.day; };
P.chat = function (g) { if (!this.canChat(g)) return; const r = REGS[g.reg], q = this.s.reg[r.id]; q.c = this.s.day; q.p++; g.said = { t: r.say[Math.min(4, this.bond(r.id))], at: this.t }; this.fx('hello', g.x, g.z); this.regUp(r, q.p - 1); this.save(); };
P.regUp = function (r, was) { const q = this.s.reg[r.id], a = STEPS.filter(n => was >= n).length, b = this.bond(r.id); if (b <= a) return; if (b < 5) return this.say(first(r) + ': ' + BOND[b].toLowerCase() + '. Tips a little more from now on.'); this.s.cash += GIFT; this.s.log.tips += GIFT; this.say(first(r) + ' is your best friend now, and gives you $' + GIFT + ' for the diner.'); this.fx('cash', this.p.x, this.p.z, { n: GIFT }); };
const payup = P.payup; P.payup = function (g) {
  const r = REGS[g.reg]; if (!r) return payup.call(this, g); g.xt = (g.xt || 0) + Math.round(g.bill * .08 * this.bond(r.id)); payup.call(this, g); const q = this.s.reg[r.id], was = q.p; q.v++; q.p += (g.items || []).some(o => o.dish === r.fav.find(d => this.s.menu.includes(d))) ? 2 : 1; this.regUp(r, was);
};
const dinerThings = P.dinerThings; P.dinerThings = function (put, box, plate) {
  dinerThings.call(this, (id, x, z, y, text, act, alt, o) => { const g = o && o.guest && this.guests.find(g => g.id === o.guest), r = g && REGS[g.reg]; if (!r) return put(id, x, z, y, text, act, alt, o); const n = first(r), talk = this.canChat(g); put(id, x, z, y, n + ': ' + text[0].toLowerCase() + text.slice(1), act, talk ? () => this.chat(g) : alt, { ...o, altText: talk ? 'Chat with ' + n : o.altText }); }, box, plate);
};

/* ---------- time ---------- */
const step = P.step; P.step = function (dt, inp) {
  const m = this.s.min; step.call(this, dt, inp); const S = this.s; if (S.min > m && S.open) for (const [at, t] of NOTE) if (m < at && S.min >= at) this.say(t); if ((this.regT = (this.regT || 0) + dt) > 1) { this.regT = 0; this.regCome(); }
};
const sleep = P.sleep; P.sleep = function (out) {
  const day = this.s.day; sleep.call(this, out); const S = this.s; if (S.day === day) return; const e = this.ev.filter(e => e.k === 'night').pop(), turn = seasonOf(day) !== this.season, w = this.weekday; if (turn) { this.seasonMenu(); this.save(); }
  if (e) { const d = SEASONAL.find(d => DISH[d].season === this.season), L = [WEEK[w] + ' next.']; if (turn) L.push(SEASONS[this.season] + ' is here. ' + (S.seas.includes(d) ? DISH[d].name + ' is back on your menu.' : 'You can learn ' + low(d) + ' at the office board.') + ' The farm stand sells what goes in it.'); if (w === 5) L.push('The farmers market is in the park from 8:00 to 16:00.'); e.sum.news = L.join(' '); }
};
const load = G.load; G.load = t => { // from a save, checked
  const n = load(t); if (!n) return n; let o; try { o = JSON.parse(t); } catch (e) { return n; } const cut = (v, m) => Number.isFinite(v) ? Math.floor(clamp(v, 0, m)) : 0; n.seas = Array.isArray(o.seas) ? SEASONAL.filter(d => o.seas.includes(d)) : []; n.menu = n.menu.filter(d => !SEASONAL.includes(d)).concat(n.seas.filter(d => DISH[d].season === seasonOf(n.day))); for (const k in CROP) if (o.stock && own(o.stock, k)) n.stock[k] = cut(o.stock[k], 999);
  n.reg = {}; if (o.reg && typeof o.reg === 'object') for (const r of REG) if (own(o.reg, r.id) && o.reg[r.id] && typeof o.reg[r.id] === 'object') { const q = o.reg[r.id]; n.reg[r.id] = { p: cut(q.p, 1e4), v: cut(q.v, 1e5), d: cut(q.d, 1e5), c: cut(q.c, 1e5) }; } return n;
};
Object.assign(G, { WEEK, SEASONS, seasonOf, weekday, CROP, SEASONAL, MEALS, REG, REGS, BOND });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
