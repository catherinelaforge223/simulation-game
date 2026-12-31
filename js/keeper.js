/* What every shop of yours needs: buying it, stock and boxes, the van, prices, staff, things to buy for it, people who walk in, look round and stand in line, the money at night, and saving it.
   G.keeper(C) makes a shop out of a description C. The record store is in dropshop.js, the flower shop in petalshop.js. The rules only, so it also runs in Node. */
(function (root) {
'use strict';
const G = root.G, { clamp, wrap } = G, P = G.Sim.prototype, hyp = Math.hypot, rnd = Math.random, own = (T, k) => Object.prototype.hasOwnProperty.call(T, k), PI = Math.PI, MOSTBOX = 24, VAN = 25, HANDFUL = 4, KEEP = {};
const money = n => '$' + Math.ceil(n).toLocaleString('en-US');

/* C: key (where it is saved), where, name, cost, opens, shuts, T (what it sells: name, price, cost of a box), boxn, first, room, more, STAFF, UPS, mid, door, exit, boxes, till, line(k), route(a, b), spot(k), say, and these when it needs them:
   inside(S) (when it is not a room), fresh, load, now, comes, stands, away, clerk, tick, close, night, things, serve, weight, rate, sum */
G.keeper = C => {
  const { key, T, STAFF, UPS } = C, KINDS = Object.keys(T), each = f => Object.fromEntries(KINDS.map(k => [k, f(k)])), D = KEEP[key] = Object.assign({}, C, { KINDS, VAN, MOSTBOX, cost0: C.cost }), call = (f, ...a) => C[f] ? C[f](D, ...a) : undefined;
  const fresh = () => ({ own: 0, open: 1, staff: [], up: [], n: each(() => C.first), price: each(k => T[k].price), box: [], van: [], rep: 3, till: 0, took: 0, sold: 0, lost: 0, last: 0, ...(C.fresh ? C.fresh() : {}) });
  if (key in P) throw Error('The name ' + key + ' is taken'); Object.defineProperty(P, key, { get() { return this.s[key] || (this.s[key] = fresh()); } });
  const load = G.load; G.load = t => {
    const n = load(t); if (!n) return n; const A = n[key] = fresh(); let o; try { o = JSON.parse(t)[key]; } catch (e) { return n; } if (!o || typeof o !== 'object' || !o.own) return n;
    const num = (v, d, a, b) => typeof v === 'number' && Number.isFinite(v) ? Math.round(clamp(v, a, b)) : d, list = (L, T) => Array.isArray(L) ? [...new Set(L.filter(k => typeof k === 'string' && own(T, k)))] : [], obj = v => v && typeof v === 'object' ? v : {}, kind = v => typeof v === 'string' && own(T, v), boxes = L => (Array.isArray(L) ? L : []).filter(q => q && kind(q.g)).slice(0, MOSTBOX);
    A.own = 1; A.open = o.open === 0 ? 0 : 1; A.staff = list(o.staff, STAFF); A.up = list(o.up, UPS); const top = A.up.includes(C.bigger) ? C.more : C.room, N = obj(o.n), M = obj(o.price); for (const k of KINDS) { A.n[k] = num(N[k], 0, 0, top); A.price[k] = num(M[k], T[k].price, 1, T[k].price * 3); }
    A.box = boxes(o.box).map(q => ({ g: q.g, n: num(q.n, C.boxn, 1, C.boxn) })); A.van = boxes(o.van).map(q => ({ g: q.g, t: num(q.t, 0, 0, VAN) })); A.rep = typeof o.rep === 'number' && Number.isFinite(o.rep) ? clamp(o.rep, 1, 5) : 3; for (const k of ['till', 'took', 'sold', 'lost']) A[k] = num(o[k], 0, 0, 1e9); A.last = num(o.last, 0, -1e6, 1e6); if (C.load) C.load(A, o, { num, kind, obj, own }); return n;
  };

  /* ---------- how it goes ---------- */
  const A = D.of = S => S[key], now = D.now = S => S['_' + key] || (S['_' + key] = { folk: [], held: null, next: 1, id: 1, on: 0, ...(C.now ? C.now() : {}) }), has = (S, k) => A(S).staff.includes(k), up = (S, k) => A(S).up.includes(k); Object.assign(D, { has, up, inside: C.inside || (S => S.where === C.where) });
  D.space = S => up(S, C.bigger) ? C.more : C.room; D.hours = S => S.s.min >= C.opens && S.s.min < C.shuts; D.trend = S => KINDS[(Math.floor((S.s.day - 1) / 7) * 5 + 3) % KINDS.length];
  D.star = (S, v) => { const a = A(S); if (a.own) a.rep = clamp(a.rep + v * (v > 0 ? (5 - a.rep) / 2 : (a.rep - 1) / 2), 1, 5); };
  D.want = (S, not) => { const a = A(S), W = KINDS.filter(k => k !== not).map(k => [k, (k === D.trend(S) ? 2.4 : 1) * (a.own ? Math.pow(T[k].price / a.price[k], 1.7) : 1) * (call('weight', S, k) || 1)]); let r = rnd() * W.reduce((s, q) => s + q[1], 0); for (const [k, w] of W) if ((r -= w) <= 0) return k; return W[0][0]; };
  D.rate = S => { const a = A(S), h = S.s.min / 60, base = h < 11 ? 1 / 30 : h < 14 ? 1 / 16 : h < 16 ? 1 / 22 : 1 / 13; if (!a.own) return 1 / 16; const dear = KINDS.reduce((s, k) => s + a.price[k] / T[k].price, 0) / KINDS.length; return base * (S.weekday > 4 ? 1.3 : 1) * (.4 + .2 * a.rep) * (up(S, 'window') ? 1.25 : 1) * Math.pow(1 / dear, 1.1) * (call('rate', S) || 1); };
  D.take = (S, k, most) => { const a = A(S); if (!a.own) return 1 + Math.floor(rnd() * most); const dear = a.price[k] / T[k].price; if (dear > 1.1 && rnd() > Math.pow(1.1 / dear, 2.2)) { D.star(S, -.03); return 0; } const n = Math.min(a.n[k], 1 + Math.floor(rnd() * most)); a.n[k] -= n; return n; }; // 0 when it is too dear
  D.sum = (S, bag) => bag.reduce((s, b) => s + b.n * (b.p === undefined ? A(S).price[b.g] : b.p), 0); D.count = bag => bag.reduce((s, b) => s + b.n, 0);
  D.sale = (S, bag, tip = 0) => { const a = A(S); if (!a.own) return 0; const c = D.sum(S, bag) + tip; a.till += c; a.sold += D.count(bag); D.star(S, .012); return c; };
  D.back = (S, bag) => { if (A(S).own) for (const b of bag) if (!(call('undo', S, b))) A(S).n[b.g] = Math.min(D.space(S), A(S).n[b.g] + b.n); }; // nobody bought it after all
  D.away = (S, m) => { const a = A(S), B = now(S); if (!a.own || !a.open || !has(S, 'till') || !D.hours(S)) return; B.next -= m * D.rate(S); while (B.next <= 0) { B.next += .4 + rnd() * 1.2; if (call('away', S)) continue; const bag = []; let k = D.want(S); if (!a.n[k]) { D.star(S, -.015); k = D.want(S, k); } const n = D.take(S, k, 2.2); if (n) bag.push({ g: k, n }); if (bag.length) D.sale(S, bag); else { a.lost++; D.star(S, -.03); } } };
  D.coming = (S, k) => { const a = A(S); return a.box.filter(q => q.g === k).reduce((s, q) => s + q.n, 0) + a.van.filter(q => q.g === k).length * C.boxn; };
  D.tick = (S, m) => {
    const a = A(S), B = now(S); if (!a.own) return; for (const q of a.van) q.t -= m; const L = a.van.filter(q => q.t <= 0); if (L.length) { a.van = a.van.filter(q => q.t > 0); a.box.push(...L.map(q => ({ g: q.g, n: C.boxn }))); if (D.inside(S)) { S.fx('load', C.boxes.x, C.boxes.z); S.say('The van brought ' + L.length + (L.length > 1 ? ' boxes. ' : ' box. ') + C.say.van); } S.save(); } call('tick', S, m);
    if (!D.hours(S)) return; B.staffT = (B.staffT || 0) + m; if (B.staffT < 3) return; B.staffT = 0; call('clerk', S); if (!has(S, 'stock')) return; const top = D.space(S), b = a.box.filter(q => a.n[q.g] < top).sort((x, y) => a.n[x.g] - a.n[y.g])[0]; if (b) { const n = Math.min(b.n, 6, top - a.n[b.g]); a.n[b.g] += n; b.n -= n; if (!b.n) a.box.splice(a.box.indexOf(b), 1); }
    const low = KINDS.filter(k => a.n[k] + D.coming(S, k) < top * .55).sort((x, y) => a.n[x] - a.n[y])[0]; if (low && a.box.length + a.van.length < MOSTBOX) { const c = D.cost(S, low); if (a.till >= c) { a.till -= c; a.van.push({ g: low, t: VAN }); } else if (S.s.cash >= c + 200) D.order(S, { [low]: 1 }, 1); }
  };

  /* ---------- what you do ---------- */
  D.cost = (S, k) => /* a box */ C.boxcost ? C.boxcost(S, k) : T[k].cost;
  D.no = S => A(S).own ? 'Yours' : S.s.cash < C.cost ? 'You need ' + money(C.cost - S.s.cash) + ' more' : null;
  D.buy = S => { const no = D.no(S); if (no) return no; S.s.cash -= C.cost; S.s.log.other += C.cost; A(S).own = 1; now(S).folk = []; S.fx('cash', S.p.x, S.p.z, { n: -C.cost }); S.say(C.say.yours); S.save(); return null; };
  D.order = (S, cart, quiet) => { const a = A(S), L = KINDS.flatMap(k => Array(clamp(Math.floor((cart && cart[k]) || 0), 0, 9)).fill(k)), c = L.reduce((s, k) => s + D.cost(S, k), 0); if (!a.own) return 'It is not your shop'; if (!L.length) return 'Choose a box first'; if (a.box.length + a.van.length + L.length > MOSTBOX) return 'There is no room for more than ' + MOSTBOX + ' boxes'; if (S.s.cash < c) return 'You need ' + money(c - S.s.cash) + ' more'; S.s.cash -= c; S.s.log.other += c; a.van.push(...L.map(g => ({ g, t: VAN }))); if (!quiet) { S.fx('cash', S.p.x, S.p.z, { n: -c }); S.say('Ordered. The van comes in about ' + VAN + ' minutes.'); } S.save(); return null; };
  D.grab = S => { const a = A(S), B = now(S); if (B.held || !a.box[0]) return; B.held = a.box.shift(); S.fx('bag', S.p.x, S.p.z); };
  D.drop = S => { const B = now(S); if (!B.held) return; A(S).box.unshift(B.held); B.held = null; S.fx('bag', S.p.x, S.p.z); S.save(); };
  D.fill = S => { const a = A(S), B = now(S), h = B.held; if (!h) return; const n = Math.min(HANDFUL, h.n, D.space(S) - a.n[h.g]); if (n <= 0) return S.say('There is no room for more here.'); a.n[h.g] += n; h.n -= n; S.fx('pick', S.p.x, S.p.z); if (!h.n) { B.held = null; S.fx('ding', S.p.x, S.p.z); S.save(); } };
  D.price = (S, k, n) => { if (A(S).own && own(T, k) && Number.isFinite(n)) A(S).price[k] = clamp(Math.round(n), 1, T[k].price * 3); };
  D.hire = (S, k) => { const a = A(S); if (!a.own || !own(STAFF, k)) return; const i = a.staff.indexOf(k); if (i >= 0) a.staff.splice(i, 1); else a.staff.push(k); S.save(); }; D.wages = S => A(S).staff.reduce((s, k) => s + STAFF[k].wage, 0);
  D.noUp = (S, k) => { const a = A(S); return !a.own || !own(UPS, k) ? 'It is not your shop' : a.up.includes(k) ? 'Yours' : S.s.cash < UPS[k].cost ? 'You need ' + money(UPS[k].cost - S.s.cash) + ' more' : null; };
  D.better = (S, k) => { const no = D.noUp(S, k); if (no) return no; S.s.cash -= UPS[k].cost; S.s.log.other += UPS[k].cost; A(S).up.push(k); S.fx('cash', S.p.x, S.p.z, { n: -UPS[k].cost }); S.save(); return null; };
  D.open = (S, on) => { if (A(S).own) { A(S).open = on ? 1 : 0; S.save(); } }; D.empty = S => { const a = A(S), n = a.till; if (!a.own || !n) return; a.till = 0; a.took += n; S.s.cash += n; S.fx('cash', S.p.x, S.p.z, { n }); S.save(); };

  /* ---------- people ---------- */
  D.go = (S, q, b, st) => { q.path = C.route(q, b).filter((p, i, L) => !i || hyp(p.x - L[i - 1].x, p.z - L[i - 1].z) > .02); q.gh = b.h; q.st = st; q.t = 0; }; D.leave = (S, q) => D.go(S, q, { ...C.exit, h: 0 }, 'out');
  D.comes = S => { const B = now(S), q = { id: B.id++, tone: 1 + Math.floor(rnd() * 90), x: C.exit.x, z: C.exit.z, h: PI, walk: 0, path: [], bag: [], left: rnd() < .35 ? 2 : 1, st: '', state: '' }; q.g = D.want(S); if (!call('comes', S, q)) D.go(S, q, C.spot(q.g), 'look'); B.folk.push(q); return q; };
  D.line = S => now(S).folk.filter(q => q.st === 'line').sort((a, b) => a.no - b.no);
  D.queue = (S, q) => { q.no = now(S).id++; q.st = 'line'; q.t = 0; q.scan = 0; q.at = -1; };
  D.next = (S, q) => { if (--q.left > 0) { q.g = D.want(S, q.g); return D.go(S, q, C.spot(q.g), 'look'); } if (q.bag.length) return D.queue(S, q); A(S).lost += A(S).own ? 1 : 0; D.star(S, -.04); D.leave(S, q); };
  D.ready = S => { const q = D.line(S)[0]; return q && q.at === 0 && !q.path.length ? q : null; };
  D.serve = S => { const q = D.ready(S); if (!q) return; if (q.scan < D.count(q.bag)) { q.scan++; S.fx('beep', S.p.x, S.p.z); return; } const c = D.sale(S, q.bag, q.tip || 0); q.paid = 1; if (A(S).own) S.fx('cash', C.till.x, C.till.z, { n: c }); if (q.happy) D.star(S, .03); D.leave(S, q); };
  D.folk = (S, dt) => {
    const a = A(S), B = now(S), here = D.inside(S), open = D.hours(S) && (!a.own || a.open), man = !a.own || has(S, 'till'); if (open && (man || here)) { B.next -= dt / G.STORY * D.rate(S) * (here ? 1.8 : 1); if (B.next <= 0) { B.next = .4 + rnd() * 1.2; if (B.folk.length < 8) D.comes(S); } }
    D.line(S).forEach((q, k) => { if (q.at !== k) { const [x, z] = C.line(k), near = q.at > 0; q.at = k; q.path = near ? [{ x, z }] : C.route(q, { x, z }); q.gh = k ? C.line.h : C.line.h0 === undefined ? PI : C.line.h0; } });
    if (man && D.ready(S) && (B.scanT = (B.scanT || 0) + dt) > .9) { B.scanT = 0; const n = S.ev.length; D.serve(S); if (!here) S.ev.length = n; else for (const e of S.ev.slice(n)) if (e.fx === 'cash') e.fx = 'pick'; }
    for (const q of B.folk) {
      let d = 1.45 * dt; while (d > 0 && q.path.length) { const g = q.path[0], x = g.x - q.x, z = g.z - q.z, l = hyp(x, z); if (l <= d) { q.x = g.x; q.z = g.z; q.path.shift(); d -= l; q.walk += l; } else { q.x += x / l * d; q.z += z / l * d; q.walk += d; q.h += clamp(wrap(Math.atan2(x, z) - q.h), -8 * dt, 8 * dt); d = 0; } } if (q.path.length) continue; if (q.st === 'out') { q.gone = 1; continue; } q.h += clamp(wrap(q.gh - q.h), -6 * dt, 6 * dt); q.t += dt; if (call('stands', S, q, dt)) continue;
      if (q.st === 'look' && q.t > (q.wait || (q.wait = 4 + rnd() * 5))) { q.wait = 0; const n = D.take(S, q.g, q.happy ? 3 : C.most ? C.most(D, S) : 2.2); if (n) q.bag.push({ g: q.g, n }); else { D.star(S, -.02); if (q.left < 2 && !q.tried) { q.tried = 1; q.left++; } } D.next(S, q); }
      else if (q.st === 'line' && q.t > 75 && !q.scan) { D.back(S, q.bag); q.bag = []; if (a.own) { a.lost++; if (here) S.say('Somebody got tired of waiting at the till.', 'bad'); } D.star(S, -.09); D.leave(S, q); }
    } B.folk = B.folk.filter(q => !q.gone);
  };
  D.near = S => S.p.z < 200 && hyp(S.p.x - C.mid.x, S.p.z - C.mid.z) < 30;
  D.clear = S => { const B = now(S); for (const q of B.folk) if (q.bag.length && !q.paid && A(S).own) { if (has(S, 'till')) D.sale(S, q.bag); else D.back(S, q.bag); } B.folk = []; call('close', S); };

  /* ---------- every moment, and the evening ---------- */
  const step = P.step; P.step = function (dt, inp) {
    const was = this.s.min, day = this.s.day; step.call(this, dt, inp); if (this.s.day !== day) return; const a = A(this), B = now(this), m = clamp(this.s.min - was, 0, 5); if (B.held && !D.inside(this)) { D.drop(this); this.say('You left the box in the shop.'); } D.tick(this, m);
    if (D.near(this)) { if (!B.on) { B.on = 1; if (D.hours(this) && (!a.own || a.open && has(this, 'till'))) for (let i = 0; i < 3; i++) { const q = D.comes(this); if (q.st !== 'look' || !q.path.length) continue; const e = q.path[q.path.length - 1]; q.x = e.x; q.z = e.z; q.path = []; q.h = q.gh; } } D.folk(this, dt); } else { if (B.on) { B.on = 0; D.clear(this); } D.away(this, m); }
  };
  const sleep = P.sleep; P.sleep = function (out) {
    const S = this.s, a = A(this), day = S.day; if (!out && S.min < 1080 && S.min >= 300) return sleep.call(this, out); D.clear(this); now(this).on = 0; if (now(this).held) D.drop(this); const was = S.min; let pay = 0; if (a.own) { for (; S.min < C.shuts; S.min += 1) { D.tick(this, 1); D.away(this, 1); } S.min = was; pay = a.till - D.wages(this); S.cash += pay; }
    const r = sleep.call(this, out); if (S.day === day) { S.cash -= pay; return r; } if (!a.own) return r; const all = pay + a.took, e = this.ev.filter(e => e.k === 'night').pop(); a.till = 0; a.took = 0; a.last = all; if (e) { e.sum[key] = all; e.sum.net += all; } const h = S.history[S.history.length - 1]; if (h) h.net += all; a.box.push(...a.van.map(q => ({ g: q.g, n: C.boxn }))); a.van = []; call('night', this); this.save(); return r;
  };

  /* ---------- what you can point at ---------- */
  const things = P.things; P.things = function () {
    const S = this, p = S.p; let L = things.call(S); if (p.in || p.sit || !D.inside(S)) return L; const a = A(S), B = now(S), h = B.held, open = (menu, id) => () => S.ev.push({ k: 'open', menu, id }), put = (id, x, z, y, text, act, o) => L.push({ id, x, z, y, text, act, r: 2.4, ...o });
    if (!a.own) { const q = L.find(t => t.id === C.counter); if (q) { q.alt = open(key + 'buy'); q.altText = 'Ask about buying the shop'; } return L; }
    if (h) { const q = C.shelf(h.g); L = []; put('fill', q.x, q.z, q.y || 1.1, C.say.fill(T[h.g]) + ', ' + h.n + ' left in the box', () => D.fill(S), { r: 2.4 }); put('dropbox', C.boxes.x, C.boxes.z, .5, 'Put the box down', () => D.drop(S)); return L; }
    const q = has(S, 'till') ? null : D.ready(S), n = q ? D.count(q.bag) : 0, i = L.findIndex(t => t.id === C.counter), old = i >= 0 ? L.splice(i, 1)[0] : null, run = open(key + 'own'); put(C.counter, C.till.x, C.till.z, 1.2, q ? q.scan < n ? 'Scan, ' + (q.scan + 1) + ' of ' + n : 'Take the money, $' + (D.sum(S, q.bag) + (q.tip || 0)) : 'Run the shop', q ? () => D.serve(S) : run, { r: 2.5, ...(q ? { alt: run, altText: 'Run the shop' } : old && old.act ? { alt: old.act, altText: C.say.self } : {}) });
    if (a.box.length) { const b = a.box[0]; put('boxes', C.boxes.x, C.boxes.z, .5, 'Pick up a box: ' + T[b.g].name + ' (' + b.n + ')', () => D.grab(S), a.box.length > 1 ? { alt: () => { a.box.push(a.box.shift()); S.fx('pick', p.x, p.z); }, altText: 'Look at another box' } : {}); }
    call('things', S, L, put, open); return L;
  };
  G.TESTCASH += 2 * (C.cost + Object.values(UPS).reduce((s, u) => s + u.cost, 0)); return D;
};
P.keepGoal = function () { for (const D of Object.values(KEEP)) if (D.goal && D.inside(this) && this[D.key].own) return D.goal(this); return null; }; // what you are working on, for the screen
Object.assign(G, { KEEP });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
