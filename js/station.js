/* The waitress station: coffee, soda and the pie warmer. The rules only, so it also runs in Node. What it looks like is in pies.js and kitchen.js.
   Waitresses pour their own drinks and cut their own pie, and bring a table everything at once. The cook bakes a pie as a whole one and brings it here. When a kind has run out there is a ticket for it. */
(function (root) {
'use strict';
const G = root.G, { DISH, PIECES } = G, P = G.Sim.prototype, own = (T, k) => Object.prototype.hasOwnProperty.call(T, k);
const SLICES = 8, PIES = Object.keys(DISH).filter(d => DISH[d].slices), SELFSERVE = ['coffee', 'soda'], MOSTPIE = 2; // slices in a pie, the kinds, the machines that are not the cook's, how many of one kind you can put in

P.slices = function (d) { return this.s.pies[d] || 0; }; // in the warmer
P.baking = function (d) { let n = 0; const c = L => { for (const h of L) if (h.pie === d) n++; }; for (const s of this.st) for (const j of s.jobs) if (j.dish === d) n++; c(this.p.hands); for (const w of this.staff) c(w.hands); return n; }; // whole ones in the oven or on their way
P.pieOut = function () { return !this.s.open && !this.guests.length || !this.has('oven') ? [] : this.s.menu.filter(d => DISH[d].slices && !this.slices(d) && (this.baking(d) || !this.sold(d) && this.stocked(d))); }; // what the waitresses need
P.pieTicket = function () { return this.pieOut().map(d => ({ dish: d, st: this.baking(d) ? 1 : 0 })); }; // 0 asked for, 1 being made
P.putPies = function (h) { let n = 0; for (let i = h.length - 1; i >= 0; i--) if (h[i].pie) { const d = h.splice(i, 1)[0].pie; this.s.pies[d] = this.slices(d) + SLICES; n++; } if (n) { this.fx('plate', PIECES.pies.x, PIECES.pies.z); this.count(); this.save(); } return n; };
P.cut = function (h, room, left) { // slices of what the guests are waiting for
  let n = 0; for (const d of PIES) while (n < room && left[d] > 0 && this.slices(d) > 0) { left[d]--; this.s.pies[d]--; h.push({ k: 'plate', dish: d, age: 0 }); n++; } if (n) this.fx('plate', PIECES.pies.x, PIECES.pies.z); return n;
};
P.stackPlate = function (h) { if (h.pie) this.putPies([h]); else this.pass.push(h); };

/* a waitress takes a table everything it ordered in one go: she waits until all of it is ready, then picks it up in the pass, at the machines and from the pie warmer, and goes.
   Only when a table has waited too long, or the pass is nearly full, does she bring what there is. false = nothing to bring */
const TRAY = 16, LATE = 80, items = L => L.flatMap(q => q.state === 'food' ? q.items.filter(o => !o.got).map(o => o.dish) : []), less = (n, L) => { for (const h of L) if (n[h.dish] > 0) n[h.dish]--; return n; }; // four guests with four things each; seconds
P.toFetch = function (w) { const n = {}; for (const d of items(this.guests.filter(g => g.pid === w.pid))) n[d] = (n[d] || 0) + 1; return less(n, w.hands); }; // what she still has to pick up for her table
P.ready = function (w) { // everything a waitress can pick up now, without what the others are picking up
  const n = {}, add = (d, k) => { if (k > 0) n[d] = (n[d] || 0) + k; }; for (const h of this.pass) add(h.dish, 1); for (const s of this.st) if (SELFSERVE.includes(s.kind)) for (const j of s.jobs) if (j.state === 'done') add(j.dish, 1); for (const d of PIES) add(d, this.slices(d));
  for (const q of this.staff) if (q !== w && q.k === 'waiter' && q.pid) { const l = this.toFetch(q); for (const d in l) if (n[d]) n[d] = Math.max(0, n[d] - l[d]); } return n;
};
P.nextTable = function (w) { // the party that came first and can have everything
  const n = this.ready(w), p = {}, taken = new Set(this.staff.filter(q => q !== w && q.k === 'waiter' && q.pid).map(q => q.pid)), seen = new Set(); let late = 0; for (const h of this.p.hands) if (h.dish) p[h.dish] = (p[h.dish] || 0) + 1; // what you carry yourself is on its way
  for (const g of this.guests.filter(g => g.state === 'food').sort((a, b) => a.pid - b.pid)) {
    if (seen.has(g.pid)) continue; seen.add(g.pid); if (g.fd === undefined) g.fd = this.t; if (taken.has(g.pid)) continue; const L = items(this.guests.filter(q => q.pid === g.pid)), a = { ...n }, b = { ...p }; let have = 0, no = 0; for (const d of L) if (a[d] > 0) { a[d]--; have++; } else if (b[d] > 0) b[d]--; else no++;
    if (have && !no) return g.pid; if (have && !late && (this.t - g.fd > LATE || this.pass.length > G.PASS.n - 4)) late = g.pid;
  } return late;
};
P.round = function (w, go, mate) {
  if (!w.pid && w.hands.length) { const g = this.guests.find(g => g.state === 'food' && g.items.some(o => !o.got && w.hands.some(h => h.dish === o.dish))); if (g) w.pid = g.pid; } if (!w.pid) w.pid = this.nextTable(w); if (!w.pid && !w.hands.length) return false;
  const n = this.toFetch(w), room = () => w.hands.length < TRAY, wants = d => n[d] > 0, take = d => { const l = this.toFetch(w); if (!(l[d] > 0) || !room()) return false; w.hands.push({ k: 'plate', dish: d, age: 0 }); return true; };
  if (w.pid && room()) {
    if (this.pass.some(h => wants(h.dish))) { go(G.PASS.go, G.PASS, () => { this.pass = this.pass.filter(h => !take(h.dish)); this.fx('plate', G.PASS.x, G.PASS.z); }, null, 'pass' + w.pid); return true; }
    const s = this.st.find(s => SELFSERVE.includes(s.kind) && s.jobs.some(j => j.state === 'done' && wants(j.dish))); if (s) { go(s.go, s, () => { s.jobs = s.jobs.filter(j => j.state !== 'done' || !take(j.dish)); this.fx('plate', s.x, s.z); }, null, 'get' + w.pid); return true; }
    if (PIES.some(d => wants(d) && this.slices(d))) { go(this.pieGo, PIECES.pies, () => { this.cut(w.hands, TRAY - w.hands.length, this.toFetch(w)); }, null, 'pie' + w.pid); return true; }
  }
  const g = this.guests.find(g => g.pid === w.pid && g.state === 'food' && g.items.some(o => !o.got && w.hands.some(h => h.dish === o.dish)));
  if (g) { const q = G.SEATS[g.seat]; go(q.go, q, () => { this.guest(g, w); w.pid = 0; }, () => g.state === 'food'); return true; }
  w.pid = 0; if (!w.hands.length) return false; go(G.PASS.go, G.PASS, () => { while (w.hands.length && this.pass.length < G.PASS.n) this.pass.push(w.hands.shift()); w.hands = []; }); return true; // nobody wants it any more
};
P.pour = function (w, go, mate) { const s = this.st.find(s => SELFSERVE.includes(s.kind) && !mate('s' + s.pc) && this.room(s) && this.batch(s)); if (!s) return false; go(s.go, s, () => this.fill(s), null, 's' + s.pc); return true; };
P.fill = function (s) { for (let B; this.room(s) && (B = this.batch(s));) for (const d of B.L) if (this.room(s) && this.start(s, d)) return; }; // everything that is ordered, on one machine

/* you, at the pie warmer */
const things = P.dinerThings; P.dinerThings = function (put, box, plate) {
  things.call(this, put, box, plate); const p = this.p, q = PIECES.pies, say = (d, n) => (n > 1 ? n + ' × ' : '') + DISH[d].name.toLowerCase(), whole = p.hands.some(h => h.pie), L = PIES.filter(d => this.slices(d)), back = p.hands.filter(h => h.dish && DISH[h.dish].slices), out = this.pieOut(), left = this.asked(p.hands), ask = L.filter(d => left[d] > 0);
  if (this.piePick === undefined || !L.includes(this.piePick)) this.piePick = L[0]; const d = this.piePick;
  const text = whole ? 'Put the ' + p.hands.filter(h => h.pie).map(h => DISH[h.pie].name.toLowerCase()).join(' and the ') + ' in the warmer' : ask.length ? 'Take slices: ' + ask.map(d => say(d, Math.min(left[d], this.slices(d)))).join(', ') : L.length ? 'Take a slice of ' + DISH[d].name.toLowerCase() + ' (' + this.slices(d) + ' left)' : out.length ? 'Out of pie. The kitchen has to bake: ' + out.map(d => DISH[d].name.toLowerCase()).join(', ') : 'The pie warmer is empty';
  const act = whole ? () => { const full = p.hands.find(h => h.pie && this.slices(h.pie) > SLICES * (MOSTPIE - 1)); if (full) return this.say('There is enough ' + DISH[full.pie].name.toLowerCase() + ' in there.'); this.putPies(p.hands); } : L.length ? () => { if (box) return this.say('Put the groceries away first.'); const room = this.handCap - p.hands.length; if (room <= 0) return this.say('Your hands are full.'); this.cut(p.hands, ask.length ? room : 1, ask.length ? left : { [d]: 1 }); this.count(); } : null;
  const alt = whole ? null : back.length ? () => { for (const h of back) { p.hands.splice(p.hands.indexOf(h), 1); this.s.pies[h.dish] = this.slices(h.dish) + 1; } this.fx('plate', p.x, p.z); } : !ask.length && L.length > 1 ? () => { this.piePick = L[(L.indexOf(d) + 1) % L.length]; } : null;
  put('pies', q.x, q.z, 1.15, text, act, alt, { altText: back.length ? 'Put the pie back' : 'Another kind' });
};
G.piesLoad = (o, n) => { n.pies = {}; if (o.pies && typeof o.pies === 'object') for (const d of PIES) if (own(o.pies, d) && Number.isFinite(o.pies[d]) && n.menu.includes(d)) n.pies[d] = Math.floor(G.clamp(o.pies[d], 0, SLICES * 6)); };
Object.assign(G, { SLICES, PIES, SELFSERVE });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
