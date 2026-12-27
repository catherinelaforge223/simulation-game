/* The waitress station: coffee, soda and the pie warmer. The rules only, so it also runs in Node. What it looks like is in pies.js and kitchen.js.
   Waitresses pour their own drinks and cut their own pie. The cook bakes a pie as a whole one and brings it here. When a kind has run out there is a ticket for it. */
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
P.drop = function (h) { if (h.pie) this.putPies([h]); else this.pass.push(h); };

/* one thing for a waitress to fetch here: a drink that is ready, or pie (not with only = 1). false = nothing */
P.fetch = function (w, go, mate, only) {
  const want = () => this.asked(this.pass, this.p.hands, ...this.staff.filter(q => q.k === 'waiter').map(q => q.hands)), n = want(); if (w.hands.length >= 8) return false;
  const s = this.st.find(s => SELFSERVE.includes(s.kind) && !mate('s' + s.pc) && s.jobs.some(j => j.state === 'done' && n[j.dish] > 0)); if (s) { go(s.go, s, () => { const n = want(); s.jobs = s.jobs.filter(j => { if (j.state !== 'done' || !(n[j.dish] > 0) || w.hands.length >= 8) return true; n[j.dish]--; w.hands.push({ k: 'plate', dish: j.dish, age: 0 }); return false; }); w.tour = 1; this.fx('plate', s.x, s.z); }, null, 's' + s.pc); return true; }
  if (!only && !mate('pies') && PIES.some(d => n[d] > 0 && this.slices(d))) { go(this.pieGo, PIECES.pies, () => { this.cut(w.hands, 8 - w.hands.length, want()); w.tour = 1; }, null, 'pies'); return true; } return false;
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
