/* Pies, whole and by the slice, and what stands at the waitress station. The rules are in station.js. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, { Batch, sign } = G.kit, K = G.KIND, { PIECES, STATIONS } = G, P = G.World.prototype, PI = Math.PI, N = 8, A = PI * 2 / N, sin = Math.sin, cos = Math.cos;
const wedge = (() => { const s = new T3.Shape(), h = A / 2 - .012; s.moveTo(0, 0); for (let i = 0; i <= 5; i++) { const a = -h + i * h * .4; s.lineTo(cos(a), sin(a)); } s.lineTo(0, 0); const g = new T3.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.rotateX(-PI / 2); return g; })(); // one eighth, pointing at +x, one high and one long
const CRUST = '#cf9446', TOP = '#dda653', DARK = '#b97a30';
function slice(b, d) { // its point is in the middle of the pie
  const cut = (r, y, h, c) => b.put(wedge, 0, y, 0, r, h, r, c); b.kind(0); cut(.15, .004, .012, CRUST); cut(.138, .016, d === 'pumpkin' ? .032 : .028, { pie: '#d08a34', cherry: '#a3142a', pumpkin: '#d9772b' }[d]);
  for (let i = 0; i < 5; i++) { const a = (i - 2) * A * .2; b.ball(cos(a) * .143, .044, -sin(a) * .143, .0155, i % 2 ? TOP : CRUST, .02); }
  if (d === 'pie') { cut(.137, .043, .009, TOP); for (const [r, t] of [[.075, 0], [.108, .2], [.108, -.2]]) b.box(cos(t) * r, .053, -sin(t) * r, .03, .003, .006, '#8a4a1c', t); for (const [r, t] of [[.05, .1], [.09, .12], [.12, -.08]]) b.box(cos(t) * r, .0535, -sin(t) * r, .005, .002, .005, '#fff3d0', r * 40); }
  else if (d === 'cherry') { for (const r of [.05, .087, .122]) b.box(r, .047, 0, .013, .008, 2 * r * Math.tan(A / 2) * .94, TOP); for (const t of [-.2, .2]) b.box(cos(t) * .088, .051, -sin(t) * .088, .1, .008, .012, CRUST, t); for (const [r, t] of [[.07, .02], [.105, 0], [.104, .33], [.104, -.33]]) b.ball(cos(t) * r, .046, -sin(t) * r, .0095, '#cf2740'); }
  else { b.ball(.098, .052, 0, .021, '#fffaf0', .013); b.ball(.098, .063, 0, .012, '#fffaf0', .01); b.box(.1, .073, .002, .004, .003, .015, '#8a5a2c', .8); }
}
G.pieMesh = (d, n = N) => { // n slices left of a whole one in its tin. 0 = one slice on a plate
  const b = new Batch(); n = +n; if (!n) { b.cyl(0, .012, 0, .14, .02, '#fbfaf5').cyl(0, .024, 0, .1, .01, '#ece8dd'); b.at(-.088, .012, .12, .024); slice(b, d); b.at(); }
  else { b.kind(K.metal).cyl(0, .006, 0, .14, .01, '#aeb6b7', .155); for (let i = 0; i < 24; i++) b.box(cos(i * PI / 12) * .16, .018, -sin(i * PI / 12) * .16, .008, .026, .044, i % 2 ? '#b9c0c1' : '#a7afb0', i * PI / 12); b.kind(0); for (let i = 0; i < n; i++) { b.at(0, 0, i * A + A / 2 - PI / 2 + (N - n) * A / 2, .008); slice(b, d); } b.at(); }
  const m = b.mesh(); m.receiveShadow = false; return m;
};

G.trayMesh = () => { const b = new Batch(), C = '#7a4a2c'; b.box(0, .004, 0, .84, .012, .56, C); for (const e of [-1, 1]) { b.box(0, .016, e * .28, .86, .03, .014, '#5f3820'); b.box(e * .425, .016, 0, .014, .03, .56, '#5f3820'); } const m = b.mesh(); m.receiveShadow = false; return m; }; // what a waiter carries a whole table on
/* the station: a sign over the coffee machine, a back, plates, forks and order pads on the pie warmer */
const decor = P.decor; P.decor = function () {
  decor.call(this); const H = .95; { const i = STATIONS.findIndex(s => s.kind === 'coffee'), b = new Batch(); b.kind(K.metal); for (const e of [-1, 1]) b.box(-.4, 1.75, e * .4, .03, .6, .03, '#8d9698'); this.mach[i].add(b.mesh()); const t = sign(['WAITRESS', 'STATION'], .95, .34, { bg: '#2f5a4c', fg: '#fff6e6', edge: '#fff6e6', font: '800 {}px sans-serif' }); t.position.set(-.375, 1.95, 0); t.rotation.y = PI / 2; this.mach[i].add(t); }
  { const p = PIECES.pies, b = new Batch(), g = new T3.Group(), y = H + .795; this.part('pies'); g.position.set(p.x0, 0, p.z0); b.kind(K.metal).box(0, H + .38, -.36, 1.16, .74, .02, '#b9c0c1'); b.kind(0); for (let i = 0; i < 9; i++) b.cyl(-.38, y + .008 + i * .011, .1, .13, .009, i % 2 ? '#fbfaf5' : '#e6e2d6'); b.cyl(-.02, y + .06, .12, .05, .12, '#c8372f'); b.kind(K.metal); for (let i = 0; i < 7; i++) { const a = i * .9; b.box(-.02 + cos(a) * .025, y + .15, .12 + sin(a) * .025, .008, .14, .004, '#dfe6e6', a, .1 * sin(a), .1 * cos(a)); } b.kind(0); for (let i = 0; i < 2; i++) { b.box(.28 + i * .14, y + .012, .14 - i * .03, .1, .022, .16, '#fffdf4', .15 - i * .3); b.box(.28 + i * .14, y + .024, .08 - i * .03, .1, .006, .03, '#2f5a4c', .15 - i * .3); } g.add(b.mesh()); this.pg.pies.in.add(g); }
  this.partsDone();
};
})();
