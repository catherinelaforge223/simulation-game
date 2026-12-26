/* Shopping carts, baskets, and your own car with a trunk that opens. What you put in them is in sim.js. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, { Batch, carMesh, side, arch, CAR, BG } = G.kit, K = G.KIND, P = G.World.prototype, PI = Math.PI, STEEL = '#c6cccc', RED = '#c8372f';

/* ---------- a cart and a basket, the handle towards -z ---------- */
const cart = b => { // what is in it lies from y .5
  const w = .29, l = .46, y0 = .48, y1 = .94, r = (x, y, z, a, h, d) => b.kind(K.metal).box(x, y, z, a, h, d, STEEL);
  for (const s of [-1, 1]) { for (const y of [y0, .63, .78]) r(s * w, y, .02, .012, .012, 2 * l); r(s * w, y1, .02, .022, .022, 2 * l + .02); for (let i = 0; i < 13; i++) r(s * w, (y0 + y1) / 2, -l + .02 + i * l / 6, .007, y1 - y0, .007); for (let i = 0; i < 9; i++) r(-w + i * w / 4, (y0 + y1) / 2, .02 + s * l, .007, y1 - y0, .007); for (const y of [y0, .63, .78, y1]) r(0, y, .02 + s * l, 2 * w, .012, .012); }
  for (let i = 0; i < 11; i++) r(0, y0, -l + .04 + i * l / 5, 2 * w, .008, .008); for (let i = 0; i < 6; i++) r(-w + .05 + i * .096, y0, .02, .008, .008, 2 * l);
  for (const s of [-1, 1]) { b.kind(K.metal).box(s * .25, .3, -.36, .028, .42, .028, '#9aa3a3', 0, .12); b.box(s * .25, .14, 0, .03, .03, .86, '#9aa3a3'); b.box(s * .25, .31, .3, .024, .38, .024, '#9aa3a3', 0, -.35); b.box(s * w, .97, -.52, .02, .1, .16, '#9aa3a3', 0, .5); for (const z of [-.37, .38]) { b.kind(K.rubber).cyl(s * .25, .06, z, .06, .035, '#26282a', .06, 0, PI / 2); b.kind(K.metal).box(s * .25, .11, z, .05, .06, .04, '#8d9698'); } }
  b.box(0, .14, .38, .5, .025, .025, '#9aa3a3'); b.box(0, .14, -.37, .5, .025, .025, '#9aa3a3'); b.kind(K.car).cyl(0, 1.01, -.585, .02, .6, '#2e6b4f', .02, 0, PI / 2); b.box(0, 1.01, -.585, .2, .05, .045, '#2e6b4f'); b.box(0, .86, .02 + l + .012, .34, .12, .012, '#2e6b4f');
};
const basket = (b, bare) => { // bare = in the stack, without its handle
   const w = .25, l = .18, h = .23, c = (x, y, z, a, e, d, q = RED) => b.kind(K.car).box(x, y, z, a, e, d, q); c(0, .01, 0, 2 * w - .02, .02, 2 * l - .02); for (const s of [-1, 1]) { for (const y of [.05, .12]) { c(s * w, y, 0, .014, .03, 2 * l); c(0, y, s * l, 2 * w, .03, .014); } c(s * w, h, 0, .03, .035, 2 * l + .03); c(0, h, s * l, 2 * w + .03, .035, .03); for (let i = 0; i < 7; i++) c(s * w, h / 2, -l + i * l / 3, .012, h, .014); for (let i = 0; i < 10; i++) c(-w + i * w / 4.5, h / 2, s * l, .014, h, .012); } if (bare) return; b.kind(K.metal); for (const s of [-1, 1]) b.box(s * (w + .008), h + .09, 0, .012, .2, .012, '#3a3d3e'); b.box(0, h + .19, 0, 2 * w + .03, .014, .014, '#3a3d3e'); b.kind(K.rubber).box(0, h + .19, 0, .16, .03, .03, '#1d2023'); };
