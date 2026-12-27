/* What you see of the streets and the doors: lanes painted on the road, traffic lights, and doors that open. The rules are in streets.js and sim.js. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, { Batch } = G.kit, K = G.KIND, { VR, HR, DINER, SHOP, FLAT, STREETS } = G, M4 = T3.Matrix4, C3 = T3.Color, P = G.World.prototype, sin = Math.sin, cos = Math.cos, PI = Math.PI;
const TRI = new T3.CylinderGeometry(1, 1, 1, 3), WHITE = '#f2efe6', YEL = '#e8c04a', POLE = '#2d3836', BOX = '#1c211f';

/* ---------- paint: called from town() ---------- */
P.lanes = function (b) {
  const y = .024, tip = (x, z, r) => b.put(TRI, x, y, z, .42, .008, .55, WHITE, r); b.kind(K.paint);
  for (let i = 0; i < VR.length; i++) for (let j = 0; j < HR.length; j++) for (const [a, c] of STREETS.DIR) { if (i + a < 0 || i + a >= VR.length || j + c < 0 || j + c >= HR.length || STREETS.PLAIN(i, j)) continue; const A = STREETS.DIR.findIndex(q => q[0] === a && q[1] === c), to = k => { const d = (A + 2 + k) % 4; return !(d % 2 && STREETS.GONE(i, d === 1 ? j : j - 1)); }; if (!to(2)) continue; b.at(VR[i], HR[j], Math.atan2(a, c)); // z runs away from the crossing. Who comes in keeps to +x
    b.box(1.72, y, 7.95, 6.4, .008, .42, WHITE); b.box(1.65, y, 13.2, .13, .008, 9.8, WHITE); for (let k = 0; k < 3; k++) b.box(1.65, y, 19.4 + k * 2, .11, .008, .9, WHITE);
    for (const e of [-1.72, -1.5]) { b.box(e, y, 13.2, .1, .008, 9.8, YEL); b.box(e / 2, y, 22.6, .1, .008, 9.15, YEL, Math.atan2(-e, 9)); }
    if (to(3)) for (const z of [11, 16.4]) { b.box(0, y, z + .5, .16, .008, 1.7, WHITE); b.box(-.28, y, z - .35, .7, .008, .16, WHITE); tip(-.8, z - .35, -PI / 2); } // the left lane
    b.box(3.3, y, 12.3, .16, .008, 2.3, WHITE); if (to(0)) tip(3.3, 11, PI); if (to(1)) { b.box(3.62, y, 12.2, .6, .008, .16, WHITE); tip(4.08, 12.2, PI / 2); } } // straight on, or right
  b.at();
};
/* ---------- a pole on a corner, with an arm over the road. Drawn facing whoever drives towards +x ---------- */
const HEAD = [[-2.3, 0], [-5.6, 1]], BY = [.35, 0, -.35], ARM = 5.6;
G.cityProps.signal = (b, s) => {
  const x = (s.x0 + s.x1) / 2, z = (s.z0 + s.z1) / 2; b.at(x, z, -s.r * PI / 2); b.kind(K.metal).cyl(0, 2.9, 0, .11, 5.8, POLE, .08); b.cyl(0, .15, 0, .2, .3, POLE); if (!s.mute) b.box(0, ARM, -3.05, .12, .12, 6.1, POLE); if (!s.mute) b.box(0, ARM - .5, -.55, .07, .07, 1.5, POLE, 0, -.75);
  if (!s.mute) for (const [q] of HEAD) { b.kind(0).box(0, ARM - .66, q, .3, 1.16, .4, BOX); b.box(.12, ARM - .66, q, .03, 1.4, .62, '#111413'); for (const y of BY) b.box(-.24, ARM - .66 + y + .15, q, .2, .025, .3, BOX); }
  for (const [u, v, w, d] of [[-.24, 0, .16, .34], [0, -.24, .34, .16]]) b.kind(0).box(u, 2.55, v, w, .72, d, BOX); b.box(-.05, 1.15, .13, .12, .2, .08, '#d8b53a'); b.at();
};
const pic = f => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; f(g); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; return t; };
const PICS = {
  round: g => { g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill(); },
  arrow: g => { g.lineWidth = 11; g.beginPath(); g.moveTo(56, 32); g.lineTo(12, 32); g.moveTo(30, 12); g.lineTo(10, 32); g.lineTo(30, 52); g.stroke(); },
  hand: g => { g.beginPath(); g.roundRect(19, 28, 28, 30, 9); g.fill(); g.lineWidth = 6.4; for (const [x, y] of [[22, 14], [29.500, 8], [37, 9], [44, 15]]) { g.beginPath(); g.moveTo(x, 34); g.lineTo(x, y); g.stroke(); } g.beginPath(); g.moveTo(21, 46); g.lineTo(9, 34); g.stroke(); },
  man: g => { g.beginPath(); g.arc(34, 10, 7, 0, 7); g.fill(); g.lineWidth = 8; g.beginPath(); g.moveTo(33, 23); g.lineTo(31, 38); g.lineTo(42, 58); g.moveTo(31, 38); g.lineTo(20, 57); g.stroke(); g.lineWidth = 5.5; g.beginPath(); g.moveTo(33, 23); g.lineTo(47, 34); g.moveTo(33, 23); g.lineTo(19, 34); g.stroke(); } };
