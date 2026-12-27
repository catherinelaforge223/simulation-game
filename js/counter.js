/* The computer in the kitchen, the board with today's special, and the courier with your groceries. The rules are in orders.js. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, { Batch } = G.kit, K = G.KIND, { PIECES, DINER, DISH, PORCH } = G, P = G.World.prototype, sin = Math.sin, PI = Math.PI;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 4; return { c, t, g: c.getContext('2d'), m: new T3.MeshBasicMaterial({ map: t }) }; };

const decor = P.decor; P.decor = function () {
  decor.call(this); this.part('pc'); const p = PIECES.pc, b = new Batch(), g = new T3.Group(), WOOD = '#8a5a38', CASE = '#e4ddc9', DARK = '#2b2f31'; g.position.set(p.x0, 0, p.z0);
  // a small desk with a drawer, a screen, keys, a mouse, a mug with pens and a pad for the shopping
  b.kind(K.wood).box(0, .75, 0, 1, .045, .6, '#a9794c'); for (const s of [-1, 1]) b.box(s * .47, .365, 0, .045, .73, .56, WOOD); b.box(0, .42, -.27, .9, .55, .025, WOOD); b.box(.24, .655, .02, .42, .13, .52, WOOD); b.box(.24, .655, .285, .4, .11, .02, '#9c6b42'); b.kind(K.metal).box(.24, .655, .302, .12, .015, .014, '#c3c9c9');
  b.kind(K.car).box(-.02, .785, -.1, .3, .03, .24, CASE); b.box(-.02, .835, -.12, .08, .09, .08, CASE); b.box(-.02, 1.05, -.13, .52, .4, .08, CASE); b.box(-.02, 1.05, -.2, .36, .28, .1, '#d3cbb4'); b.kind(K.glass).box(-.02, 1.06, -.088, .45, .32, .006, '#10161a'); b.kind(K.bulb).box(.2, .872, -.088, .02, .01, .008, '#7ff0b0');
  b.kind(K.car).box(-.06, .782, .14, .42, .018, .15, CASE); b.kind(0); for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) b.box(-.245 + i * .0335, .795, .09 + r * .034, .027, .01, .027, r === 3 && i > 3 && i < 8 ? '#cfc7b0' : i > 9 ? '#c8bfa6' : '#f6f1e2'); b.kind(K.cloth).box(.27, .776, .14, .2, .006, .2, '#2f6f73'); b.kind(K.car).ball(.27, .79, .14, .03, CASE, .018, .045); b.kind(K.rubber).box(.27, .784, .04, .006, .006, .14, DARK);
  b.kind(0).cyl(.41, .82, -.16, .038, .1, '#c8372f'); for (let i = 0; i < 4; i++) b.cyl(.41 + sin(i * 2) * .016, .9, -.16 + Math.cos(i * 2) * .016, .005, .13, ['#e0a83a', '#2f6f73', '#f4f0e6', '#33393a'][i], .005, .12, .1); b.box(-.39, .778, .1, .14, .012, .2, '#ffe9a8', .12); for (let i = 0; i < 5; i++) b.box(-.39, .785, .04 + i * .028, .09, .002, .005, '#4a5a7a', .12);
  b.kind(K.car).box(-.3, .24, .02, .2, .42, .44, CASE); b.kind(0).box(-.3, .37, .243, .14, .03, .006, DARK); b.box(-.3, .3, .243, .14, .012, .006, DARK); b.kind(K.bulb).ball(-.24, .15, .242, .008, '#7ff0b0'); b.kind(K.rubber).cyl(-.12, .45, -.24, .006, .5, DARK); g.add(b.mesh());
  const s = this.pcS = canvas(320, 224), m = new T3.Mesh(new T3.PlaneGeometry(.44, .308), s.m); m.position.set(-.02, 1.06, -.083); g.add(m); this.pg.pc.in.add(g); this.pcKey = '';
  const q = this.spS = canvas(512, 512), M = new T3.Mesh(new T3.PlaneGeometry(.85, .85), q.m); M.position.set(DINER.x1 - .31 - .042, 1.85, -16.6); M.rotation.y = -PI / 2; this.din.add(M); this.bags = new T3.Group(); this.din.add(this.bags); this.bagKey = '';
  this.partsDone();
};

/* ---------- the board on the wall ---------- */
P.spDraw = function (S) {
  const q = this.spS; if (!q) return; const g = q.g, on = S.spOn(), text = (t, x, y, px, c, w, f = 'Georgia, serif', a = 'center', st = '600') => { g.fillStyle = c; g.textAlign = a; g.textBaseline = 'middle'; g.font = `${st} ${px}px ${f}`; const m = g.measureText(t).width; if (m > w) g.font = `${st} ${px * w / m}px ${f}`; g.fillText(t, x, y); };
  g.fillStyle = '#222c2a'; g.fillRect(0, 0, 512, 512); g.fillStyle = 'rgba(255,255,255,.04)'; for (let k = 0; k < 26; k++) { g.beginPath(); g.ellipse(k * 197 % 512, k * 331 % 512, 80, 14, k, 0, 7); g.fill(); } text("Today's Special", 256, 58, 58, '#ffe08a', 460, 'Georgia, serif', 'center', 'italic 700'); g.fillStyle = '#f4ead2'; g.fillRect(90, 98, 332, 3);
  if (!on) { text('Nothing today.', 256, 220, 42, '#f4ead2', 440); text('Choose one at the', 256, 300, 34, '#a8d8c8', 440); text('office board', 256, 345, 34, '#a8d8c8', 440); }
  else { S.spParts().forEach((d, i) => { const y = 146 + i * 62; text(Object.values(G.COURSE)[i].toUpperCase(), 34, y, 19, '#a8d8c8', 104, 'sans-serif', 'left', '700'); text(DISH[d].name, 146, y, 37, S.sold(d) ? '#8f9a94' : '#f4ead2', 334, 'Georgia, serif', 'left'); if (S.sold(d)) { g.fillStyle = '#c8372f'; g.fillRect(146, y - 1, 200, 4); } }); g.fillStyle = '#f4ead2'; g.fillRect(90, 380, 332, 3); if (S.spOut().length) text('SOLD OUT', 256, 440, 62, '#f07a62', 400); else { text('$' + S.spPrice(), 256, 440, 84, '#ffe08a', 220, 'Georgia, serif', 'center', '700'); } }
  g.strokeStyle = '#f4ead2'; g.lineWidth = 3; g.strokeRect(12, 12, 488, 488); q.t.needsUpdate = true;
};
const board = P.board; P.board = function (S) { board.call(this, S); this.spDraw(S); };
P.pcDraw = function (S) { // what is on the computer
  const q = this.pcS; if (!q) return; const s = S.s, n = s.porch.length, key = (s.order ? 'o' + Math.ceil(Math.max(0, s.order.t) / 8) : S.courier ? 'c' : '') + n; if (key === this.pcKey) return; this.pcKey = key; const g = q.g; g.fillStyle = '#eef4ee'; g.fillRect(0, 0, 320, 224); g.fillStyle = '#2e6b4f'; g.fillRect(0, 0, 320, 46); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '800 23px sans-serif'; g.fillText('Greenleaf to your door', 14, 24, 292); g.textAlign = 'center'; g.fillStyle = '#26302e'; g.font = '700 26px sans-serif';
  if (s.order || S.courier) { g.fillText('On its way', 160, 92); g.fillStyle = '#cfdcd2'; g.fillRect(40, 124, 240, 22); g.fillStyle = '#e0a83a'; g.fillRect(40, 124, 240 * (s.order ? Math.min(1, 1 - Math.max(0, s.order.t) / 48) : 1), 22); g.fillStyle = '#26302e'; g.font = '600 19px sans-serif'; g.fillText('to the kitchen door', 160, 178); } else if (n) { g.fillText('Delivered', 160, 100); g.font = '600 19px sans-serif'; g.fillText('Look by the kitchen door', 160, 140); }
  else { g.fillText('Order groceries', 160, 86); g.fillStyle = '#e0a83a'; g.fillRect(84, 116, 152, 42); g.fillStyle = '#332'; g.font = '800 21px sans-serif'; g.fillText('START', 160, 138); g.fillStyle = '#5a6a62'; g.font = '600 17px sans-serif'; g.fillText('Delivery $' + G.FEE, 160, 188); } q.t.needsUpdate = true;
};

