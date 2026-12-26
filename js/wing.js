/* The dining room when you expand it: the old side wall with all that hangs on it goes, and the room continues over the parking lot. Two sizes. The rules (walls, tables, where you can walk) are in sim.js. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, { Batch, BG, sign } = G.kit, K = G.KIND, { DINER: D, EASTS, WINGZ } = G, P = G.World.prototype, sin = Math.sin, cos = Math.cos, PI = Math.PI;
const RED = '#c8372f', CREAM = '#f3e8d0', MINT = '#7fb8a8', STEEL = '#b9c0c1', X0 = D.x1, Z1 = D.z1, AUTO = { [CREAM]: K.plaster, [MINT]: K.board, [STEEL]: K.metal, '#2f3336': K.tile, '#efe9dc': K.tile, '#2f6f73': K.tile, '#f4ecd8': K.tile, '#f6f1e4': K.panel, '#e8e2d4': K.stone, [RED]: K.car }, batch = () => { const b = new Batch(); b.auto = AUTO; return b; };
const board = (g, t, w, h, x, y, z, ry, o) => { const m = sign(t, w, h, o); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); };

/* everything on the old wall as meshes of its own, so it can be hidden */
function carve(W) {
  const old = W.eastOld = [], v = new T3.Vector3(), inBox = v => v.x > X0 - .42 && v.x < X0 + .5 && v.z > WINGZ + .02 && v.z < Z1 + .1 && v.y > .0305 && v.y < 3.34, L = [], skip = new Set([W.floorM, ...Object.values(W.pg)]); W.s.updateMatrixWorld(true);
  const go = o => { if (skip.has(o)) return; if (o.isMesh && !o.isInstancedMesh && o.geometry.attributes.position) L.push(o); o.children.forEach(go); }; go(W.din); go(W.out);
  for (const m of L) { const g = m.geometry, A = g.attributes.position, I = g.index, n = I ? I.count : A.count, id = i => I ? I.getX(i) : i, a = [], b = []; for (let i = 0; i < n; i += 3) { let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++) { v.fromBufferAttribute(A, id(i + k)); x += v.x; y += v.y; z += v.z; } v.set(x / 3, y / 3, z / 3).applyMatrix4(m.matrixWorld); (inBox(v) ? a : b).push(id(i), id(i + 1), id(i + 2)); }
    if (!a.length) continue; if (!b.length) { old.push(m); continue; } const q = new T3.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(a); g.setIndex(b); const c = new T3.Mesh(q, m.material); c.castShadow = m.castShadow; c.receiveShadow = m.receiveShadow; m.add(c); old.push(c); }
}