P.lights = function (g) {
  const G0 = this.sig = new T3.Group(), L = { round: [], arrow: [], hand: [], man: [] }; g.add(G0);
  for (const p of STREETS.POLES) { const r = -((4 - p.d) % 4 ? (4 - p.d) % 4 : 0) * PI / 2, a = p.d === undefined ? 0 : -p.d * PI / 2, at = (x, y, z, turn, size) => new M4().makeRotationY(a + turn).scale(new T3.Vector3(size, size, size)).setPosition(p.x + cos(a) * x + sin(a) * z, y, p.z - sin(a) * x + cos(a) * z), n = p.i * 3 + p.j; void r;
    if (!p.mute) for (const [q, left] of HEAD) BY.forEach((y, k) => L[left ? 'arrow' : 'round'].push({ n, ax: p.d % 2, what: left ? 'left' : 'go', on: ['red', 'yellow', 'green'][k], m: at(-.16, ARM - .66 + y, q, -PI / 2, .27) }));
    for (const [x, z, turn, ax] of [[-.33, 0, -PI / 2, p.d % 2], [0, -.33, PI, (p.d + 1) % 2]]) { L.hand.push({ n, ax, what: 'walk', on: 'stop', m: at(x, 2.73, z, turn, .27) }); L.man.push({ n, ax, what: 'walk', on: 'walk', m: at(x, 2.39, z, turn, .27) }); } }
  this.bulbs = Object.entries(L).map(([k, B]) => { const m = new T3.InstancedMesh(new T3.PlaneGeometry(1, 1), G.shine(new T3.MeshBasicMaterial({ map: pic(PICS[k]), alphaTest: .5, fog: false })), B.length); B.forEach((q, i) => { m.setMatrixAt(i, q.m); m.setColorAt(i, new C3(BOX)); }); m.frustumCulled = false; G0.add(m); return { m, B }; }); this.sigKey = [];
};
const GLOW = { red: '#ff2f1f', yellow: '#ffb91f', green: '#2dff83', stop: '#ff7a1f', walk: '#ffffff', off: '#2a2623' }, COL = {}; for (const k in GLOW) COL[k] = new C3(GLOW[k]);
P.lightsNow = function (t) {
  const now = [], blink = (t * 2.4 | 0) % 2; let any = false; for (let i = 0; i < VR.length; i++) for (let j = 0; j < HR.length; j++) { const n = i * 3 + j, L = STREETS.light(i, j, t), k = L.map(o => o.left + o.go + o.walk + (o.walk === 2 ? blink : '')).join(); if (this.sigKey[n] !== k) { this.sigKey[n] = k; now[n] = L; any = true; } } if (!any) return;
  for (const { m, B } of this.bulbs) { let ch = false; B.forEach((q, i) => { const L = now[q.n]; if (!L) return; const o = L[q.ax], lit = q.what === 'walk' ? q.on === 'walk' ? o.walk === 1 : !o.walk || o.walk === 2 && blink : o[q.what] === q.on; m.setColorAt(i, COL[lit ? q.on : 'off']); ch = true; }); if (ch) m.instanceColor.needsUpdate = true; }
};
/* ---------- doors ---------- */
const PANE = new T3.MeshStandardMaterial({ color: '#cfeaf0', transparent: true, opacity: .22, roughness: .05, metalness: .1, depthWrite: false });
const leaf = (g, w, h, col, o = {}) => { // from its hinge at 0 towards +x (or -x), standing on the floor
  const L = new T3.Group(), b = new Batch(), s = o.flip ? -1 : 1, t = .055, m = (x, y, a, q, c, k = K.metal, e = t) => b.kind(k).box(s * x, y, 0, a, q, e, c); const e = .09, foot = o.foot || .22; m(e / 2, h / 2, e, h, col); m(w - e / 2, h / 2, e, h, col); m(w / 2, h - e / 2, w - 2 * e, e, col); m(w / 2, foot / 2, w - 2 * e, foot, o.kick || col, K.car);
  if (o.solid) { m(w / 2, h / 2, w - 2 * e, h - e, o.solid, K.car, .045); m(w / 2, h * .1 + .05, w - .1, .34, '#b9c0c1', K.metal, .062); b.kind(K.metal).cyl(s * w / 2, h * .68, 0, .23, .064, '#b9c0c1', .23, PI / 2); b.kind(K.glass).cyl(s * w / 2, h * .68, 0, .18, .07, '#8fb4bd', .18, PI / 2); m(w - .16, h * .47, .1, .34, '#b9c0c1', K.metal, .064); }
  else { const p = new T3.Mesh(new T3.PlaneGeometry(w - 2 * e, h - e - foot), PANE); PANE.side = T3.DoubleSide; p.position.set(s * w / 2, foot + (h - e - foot) / 2, 0); L.add(p); if (o.bar) for (const z of [-.07, .07]) { b.kind(K.metal).box(s * (w - .2), h * .45, z, .035, .55, .035, o.bar); for (const y of [-.22, .22]) b.box(s * (w - .2), h * .45 + y, z / 2, .03, .03, .07, o.bar); } if (o.mid) m(w / 2, h * .42, w - 2 * e, .07, col); }
  L.add(b.mesh()); g.add(L); return L; };
