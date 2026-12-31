/* Needle Drop: the room, the posters on your wall and the screens. The rules are in records.js. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, { Batch, sign, leaf } = G.kit, K = G.KIND, { RECORDS: R, RBINS, RDECK, RTILL, ALBUM, POSTER, HOMEZ, HOMES } = G, P = G.World.prototype, sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot;
const PAPER = '#efe2c4', INK = '#26282a', TEAL = '#1f5c63', RED = '#b93a2c', WOOD = '#8a6a44';

/* the pictures are drawn here, so the same one is in the shop, on the card and on your wall */
const made = {}, art = (kind, k) => {
  const key = kind + k; if (made[key]) return made[key]; const P0 = kind === 'p', A = (P0 ? POSTER : ALBUM)[k], c = document.createElement('canvas'), W = c.width = 256, H = c.height = P0 ? 352 : 256, g = c.getContext('2d'), [bg, fg] = A.cols, m = W / 2, y = H * .46;
  g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = g.strokeStyle = fg; g.lineWidth = 10; const dot = (x, yy, r, col = fg) => { g.fillStyle = col; g.beginPath(); g.arc(x, yy, r, 0, 7); g.fill(); };
  const n = Object.keys(ALBUM).indexOf(k), how = P0 ? A.art : ['moon', 'comet', 'bolt', 'waves', 'sun', 'rings', 'waves', 'moon'][n];
  if (how === 'moon') { dot(m, y, 62); dot(m + 30, y - 18, 56, bg); } else if (how === 'comet') { for (let i = 0; i < 5; i++) { g.globalAlpha = .2 + i * .16; dot(m - 70 + i * 32, y + 48 - i * 22, 8 + i * 7); } g.globalAlpha = 1; } else if (how === 'bolt') { g.beginPath(); for (const [a, b] of [[14, -80], [-46, 10], [-6, 10], [-20, 80], [46, -18], [6, -18]]) g.lineTo(m + a, y + b); g.fill(); } else if (how === 'waves') { for (let j = -2; j <= 2; j++) { g.beginPath(); for (let x = 30; x <= W - 30; x += 6) g.lineTo(x, y + j * 28 + sin(x / 20 + j) * 11); g.stroke(); } } else if (how === 'sun') { dot(m, y, 48); for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(m + cos(i * PI / 6) * 62, y + sin(i * PI / 6) * 62); g.lineTo(m + cos(i * PI / 6) * 90, y + sin(i * PI / 6) * 90); g.stroke(); } } else for (let i = 1; i <= 4; i++) { g.beginPath(); g.arc(m, y, i * 20, 0, 7); g.stroke(); }
  g.fillStyle = fg; g.textAlign = 'center'; const text = (t, yy, s) => { g.font = `700 ${s}px Georgia, serif`; const w = g.measureText(t).width; if (w > W - 24) g.font = `700 ${s * (W - 24) / w}px Georgia, serif`; g.fillText(t, m, yy); };
  text(A.band.toUpperCase(), P0 ? 48 : 34, 30); text(P0 ? 'LIVE ON TOUR' : A.name, H - (P0 ? 30 : 18), P0 ? 24 : 26); if (P0) { g.lineWidth = 4; g.strokeRect(8, 8, W - 16, H - 16); }
  return made[key] = c;
};
const URLS = {}, pic = (kind, k) => URLS[kind + k] || (URLS[kind + k] = art(kind, k).toDataURL()), MATS = {}, mat = (kind, k) => MATS[kind + k] || (MATS[kind + k] = new T3.MeshBasicMaterial({ map: Object.assign(new T3.CanvasTexture(art(kind, k)), { colorSpace: T3.SRGBColorSpace }) }));
const plate = (kind, k, w, h, x, y, z, ry = 0) => { const m = new T3.Mesh(new T3.PlaneGeometry(w, h), mat(kind, k)); m.position.set(x, y, z); m.rotation.y = ry; return m; };