function room(W, x1) {
  const g = new T3.Group(), b = batch(), gl = new Batch(), up = new Batch(), n = Math.round(x1 - X0), box = (...a) => b.box(...a), cyl = (...a) => b.cyl(...a), mid = (X0 + x1) / 2; up.auto = AUTO;
  for (const [a, c, e, f] of [[X0, WINGZ, x1, WINGZ + .3], [x1 - .3, WINGZ + .3, x1, Z1 - .3]]) { b.slab(a, c, e, f, 0, 1.15, MINT); b.slab(a, c, e, f, 1.15, 3.4, CREAM); } // back and end
  b.slab(X0, Z1 - .3, x1, Z1, 0, .9, RED); b.slab(X0, Z1 - .3, x1, Z1, 2.75, 3.4, CREAM); gl.slab(X0, Z1 - .18, x1, Z1 - .12, .9, 2.75, '#fff'); for (let x = X0; x <= x1 + .01; x += 2) box(Math.min(x, x1 - .06), 1.8, Z1 - .15, .1, 1.9, .2, STEEL);
  for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) { const q = (i + 18 + j) % 2; b.slab(X0 + i, WINGZ + j, X0 + i + 1, WINGZ + j + 1, -.02, .03, q ? '#2f3336' : '#efe9dc'); up.slab(X0 + i, WINGZ + j, X0 + i + 1, WINGZ + j + 1, .03, .04, q ? '#2f6f73' : '#f4ecd8'); }
  b.slab(X0 - .3, WINGZ + .3, x1 - .3, Z1 - .3, 3.36, 3.4, '#f6f1e4'); b.slab(X0 + .5, WINGZ - .5, x1 + .5, Z1 + .9, 3.4, 3.75, '#e8e2d4'); b.slab(X0 + .52, Z1 + .85, x1 + .52, Z1 + .95, 3.38, 3.78, RED);
  // the beam and the post where the wall was
  box(X0 - .15, 3.2, (WINGZ + Z1) / 2, .32, .34, 7.4, CREAM); box(X0 - .15, 3.02, (WINGZ + Z1) / 2, .34, .05, 7.4, RED); box(X0 - .15, 1.7, Z1 - .2, .32, 3.4, .42, CREAM); box(X0 - .15, 1.18, Z1 - .2, .34, .09, .44, RED); box(X0 - .15, 1.7, WINGZ + .02, .32, 3.4, .08, CREAM);
  // round the room: a stripe, skirting, a cornice, curtains and lamps on the wall
  b.kind(K.car); box(mid - .15, 1.18, WINGZ + .32, n - .3, .09, .05, RED); box(x1 - .32, 1.18, (WINGZ + Z1) / 2, .05, .09, 7.4, RED); b.kind(0); for (const [y, h] of [[.1, .16], [3.31, .1]]) { box(mid - .15, y, WINGZ + .33, n - .3, h, .06, '#f7efe0'); box(x1 - .33, y, (WINGZ + Z1) / 2, .06, h, 7.4, '#f7efe0'); }
  b.kind(K.cloth); for (let x = X0 + .15, k = 0; x < x1 - .35; x += .3, k++) box(x, 2.62, Z1 - .36, .3, .3, .04, k % 2 ? '#f6f0e2' : RED); const wl = (x, z, a) => { b.at(x, z, a); b.kind(K.metal).box(0, 2.3, .05, .05, .05, .1, '#d9b85a'); b.cyl(0, 2.27, .13, .05, .03, '#d9b85a'); b.kind(K.bulb).cyl(0, 2.37, .13, .06, .16, '#fff0cf', .1); b.at(); };
  for (let x = X0 + 1.6; x < x1 - 1; x += 3) wl(x, WINGZ + .31, 0); wl(x1 - .31, -12.2, -PI / 2); wl(x1 - .31, -15.8, -PI / 2);
  const pic = (x, y, z, ry, w, h, k) => { const c = [['#2f6f73', '#e0a83a', RED], ['#4a5f9a', '#f0c9a4', '#e9e2d0'], ['#5d8a4e', '#d9962e', '#f4ecd8'], [RED, '#f4ecd8', '#26302e']][k % 4]; b.at(x, z, ry); b.kind(K.wood).box(0, y, 0, w, h, .05, '#4a3226'); b.kind(0).box(0, y, .02, w - .1, h - .1, .03, '#f4ecd8'); if (k % 2) { b.box(0, y - h * .16, .04, w * .7, h * .3, .01, c[0]); b.cyl(w * .16, y + h * .14, .042, h * .13, .01, c[1], h * .13, PI / 2); b.box(-w * .14, y - h * .06, .046, w * .24, h * .24, .01, c[2]); } else { b.cyl(0, y - h * .08, .042, h * .26, .01, c[0], h * .26, PI / 2); b.cyl(0, y - h * .08, .047, h * .19, .01, c[2], h * .19, PI / 2); b.box(0, y + h * .3, .042, w * .5, h * .07, .01, c[1]); } b.at(); };
  for (let x = X0 + 3.1, k = 0; x < x1 - .8; x += 3, k++) pic(x, 2.05, WINGZ + .33, 0, k % 2 ? 1.1 : .8, k % 2 ? .75 : 1, k); pic(x1 - .33, 2.05, -11.2, -PI / 2, .7, .9, 1); pic(x1 - .33, 2.05, -16.9, -PI / 2, .7, .9, 2); board(g, ['GOOD FOOD', 'GOOD COMPANY'], 2.5, 1.05, x1 - .34, 2.15, -14, -PI / 2, { bg: '#26302e', fg: '#ffe08a', edge: '#e0a83a', font: 'italic 800 {}px Georgia, serif' });
  // ceiling lamps, a vent and plants that hang, so nothing is in the way
  for (let x = X0 + 3; x < x1; x += 6) { b.kind(K.metal).cyl(x, 3.28, -14, .02, .16, '#b08a4a'); b.kind(K.bulb).ball(x, 3.14, -14, .2, '#fff0cf', .13); b.kind(K.metal).box(x + 1.5, 3.35, -12.6, .7, .02, .7, '#d9d4c6'); for (let k = 0; k < 6; k++) b.box(x + 1.5, 3.336, -12.85 + k * .1, .6, .012, .03, '#8d8a80'); for (const e of [-2.2, 2.2]) { const X = x + e, Z = -17.2; b.kind(0); for (const u of [-.1, .1]) b.cyl(X + u, 3.12, Z, .005, .5, '#8a7a5a', .005, 0, -u * 1.4); b.cyl(X, 2.8, Z, .15, .2, e < 0 ? '#b9573a' : '#d8cdb8', .1); b.kind(K.leaf); for (let k = 0; k < 14; k++) { const a = k * 2.4; b.box(X + sin(a) * .17, 2.78 + (k % 4) * .06, Z + cos(a) * .17, .06, .34, .02, k % 2 ? '#4f8a45' : '#6aa552', a, .9 - (k % 3) * .9); } } }
  // outside: stripes, corners, a pipe, flower boxes, the pavement in front
  b.kind(K.car); for (const [y, c] of [[1.24, RED], [1.4, '#f7efe0'], [1.56, '#2f6f73']]) { box(x1 + .02, y, (WINGZ + Z1) / 2, .03, .1, 7.9, c); box(mid, y, WINGZ - .02, n, .1, .03, c); } b.kind(K.metal); box(x1 + .012, 1.7, Z1 - .15, .06, 3.4, .36, '#d3d9d9'); box(mid, .06, Z1 + .012, n, .14, .03, '#c3c9c9'); box(x1 + .012, .04, (WINGZ + Z1) / 2, .03, .12, 8, '#c3c9c9'); box(mid, .04, WINGZ - .012, n, .12, .03, '#c3c9c9');
  for (const [x, z] of [[x1 + .06, Z1 - .6], [x1 + .06, WINGZ + .5]]) { cyl(x, 1.72, z, .05, 3.3, '#e4e0d4'); for (const y of [.6, 1.9, 3]) box(x, y, z, .13, .05, .15, '#c9c4b6'); }
  for (let x = X0 + 1.5; x < x1; x += 3) { b.kind(K.stone).box(x, .24, Z1 + .42, 2, .46, .5, '#d8cfbc'); b.kind(K.dirt).box(x, .48, Z1 + .42, 1.86, .04, .38, '#5b4636'); for (let k = 0; k < 11; k++) { const u = x - .85 + k * .17, r = .1 + (k * 7 % 5) * .01; b.kind(K.leaf).ball(u, .56, Z1 + .42 + sin(k * 3) * .08, r, k % 2 ? '#5c8a46' : '#6f9d4c', r * .9); if (k % 2) b.kind(0).ball(u, .7, Z1 + .46 + sin(k * 3) * .06, .045, ['#f4f0f6', '#e46a86', '#f2c338'][(k >> 1) % 3]); } }
  b.kind(K.pave).slab(X0 - .5, Z1, x1 + .6, -7.2, -.03, .0165, '#c3bcae'); b.kind(0);
  board(g, 'EAT HERE', 3.4, .8, x1 + .05, 2.5, -13.4, PI / 2, { bg: RED, fg: '#fff6e0', font: 'italic 800 {}px Georgia, serif' }); board(g, 'PARKING FOR GUESTS', 2.1, .42, x1 + .05, 2.5, -16.5, PI / 2, { bg: '#fffaf0', fg: '#26302e', font: '800 {}px sans-serif' });
  g.add(b.mesh()); const q = gl.mesh(W.glassM); q.castShadow = false; g.add(q); g.up = up.mesh(); g.add(g.up); g.neon = new T3.Mesh(BG, W.neon.material); g.neon.scale.set(n, .07, .07); g.neon.position.set(mid + .6, 3.3, Z1 + .95); g.add(g.neon); W.din.add(g); return g;
}

