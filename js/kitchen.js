/* The food warmer, the case for salads, the body of the pie warmer (what else is at the waitress station is in pies.js), and the milkshake machine. What waits in them is drawn in world.js, the rules are in sim.js. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, { Batch, sign } = G.kit, K = G.KIND, { PIECES, STATIONS } = G, P = G.World.prototype, PI = Math.PI, STEEL = '#c3c9c9', H = .95;
const decor = P.decor; P.decor = function () {
  decor.call(this); const pane = new T3.MeshStandardMaterial({ color: '#d8eef0', transparent: true, opacity: .22, roughness: .1, depthWrite: false, side: T3.DoubleSide });
  const mat = (b, x, z, w, d) => { b.kind(K.rubber).box(x, .038, z, w, .016, d, '#24282a'); for (let i = 0; i < w * 5 - 1; i++) b.box(x - w / 2 + .2 + i * .2, .048, z, .03, .008, d - .12, '#33393b'); };
  for (const id of ['warm', 'case', 'pies', 'pizza']) {
    const p = PIECES[id], hot = id !== 'case', pies = id === 'pies', b = new Batch(), g = new T3.Group(), za = id === 'pizza', col = pies ? '#8a4a2c' : za ? '#2f7a45' : hot ? '#b5382f' : '#2f6f73'; this.part(id); g.position.set(p.x0, 0, p.z0);
    b.kind(K.metal).box(0, H / 2, 0, 1.2, H, .95, STEEL); for (const s of [-1, 1]) { b.box(s * .29, .45, .48, .54, .66, .02, '#aeb6b7'); b.box(s * .06, .5, .5, .02, .24, .03, '#8d9698'); } b.box(0, H + .01, .06, 1.16, .025, .8, hot ? '#6b6f70' : '#eef2f0');
    for (const x of [-1, 1]) for (const z of [-.33, .44]) b.box(x * .575, H + .38, z, .03, .76, .03, STEEL); b.box(0, H + .4, -.13, 1.14, .016, .46, STEEL); b.box(0, H + .4, .1, 1.14, .03, .016, '#8d9698'); b.kind(K.car).box(0, H + .77, .055, 1.2, .05, .82, col); b.box(0, H + .72, .455, 1.2, .14, .02, col);
    if (hot) { b.kind(K.metal); for (const x of [-.37, 0, .37]) b.cyl(x, H + .71, .24, .075, .07, '#8d9698', .04); b.kind(K.neon); for (const x of [-.37, 0, .37]) b.ball(x, H + .665, .24, .035, '#ffb057'); b.box(0, H + .385, -.12, 1, .01, .03, '#ff8a4a'); } else b.kind(K.neon).box(0, H + .735, .3, 1.05, .014, .04, '#e8fbff').box(0, H + .385, .06, 1.05, .01, .02, '#e8fbff');
    b.kind(0).cyl(.5, .87, .49, .03, .03, '#26282a', .03, PI / 2); b.kind(K.neon).ball(.4, .87, .492, .012, hot ? '#ff6a3a' : '#5fc8e0'); mat(b, 0, 1.1, 1.3, .9); g.add(b.mesh());
    for (const x of [-1, 1]) { const m = new T3.Mesh(new T3.PlaneGeometry(.76, .7), pane); m.position.set(x * .575, H + .38, .055); m.rotation.y = PI / 2; g.add(m); } const t = sign(pies ? 'WARM PIES' : za ? 'HOT PIZZA' : hot ? 'HOT FOOD' : 'SALADS', 1.05, .125, { bg: col, fg: '#fff6e6', font: '800 {}px sans-serif' }); t.position.set(0, H + .72, .468); g.add(t); this.pg[id].in.add(g);
  }
  // the milkshake machine: four spindles over four cups
  const i = STATIONS.findIndex(s => s.kind === 'shake'), b = new Batch(), C = '#8fc7b5'; b.kind(K.car).box(-.2, H + .33, 0, .4, .66, .9, C); b.box(.1, H + .62, 0, .62, .16, .94, C); b.box(.41, H + .62, 0, .012, .05, .9, '#fff6e6'); b.kind(K.metal).box(.28, H + .015, 0, .42, .03, .92, STEEL);
  for (let e = 0; e < 4; e++) { const z = -.345 + e * .23; b.kind(K.metal).cyl(.33, H + .52, z, .035, .06, STEEL); b.cyl(.33, H + .42, z, .008, .2, '#e6eaea'); b.cyl(.33, H + .33, z, .022, .012, '#e6eaea'); b.box(.35, H + .034, z, .15, .006, .15, '#8d9698'); b.kind(0).cyl(.42, H + .67, z, .018, .02, ['#c8372f', '#f7f7f2', '#7a4a2c', '#f2a9c4'][e], .018, 0, PI / 2); }
  b.kind(K.metal); for (let e = 0; e < 3; e++) b.cyl(-.12, H + .79, -.28 + e * .16, .055, .18, '#dfe6e6', .045); b.kind(0).ball(-.12, H + .76, .3, .07, '#f2a9c4').cyl(-.12, H + .73, .3, .07, .07, '#fbfaf5', .05); const M = b.mesh(), t = sign('SHAKES', .7, .13, { bg: '#c8372f', fg: '#fff6e6', font: '800 {}px sans-serif' }); t.position.set(.012, H + .43, 0); t.rotation.y = PI / 2; this.mach[i].add(M, t);
  // the pass: a steel shelf over the counter, with lamps under it that keep the food hot
  { const b = new Batch(), x = -79.14, z = -17.83; b.kind(K.metal).box(x, 1.372, z, 2.86, .02, .3, STEEL); for (const s of [-1, 1]) { b.box(x + s * 1.41, 1.21, z, .025, .33, .025, '#8d9698'); b.box(x + s * 1.41, 1.052, z, .1, .012, .1, '#8d9698'); } b.box(x, 1.392, z + .15, 2.86, .03, .012, '#8d9698'); for (const q of [-.9, 0, .9]) b.box(x + q, 1.354, z, .5, .02, .07, '#8d9698'); b.kind(K.neon); for (const q of [-.9, 0, .9]) b.box(x + q, 1.342, z, .44, .008, .035, '#ffb057'); this.pg.counter.in.add(b.mesh()); }
  this.partsDone();
};
})();