/* ---------- the courier, and the bags by the door ---------- */
const clerks = P.clerks; P.clerks = function (S, t, who, put, p) {
  const c = S.courier; if (c && Math.hypot(c.x - p.x, c.z - p.z) < 70) { const C = who('courier', c); if (C) { C.g.position.set(c.x, 0, c.z); C.g.rotation.y = c.h; C.pose(c, t, 0, !!c.full); C.face(t, p); if (c.full) { const L = S.s.order ? S.s.order.L : [], m = G.bags(this, L.slice(0, 8)); m.slice(0, 2).forEach((q, i) => { const n = m.length > 1 ? (i ? .17 : -.17) : 0; q.position.set(c.x + sin(c.h) * .38 + Math.cos(c.h) * n, .92, c.z + Math.cos(c.h) * .38 - sin(c.h) * n); q.rotation.y = c.h; this.dyn.add(q); }); } } }
  return clerks.call(this, S, t, who, put, p);
};
const frame = P.frame; P.frame = function (S, dt, look, view) {
  if (this.bags && S.s.porch) { this.pcDraw(S); const L = S.s.porch, k = L.join(); if (k !== this.bagKey) { this.bagKey = k; this.bags.clear(); G.bags(this, L).slice(0, 12).forEach((m, i) => { m.position.set(PORCH.x + .46 - (i % 4) * .35 + (i / 4 | 0) * .06, .03 + (i / 4 | 0) * .4, PORCH.z + .1); this.bags.add(m); }); } } return frame.call(this, S, dt, look, view);
};
})();
