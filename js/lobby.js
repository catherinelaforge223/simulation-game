/* How the way into your home looks: the lobby of Cedar Court, the elevator and the hall upstairs. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, { Batch, sign } = G.kit, K = G.KIND, { HOMES, HOMEZ, LIFTCAR: C, LOBBY: L, hallOf, DOORW } = G, P = G.World.prototype, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const GOLD = '#d8b25a', GREEN = '#2f5a5c', CREAM = '#efe3cb', STEEL = '#b9c0c1', DARK = '#33393a';

/* ---------- the elevator: 0,0 is the middle of its door, the car lies towards +x. The one downstairs and the one upstairs look the same ---------- */
const lamp = (g, x, y, z, power, far) => { const l = new T3.PointLight('#ffe9c4', power, far, 1.6); l.position.set(x, y, z); l.visible = false; g.add(l); return l; };
P.liftMake = function (parent, A, h) { // A = where it is, h = how high the room in front is
  const g = new T3.Group(), b = new Batch(), w = C.d / 2, e = C.gap, X = C.w, H = C.h; g.position.set(A.lx, 0, A.lz); parent.add(g);
  b.kind(K.check).slab(0, -w, X, w, -.02, .035, '#7a2f35'); b.kind(0).slab(0, -w, X, w, H, H + .1, '#fbf6ea'); b.kind(K.wood); b.slab(X, -w, X + .08, w, 0, H, '#8a5a3b'); for (const s of [-1, 1]) { b.slab(0, s > 0 ? w : -w - .08, X, s > 0 ? w + .08 : -w, 0, H, '#8a5a3b'); b.slab(-.02, s > 0 ? e : -w, .05, s > 0 ? w : -e, 0, H, '#7a4e33'); } b.slab(-.02, -e, .05, e, 2.2, H, '#7a4e33');
  for (const [x, z, a, q] of [[X - .012, -.5, .02, .8], [X - .012, .5, .02, .8], [.5, -w + .012, .7, .02], [1.3, -w + .012, .7, .02], [.5, w - .012, .7, .02], [1.3, w - .012, .7, .02]]) { b.kind(K.wood).box(x, .5, z, a, .7, q, '#a06a44'); b.box(x, 1.7, z, a, 1.2, q, '#a06a44'); } // panels, a rail, a skirting
  b.kind(K.metal); b.box(X - .07, .98, 0, .04, .05, 2 * w - .2, GOLD); for (const s of [-1, 1]) { b.box(X / 2, .98, s * (w - .07), X - .25, .05, .04, GOLD); b.box(X / 2, .08, s * (w - .01), X, .12, .02, GOLD); } b.box(X - .01, .08, 0, .02, .12, 2 * w, GOLD);
  b.kind(K.metal).box(.065, 1.25, .82, .03, .5, .22, STEEL); for (let i = 0; i < 8; i++) { b.kind(0).cyl(.083, 1.08 + (i >> 1) * .1, .775 + (i % 2) * .09, .026, .012, i ? '#fbf6e6' : '#c8372f', .026, 0, PI / 2); } // the buttons
  b.kind(K.bulb); for (const x of [.5, 1.3]) for (const z of [-.5, .5]) b.cyl(x, H - .01, z, .11, .03, '#fff3cf');
  // outside: a stone frame with a button
  b.kind(K.stone); for (const s of [-1, 1]) b.slab(-.24, s > 0 ? e : -e - .2, .02, s > 0 ? e + .2 : -e, 0, 2.42, '#cfc3ab'); b.slab(-.24, -e, .02, e, 2.2, 2.42, '#cfc3ab'); b.kind(K.metal); b.box(-.22, 1.4, e + .42, .03, .26, .14, STEEL); b.kind(K.bulb).cyl(-.24, 1.4, e + .42, .03, .02, '#ffcf6a', .03, 0, PI / 2); b.kind(K.metal).slab(-.24, -e, .02, e, 0, .038, STEEL);
  g.add(b.mesh()); lamp(g, X / 2, 2.25, 0, 5, 7); const D = [-1, 1].map(s => { const q = new Batch(); q.kind(K.metal).box(0, 1.11, s * e / 2, .045, 2.2, e, '#c3c9c9'); q.box(-.025, 1.11, s * e / 2, .01, 2, e - .14, '#d3d8d7'); q.box(.025, 1.11, s * e / 2, .01, 2, e - .14, '#d3d8d7'); q.kind(K.car).box(0, 1.11, s * .008, .05, 2.2, .01, DARK); const m = q.mesh(); m.position.x = -.05; g.add(m); return { m, s }; });
  const c = document.createElement('canvas'); c.width = 192; c.height = 64; const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; const mat = new T3.MeshBasicMaterial({ map: t }); for (const [x, y, r] of [[-.25, 2.31, -PI / 2], [.06, 2.36, PI / 2]]) { const m = new T3.Mesh(new T3.PlaneGeometry(.42, .14), mat); m.position.set(x, y, 0); m.rotation.y = r; g.add(m); }
  return { g, D, c, t, text: null };
};
P.liftShow = function (q, o, text) { // the doors, and the number over them
  const k = o * o * (3 - 2 * o); for (const d of q.D) d.m.position.z = d.s * k * (C.gap - .03); for (const d of q.D) d.m.scale.z = 1 - k * .42; if (q.text === text) return; q.text = text; const x = q.c.getContext('2d'); x.fillStyle = '#17100c'; x.fillRect(0, 0, 192, 64); x.fillStyle = '#ffb84a'; x.font = '700 46px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 96, 35); q.t.needsUpdate = true;
};
const wallLamp = (g, b, x, y, z, s) => { b.kind(K.metal).box(x, y - .1, z + s * .04, .08, .24, .06, GOLD); b.kind(K.bulb).cyl(x, y + .04, z + s * .12, .055, .2, '#fff0cf', .085); };
const frame = (b, x, y, z, w, h, C) => { b.kind(K.wood).box(x, y, z, w, h, .05, '#5b3826'); b.kind(0).box(x, y, z + .02, w - .1, h - .1, .03, '#f4ecd8'); b.box(x, y - h * .12, z + .037, w - .3, h * .36, .01, C[0]); b.box(x - w * .12, y + h * .1, z + .04, w * .3, h * .22, .01, C[1]); b.cyl(x + w * .22, y + h * .2, z + .042, h * .09, .01, C[2], h * .09, PI / 2); };