const deck = (b, x, y, z, body) => { b.kind(K.wood).box(x, y + .05, z, .46, .1, .56, body); b.kind(K.car).cyl(x, y + .11, z - .03, .18, .012, '#111'); b.cyl(x, y + .12, z - .03, .055, .01, RED); b.kind(K.metal).box(x + .13, y + .13, z + .12, .02, .02, .26, '#d9dee0', .5); };
function room(W) {
  const g = W.vinyl = new T3.Group(), I = W.vinylIn = new T3.Group(), b = new Batch(), gl = new Batch(), { x0, x1, z0, z1, door: { x: D } } = R, X = x1 - .3, Z = z0 + .3, H = 3.5; W.s.add(g); g.add(I);
  for (const [a, e] of [[x0 + .3, D - .9], [D + .9, X]]) { b.kind(K.wood).slab(a, z1 - .3, e, z1, 0, .5, TEAL); b.kind(0).slab(a, z1 - .34, e, z1 + .04, .5, .57, PAPER); for (let i = 0; i <= 3; i++) b.box(a + (e - a) * i / 3, 1.75, z1 - .15, .08, 2.4, .14, PAPER); gl.slab(a, z1 - .16, e, z1 - .13, .57, 2.9, '#fff'); b.kind(K.wood).slab(a, z1 - .3, e, z1, 2.9, H, TEAL); for (let i = 0; i < 4; i++) { const x = a + .8 + i * (e - a - 1.6) / 3; b.kind(K.car).cyl(x, .92, z1 - .55, .32, .02, '#141414', .32, PI / 2); b.cyl(x, .92, z1 - .536, .11, .012, ['#b93a2c', '#e0a83a', '#4f9a8a', '#c2477f'][i], .11, PI / 2); } }
  b.kind(K.wood).slab(x0 + .3, Z, X, z1 - .3, -.03, .03, '#5a4030'); for (let i = 1; i < 56; i++) b.kind(0).slab(x0 + .3, Z + i * .27, X, Z + i * .27 + .012, .03, .0315, '#3a281e'); b.kind(K.plaster).slab(x0 + .3, Z, X, Z + .04, 0, H - .06, '#2f4f55'); b.slab(X - .04, Z, X, z1 - .3, 0, H - .06, '#e6d9bd'); b.slab(x0 + .3, Z, x0 + .34, z1 - .3, 0, H - .06, '#e6d9bd'); b.kind(K.panel).slab(x0 + .3, Z, X, z1 - .3, H - .08, H - .02, '#f4ecd8');
  for (const [x, z] of [[98, -22.5], [105, -22.5], [98, -15.5], [105, -15.5]]) { b.kind(K.metal).cyl(x, H - .3, z, .008, .48, '#3a3430'); b.cyl(x, H - .62, z, .28, .2, '#c8962c', .1); b.kind(K.bulb).box(x, H - .73, z, .12, .08, .12, '#fff2d0'); }
  for (const [x, z] of [[98, -21], [106, -21], [102, -15]]) { const l = new T3.PointLight('#ffe2b0', 16, 17, 1.5); l.position.set(x, H - .7, z); g.add(l); }
  b.kind(K.cloth).box(D, .038, -17, 2, .012, 8.4, '#7a2f3a'); b.box(D, .044, -17, 1.6, .012, 8, '#c8a26a');
  // tables of records
  const L = Object.values(ALBUM); RBINS.forEach((q, t) => { b.kind(K.wood).box(q.x, .42, q.z, 3.4, .84, 1.1, WOOD); b.box(q.x, .86, q.z, 3.5, .04, 1.18, '#6b4630'); for (let i = 0; i < 4; i++) { const x = q.x + (i - 1.5) * .82; b.kind(K.wood); for (const e of [-.34, .34]) b.box(x + e, 1.02, q.z, .04, .28, .92, '#b98a58'); b.box(x, .97, q.z + .46, .72, .18, .04, '#b98a58'); b.kind(0); const A = L[(t * 4 + i) % L.length], m = plate('r', A.id, .62, .42, x, 1.09, q.z + .34); (W.binPlate || (W.binPlate = {}))[A.id] = m; I.add(m); /* the records behind it: dropshoplooks.js */ } });
  // the poster wall
  Object.keys(POSTER).forEach((k, i) => { const x = 96.9 + i * 2.04; b.kind(K.wood).box(x, 1.85, Z + .06, 1.12, 1.52, .04, INK); I.add(plate('p', k, 1.02, 1.42, x, 1.85, Z + .09)); });
  const bs = sign('BAND POSTERS', 3.2, .4, { bg: PAPER, fg: TEAL, edge: RED }); bs.position.set(102, 2.95, Z + .1); I.add(bs);
  // record players along the side wall
  { const { x, z } = RDECK; b.kind(K.wood).box(x + .25, .45, z, .7, .9, 3.2, WOOD); b.box(x + .25, .92, z, .78, .05, 3.3, '#6b4630'); ['#8a5a38', TEAL, '#b93a2c', INK].forEach((c, i) => deck(b, x + .2, .945, z - 1.2 + i * .8, c)); const s = sign('RECORD PLAYERS', 2.6, .4, { bg: PAPER, fg: TEAL, edge: RED }); s.position.set(X - .08, 2.2, z); s.rotation.y = -PI / 2; I.add(s); }
  // the counter
  { const { x, z } = RTILL; b.kind(K.wood).box(x, .5, z, 1.8, 1, .6, TEAL); b.box(x, 1.02, z, 1.92, .05, .72, '#6b4630'); b.kind(K.car).box(x + .45, 1.17, z, .4, .24, .34, RED); deck(b, x - .45, 1.045, z, WOOD); }
  const s = sign(['NOW SPINNING', 'take your time'], 3, .95, { bg: RED, fg: '#fff6e0', edge: PAPER }); s.position.set(x0 + .38, 2.3, -20); s.rotation.y = PI / 2; I.add(s);
  g.add(gl.mesh(new T3.MeshLambertMaterial({ color: '#cfe6ee', transparent: true, opacity: .18, depthWrite: false }))); I.add(...b.split(60, 1e9));
}
const shop = P.shop; P.shop = function () { shop.call(this); room(this); };
const doorsMake = P.doorsMake; P.doorsMake = function () { doorsMake.call(this); const t = new T3.Group(), c = (this.tints || {})['Needle Drop'] || TEAL, half = s => { const L = leaf(t, .8, 2.45, c, { bar: '#d9b85a', mid: 1, flip: s < 0 }); L.position.x = -s * .8; return L; }; t.position.set(R.door.x, .03, R.z1 + .06); this.vinyl.add(t); this.dr.records = [half(1), half(-1)]; };