const scene = (w, h, f) => { const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w); f(c.getContext('2d'), c.width, c.height); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; return new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ map: t })); };
const hall = (g, w, h, home) => { const R = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect(x * w, y * h, a * w, b * h); }, poly = (c, L) => { g.fillStyle = c; g.beginPath(); L.forEach(([x, y]) => g.lineTo(x * w, y * h)); g.fill(); }; // a corridor or the lobby, seen from the door
  R('#d9c7a4', 0, 0, 1, 1); poly('#c9b48d', [[0, 0], [.28, .2], [.28, .68], [0, 1]]); poly('#c4ae86', [[1, 0], [.72, .2], [.72, .68], [1, 1]]); poly('#efe6d2', [[0, 0], [1, 0], [.72, .2], [.28, .2]]); poly(home ? '#7a4a3a' : '#a9a294', [[0, 1], [.28, .68], [.72, .68], [1, 1]]); poly(home ? '#93604a' : '#7a2f35', [[.3, 1], [.42, .68], [.58, .68], [.7, 1]]); R('#8d9698', .41, .34, .18, .34); R('#6d7678', .497, .34, .006, .34); R('#4a5250', .39, .32, .22, .02); R('#fff3cf', .44, .07, .12, .035); R('#fff3cf', .47, .14, .06, .02); poly(home ? '#5b7a6a' : '#b98a4a', [[.06, .34], [.16, .37], [.16, .78], [.06, .88]]); poly(home ? '#5b7a6a' : '#5c8a46', [[.94, .34], [.84, .37], [.84, .78], [.94, .88]]); };