const decor = P.decor; P.decor = function () {
  for (const [i, x] of [[8, -69.55], [9, -66.6], [12, -63.6], [13, -60.65]]) { const b = this.part('t' + i); b.kind(K.metal).cyl(x, 2.86, -10.95, .012, 1, '#33393a'); b.kind(K.car).cyl(x, 2.36, -10.95, .13, .1, RED); b.put(new T3.CylinderGeometry(.12, .3, .2, 18, 1, true), x, 2.23, -10.95, 1, 1, 1, RED); b.kind(K.store).ball(x, 2.17, -10.95, .1, '#fff1cc'); }
  decor.call(this); carve(this); const o = batch(); o.slab(X0 - .3, WINGZ, X0, Z1, 0, 1.15, MINT); o.slab(X0 - .3, WINGZ, X0, Z1, 1.15, 3.4, CREAM); const m = o.mesh(); this.din.add(m); this.eastOld.push(m); this.eastL = this.lampD[1].clone(); this.din.add(this.eastL); this.east = [room(this, EASTS[1]), room(this, EASTS[2])];
};
const sync = P.sync; P.sync = function (S) {
  sync.call(this, S); const a = S.has('exp1'), c = S.has('exp2'); for (const m of this.eastOld) m.layers.set(a ? 9 : 0); /* a layer nobody looks at: other code turns .visible on and off */ this.east.forEach((g, i) => { g.visible = i ? c : a && !c; g.up.visible = S.has('floor'); g.neon.visible = S.has('neon'); });
  this.eastL.position.x = c ? -64 : a ? -67 : 1e5; // far away until there is a room for it
};
})();