/* the posters you own hang above the bed */
const homeBuild = P.homeBuild; P.homeBuild = function (S) {
  homeBuild.call(this, S); const H = HOMES[S.s.home], x = -H.w / 2 + .06, z = HOMEZ - H.d / 2; S.posters.forEach((k, i) => this.home.add(plate('p', k, .52, .72, x, 1.4 + Math.floor(i / 3) * .82, z + .7 + (i % 3) * .66, PI / 2)));
};

const clerks = P.clerks; P.clerks = function (S, t, who, put, p) {
  clerks.call(this, S, t, who, put, p); const far = hyp(p.x - R.door.x, p.z + 19);
  if (this.vinyl) { this.vinyl.visible = S.where !== 'home'; this.vinylIn.visible = this.vinyl.visible && (!!this.meOn || far < 60); }
  if (far < 30 && (!S.drop.own || S.drop.staff.includes('till'))) { const o = { id: 1, x: RTILL.x, z: RTILL.z - .72, tone: 29, walk: 0, path: [], state: '' }, Q = who('records', o, 'cashier'); if (Q) { Q.g.position.set(o.x, 0, o.z); Q.g.rotation.y = 0; Q.pose(o, t, 0); Q.face(t, this.meOn ? null : p); } }
};

/* ---------- the screens ---------- */
const before = G.potscreens;
G.potscreens = o => {
  const old = before(o), { $, show, close, drain, note, usd } = o; let S = null; const act = (no, again) => { if (no) note(no + '.', 'bad'); drain(); const y = $('card').scrollTop; again(); $('card').scrollTop = y; };
  const row = (img, name, small, end) => `<div class="it pic"><img src="${img}" alt=""><div><b>${name}</b><small>${small}</small></div>${end}</div>`, top = (t, right) => `<div class="top"><h2>${t}</h2><b>${right}</b></div>`, end = '<div class="row"><button class="alt" data-do="x">Close</button></div>';
  const buy = (have, k, price) => have ? '<b>Yours</b>' : `<button data-do="b:${k}" ${S.s.cash < price ? 'disabled' : ''}>${usd(price)}</button>`, mine = k => S.records.includes(k) ? '<b>Yours</b>' : `<button data-do="b:${k}" ${S.drop.n[k] ? '' : 'disabled'}>${S.drop.n[k] ? 'Take it' : 'Bin empty'}</button>`;
  function records() { show(top('Needle Drop: records', usd(S.s.cash)) + `<p>Buy a record, then put it on at home.${S.s.furn.includes('record') ? '' : ' You will need a record player too.'}</p><div class="list">${Object.values(ALBUM).map(A => row(pic('r', A.id), A.name, A.band + '. ' + A.style + '.', S.drop.own ? mine(A.id) : buy(S.records.includes(A.id), A.id, A.price))).join('')}</div>` + end, { id: 'records', on: d => d === 'x' ? close() : act(S.buyRecord(d.slice(2)), records) }); }
  function posters() { show(top('Needle Drop: posters', usd(S.s.cash)) + `<p>They go straight up on your wall at home. Each one adds a little comfort.</p><div class="list">${Object.values(POSTER).map(A => row(pic('p', A.id), A.band, 'Tour poster.', buy(S.posters.includes(A.id), A.id, A.price))).join('')}</div>` + end, { id: 'posters', on: d => d === 'x' ? close() : act(S.buyPoster(d.slice(2)), posters) }); }
  function player() { const F = G.FURN.record, have = S.s.furn.includes('record'); show(top('Record players', usd(S.s.cash)) + `<p>${have ? 'Your record player is at home. Walk up to it to put a record on.' : 'It is delivered to your home. Comfort +' + F.comfort + '.'}</p><div class="row">${have ? '' : `<button class="go" data-do="b" ${S.s.cash < F.cost ? 'disabled' : ''}>Buy for ${usd(F.cost)}</button>`}<button class="alt" data-do="x">Close</button></div>`, { id: 'deck', sm: 1, on: d => { if (d === 'x') return close(); const no = S.buy('furn', 'record'); S.ev.push({ k: 'records' }); act(no, player); } }); }
  function spin() { const L = S.records; show(top('Your records', L.length + ' of ' + Object.keys(ALBUM).length) + (L.length ? `<div class="list">${L.map(k => row(pic('r', k), ALBUM[k].name, ALBUM[k].band, `<button data-do="p:${k}" aria-pressed="${S.s.playing === k}">${S.s.playing === k ? 'Stop' : 'Play'}</button>`)).join('')}</div>` : '<p>No records yet. Needle Drop, next to the thrift store, sells them.</p>') + end, { id: 'spin', on: d => { if (d === 'x') return close(); const k = d.slice(2); act(S.playRecord(S.s.playing === k ? '' : k), spin); } }); }
  const M = { records, posters, deck: player, spin }; return { has: k => k in M || old.has(k), open(s, k, id) { S = s; if (k in M) M[k](); else old.open(s, k, id); } };
};
})();
