/* The empty lots on the east side of town: mown grass with a rope round it, a number, and room for a new place. Where they are is in sim.js (FREE). Something new goes on a lot: take its line out there and build. */
(function () {
'use strict';
const G = window.G, { sign, leaf } = G.kit, K = G.KIND, { FREE } = G, P = G.World.prototype, PI = Math.PI; void leaf;
const city = P.city; P.city = function (b, g) {
  city.call(this, b, g); b.at();
  for (const L of FREE) { const { x0, z0, x1, z1 } = L, x = (x0 + x1) / 2, front = L.f ? z0 : z1, s = L.f ? -1 : 1, N = Math.round((x1 - x0) / 5), M = Math.round((z1 - z0) / 5), stake = (X, Z) => { b.kind(K.wood).box(X, .32, Z, .09, .64, .09, '#f4ead2'); b.kind(0).box(X, .62, Z, .1, .08, .1, '#c8483c'); }, rope = (a, c, e, f) => b.kind(K.cloth).box((a + e) / 2, .5, (c + f) / 2, Math.max(.02, e - a), .02, Math.max(.02, f - c), '#d8c49a');
    for (let k = 0; k < 8; k++) { const w = (x1 - x0) / 8; b.kind(K.grass).slab(x0 + k * w, z0, x0 + (k + 1) * w, z1, -.04, .012, k % 2 ? '#8fb35e' : '#86a956'); }
    for (let i = 0; i <= N; i++) for (const Z of [z0, z1]) { const X = x0 + (x1 - x0) * i / N; if (Z !== front || Math.abs(X - x) > 3) stake(X, Z); } for (let i = 1; i < M; i++) for (const X of [x0, x1]) stake(X, z0 + (z1 - z0) * i / M); const back = L.f ? z1 : z0; rope(x0, back, x1, back); rope(x0, z0, x0, z1); rope(x1, z0, x1, z1); // open at the street side
    b.kind(K.wood); for (const e of [-1, 1]) b.box(x + e * .95, .95, front - s * .6, .1, 1.9, .1, '#7a5a3c'); for (const r of [0, 1]) { const q = sign(['LOT ' + L.n, 'ROOM TO BUILD'], 2.2, 1.05, { bg: '#2f5a5c', fg: '#fff6e0', edge: '#e0a83a' }); q.position.set(x, 1.42, front - s * .6 + (r ? -1 : 1) * .06); q.rotation.y = r ? PI : 0; g.add(q); } b.kind(0).box(x, 1.42, front - s * .6, 2.24, 1.09, .1, '#2f5a5c'); }
};
})();