const LAY = { cart: { s: .6, at: i => [(i % 2 ? 1 : -1) * .138, .49 + (i / 8 | 0) * .184, -.3 + ((i / 2 | 0) % 4) * .215] }, basket: { s: .48, at: i => [(i % 2 ? 1 : -1) * .116, .025 + (i / 4 | 0) * .147, ((i / 2 | 0) % 2 ? 1 : -1) * .087] } };
const TRUNK = i => [(i % 3 - 1) * .455, .5 + (i / 9 | 0) * .302, -1.115 - ((i / 3 | 0) % 3) * .355];
const boxes = (W, g, L, at, s) => { g.clear(); L.forEach((k, i) => { const m = W.model('b:' + k).clone(), [x, y, z] = at(i); m.position.set(x, y, z); m.rotation.y = PI + ((i * 7) % 5 - 2) * .012; m.scale.setScalar(s); g.add(m); }); };

/* ---------- your car: the back is a real trunk under a lid with the rear window in it ---------- */
const rear = arch(-1.36).reverse().map(([z, y], i) => i === 0 ? [z, y] : i === 1 ? [-1.36, .76, -1.76, .76] : [z, y, -.96, .76]), nose = arch(1.36).reverse().map(([z, y], i) => i === 0 ? [z, y] : i === 1 ? [1.36, .76, .96, .76] : [z, y, 1.76, .76]);
const MINE = { front: side([[2.12, .34], [2.14, .62], [2.02, .82, 2.14, .8], [.95, .93], [-.86, .93], [-.86, .34], ...nose], 1.84), wing: side([[-.84, .93], [-1.75, .93], [-2.1, .84, -2.08, .92], [-2.12, .34], ...rear], .19, .05), cab: side([[1.05, .9], [.32, 1.42], [-.84, 1.42], [-.84, .9]], 1.6, .1),
  glass: [side([[-.84, .9], [-.84, 1.42], [-1.0, 1.42], [-1.72, .9]], .05, .015), side([[-.84, .9], [-.84, 1.45], [-1.85, 1.45], [-2.04, .9]], .05, .015)] };
G.myCar = estate => {
  const e = estate ? 1 : 0, col = '#d9a13a', dark = '#24282b', g = carMesh(col, estate, b => { const one = (q, x, c, k) => b.kind(k).put(q, x, 0, 0, 1, 1, 1, c); one(MINE.front, 0, col, K.car); one(MINE.cab, 0, '#1b2429', K.glass); one(CAR.roof[e], 0, col, K.car); for (const s of [-1, 1]) { one(MINE.wing, s * .825, col, K.car); one(MINE.glass[e], s * .765, '#1b2429', K.glass); b.kind(K.cloth).box(s * .715, .66, -1.47, .02, .5, 1.24, dark); } b.kind(K.cloth).box(0, .47, -1.47, 1.42, .05, 1.24, '#34393c'); b.box(0, .92, -.88, 1.42, .9, .03, dark); b.kind(K.car).box(0, .62, -2.09, 1.5, .42, .06, col); b.kind(K.rubber).box(0, .835, -2.075, 1.44, .025, .07, '#17191b'); });
  const lid = g.lid = new T3.Group(), b = new Batch(), chrome = '#cfd3d2'; lid.position.set(0, e ? 1.49 : 1.455, e ? -1.86 : -1.0); const pane = (z0, y0, z1, y1) => { const l = Math.hypot(z1 - z0, y1 - y0), a = -Math.atan2(y0 - y1, z0 - z1), m = (z0 + z1) / 2, y = (y0 + y1) / 2; b.kind(K.glass).box(0, y, m, 1.36, .035, l, '#1b2429', 0, a); b.kind(K.car); for (const s of [-1, 1]) b.box(s * .715, y, m, .1, .055, l + .03, col, 0, a); b.box(0, y0, z0, 1.5, .05, .1, col, 0, a); b.box(0, y1, z1, 1.5, .055, .09, col, 0, a); };
  if (e) { pane(-.02, -.02, -.17, -.5); b.box(0, -.575, -.215, 1.44, .14, .07, col); } else { pane(-.02, -.02, -.72, -.49); b.box(0, -.545, -.9, 1.44, .05, .36, col, 0, -.17); b.box(0, -.605, -1.085, 1.44, .1, .05, col); } b.kind(K.metal).box(0, e ? -.6 : -.6, e ? -.26 : -1.12, .3, .035, .02, chrome); lid.add(b.mesh()); g.add(lid); g.load = new T3.Group(); g.add(g.load); g.up = 0; return g;
};