/* ---------- downstairs ---------- */
const doorsMake = P.doorsMake; P.doorsMake = function () {
  doorsMake.call(this); const g = this.lobby = new T3.Group(), b = new Batch(), { x0, x1, z0, z1, h } = L, W = x1 - x0, D = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; this.out.add(g);
  b.kind(K.check).slab(x0, z0, x1, z1 + .4, -.02, .04, '#d9cfb8'); b.kind(0).slab(x0, z0, x1, z1, h, h + .1, '#fbf6ea'); const wall = (a, c, e, d) => { b.kind(K.wood).slab(a, c, e, d, 0, 1.1, '#7a4e33'); b.kind(K.plaster).slab(a, c, e, d, 1.1, h, '#e9d9b4'); b.kind(K.wood); };
  wall(x0 - .1, z0, x0, z1); wall(x0, z0 - .1, x1, z0); wall(x0, z1, -80 - L.door, z1 + .08); wall(-80 + L.door, z1, x1, z1 + .08); wall(x1, z0, x1 + .1, L.lz - C.gap); wall(x1, L.lz + C.gap, x1 + .1, z1); b.kind(K.plaster).slab(x1, L.lz - C.gap, x1 + .1, L.lz + C.gap, 2.3, h, '#e9d9b4'); b.slab(-80 - L.door, z1, -80 + L.door, z1 + .08, 2.52, h, '#e9d9b4');
  const rail = (x, z, a, q) => { b.kind(K.wood).box(x, 1.12, z, a, .07, q, '#5b3826'); b.box(x, .1, z, a, .16, q, '#5b3826'); b.kind(0).box(x, h - .06, z, a, .12, q, '#fbf6ea'); }; rail(x0 + .02, cz, .05, D); rail(cx, z0 + .02, W, .05); rail((x0 - 80 - L.door) / 2, z1 - .02, -80 - L.door - x0, .05); rail((x1 - 80 + L.door) / 2, z1 - .02, x1 + 80 - L.door, .05); rail(x1 - .02, (z0 + L.lz - .85) / 2, .05, L.lz - .85 - z0); rail(x1 - .02, (z1 + L.lz + .85) / 2, .05, z1 - L.lz - .85);
  // a red runner from the door, with an arm to the elevator
  const run = (x, z, a, q) => { b.kind(K.cloth).box(x, .046, z, a + .16, .012, q + .16, GOLD); b.box(x, .05, z, a, .012, q, '#7a2f35'); }; run(-80, 50.55, 1.7, 4.5); run(-78.05, 48.2, 4, 1.5); b.box(-80, .0505, 48.6, 1.7, .0125, 1.6, '#7a2f35');
  { const x = x0 + .3, z = 49.2; b.kind(K.wood).box(x, .24, z, .56, .3, 2.1, '#5b3826'); b.kind(K.cloth); b.box(x + .02, .46, z, .58, .16, 2, '#3f6a72'); b.box(x - .22, .78, z, .16, .56, 2.05, '#3f6a72'); for (const s of [-1, 1]) b.box(x + .02, .58, z + s * 1, .56, .34, .14, '#38606a'); b.box(x - .04, .68, z - .62, .16, .34, .36, '#e0a83a', 0, 0, .2); } // a sofa
  { b.kind(K.metal).box(-82.9, 1.3, z0 + .1, 2, 1, .2, '#b08a3c'); b.kind(0); for (let i = 0; i < 24; i++) { const x = -83.74 + (i % 8) * .24, y = 1.62 - (i >> 3) * .31; b.kind(K.metal).box(x, y, z0 + .205, .21, .27, .02, GOLD); b.kind(0).box(x, y + .06, z0 + .217, .11, .05, .005, '#fbf6e6'); b.box(x + .06, y - .06, z0 + .218, .03, .03, .008, '#5a3f18'); } b.kind(K.wood).box(-82.9, .72, z0 + .15, 2.05, .05, .3, '#5b3826'); b.kind(0).box(-83.2, .752, z0 + .16, .24, .012, .13, '#fff', .2); b.box(-82.6, .752, z0 + .15, .2, .012, .12, '#d9e6ee', -.3); } // mailboxes
  { const x = -78.6, z = z0 + .3; b.kind(K.wood).box(x, .8, z, 1.7, .06, .44, '#7a4e33'); for (const s of [-1, 1]) b.box(x + s * .74, .4, z, .07, .8, .36, '#5b3826'); b.kind(0).cyl(x, .98, z, .1, .3, '#2f6f73', .07); b.kind(K.leaf); for (let i = 0; i < 9; i++) b.ball(x + sin(i * 2.4) * .16, 1.28 + (i % 3) * .09, z + cos(i * 2.4) * .1, .08, ['#e0506a', '#5c8f46', '#f2c338'][i % 3]); frame(b, x, 1.95, z0 + .03, 1.5, .95, ['#5d8a4e', '#2f6f73', '#e0a83a']); } // flowers and a picture
  for (const [x, z] of [[x1 - .42, z0 + .45], [x1 - .42, z1 - .45], [x0 + .42, z1 - .45]]) { b.kind(0).cyl(x, .28, z, .24, .52, '#b9573a', .18); b.kind(K.leaf); for (let k = 0; k < 14; k++) b.box(x + sin(k * 2.4) * .17, .85 + (k % 4) * .16, z + cos(k * 2.4) * .17, .12, .6, .02, k % 2 ? '#4f8a45' : '#63a04e', k * 2.4, .5); }
  wallLamp(g, b, -81.3, 2, z0, 1); wallLamp(g, b, -76.9, 2, z0, 1); b.kind(K.metal).cyl(cx, h - .02, cz, .32, .05, GOLD); b.kind(K.bulb).ball(cx, h - .14, cz, .24, '#fff3d6', .14);
  g.add(b.mesh()); const s1 = sign('CEDAR COURT', 1.7, .3, { bg: GREEN, fg: '#f6efdd' }); s1.position.set(-82.9, 2.2, z0 + .03); const s2 = sign('ELEVATOR', .95, .2, { bg: GREEN, fg: '#f6efdd' }); s2.position.set(x1 - .03, 2.68, L.lz); s2.rotation.y = -PI / 2; g.add(s1, s2); lamp(g, cx, 2.75, cz, 16, 13); this.liftLow = this.liftMake(g, L, h);
};

