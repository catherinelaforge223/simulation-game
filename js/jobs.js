/* Hard mode: the diner is not yours. You start in the studio with a little money, apply for jobs at local businesses and work shifts for your pay.
   The rules only, so it also runs in Node. What it looks like and the screen are in jobslooks.js. */
(function (root) {
'use strict';
const G = root.G, P = G.Sim.prototype, hyp = Math.hypot, rnd = Math.random, pick = L => L[Math.floor(rnd() * L.length)];
const TASKS = 10, MINS = 30, WEEKPAY = 300, SHIFTS = 5, SHIFTPAY = WEEKPAY / SHIFTS, WEEKRENT = [100, 175, 350, 750]; // a full week is five shifts
/* at = where you ask, box = where the deliveries are, shelf = where stock goes, mess = where people drop things, cust = where customers stand */
const JOB = {
  market: { name: 'Greenleaf Market', where: 'shop', at: [75.8, 43.4], box: [78.6, 43.4], cust: [[73.6, 43.95]], shelf: () => G.SHELVES.map(q => [q.x, q.z + 1.02]), mess: () => G.SHELVES.map(q => [q.x + .8, q.z + 1.2]), does: ['stock', 'clean', 'till'],
    ask: 'A customer says the sign had a lower price than the till. What do you do?', say: ['Check the shelf and give them the right price', 'Tell them the till is never wrong', 'Pretend you did not hear'] },
  books: { name: 'The Paper Crane', where: 'books', at: [67.4, -14.2], box: [63.2, -14.4], cust: [[65.2, -13.9]], help: [[61.5, -17.6], [63.5, -21.7], [67, -18.6], [58.8, -21.7]], shelf: () => [[61, -19.2], [63.5, -19.2], [65.5, -19.2], [61.5, -22.2], [64.5, -22.2]], mess: () => [[57, -16], [62, -17.5], [66, -21.7], [58, -23]], does: ['stock', 'clean', 'help', 'till'],
    ask: 'Someone wants a book but cannot remember its name. What do you do?', say: ['Ask what it was about and help them look', 'Tell them to come back when they know', 'Hand them any book'] },
  mart: { name: "Dottie's Mart", where: 'gasmart', at: [174.6, 44.4], box: [172.8, 44.2], cust: [[177.2, 44.2]], shelf: () => [[167, 38.6], [174.5, 38.6], [166.75, 42.1], [166.75, 39.9]], mess: () => [[164, 43], [171, 39.6], [173.5, 42], [170, 43.5]], does: ['stock', 'clean', 'till'],
    ask: 'The shop is quiet for an hour. What do you do?', say: ['Tidy the shelves and mop the floor', 'Sit down and wait it out', 'Eat something from the shelves'] },
  alley: { name: 'Spare Time Lanes', where: 'alley', at: [18.4, -13.4], box: [21, -13.4], cust: [[23.2, -15.4], [23.2, -18.6]], shelf: () => [[23.2, -17], [21.3, -25.8], [19.9, -25.8]], mess: () => [[8, -15], [12.8, -15], [19.2, -15], [20, -22]], does: ['stock', 'clean', 'till'],
    ask: 'Two groups both say a lane is theirs. What do you do?', say: ['Check the bookings and stay friendly', 'Let them argue it out', 'Give it to whoever is louder'] },
};
for (const k in JOB) JOB[k].id = k;
const order = () => [0, 1, 2].sort(() => rnd() - .5); // the answers come in any order

G.hardState = name => Object.assign(G.newState(name), { hard: 1, theirs: 1, cash: 60, hints: 99, work: { job: {}, day: 0, owed: 0, n: 0 }, ups: STAFF.slice() });
const STAFF = ['cook', 'waiter']; // in hard mode the diner is somebody else's, and these two run it
const work = S => S.work || (S.work = { job: {}, day: 0, owed: 0, n: 0 });
P.jobOf = function (k) { const W = work(this.s).job; return W[k] || (W[k] = { hired: 0, tried: 0, shifts: 0 }); };
P.interview = function (k) { const J = JOB[k], q = this.jobOf(k); if (!J) return null; return q.tried === this.s.day ? null : { ask: J.ask, answers: order().map(i => ({ i, text: J.say[i] })) }; };
P.apply = function (k, i) {
  const J = JOB[k]; if (!this.s.hard || !J) return 'There is no such job'; const q = this.jobOf(k); if (q.hired) return 'You already work here'; if (q.tried === this.s.day) return 'Come back tomorrow'; q.tried = this.s.day;
  if (i === 0) { q.hired = 1; this.fx('ding', this.p.x, this.p.z); this.say('You got the job at ' + J.name + '. Start a shift whenever you like.'); } else this.say(J.name + ' will not be hiring you today. Try again tomorrow.', 'bad'); this.save(); return null;
};
P.noShift = function (k) { const S = this.s; return !this.jobOf(k).hired ? 'You do not work here' : this.shift ? 'You are on a shift' : work(S).day === S.day ? 'You have worked a shift today' : work(S).n >= SHIFTS ? 'You have worked your ' + SHIFTS + ' shifts this week' : S.min < 360 || S.min >= 1140 ? 'Shifts start between 6:00 and 19:00' : null; };
P.startShift = function (k) { const no = this.noShift(k); if (no) return no; const W = work(this.s); W.day = this.s.day; W.n++; this.shift = { k, done: 0, task: null, last: '' }; this.say('Your shift at ' + JOB[k].name + ' has started.'); this.nextTask(); this.save(); return null; };
P.nextTask = function () {
  const Q = this.shift, J = JOB[Q.k], kind = pick(J.does.filter(d => d !== Q.last)); Q.last = kind; const t = Q.task = { kind, step: 0, at: this.t, tone: 1 + Math.floor(rnd() * 90) };
  if (kind === 'stock') { t.spot = J.box; t.to = pick(J.shelf()); }
  else if (kind === 'clean') { t.spot = pick(J.mess()); t.need = 3; }
  else if (kind === 'till') { t.spot = t.cust = pick(J.cust); t.need = 2 + Math.floor(rnd() * 4); }
  else { t.spot = t.cust = pick(J.help); const b = pick(Object.values(G.BOOK)); t.book = b.name; t.to = [b.x, b.z + .66]; }
};
P.taskText = function () {
  const Q = this.shift, t = Q && Q.task; if (!t) return '';
  if (t.kind === 'stock') return t.step ? 'Put the box away on the shelf' : 'Pick up a delivery box';
  if (t.kind === 'clean') return 'Mop up the mess' + (t.step ? ' (' + t.step + ' of ' + t.need + ')' : '');
  if (t.kind === 'till') return t.step < t.need ? 'Ring up an item (' + t.step + ' of ' + t.need + ')' : 'Take the customer\'s money';
  return t.step === 0 ? 'Ask the customer what they want' : t.step === 1 ? 'Find ' + t.book : 'Give ' + t.book + ' to the customer';
};
P.doTask = function () {
  const Q = this.shift, t = Q && Q.task; if (!t) return; t.step++; this.fx(t.kind === 'clean' ? 'pour' : 'pick', this.p.x, this.p.z);
  if (t.kind === 'stock') { if (t.step === 1) { t.spot = t.to; return; } } else if (t.kind === 'clean') { if (t.step < t.need) return; } else if (t.kind === 'till') { if (t.step <= t.need) return; }
  else { if (t.step === 1) { t.spot = t.to; return this.say('"Do you have ' + t.book + '?"'); } if (t.step === 2) { t.spot = t.cust; return; } }
  Q.done++; this.s.min += MINS; this.fx('ding', this.p.x, this.p.z); if (Q.done >= TASKS) return this.endShift(); this.nextTask();
};
P.endShift = function () {
  const Q = this.shift; if (!Q) return; const S = this.s, pay = Math.round(SHIFTPAY * Q.done / TASKS); this.shift = null; work(S).owed += pay;
  if (Q.done >= TASKS) this.jobOf(Q.k).shifts++; this.fx('ding', this.p.x, this.p.z); this.say((Q.done >= TASKS ? 'Shift done. ' : 'You left early. ') + '$' + pay + ' goes on your next paycheck.'); this.save();
};
P.payday = function () { return 7 - (this.s.day - 1) % 7; }; // days until you are paid and the rent is due, today counted
P.jobGoal = function () {
  const S = this.s, Q = this.shift; if (Q) return ['Task ' + (Q.done + 1) + ' of ' + TASKS + ' at ' + JOB[Q.k].name, this.taskText() + '. Follow the yellow arrow.'];
  const n = this.payday(), money = 'Payday ' + (n === 1 ? 'is tonight' : 'in ' + n + ' days') + ': $' + work(S).owed + ' so far.', L = Object.values(JOB).filter(J => this.jobOf(J.id).hired); if (!L.length) return ['Find a job', 'Rent is $' + WEEKRENT[S.home] + ' a week. Ask about work at the market, the bookstore, Dottie\'s Mart or the bowling alley. Look for the yellow arrow.'];
  return work(S).day === S.day ? ['Shift done for today', 'Head home and sleep after 18:00. ' + money] : ['Go to work', 'Start a shift at ' + L.map(J => J.name).join(' or ') + '. ' + money];
};
const things = P.things; P.things = function () {
  const L = things.call(this), p = this.p; if (!this.s.hard || p.in || p.sit) return L; const Q = this.shift, w = this.where;
  if (Q && w === JOB[Q.k].where) { const [x, z] = Q.task.spot; return [{ id: 'task', x, z, y: .9, text: this.taskText(), act: () => this.doTask(), r: 2.4 }]; } // at work, only the work
  const J = Object.values(JOB).find(J => J.where === w); if (!J) return L; const [x, z] = J.at, q = this.jobOf(J.id), no = q.hired && this.noShift(J.id);
  L.push({ id: 'job', x, z, y: 1.1, text: !q.hired ? 'Ask about a job' : no ? no : 'Start your shift ($' + SHIFTPAY + ' on payday)', act: !q.hired ? () => this.ev.push({ k: 'open', menu: 'apply', id: J.id }) : no ? null : () => this.startShift(J.id), r: 2.4 }); return L;
};
const step = P.step; P.step = function (dt, inp) { step.call(this, dt, inp); const Q = this.shift; if (!Q) return; const out = this.p.in || this.where !== JOB[Q.k].where; Q.away = out ? (Q.away || 0) + dt : 0; if (Q.away > 4) this.endShift(); };
const sleep = P.sleep; P.sleep = function (...a) {
  if (!this.s.hard && !this.s.theirs) return sleep.apply(this, a); const theirs = this.s.theirs; if (this.shift) this.endShift(); const day = this.s.day, open = this.s.open, n = this.ev.length; this.s.open = false; const r = sleep.apply(this, a), S = this.s; if (S.day === day) { S.open = open; return r; }
  const e = this.ev.slice(n).find(e => e.k === 'night'); if (!e) return r; const q = e.sum, W = work(S), due = day % 7 === 0, rent = !S.hard ? q.rent : due ? WEEKRENT[S.home] : 0, pay = due ? W.owed : 0, back = theirs ? q.wages + q.upkeep : 0; S.cash += q.rent + back - rent + pay; q.net += q.rent + back - rent + pay; if (due) { W.owed = 0; W.n = 0; }
  Object.assign(q, { rent, cash: S.cash }); if (S.hard) Object.assign(q, { hard: 1, pay, left: 7 - day % 7, owed: W.owed }); if (theirs) Object.assign(q, { theirs: 1, wages: 0, upkeep: 0, in: 0, tips: 0, served: 0, lost: 0 }); const h = S.history[S.history.length - 1]; if (h) h.net = q.net; this.save(); return r;
};
/* the diner: cooks and serves other people by itself. You go there to eat, and you pay for it */
const manage = P.manage; P.manage = function () {
  const S = this.s; if (!S.theirs) return manage.call(this); for (const d of S.menu) for (const k in G.DISH[d].use) S.stock[k] = 60; const open = S.min >= 420 && S.min < 1260; if (open && !S.open) this.next = Math.min(this.next, 3); S.open = open; this.count();
};
const arrive = P.arrive; P.arrive = function (n) { if (!this.s.theirs || this.dirty[0]) return arrive.call(this, n); this.dirty[0] = 1; try { return arrive.call(this, n); } finally { delete this.dirty[0]; } }; // the first stool is kept for you
const payup = P.payup; P.payup = function (g) { // other people's money goes in somebody else's till
  const S = this.s; if (!S.theirs) return payup.call(this, g); const cash = S.cash, log = { ...S.log, stars: S.log.stars.slice() }, served = S.served, n = this.ev.length; payup.call(this, g); S.cash = cash; S.log = log; S.served = served; this.ev = this.ev.filter((e, i) => i < n || !(e.k === 'fx' && e.fx === 'cash') && e.k !== 'say');
};
P.mealCost = function (L) { return L.reduce((a, d) => a + this.ask(d), 0); };
const myPick = P.myPick; P.myPick = function (d) { const g = this.mine; if (this.s.theirs && g && !g.pick.includes(d) && this.s.menu.includes(d)) { const c = this.mealCost([...g.pick, d]); if (c > this.s.cash) return 'You need $' + Math.ceil(c - this.s.cash) + ' more'; } return myPick.call(this, d); };
const takeOrder = P.order; P.order = function (g) {
  const S = this.s; if (!S.theirs || !g.you) return takeOrder.call(this, g); if (this.mealCost(g.pick) > S.cash) { this.say('You cannot pay for all that any more. Choose again.'); g.pick = []; g.state = 'sit'; return; }
  takeOrder.call(this, g); const c = this.mealCost((g.items || []).map(o => o.dish)); if (!c) return; S.cash -= c; S.log.other += c; this.fx('cash', g.x, g.z, { n: -c }); this.say('You paid $' + c + '.'); this.save();
};
const bite = P.bite; P.bite = function () { const n = this.ev.length; bite.call(this); if (this.s.theirs) for (const e of this.ev.slice(n)) if (e.k === 'say') e.t = e.t.replace(', and it was on the house', '').replace(' It was on the house.', '').replace('Your staff are proud of it. ', 'You feel as good as before. '); };
const dinerThings = P.dinerThings; P.dinerThings = function (put, box, plate) { if (!this.s.theirs) return dinerThings.call(this, put, box, plate); dinerThings.call(this, (id, ...a) => { if (/^(myseat|table|sit\d)/.test(id)) put(id, ...a); }, box, plate); };
const why = P.why; P.why = function (kind, id) { const S = this.s; if (!S.hard && !S.theirs && !(S.start && S.start !== 'diner') || kind !== 'home' && kind !== 'furn') return why.call(this, kind, id); const t = S.test; S.test = true; try { return why.call(this, kind, id); } finally { S.test = t; } }; // no stars or guests to earn: money is enough
const load = G.load; G.load = t => {
  const n = load(t); if (!n) return n; delete n.hard; delete n.work; delete n.theirs; let o; try { o = JSON.parse(t); } catch (e) { return n; } if (o.theirs === 1 || o.hard && o.theirs !== 0) Object.assign(n, { theirs: 1, hints: 99, open: false, clocked: false, auto: true, ups: [...new Set([...n.ups, ...STAFF])] }); if (!o.hard) return n; if (!n.theirs) n.theirs = 0;
  const num = v => Number.isInteger(v) && v >= 0 && v < 1e6 ? v : 0, W = o.work && typeof o.work === 'object' ? o.work : {}, J = W.job && typeof W.job === 'object' ? W.job : {};
  Object.assign(n, { hard: 1, work: { job: {}, day: num(W.day), owed: num(W.owed), n: num(W.n) } }); for (const k in JOB) if (J[k] && typeof J[k] === 'object') n.work.job[k] = { hired: J[k].hired ? 1 : 0, tried: num(J[k].tried), shifts: num(J[k].shifts) }; return n;
};
const ringPhone = P.ringPhone; P.ringPhone = function () { if (!this.s.theirs) return ringPhone.call(this); }; // phone orders are the owner's business
const say = P.say; P.say = function (t, ...a) { if (this.s.theirs && /noon rush|Lunch guests|Dinner time/.test(t)) return; return say.call(this, this.s.theirs ? t.replace(/your diner/g, 'the diner') : t, ...a); };
Object.assign(G, { JOB, JOBTASKS: TASKS, WEEKRENT });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
