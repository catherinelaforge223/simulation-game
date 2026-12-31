/* Dottie's Mart: the room and the screens. The rules are in mart.js. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, { Batch, sign, leaf } = G.kit, K = G.KIND, { MART: R, MTILL, SNACK, BAGMAX } = G, P = G.World.prototype, sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot;
const RED = '#c8372f', CREAM = '#f7f3e6', TEAL = '#2f7d7a', STEEL = '#b9c0c1';
const part = (W, k, i) => { const S = W.martM || (W.martM = {}); return (S[k] || (S[k] = [new Batch(), new Batch(), new Batch()]))[i % 3]; }; // in three parts for every kind, so a shelf can run empty
function room(W) {
  const g = W.gasm = new T3.Group(), I = W.gasmIn = new T3.Group(), b = new Batch(), gl = new Batch(), { x0, x1, z0, z1, h: H, door: { x: D } } = R, X = x1 - .3, Z = z0 + .3, mid = (x0 + x1) / 2; W.s.add(g); g.add(I);
  // outside
  b.kind(K.wall).slab(x0, z0, x1, z0 + .28, 0, H, CREAM); b.slab(x0, z0, x0 + .28, z1, 0, H, CREAM); b.slab(x1 - .28, z0, x1, z1, 0, H, CREAM);
  for (const [a, e] of [[x0 + .28, D - .86], [D + .86, x1 - .28]]) { b.slab(a, z1 - .28, e, z1, 0, .6, TEAL); for (let i = 0; i <= 5; i++) b.kind(0).box(a + (e - a) * i / 5, 1.75, z1 - .14, .09, 2.3, .14, CREAM); gl.slab(a, z1 - .15, e, z1 - .12, .6, 2.9, '#fff'); b.kind(K.wall); }
  b.slab(x0 + .28, z1 - .28, x1 - .28, z1, 2.9, H, CREAM); // the roof, the name and all that is outside: gasout.js
  // floor, walls, lights
  b.kind(K.stone).slab(x0 + .28, Z, X, z1 - .28, -.02, .03, '#dcd7c8'); for (let x = x0 + 1; x < X; x += 1) b.kind(0).slab(x, Z, x + .012, z1 - .3, .03, .0315, '#b4ae9e'); b.kind(K.panel).slab(x0 + .28, Z, X, z1 - .28, H - .95, H - .9, '#f2f1ea'); b.kind(K.bulb); for (const x of [165, 171, 177]) b.box(x, H - .97, 41.2, 1.8, .04, .4, '#fffbe8');
  for (const x of [166, 176]) { const l = new T3.PointLight('#f4f6ff', 15, 16, 1.5); l.position.set(x, 2.8, 41.5); g.add(l); }
  // fridges along the back
  const drinks = Object.values(SNACK).filter(i => i.cat === 'drink'); for (let f = 0; f < 6; f++) { const x = x0 + .3 + (f + .5) * (X - x0 - .3) / 6, w = (X - x0 - .3) / 6 - .1; b.kind(K.metal).box(x, 1.15, Z + .1, w, 2.3, .1, '#dfe6e8'); for (const e of [-1, 1]) b.box(x + e * w / 2, 1.15, Z + .4, .06, 2.3, .66, STEEL); b.box(x, 2.32, Z + .4, w, .08, .7, STEEL); for (let y = 0; y < 4; y++) { b.kind(K.metal).box(x, .22 + y * .5, Z + .4, w - .08, .03, .6, STEEL); for (let i = 0; i < 9; i++) { const D = drinks[(f + y + (i >> 2)) % drinks.length], c = D.col, b = part(W, D.id, i); b.kind(K.car); b.cyl(x - w / 2 + .2 + i * (w - .4) / 8, .4 + y * .5, Z + .55, .07, .3, c); b.cyl(x - w / 2 + .2 + i * (w - .4) / 8, .57 + y * .5, Z + .55, .03, .05, CREAM); } } }
  const ds = sign('COLD DRINKS', 4, .38, { bg: TEAL, fg: '#fff' }); ds.position.set(mid, 2.62, Z + .72); I.add(ds);
  // the snack shelves
  const snacks = Object.values(SNACK).filter(i => i.cat === 'snack'); b.kind(K.metal).box(166.75, .7, 41, 4.5, 1.4, .1, STEEL); for (let y = 0; y < 3; y++) { b.kind(K.metal).box(166.75, .18 + y * .45, 41, 4.5, .04, .8, STEEL); b.kind(0); for (const f of [-1, 1]) for (let i = 0; i < 16; i++) { const D = snacks[(i + y * 3) % snacks.length], c = D.col, b = part(W, D.id, i >> 1); b.kind(0); b.box(164.7 + i * .275, .34 + y * .45, 41 + f * .24, .22, .28, .18, c); b.box(164.7 + i * .275, .34 + y * .45, 41 + f * .335, .14, .07, .006, CREAM); } }
  const ss = sign('SNACKS', 1.8, .34, { bg: RED, fg: '#fff' }); ss.position.set(166.75, 1.62, 41); I.add(ss);
  // the counter
  const { x, z } = MTILL; b.kind(K.wood).box(x, .5, z, 1.8, 1, .6, RED); b.box(x, 1.02, z, 1.92, .05, .72, '#6b4630'); b.kind(K.car).box(x + .45, 1.17, z, .4, .24, .34, '#2b2e30'); b.kind(0); for (let i = 0; i < 6; i++) b.box(x - .75 + i * .17, 1.1, z + .14, .12, .1, .18, Object.values(SNACK)[12 + i % 3].col); for (let i = 0; i < 3; i++) b.box(x - .7 + i * .34, 1.08, z - .16, .28, .06, .26, '#d8d4c8');
  g.add(gl.mesh(new T3.MeshLambertMaterial({ color: '#cfe6ee', transparent: true, opacity: .18, depthWrite: false }))); I.add(...b.split(60, 1e9)); for (const L of Object.values(W.martM)) L.forEach((b, i) => { I.add(L[i] = b.mesh()); });
}
const shop = P.shop; P.shop = function () { shop.call(this); room(this); };
const doorsMake = P.doorsMake; P.doorsMake = function () { doorsMake.call(this); const t = new T3.Group(), half = s => { const L = leaf(t, .8, 2.45, TEAL, { bar: '#d9dee0', mid: 1, flip: s < 0 }); L.position.x = -s * .8; return L; }; t.position.set(R.door.x, .03, R.z1 + .06); this.gasm.add(t); this.dr.gasmart = [half(1), half(-1)]; };
const clerks = P.clerks; P.clerks = function (S, t, who, put, p) {
  clerks.call(this, S, t, who, put, p); const far = hyp(p.x - R.door.x, p.z - 41);
  if (this.gasm) { this.gasm.visible = S.where !== 'home'; this.gasmIn.visible = this.gasm.visible && far < 60; }
  if (far < 30 && (!S.dot || !S.dot.own || S.dot.staff.includes('till'))) { const o = { id: 1, x: MTILL.x, z: MTILL.z - .72, tone: 53, walk: 0, path: [], state: '' }, Q = who('gasm', o, 'cashier'); if (Q) { Q.g.position.set(o.x, 0, o.z); Q.g.rotation.y = 0; Q.pose(o, t, 0); Q.face(t, p); } }
};

/* ---------- the screens: the shelves, and your bag ---------- */
const before = G.potscreens;
G.potscreens = o => {
  const old = before(o), { $, show, close, drain, note, usd } = o; let S = null; const act = (no, again) => { if (no) note(no + '.', 'bad'); drain(); const y = $('card').scrollTop; again(); $('card').scrollTop = y; };
  const SW = {}, swatch = c => { if (!SW[c]) { const q = document.createElement('canvas'); q.width = q.height = 64; const x = q.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 64, 64); SW[c] = q.toDataURL(); } return SW[c]; }, row = (I, small, end) => `<div class="it pic"><img src="${swatch(I.col)}" alt=""><div><b>${I.name}</b><small>${small}</small></div>${end}</div>`, does = I => I.fx ? ' ' + G.PEP[I.fx] + '.' : '';
  const TITLE = { drink: 'Drinks', snack: 'Snacks', stuff: 'At the counter' };
  function mart(cat) { show(`<div class="top"><h2>${TITLE[cat]}</h2><b>${usd(S.s.cash)}</b></div><p>Bag: ${S.bagCount()} of ${BAGMAX}. Press B any time to use what is in it.</p><div class="list">${Object.values(SNACK).filter(I => I.cat === cat).map(I => row(I, I.text + does(I) + (S.bag[I.id] ? ' In your bag: ' + S.bag[I.id] + '.' : ''), `<button data-do="b:${I.id}" ${(S.dot.own ? !S.dot.n[I.id] : S.s.cash < I.price) || S.bagCount() >= BAGMAX ? 'disabled' : ''}>${S.dot.own ? S.dot.n[I.id] ? 'Take' : 'Empty' : usd(I.price)}</button>`)).join('')}</div><div class="row">${Object.keys(TITLE).filter(k => k !== cat).map(k => `<button class="alt" data-do="c:${k}">${TITLE[k]}</button>`).join('')}<button class="alt" data-do="x">Close</button></div>`, { id: 'mart', on: d => { if (d === 'x') return close(); if (d.startsWith('c:')) return mart(d.slice(2)); act(S.buySnack(d.slice(2)), () => mart(cat)); } }); }
  function bag() { const L = Object.keys(S.bag); show(`<div class="top"><h2>Your bag</h2><b>${S.bagCount()} of ${BAGMAX}</b></div>${L.length ? `<div class="list">${L.map(k => { const I = SNACK[k]; return row(I, `You have ${S.bag[k]}.` + does(I), `<button data-do="u:${k}">${I.cat === 'drink' ? 'Drink' : I.cat === 'snack' ? 'Eat' : 'Use'}</button>`); }).join('')}</div>` : "<p>Your bag is empty. Dottie's Mart at the gas station sells snacks, drinks and odds and ends.</p>"}<div class="row"><button class="alt" data-do="x">Close</button></div>`, { id: 'bag', on: d => d === 'x' ? close() : act(S.useSnack(d.slice(2)), bag) }); }
  const M = { mart, bag }; return { has: k => k in M || old.has(k), open(s, k, id) { S = s; if (k in M) M[k](id); else old.open(s, k, id); } };
};
})();