/* ---------- upstairs ---------- */
const homeBuild = P.homeBuild; P.homeBuild = function (st) {
  homeBuild.call(this, st); const n = st.s.home, A = hallOf(n), g = this.home, b = new Batch(), { x0, x1, z0, z1, h } = A, cx = (x0 + x1) / 2, W = x1 - x0, cz = (z0 + z1) / 2, WALL = ['#d9c7a4', '#d3dccf', '#d9cdb8', '#efe6d2'][n], LOW = ['#7a5a44', '#4f6f66', '#5f7378', '#7a4e33'][n], RUG = ['#7a4a3a', '#2f5a5c', '#4a4f6a', '#7a2f35'][n];
  b.kind(K.wood).slab(x0, z0 - .24, x1, z1, -.05, .001, '#8a5a3b'); b.kind(0).slab(x0 - .1, z0, x1 + .1, z1 + .1, h, h + .08, '#fbf6ea'); const wall = (a, c, e, d, y = 0) => { if (!y) b.kind(K.board).slab(a, c, e, d, 0, .95, LOW); b.kind(K.plaster).slab(a, c, e, d, y || .95, h, WALL); };
  wall(x0, z0 - .02, -DOORW, z0 + .02); wall(DOORW, z0 - .02, x1, z0 + .02); wall(-DOORW, z0 - .02, DOORW, z0 + .02, 2.1); wall(x0 - .1, z0, x0, z1); wall(x0, z1, x1, z1 + .1); wall(x1, z0, x1 + .1, A.lz - C.gap); wall(x1, A.lz + C.gap, x1 + .1, z1); wall(x1, A.lz - C.gap, x1 + .1, A.lz + C.gap, 2.3);
  for (const [z, s] of [[z0 + .02, 1], [z1, -1]]) for (const [a, e] of s > 0 ? [[x0, -DOORW - .1], [DOORW + .1, 3.7], [4.9, x1]] : [[x0, -1], [.2, 3.7], [4.9, x1]]) { const x = (a + e) / 2, w = e - a; b.kind(0); b.box(x, .97, z + s * .015, w, .05, .04, '#fbf6ea'); b.box(x, .07, z + s * .012, w, .14, .03, '#fbf6ea'); b.box(x, h - .05, z + s * .02, w, .1, .05, '#fbf6ea'); }
  b.kind(K.cloth).box(cx, .006, cz, W, .01, 1.5, RUG); for (const s of [-1, 1]) b.box(cx, .009, cz + s * .64, W, .01, .06, GOLD); for (let i = 0; i < 9; i++) b.box(x0 + .6 + i * 1.12, .0095, cz, .26, .01, .26, GOLD, PI / 4);
  const door = (x, z, s, no, col) => { b.kind(0); for (const q of [-1, 1]) b.box(x + q * .55, 1.06, z + s * .02, .1, 2.12, .08, '#fbf6ea'); b.box(x, 2.15, z + s * .02, 1.2, .1, .08, '#fbf6ea'); b.kind(K.wood).box(x, 1.05, z + s * .012, 1, 2.1, .04, col); for (const y of [.55, 1.5]) for (const q of [-.22, .22]) b.box(x + q, y, z + s * .036, .34, .72, .014, '#93604a'); b.kind(K.metal).ball(x + .4, 1, z + s * .07, .035, GOLD); b.kind(K.cloth).box(x, .014, z + s * .36, .9, .014, .45, '#6a5a44'); const m = sign(no, .26, .14, { bg: '#d8b25a', fg: '#33261a' }); m.position.set(x, 1.74, z + s * .046); if (s < 0) m.rotation.y = PI; g.add(m); }, f = HOMES[n].floor;
  door(4.3, z0 + .02, 1, f + 'B', '#7a4a30'); door(-.4, z1, -1, f + 'C', '#7a4a30'); door(4.3, z1, -1, f + 'D', '#7a4a30'); // the neighbours
  b.kind(0); for (const q of [-1, 1]) b.box(q * (DOORW + .06), 1.06, z0 + .03, .12, 2.12, .07, '#fbf6ea'); b.box(0, 2.15, z0 + .03, 2 * DOORW + .24, .12, .07, '#fbf6ea'); { const m = sign(f + 'A', .26, .14, { bg: '#d8b25a', fg: '#33261a' }); m.position.set(DOORW + .32, 1.55, z0 + .03); g.add(m); } b.kind(K.cloth).box(0, .016, z0 + .36, 1.05, .016, .5, '#a5783a');
  wallLamp(g, b, 2.1, 1.85, z0 + .02, 1); wallLamp(g, b, 6.3, 1.85, z0 + .02, 1); wallLamp(g, b, 2, 1.85, z1, -1); wallLamp(g, b, -1.8, 1.85, z0 + .02, 1);
  { const x = x0 + .03; b.kind(K.wood).box(x, 1.6, cz, .05, 1.2, 1, '#5b3826'); b.kind(0).box(x + .02, 1.6, cz, .03, 1.1, .9, '#f4ecd8'); b.box(x + .037, 1.45, cz, .01, .5, .7, '#2f6f73'); b.box(x + .04, 1.7, cz - .12, .01, .3, .3, '#e0a83a'); b.kind(0).cyl(x0 + .38, .24, z1 - .38, .2, .46, '#b9573a', .15); b.kind(K.leaf); for (let k = 0; k < 14; k++) b.box(x0 + .38 + sin(k * 2.4) * .15, .75 + (k % 4) * .15, z1 - .38 + cos(k * 2.4) * .15, .11, .55, .02, k % 2 ? '#4f8a45' : '#63a04e', k * 2.4, .5); }
  for (const x of [0, 5]) { b.kind(K.metal).cyl(x, h - .015, cz, .22, .04, GOLD); b.kind(K.bulb).ball(x, h - .1, cz, .16, '#fff3d6', .09); lamp(g, x, h - .4, cz, 9, 9); }
  g.add(b.mesh()); this.liftHigh = this.liftMake(g, A, h);
};

/* ---------- every picture ---------- */
const frame0 = P.frame; P.frame = function (S, dt, look, view) {
  const l = S.lift, up = S.p.z > 200, f = HOMES[S.s.home].floor, g = l.go, at = up ? f : 0, to = g ? g.up ? f : 0 : at, u = g && g.t > .7 ? Math.min(1, (g.t - .7) / 1.8) : 0, n = g && u ? Math.round((g.up ? 0 : f) + (to - (g.up ? 0 : f)) * u) : at, text = (g ? g.up ? '▲ ' : '▼ ' : '') + (n || 'G');
  if (this.lobby) this.lobby.visible = !!view || !up && Math.hypot(S.p.x + 80, S.p.z - 50) < 45; if (this.home) this.home.visible = up; // only drawn when you can see it
  if (this.liftLow) this.liftShow(this.liftLow, up ? 0 : l.o, text); if (this.liftHigh) this.liftShow(this.liftHigh, up ? l.o : 0, text); return frame0.call(this, S, dt, look, view);
};
})();
