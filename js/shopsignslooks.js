/* How the OPEN and CLOSED signs by the shop doors and the cart return look. The rules are in shopsigns.js. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, { Batch, sign, cart, shines } = G.kit, K = G.KIND, { SHOPSIGNS, RACK } = G, P = G.World.prototype, PI = Math.PI;
let kit = null; const boards = () => kit || (kit = [['CLOSED', '#a3302a'], ['OPEN', '#2e7d4f']].map(([t, bg]) => { const m = sign(t, .62, .28, { bg, fg: '#fff6e6', edge: '#fff6e6', font: '800 {}px "Trebuchet MS", sans-serif' }); shines(m.material, .5); return m; }));
const shop = P.shop; P.shop = function () {
  shop.call(this); const g = this.signs = new T3.Group(), b = new Batch(); this.s.add(g); this.signL = SHOPSIGNS.map(q => {
    const faces = [[q.out, q.dir], [q.in, -q.dir]].map(([z, d]) => { const Z = z + d * (q.post ? .035 : .045); b.kind(K.wood).box(q.x, q.post ? 1.2 : 1.55, Z - d * .02, .66, .32, .03, '#5a3d2a'); if (!q.post) { b.kind(K.metal); for (const e of [-1, 1]) b.box(q.x + e * .13, 1.78, Z - d * .01, .008, .18, .008, '#6d6a62', 0, 0, e * .8); b.ball(q.x, 1.85, Z - d * .01, .016, '#c9a24a'); }
      return boards().map(m => { const c = m.clone(); c.position.set(q.x, q.post ? 1.2 : 1.55, Z); c.rotation.y = d > 0 ? 0 : PI; c.visible = false; g.add(c); return c; }); });
    if (q.post) { b.kind(K.wood); for (const e of [-1, 1]) b.box(q.x + e * .36, .7, q.out, .06, 1.4, .06, '#7a5230'); b.box(q.x, 1.4, q.out, .84, .05, .08, '#7a5230'); } return { q, faces, on: -1 }; });
  /* the cart return: rails, a roof and a sign */
  { const { x, x0, x1, z0, z1 } = RACK, IRON = '#7e8a8c', GREEN = '#2e6b4f'; b.kind(K.metal); for (const u of [x0, x1]) { for (const y of [.35, .7, 1]) b.box(u, y, (z0 + z1) / 2, .045, .045, z1 - z0, IRON); for (const v of [z0, (z0 + z1) / 2, z1]) b.box(u, .5, v, .06, 1, .06, IRON); b.box(u, 1.2, z0, .07, 2.4, .07, IRON); b.box(u, 1.2, z1 - .5, .07, 2.4, .07, IRON); } for (const y of [.35, .7, 1]) b.box(x, y, z0, x1 - x0, .045, .045, IRON);
    b.kind(K.car).box(x, 2.42, (z0 + z1) / 2 - .25, x1 - x0 + .3, .07, z1 - z0 - .1, GREEN); b.box(x, 2.36, z1 - .33, x1 - x0 + .3, .16, .05, '#efe8d6'); b.kind(0).box(x, .012, (z0 + z1) / 2, x1 - x0 - .08, .006, z1 - z0, '#8d9296'); for (let i = 0; i < 3; i++) b.box(x, .017, z1 - .3 - i * .35, .9, .004, .1, '#f4ead2');
    const s = sign('CART RETURN', 1.7, .4, { bg: GREEN, fg: '#fff', edge: '#efe8d6', font: '800 {}px sans-serif' }); s.position.set(x, 2.72, z1 - .3); shines(s.material, .5); const t = s.clone(); t.rotation.y = PI; t.position.z -= .05; g.add(s, t); b.box(x, 2.72, z1 - .325, 1.7, .4, .03, GREEN);
    this.rackL = Array.from({ length: RACK.most }, (_, i) => { const c = new Batch(); cart(c); const m = c.mesh(); m.position.set(x, 0, z0 + .72 + i * .3); m.rotation.y = PI; g.add(m); return m; }); }
  g.add(b.mesh());
};
const frame = P.frame; P.frame = function (S, dt, look, view) {
  if (this.signs && (this.signT = (this.signT || 0) - dt) <= 0) { this.signT = .2; for (const l of this.signL) { const on = S.signOn(l.q) ? 1 : 0; if (on !== l.on) { l.on = on; for (const f of l.faces) f.forEach((m, i) => { m.visible = i === on; }); } } this.rackL.forEach((m, i) => { m.visible = i < S.racked; }); }
  return frame.call(this, S, dt, look, view);
};
})();