P.doorsMake = function () {
  const D = this.dr = {}, put = (id, parent, x, z, ry = 0) => { const g = new T3.Group(); g.position.set(x, .03, z); g.rotation.y = ry; parent.add(g); return g; }, STEEL = '#aeb6b6'; let g = put('front', this.din, -80, DINER.z1 - .15); D.front = [leaf(g, 1.04, 2.44, STEEL, { kick: '#b93129', bar: '#d9dede', mid: 1 }), leaf(g, 1.04, 2.44, STEEL, { flip: 1, kick: '#b93129', bar: '#d9dede', mid: 1 })]; D.front[0].position.x = -1.05; D.front[1].position.x = 1.05;
  g = put('kitchen', this.din, DINER.x1 - .15, -21.5, -PI / 2); D.kitchen = [leaf(g, .88, 2.33, '#8f9999', { solid: '#5f8f86' }), leaf(g, .88, 2.33, '#8f9999', { flip: 1, solid: '#5f8f86' })]; D.kitchen[0].position.x = -.89; D.kitchen[1].position.x = .89;
  g = put('market', this.mart, 80, SHOP.z1 - .34); D.market = [leaf(g, 2.42, 3.34, '#e4e6e0', { kick: '#2e6b4f', mid: 1 }), leaf(g, 2.42, 3.34, '#e4e6e0', { flip: 1, kick: '#2e6b4f', mid: 1 })]; D.market[0].position.x = -2.42; D.market[1].position.x = 2.42;
  g = put('flat', this.out, -80, FLAT.z1 + .42); g.position.y = .06; const v = scene(2.5, 2.4, (c, w, h) => hall(c, w, h, 0)); v.position.set(0, 1.24, -.07); g.add(v); D.flat = [leaf(g, 1.22, 2.4, '#2f5a5c', { bar: '#d8b25a', kick: '#2f5a5c' }), leaf(g, 1.22, 2.4, '#2f5a5c', { flip: 1, bar: '#d8b25a', kick: '#2f5a5c' })]; D.flat[0].position.x = -1.22; D.flat[1].position.x = 1.22;
};
P.homeDoor = function (g, z) { const v = scene(.95, 2.1, (c, w, h) => hall(c, w, h, 1)); v.rotation.y = PI; v.position.set(0, 1.06, z - .012); g.add(v); const b = new Batch(); for (const s of [-1, 1]) b.kind(K.wood).box(s * .52, 1.08, z - .03, .09, 2.2, .08, '#5b3826'); b.box(0, 2.16, z - .03, 1.13, .09, .08, '#5b3826'); g.add(b.mesh()); const L = new T3.Group(), q = new Batch(); q.kind(K.wood).box(.475, 1.05, 0, .94, 2.08, .045, '#7a4a30'); for (const [y, h] of [[.56, .7], [1.5, .84]]) for (const e of [-1, 1]) q.box(.475 + e * .2, y, 0, .3, h, .058, '#8a5a3c'); q.kind(K.metal); for (const e of [-.055, .055]) { q.ball(.86, 1, e, .035, '#d9b85a'); } L.add(q.mesh()); L.position.set(-.475, 0, z - .05); g.add(L); this.homeLeaf = L; this.homeO = 0; };
G.kit.leaf = leaf; P.doorsNow = function (S, dt) {
  for (const d of S.doors) { const L = this.dr[d.id], k = d.o * d.o * (3 - 2 * d.o); if (d.id === 'market' || d.id === 'flat') { const w = d.id === 'flat' ? 1.22 : 2.42, m = d.id === 'flat' ? .92 : 2.2; L[0].position.x = -w - m * k; L[1].position.x = w + m * k; } else { const a = 1.62 * k * (d.id === 'kitchen' ? -d.side : d.side); L[0].rotation.y = -a; L[1].rotation.y = a; } }
  if (this.homeLeaf && S.where === 'home') { const h = G.HOMES[S.s.home].d / 2, near = Math.hypot(S.p.x, S.p.z - G.HOMEZ - h) < 1.5; this.homeO += ((near ? 1 : 0) - this.homeO) * Math.min(1, dt * 7); this.homeLeaf.rotation.y = 1.5 * this.homeO; }
};
const frame = P.frame; P.frame = function (S, dt, look, view) { this.crowd.W = S.walkers; this.lightsNow(S.t); this.doorsNow(S, dt); return frame.call(this, S, dt, look, view); };
})();