/* ---------- the row of carts by the door ---------- */
const shop = P.shop; P.shop = function () { shop.call(this); const b = new Batch(); for (let i = 0; i < 8; i++) { b.at(86.9 + i * .31, 44.5, -PI / 2); cart(b); } for (let i = 0; i < 7; i++) { b.at(77, 44.9, 0, .03 + i * .075); basket(b, i < 6); } b.at(); b.kind(K.metal); for (const z of [43.96, 45.04]) { b.box(88, .5, z, 3.4, .05, .05, '#8d9698'); for (const x of [86.35, 88, 89.65]) b.box(x, .25, z, .05, .5, .05, '#8d9698'); } this.mart.add(b.mesh()); const s = G.kit.sign('CARTS', 1.3, .34, { bg: '#2e6b4f', fg: '#fff', font: '800 {}px sans-serif' }), t = G.kit.sign('BASKETS', 1, .26, { bg: '#2e6b4f', fg: '#fff', font: '800 {}px sans-serif' }); s.position.set(88, 2.1, 45.55); s.rotation.y = PI; t.position.set(77, 1.62, 45.55); t.rotation.y = PI; this.mart.add(s, t); };

/* ---------- every frame ---------- */
P.carryNow = function (S, dt) {
  if (!this.wag) { this.wag = {}; for (const [k, f] of [['cart', cart], ['basket', basket]]) { const g = new T3.Group(), b = new Batch(); f(b); g.add(b.mesh()); g.load = new T3.Group(); g.add(g.load); this.wag[k] = g; this.s.add(g); } this.wag.inHand = new T3.Group(); this.cam.add(this.wag.inHand); }
  const s = S.s, p = S.p, out = S.where !== 'home', C = this.wag.cart, B = this.wag.basket, set = (g, L, k) => { const key = L.join(); if (g.key === key) return; g.key = key; boxes(this, g.load, L, LAY[k].at, LAY[k].s); }, all = s.wagon ? [...s.paid, ...Object.entries(s.cart).flatMap(([k, n]) => Array(n).fill(k))] : [];
  C.visible = B.visible = false; const l = S.left; if (l && out) { const g = this.wag[l.k]; set(g, [], l.k); this.s.add(g); g.visible = true; g.position.set(l.x, 0, l.z); g.rotation.set(0, l.h, 0); g.scale.setScalar(1); }
  if (s.wagon === 'cart' && !p.in && !this.top) { const q = S.ahead(); set(C, all, 'cart'); C.visible = true; this.near = this.near === undefined ? q.d : this.near + (q.d - this.near) * Math.min(1, dt * 12); C.position.set(p.x + Math.sin(p.yaw) * this.near, 0, p.z + Math.cos(p.yaw) * this.near); C.rotation.y = p.yaw; } else this.near = undefined;
  if (s.wagon === 'basket' && !p.in && !this.top) { set(B, all, 'basket'); this.wag.inHand.add(B); B.visible = true; const w = p.moving ? Math.sin(S.t * p.moving * 2.6) * .012 : 0; B.position.set(.06, -.62 + w, -.78); B.rotation.set(0, .12, 0); B.scale.setScalar(1); }
  const c = this.car; c.up += Math.max(-dt * 2.2, Math.min(dt * 2.2, (S.lid ? 1 : 0) - c.up)); const u = c.up * c.up * (3 - 2 * c.up); c.lid.rotation.x = u * (c.estate ? 1.72 : 1.22); c.load.visible = c.up > .02; if (c.load.visible) { const k = s.trunk.join(); if (c.key !== k) { c.key = k; boxes(this, c.load, s.trunk.slice(0, 27), TRUNK, 1); } }
};
const frame = P.frame; P.frame = function (S, dt, look, view) { this.carryNow(S, dt); return frame.call(this, S, dt, look, view); };
})();
