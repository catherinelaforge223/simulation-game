/* Greenleaf Market as your own shop, as you see it: shelves that run empty, boxes on the pallet and in your hands, puddles, the stock clerk, and what you buy for the market.
   Only looks. The rules are in grocer.js, the room itself is in store.js, finish.js and detail.js. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, { Batch, sign } = G.kit, K = G.KIND, { ITEMS, SECTIONS, PALLET: L } = G, P = G.World.prototype, sin = Math.sin, PI = Math.PI, hyp = Math.hypot;
const GREEN = '#2e6b4f', CREAM = '#f7f2e4', KRAFT = '#c39a63', COLOR = {}; for (const s of Object.values(SECTIONS)) for (const k of s.L) COLOR[k] = s.col;
const carton = (q, x, y, z, k, a = 0) => { q.at(x, z, a, y); q.kind(K.cloth).box(0, .15, 0, .5, .3, .38, KRAFT); q.kind(0).box(0, .302, 0, .5, .004, .07, '#e6d3a4'); q.box(0, .15, .1925, .42, .17, .004, COLOR[k]); q.at(); };

function build(W) {
  const g = new T3.Group(), M = W.marketM = { g, key: '', tags: new Map() }; W.mart.add(g); const mesh = f => { const b = new Batch(); f(b); return b.mesh(); }, on = (f, ...S) => { const o = new T3.Group(); o.add(mesh(f), ...S); o.visible = false; g.add(o); return o; }, lab = (t, w, h, o, x, y, z, r = 0) => { const s = sign(t, w, h, o); s.position.set(x, y, z); s.rotation.y = r; return s; };
  g.add(mesh(b => { b.kind(K.wood); for (let i = 0; i < 6; i++) b.box(L.x - .6 + i * .24, .115, L.z, .19, .03, .96, '#c79a5e'); for (const e of [-.42, 0, .42]) b.box(L.x, .055, L.z + e, 1.4, .09, .1, '#a9794c'); b.kind(0); for (const [x, z, w, d] of [[0, -.62, 1.7, .05], [0, .62, 1.7, .05], [-.83, 0, .05, 1.28], [.83, 0, .05, 1.28]]) b.box(L.x + x, .037, L.z + z, w, .004, d, '#e0a83a'); }));
  const sale = M.sale = new T3.Group(); sale.add(mesh(u => { u.kind(0).box(0, 0, -.012, 1.16, .74, .014, CREAM); u.kind(K.metal); for (const e of [-.44, .44]) u.box(e, .85, -.012, .008, .98, .008, '#8d9698'); }), sign(['FOR SALE', '$' + G.GROCERCOST.toLocaleString('en-US')], 1.14, .72, { bg: '#c8281e', fg: '#fff', edge: '#fff', font: '900 {}px "Trebuchet MS", sans-serif' })); sale.position.set(86.48, 2.05, 46.03); g.add(sale);
  // what you buy for the market
  M.up = {
    self: on(b => { b.kind(0); for (const x of [83.9, 86.2, 88.5]) { b.box(x, .038, 40.88, 1.1, .004, .62, '#e0a83a'); b.box(x, .041, 40.88, .98, .004, .5, GREEN); } }),
    dock: on(b => { const x = 93.9, z = 42.55; b.kind(K.car).box(x, .16, z, .62, .05, 1, '#d8742c'); b.box(x, .2, z + .5, .62, .12, .1, '#d8742c'); b.kind(K.metal).cyl(x, .72, z + .55, .02, 1.1, '#5b6467'); b.box(x, 1.26, z + .55, .4, .04, .04, '#26302e'); b.kind(K.rubber); for (const e of [-.22, .22]) b.cyl(x + e, .07, z - .4, .06, .08, '#17191a', .06, 0, PI / 2); }),
    flyer: on(b => { b.kind(K.wood).box(76.9, .5, 43.9, .5, 1, .3, '#a9794c'); b.kind(0); for (let i = 0; i < 7; i++) b.box(76.9 + (i % 2) * .02, 1.01 + i * .012, 43.9, .3, .01, .22, i % 2 ? '#fffdf4' : '#dff0d8'); }, lab(['THIS WEEK', 'AT GREENLEAF'], .46, .3, { bg: GREEN, fg: '#fff' }, 76.9, .74, 44.06, 0), lab(['THIS WEEK', 'AT GREENLEAF'], .46, .3, { bg: GREEN, fg: '#fff' }, 76.9, .74, 43.74, PI)),
    cards: on(b => { b.kind(0).box(72.35, 1.13, 42.95, .3, .2, .02, CREAM, 0, -.2); }, lab(['GREENLEAF CARD', '10 points = 1 treat'], 1.5, .5, { bg: '#e0a83a', fg: '#26302e' }, 73.5, 1.86, 42.55, PI), lab(['GREENLEAF CARD', '10 points = 1 treat'], 1.5, .5, { bg: '#e0a83a', fg: '#26302e' }, 73.5, 1.86, 42.56, 0)),
    shelves: on(b => { b.kind(0).box(80, 4.02, 45.62, 3.6, .02, .02, GREEN); }, lab('SO MUCH TO CHOOSE FROM', 3.4, .4, { bg: GREEN, fg: '#ffe9a8' }, 80, 3.78, 45.6, PI)) };
  M.boxes = new T3.Group(); g.add(M.boxes); M.wet = new T3.Group(); g.add(M.wet); M.pool = new T3.MeshStandardMaterial({ color: '#8fc4dc', transparent: true, opacity: .62, roughness: .04, metalness: .1, depthWrite: false }); M.disc = new T3.CircleGeometry(1, 20); M.cone = mesh(b => { b.kind(0); for (const e of [-1, 1]) b.box(0, .3, e * .11, .3, .62, .02, '#ffd21f', 0, e * .33); b.box(0, .36, .145, .14, .2, .004, '#26302e', 0, .33); });
  M.held = new T3.Group(); M.held.position.set(0, -.5, -.72); M.held.rotation.set(.18, 0, 0); W.cam.add(M.held);
}
const tag = (M, k) => { let m = M.tags.get(k); if (!m) { m = sign(ITEMS[k].name.toUpperCase(), .4, .15, { bg: COLOR[k], fg: '#fff', font: '800 {}px sans-serif' }); M.tags.set(k, m); } return m.clone(); };
const wipe = g => { for (const m of g.children) if (m.userData.own) m.geometry.dispose(); g.clear(); }, some = (g, f) => { const b = new Batch(); f(b); const m = b.mesh(); m.userData.own = 1; g.add(m); };
const shelves = (W, S) => { // the first packs stay the longest: from the bottom up, from the front
  const A = S.grocer, room = S.grocerRoom(); for (const o of Object.values(W.goods)) { const n = o.ends.length, left = Math.max(0, A.n[o.id] - (S.s.cart[o.id] || 0)), i = !A.own ? n : left ? Math.max(1, Math.ceil(n * left / room)) : 0, e = i ? o.ends[i - 1] : [0, 0]; o.m.forEach((m, j) => { m.visible = !!i; m.geometry.setDrawRange(0, e[j]); }); }
};
const refresh = (W, S) => {
  const M = W.marketM, A = S.grocer, B = S.depot, key = [A.own, A.up.length, S.grocerRoom(), Object.values(A.n).join(), Object.values(S.s.cart).join() + Object.keys(S.s.cart).join(), A.box.map(q => q.k).join(), B.held ? B.held.k + B.held.n : '', B.spill.map(q => q.id + ':' + q.n).join()].join('|'); if (key === M.key) return; M.key = key;
  shelves(W, S); M.sale.visible = !A.own; for (const k in M.up) M.up[k].visible = A.up.includes(k);
  wipe(M.boxes); if (A.box.length) { const Q = A.box.slice(0, 12), spot = i => { const n = Q.length - 1 - i; return [L.x + (n % 2 ? .3 : -.3), .13 + (n >> 2) * .304, L.z + ((n >> 1) % 2 ? .22 : -.22)]; }; some(M.boxes, b => Q.forEach((q, i) => carton(b, ...spot(i), q.k, spot(i)[2] < L.z ? PI : 0))); Q.forEach((q, i) => { const [x, y, z] = spot(i), f = z < L.z ? -1 : 1, m = tag(M, q.k); m.position.set(x, y + .15, z + f * .197); m.rotation.y = f < 0 ? PI : 0; M.boxes.add(m); }); }
  wipe(M.wet); for (const q of B.spill) { [[0, 0, .34], [.26, .12, .2], [-.2, .2, .17]].slice(0, q.n).forEach(([x, z, r], i) => { const m = new T3.Mesh(M.disc, M.pool); m.rotation.x = -PI / 2; m.rotation.z = q.a; m.scale.set(r * 1.15, r, 1); m.position.set(q.x + x, .045 + i * .001, q.z + z); M.wet.add(m); }); const c = M.cone.clone(); c.position.set(q.x + .55, .03, q.z); c.rotation.y = q.a; M.wet.add(c); }
  wipe(M.held); const h = B.held; if (h) { some(M.held, b => { b.kind(K.cloth); b.box(0, .02, 0, .56, .02, .4, '#a9824f'); for (const e of [-1, 1]) { b.box(e * .28, .12, 0, .014, .22, .4, KRAFT); b.box(0, .12, e * .2, .56, .22, .014, KRAFT); b.box(e * .36, .22, 0, .17, .01, .38, '#cfa874', 0, 0, e * .5); } }); const m = tag(M, h.k); m.position.set(0, .12, .209); M.held.add(m); for (let i = 0; i < Math.min(h.n, 12); i++) { const o = W.model('b:' + h.k).clone(); o.scale.setScalar(.5); o.position.set(-.2 + (i % 4) * .13, .05 + (i >> 3) * .04, -.1 + (i >> 2) % 2 * .16); M.held.add(o); } }
};
const decor = P.decor; P.decor = function () { decor.call(this); build(this); };
const clerks = P.clerks; P.clerks = function (S, t, who, put, p) {
  clerks.call(this, S, t, who, put, p); const c = S.depot.clerk; if (!S.grocer.own || !c || hyp(p.x - 80, p.z - 36) > 48) return; if (!p.in && hyp(c.x - p.x, c.z - p.z) < .6) return; const C = who('stockclerk', c, 'cashier'); if (!C) return; C.g.position.set(c.x, 0, c.z); C.g.rotation.y = c.h; C.pose(c, t);
  if (!c.path.length && c.at) { const k = sin(t * 3) * .2; C.arm[0].rotation.x = -1.25 - k; C.arm[1].rotation.x = -1.25 + k; } else if (c.at) { for (const a of C.arm) a.rotation.x = -1.05; put('b:' + c.at, c.x + sin(c.h) * .42, 1.05, c.z + Math.cos(c.h) * .42, c.h); } C.face(t, p);
};
const frame = P.frame; P.frame = function (S, ...a) { const r = frame.call(this, S, ...a), M = this.marketM; if (M) { const p = S.p; if (hyp(p.x - 80, p.z - 40) < 75) refresh(this, S); M.held.visible = !!S.depot.held && S.where === 'shop'; if (M.held.visible) M.held.position.y = -.5 + sin(S.t * (p.moving ? 9 : 2)) * (p.moving ? .012 : .003); } return r; };
})();
