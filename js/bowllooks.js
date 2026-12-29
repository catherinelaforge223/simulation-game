/* Spare Time Lanes: the room, the prizes on your shelf and the games. The rules are in bowl.js. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, { Batch, sign, leaf } = G.kit, K = G.KIND, { ALLEY: R, LANES, FOUL, ABAR, CABS, LANEFOOD, PLUSH, BOWL, HOMEZ, HOMES } = G, P = G.World.prototype, sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot;
const NAVY = '#1f2a52', ORANGE = '#e8742c', CREAM = '#f7f0df', RED = '#c8372f', TEAL = '#2f7d7a';
const toy = (b, k, x, y, z, s = 1) => {
  const c = PLUSH[k].col, box = (dx, dy, dz, w, h, d, col) => b.box(x + dx * s, y + dy * s, z + dz * s, w * s, h * s, d * s, col), ball = (dx, dy, dz, r, col) => b.ball(x + dx * s, y + dy * s, z + dz * s, r * s, col), cyl = (dx, dy, dz, r, h, col, r2 = r) => b.cyl(x + dx * s, y + dy * s, z + dz * s, r * s, h * s, col, r2 * s);
  if (k === 'robot') { b.kind(K.metal); box(0, .1, 0, .12, .12, .08, c); box(0, .21, 0, .09, .08, .08, c); for (const e of [-1, 1]) { box(e * .035, .02, 0, .04, .05, .05, '#5a6366'); box(e * .08, .11, 0, .025, .1, .03, '#5a6366'); ball(e * .022, .22, .045, .011, '#ffdd33'); } cyl(0, .27, 0, .004, .04, '#5a6366'); ball(0, .295, 0, .012, '#d8473a'); }
  else if (k === 'rocket') { b.kind(K.car); cyl(0, .12, 0, .045, .17, '#f4f1e8'); cyl(0, .235, 0, .045, .07, c, .006); ball(0, .14, .042, .018, '#4f86c8'); for (const e of [-1, 1]) box(e * .055, .055, 0, .03, .08, .015, c); cyl(0, .02, 0, .028, .04, '#f0a030', .01); }
  else if (k === 'globe') { b.kind(K.wood); cyl(0, .03, 0, .075, .06, '#7a4f2c', .06); b.kind(K.glass); ball(0, .13, 0, .08, c); b.kind(0); cyl(0, .115, .062, .03, .06, '#2f7a46', .002); ball(0, .065, .05, .045, '#ffffff'); }
  else if (k === 'car') { b.kind(K.car); box(0, .06, 0, .18, .05, .09, c); box(-.01, .1, 0, .08, .04, .08, '#f4f1e8'); box(-.085, .11, 0, .02, .02, .1, c); for (const e of [-.06, .06]) for (const q of [-.048, .048]) ball(e, .032, q, .03, '#1d1f20'); }
  else if (k === 'trophy') { b.kind(K.wood); box(0, .025, 0, .1, .05, .07, '#5a3626'); b.kind(K.metal); cyl(0, .08, 0, .012, .06, c); cyl(0, .16, 0, .03, .1, c, .07); for (const e of [-1, 1]) { box(e * .08, .17, 0, .012, .06, .012, c); box(e * .065, .2, 0, .035, .012, .012, c); box(e * .06, .14, 0, .03, .012, .012, c); } ball(0, .235, 0, .022, '#fff2b0'); }
  else { b.kind(K.cloth); ball(0, .07, 0, .075, c); ball(0, .18, 0, .055, c); for (const e of [-1, 1]) { if (k === 'bunny') box(e * .025, .27, 0, .022, .09, .022, c); else if (k !== 'duck' && k !== 'whale') ball(e * .038, .23, 0, .022, c); b.kind(0); ball(e * .02, .19, .05, .008, '#17130f'); b.kind(K.cloth); } if (k === 'duck') box(0, .17, .06, .04, .018, .04, ORANGE); if (k === 'whale') { box(0, .08, -.09, .09, .02, .05, c); cyl(0, .25, 0, .006, .05, '#e4f4ff'); } }
};
function room(W) {
  const g = W.lanes = new T3.Group(), I = W.lanesIn = new T3.Group(), b = new Batch(), gl = new Batch(), { x0, x1, z0, z1, door: { x: D } } = R, X = x1 - .3, Z = z0 + .3, H = 3.5; W.s.add(g); g.add(I);
  for (const [a, e] of [[x0 + .3, D - .9], [D + .9, X]]) { b.kind(K.wood).slab(a, z1 - .3, e, z1, 0, .5, NAVY); b.kind(0).slab(a, z1 - .34, e, z1 + .04, .5, .57, CREAM); for (let i = 0; i <= 4; i++) b.box(a + (e - a) * i / 4, 1.75, z1 - .15, .08, 2.4, .14, CREAM); gl.slab(a, z1 - .16, e, z1 - .13, .57, 2.9, '#fff'); b.kind(K.wood).slab(a, z1 - .3, e, z1, 2.9, H, NAVY); }
  b.kind(K.cloth).slab(x0 + .3, Z, X, z1 - .3, -.03, .03, '#2d3560'); b.kind(0); for (let i = 0; i < 90; i++) b.box(14.6 + (i * 37 % 100) / 100 * 10.6, .032, -27 + (i * 61 % 100) / 100 * 14, .14, .004, .14, [ORANGE, '#e0a83a', '#4fb0c8', '#c2477f'][i % 4], i);
  b.kind(K.plaster).slab(x0 + .3, Z, X, Z + .04, 0, H - .06, '#3a3f6a'); b.slab(X - .04, Z, X, z1 - .3, 0, H - .06, '#e8ddc4'); b.slab(x0 + .3, Z, x0 + .34, z1 - .3, 0, H - .06, '#e8ddc4'); b.kind(K.panel).slab(x0 + .3, Z, X, z1 - .3, H - .08, H - .02, '#efeadb');
  for (const [x, z] of [[10, -15], [21, -15], [10, -22], [21, -23]]) { b.kind(K.bulb).box(x, H - .1, z, 1.2, .04, .5, '#fff6dc'); const l = new T3.PointLight('#ffe9c4', 15, 16, 1.5); l.position.set(x, H - .5, z); g.add(l); }
  // the lanes
  for (const x of LANES) { b.kind(K.wood).slab(x - .56, -26.6, x + .56, FOUL, .03, .09, '#d9a860'); b.kind(0); for (let i = -4; i <= 4; i++) b.box(x + i * .12, .092, (FOUL - 26.6) / 2, .006, .002, FOUL + 26.6, '#b9884a'); for (const e of [-1, 1]) b.slab(x + e * .68 - .11, -26.6, x + e * .68 + .11, FOUL, .03, .05, '#2a2d33'); b.box(x, .095, FOUL, 1.12, .004, .06, RED); for (let i = -2; i <= 2; i++) b.box(x + i * .18, .094, -19.6 - (2 - Math.abs(i)) * .25, .05, .002, .16, RED);
    let n = 0; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++, n++) { const px = x + (i - r / 2) * .26, pz = -25.4 - r * .23; b.kind(K.car).cyl(px, .2, pz, .055, .2, '#f7f3ea', .04); b.cyl(px, .34, pz, .025, .09, '#f7f3ea'); b.ball(px, .41, pz, .04, '#f7f3ea'); b.kind(0).cyl(px, .335, pz, .028, .025, RED); }
    b.kind(K.wood).slab(x - .8, Z, x + .8, -26.6, .7, 1.5, NAVY); const s = sign(String(LANES.indexOf(x) + 1), .5, .5, { bg: ORANGE, fg: '#fff' }); s.position.set(x, 1.1, -26.57); I.add(s); }
  b.kind(K.wood); for (const x of [6.9, 9.2, 11.6, 14]) b.slab(x - .07, -26.6, x + .07, FOUL - .6, .03, .16, '#7a4f2c');
  // ball racks and benches at the near end
  for (const x of [9.2, 11.6]) { b.kind(K.metal).box(x, .45, FOUL + .8, .5, .08, 1, '#8d9698'); for (const e of [-.2, .2]) b.box(x + e, .22, FOUL + .8, .05, .44, .9, '#5a6366'); b.kind(K.car); ['#c8372f', '#2f6fa8', '#3a8a52'].forEach((c, i) => b.ball(x, .62, FOUL + .45 + i * .32, .13, c)); }
  const ls = sign(['SPARE TIME', 'LANES'], 5, 1.1, { bg: NAVY, fg: '#ffd36a', edge: ORANGE }); ls.position.set(10.4, 2.6, Z + .08); I.add(ls);
  // the food bar
  { const { x, z0: a, z1: e } = ABAR, m = (a + e) / 2; b.kind(K.wood).box(x, .52, m, .6, 1.04, e - a, ORANGE); b.box(x, 1.07, m, .74, .06, e - a + .14, '#6b4630'); b.box(X - .2, 1.6, m, .3, .06, e - a, '#6b4630'); b.kind(K.car); for (let i = 0; i < 6; i++) b.cyl(X - .2, 1.78, a + .4 + i * .9, .09, .3, ['#c8372f', '#4fa8e0', '#f2d24a'][i % 3]); b.kind(K.metal).box(x, 1.28, a + .6, .4, .36, .4, '#d9dee0'); b.kind(K.glass).box(x, 1.32, e - .7, .4, .44, .5, '#f6e2a0'); for (let i = 0; i < 4; i++) { const z = a + .7 + i * 1.3; b.kind(K.metal).cyl(x - .75, .35, z, .03, .7, '#8d9698'); b.kind(K.cloth).cyl(x - .75, .73, z, .2, .09, RED); }
    const s = sign(['FOOD BAR', 'nachos  dogs  slush'], 3.4, .9, { bg: RED, fg: '#fff6e0', edge: CREAM }); s.position.set(X - .08, 2.55, m); s.rotation.y = -PI / 2; I.add(s); }
  // the arcade cabinets and the claw
  CABS.forEach((c, i) => { const { x, z } = c; if (c.id === 'claw') { b.kind(K.car).box(x, .45, z, 1.4, .9, .9, RED); b.box(x, 2.1, z, 1.4, .25, .9, RED); b.kind(K.metal); for (const e of [-.67, .67]) for (const q of [-.42, .42]) b.box(x + e, 1.45, z + q, .05, 1.1, .05, '#d9dee0'); gl.box(x, 1.45, z + .42, 1.3, 1.08, .01, '#fff'); ['bear', 'robot', 'duck', 'rocket', 'trophy', 'globe'].forEach((k, n) => toy(b, k, x - .5 + n * .2, .9, z - .1 + (n % 2) * .25, 1.1)); b.kind(K.metal).cyl(x, 1.82, z, .012, .34, '#8d9698'); for (const a of [-.45, 0, .45]) b.box(x + a * .14, 1.62, z, .018, .14, .018, '#8d9698', 0, 0, a); b.kind(0).cyl(x + .4, .93, z + .34, .03, .12, '#17130f'); b.ball(x + .4, 1.01, z + .34, .04, RED); }
    else { const col = i ? TEAL : '#7a4fa0'; b.kind(K.car).box(x, .9, z - .08, .84, 1.8, .7, col); b.box(x, .98, z + .34, .84, .12, .34, '#24262b'); b.kind(K.neon).box(x, 1.42, z + .28, .66, .52, .02, i ? '#0f2440' : '#2a5a2a'); for (let k = 0; k < 5; k++) b.box(x - .24 + (k * 23 % 50) / 100, 1.28 + (k * 31 % 30) / 100, z + .295, .07, .07, .005, i ? '#ffe36a' : '#c98a4c'); b.kind(0).cyl(x - .2, 1.1, z + .4, .015, .12, '#ddd'); b.ball(x - .2, 1.18, z + .4, .035, RED); for (let k = 0; k < 3; k++) b.cyl(x + .04 + k * .11, 1.055, z + .4, .03, .02, ['#f2d24a', '#4fa8e0', RED][k]); }
    const s = sign(c.id === 'claw' ? 'PRIZE CLAW' : i ? 'STAR CATCHER' : 'MOLE BONK', c.id === 'claw' ? 1.3 : .82, .22, { bg: '#ffd36a', fg: NAVY }); s.position.set(x, c.id === 'claw' ? 2.1 : 1.84, z + (c.id === 'claw' ? .46 : .29)); I.add(s); });
  const as = sign('ARCADE', 2.6, .5, { bg: '#c2477f', fg: '#fff', edge: '#ffd36a' }); as.position.set(21, 2.75, Z + .08); I.add(as);
  g.add(gl.mesh(new T3.MeshLambertMaterial({ color: '#cfe6ee', transparent: true, opacity: .16, depthWrite: false }))); I.add(...b.split(60, 1e9));
}
const shop = P.shop; P.shop = function () { shop.call(this); room(this); };
const doorsMake = P.doorsMake; P.doorsMake = function () { doorsMake.call(this); const t = new T3.Group(), c = (this.tints || {})['Spare Time Lanes'] || NAVY, half = s => { const L = leaf(t, .8, 2.45, c, { bar: '#d9b85a', mid: 1, flip: s < 0 }); L.position.x = -s * .8; return L; }; t.position.set(R.door.x, .03, R.z1 + .06); this.lanes.add(t); this.dr.alley = [half(1), half(-1)]; };
const homeBuild = P.homeBuild; P.homeBuild = function (S) { // what you won sits on a shelf under the posters
  homeBuild.call(this, S); const L = S.s.plush || []; if (!L.length) return; const H = HOMES[S.s.home], x = -H.w / 2 + .14, z = HOMEZ - H.d / 2 + .5, b = new Batch(); b.kind(K.wood).box(x, .74, z + 1.15, .24, .04, 2.4, '#8a5a38'); L.forEach((k, i) => { b.at(x, z + .08 + i * .195, PI / 2); toy(b, k, 0, .76, 0, .85); }); b.at(); this.home.add(b.mesh());
};
const clerks = P.clerks; P.clerks = function (S, t, who, put, p) {
  clerks.call(this, S, t, who, put, p); const far = hyp(p.x - R.door.x, p.z + 20);
  if (this.lanes) { this.lanes.visible = S.where !== 'home'; this.lanesIn.visible = this.lanes.visible && far < 60; }
  if (far < 30) { const o = { id: 1, x: ABAR.x + .75, z: -17, tone: 37, walk: 0, path: [], state: '' }, Q = who('lanebar', o, 'cashier'); if (Q) { Q.g.position.set(o.x, 0, o.z); Q.g.rotation.y = -PI / 2; Q.pose(o, t, 0); Q.face(t, p); } }
};

/* ---------- the games ---------- */
const before = G.potscreens;
G.potscreens = o => {
  const old = before(o), { $, show, close, drain, note, usd } = o; let S = null, run = 0;
  const top = (t, right) => `<div class="top"><h2>${t}</h2><b>${right}</b></div>`, canvas = (w, h) => `<canvas id="game" width="${w}" height="${h}" style="display:block;margin:8px auto;max-width:100%;max-height:52vh;border-radius:10px;touch-action:none"></canvas>`;
  const loop = f => { const me = ++run, c = $('game'); let was = performance.now(); const step = now => { if (me !== run || !c.isConnected || $('modal').hidden) return; const dt = Math.min(.05, (now - was) / 1000); was = now; f(dt, c.getContext('2d'), c); requestAnimationFrame(step); }; requestAnimationFrame(step); };

  function bowl() {
    const L = S.lane; if (!L || !BOWL.turn(L.rolls) && !L.show) { const best = S.s.bowlBest || 0; return show(top('Spare Time Lanes', usd(S.s.cash)) + `<p>Ten frames, $${BOWL.GAME}. Press once to stop the arrow where you want the ball, and once more to set how hard you throw.</p>${best ? `<p>Your best game: <b>${best}</b></p>` : ''}<div class="row"><button class="go" data-do="go" ${S.s.cash < BOWL.GAME ? 'disabled' : ''}>Bowl a game, ${usd(BOWL.GAME)}</button><button class="alt" data-do="x">Close</button></div>`, { id: 'bowl', on: d => { if (d === 'x') return close(); const no = S.bowlStart(); if (no) note(no + '.', 'bad'); drain(); bowl(); } }); }
    let stage = 0, t = 0, aim = 0, power = 0, anim = null, at = 0, said = 'Stop the arrow.', up = L.up;
    const sheet = () => { const R = L.rolls, T = BOWL.score(R), F = []; let i = 0; for (let f = 0; f < 10; f++) { const n = f < 9 ? R[i] === 10 ? 1 : 2 : 3, q = R.slice(i, i + n); i += n; F.push(`<td style="border:1px solid #c9bfa8;text-align:center;padding:2px;width:10%"><small>${q.map((v, k) => v === 10 ? 'X' : k && q[k - 1] !== 10 && q[k - 1] + v === 10 ? '/' : v || '-').join(' ') || '&nbsp;'}</small><br><b>${T[f] ?? '&nbsp;'}</b></td>`); } return `<table style="width:100%;border-collapse:collapse"><tr>${F.join('')}</tr></table>`; };
    const paint = () => show(top('Bowling', 'Best ' + (S.s.bowlBest || 0)) + `<div id="sheet">${sheet()}</div>` + canvas(280, 420) + `<p id="said" style="text-align:center">${said}</p><div class="row"><button class="go" data-do="t">Stop</button><button class="alt" data-do="x">Leave the lane</button></div>`, { id: 'bowl', on: d => {
      if (d === 'x') { run++; return close(); } if (anim) return; if (!BOWL.turn(L.rolls)) { S.lane = null; return bowl(); }
      if (stage === 0) { stage = 1; t = 0; $('said').textContent = 'Now stop the power bar.'; return; }
      const T = BOWL.turn(L.rolls); up = T.fresh ? Array(10).fill(true) : L.up; anim = S.bowlRoll(aim, power); at = 0; drain(); $('said').textContent = 'Rolling...'; } });
    paint();
    const X = x => 140 + x * 190, Y = y => 390 - y * 85;
    loop((dt, g, c) => {
      t += dt; if (!anim) { if (stage === 0) aim = sin(t * 2.2); else power = .5 - .5 * cos(t * 3.4); }
      g.fillStyle = '#20263f'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#d9a860'; g.fillRect(X(-.53), 0, X(.53) - X(-.53), c.height); g.fillStyle = '#2a2d33'; g.fillRect(X(-.7), 0, X(-.53) - X(-.7), c.height); g.fillRect(X(.53), 0, X(.7) - X(.53), c.height); g.fillStyle = '#b93a2c'; g.fillRect(X(-.53), Y(.25), X(.53) - X(-.53), 3);
      const dot = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
      let ball = [aim * .55, 0], pins = null; if (anim) { at += dt * 40; const F = anim.frames[Math.min(anim.frames.length - 1, Math.floor(at))]; ball = F.b; pins = F.p; }
      const spots = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) spots.push([(i - r / 2) * .305, 3 + r * .264]);
      spots.forEach(([x, y], i) => { const p = pins ? pins[i] : (BOWL.turn(L.rolls)?.fresh || up[i] && L.up[i]) ? [x, y, 0] : null; if (!p || Math.abs(p[0]) > .75) return; if (p[2]) dot(X(p[0]), Y(p[1]), 8, '#8a8478'); else { dot(X(p[0]), Y(p[1]), 11, '#f7f3ea'); dot(X(p[0]), Y(p[1]), 5, '#c8372f'); } });
      if (ball) dot(X(ball[0]), Y(ball[1]), 20, '#2f5fa8');
      if (!anim && stage === 0) { g.strokeStyle = '#fff'; g.lineWidth = 3; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(X(aim * .55), Y(.3)); g.lineTo(X(aim * .55), Y(2)); g.stroke(); g.setLineDash([]); }
      if (!anim && stage === 1) { g.fillStyle = '#111'; g.fillRect(12, 190, 18, 200); g.fillStyle = power > .8 ? '#e8742c' : '#6ee78a'; g.fillRect(14, 388 - power * 196, 14, power * 196); }
      if (anim && at >= anim.frames.length + 20) { const r = anim; anim = null; stage = 0; t = 0; up = L.up; said = r.strike ? 'Strike!' : r.spare ? 'Spare!' : r.down ? r.down + (r.down === 1 ? ' pin.' : ' pins.') : 'Nothing that time.'; if (r.total !== undefined) said += ' Game over: ' + r.total + '.' + (r.best ? ' Your best yet!' : ''); $('said').textContent = said; $('sheet').innerHTML = sheet(); if (r.total !== undefined) $('card').querySelector('[data-do="t"]').textContent = 'New game'; }
    });
  }
  function alleybar() { show(top('Food bar', usd(S.s.cash)) + `<p>Eaten right here. It does you good until you go to sleep.</p><div class="list">${Object.entries(LANEFOOD).map(([k, F]) => `<div class="it"><div><b>${F.name}</b><small>${F.text} ${G.PEP[F.fx]}.</small></div><button data-do="${k}" ${S.s.cash < F.price ? 'disabled' : ''}>${usd(F.price)}</button></div>`).join('')}</div><div class="row"><button class="alt" data-do="x">Close</button></div>`, { id: 'alleybar', on: d => { if (d === 'x') return close(); const no = S.laneFood(d); if (no) note(no + '.', 'bad'); drain(); alleybar(); } }); }

  /* the same prizes drawn flat, for the machine's screen and your list */
  const draw2 = (g, k, a, b) => {
    const col = PLUSH[k].col, dot = (x, y, r, c = col) => { g.fillStyle = c; g.beginPath(); g.arc(a + x, b + y, r, 0, 7); g.fill(); }, box = (x, y, w, h, c = col) => { g.fillStyle = c; g.fillRect(a + x - w / 2, b + y - h / 2, w, h); }, tri = (c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(a + p[i], b + p[i + 1]); g.fill(); };
    if (k === 'robot') { box(0, 0, 26, 24); box(0, -22, 20, 16); for (const e of [-1, 1]) { box(e * 8, 15, 8, 6, '#5a6366'); box(e * 17, -2, 6, 20, '#5a6366'); dot(e * 5, -23, 3, '#ffdd33'); } box(0, -34, 2, 8, '#5a6366'); dot(0, -39, 3, '#d8473a'); }
    else if (k === 'rocket') { box(0, -8, 20, 34, '#f4f1e8'); tri(col, -10, -25, 10, -25, 0, -42); tri(col, -10, 0, -20, 16, -10, 12); tri(col, 10, 0, 20, 16, 10, 12); dot(0, -12, 5, '#4f86c8'); tri('#f0a030', -7, 10, 7, 10, 0, 18); }
    else if (k === 'globe') { box(0, 9, 34, 12, '#7a4f2c'); dot(0, -14, 20); tri('#2f7a46', -9, -6, 9, -6, 0, -28); dot(0, -3, 8, '#fff'); }
    else if (k === 'car') { box(0, 2, 44, 14); box(-2, -9, 20, 10, '#f4f1e8'); box(-22, -10, 5, 6); for (const e of [-14, 14]) dot(e, 10, 8, '#1d1f20'); }
    else if (k === 'trophy') { box(0, 12, 26, 9, '#5a3626'); box(0, 3, 6, 10); tri(col, -18, -30, 18, -30, 7, -2, -7, -2); for (const e of [-1, 1]) box(e * 19, -22, 4, 14); dot(0, -37, 5, '#fff2b0'); }
    else { dot(0, 0, 17); dot(0, -21, 13); for (const e of [-1, 1]) { if (k === 'bunny') box(e * 6, -39, 6, 18); else if (k !== 'duck' && k !== 'whale') dot(e * 10, -32, 5); dot(e * 4, -23, 2, '#111'); } if (k === 'duck') box(0, -18, 10, 4, '#e8742c'); if (k === 'whale') { box(0, -38, 3, 10, '#e4f4ff'); tri(col, 14, 0, 28, -10, 26, 6); } }
  };
  const PICS = {}, pic = k => { if (!PICS[k]) { const c = document.createElement('canvas'); c.width = c.height = 80; draw2(c.getContext('2d'), k, 40, 60); PICS[k] = c.toDataURL(); } return PICS[k]; };
  function prizes() {
    const have = S.s.plush || [], got = S.s.got || [], all = Object.keys(PLUSH), count = k => have.filter(v => v === k).length;
    show(top('Your prizes', got.length + ' of ' + all.length + ' found') + `<p>The shelf holds your newest ${12}. Win the rest at Spare Time Lanes.</p><div class="list">${all.map(k => `<div class="it pic"><img src="${pic(k)}" alt="" style="${got.includes(k) ? '' : 'filter:brightness(0) opacity(.3)'}"><div><b>${got.includes(k) ? PLUSH[k].name : '???'}</b><small>${PLUSH[k].rare ? 'Rare. ' : ''}${count(k) ? 'On your shelf: ' + count(k) : got.includes(k) ? 'Not on the shelf now' : 'Not won yet'}</small></div></div>`).join('')}</div><div class="row"><button class="alt" data-do="x">Close</button></div>`, { id: 'prizes', on: d => { if (d === 'x') close(); } });
  }
  function claw() {
    let x = .5, drop = 0, dir = 0, said = 'Move the claw over a toy, then drop it.', hold = null;
    show(top('Prize claw', usd(S.s.cash)) + canvas(360, 260) + `<p id="said" style="text-align:center">${said}</p><div class="row"><button class="alt" data-do="l">◀ Left</button><button class="go" data-do="d">Drop, ${usd(BOWL.CLAW)}</button><button class="alt" data-do="r">Right ▶</button><button class="alt" data-do="x">Close</button></div>`, { id: 'claw', on: d => { if (d === 'x') { run++; return close(); } if (drop) return; if (d === 'l') x = Math.max(.06, x - .04); else if (d === 'r') x = Math.min(.94, x + .04); else { const no = S.coin(BOWL.CLAW); if (no) { note(no + '.', 'bad'); return; } drain(); drop = .001; hold = null; dir = 1; } } });
    loop((dt, g, c) => {
      if (drop) { drop += dir * dt * .9; if (dir > 0 && drop >= 1) { drop = 1; dir = -1; hold = S.clawGrab(x); drain(); } if (dir < 0 && drop <= 0) { drop = 0; $('said').textContent = hold ? 'You won the ' + PLUSH[hold].name.toLowerCase() + '! It is on your shelf at home.' : 'So close. It slipped.'; hold = null; } }
      g.fillStyle = '#2a2147'; g.fillRect(0, 0, c.width, c.height); const toy2 = (k, a, b) => draw2(g, k, a, b);
      for (const q of S.clawPile()) toy2(q.k, q.x * c.width, 232);
      const cx = x * c.width, cy = 30 + drop * 150; g.strokeStyle = '#d9dee0'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx, cy); g.moveTo(cx - 18, cy + 22); g.lineTo(cx, cy); g.lineTo(cx + 18, cy + 22); g.stroke(); if (hold) toy2(hold, cx, cy + 42);
    });
  }

  function game(id) {
    const name = id === 'mole' ? 'Mole Bonk' : 'Star Catcher'; let left = 0, n = 0, mole = 0, until = 0, hit = false, pad = 180, stars = [], next = 0;
    show(top(name, 'Best ' + ((S.s.arcade || {})[id] || 0)) + canvas(360, 300) + `<p id="said" style="text-align:center">${id === 'mole' ? 'Click the moles as they pop up.' : 'Move the mouse or your finger to catch the stars.'}</p><div class="row"><button class="go" data-do="go">Play, ${usd(BOWL.PLAY)}</button><button class="alt" data-do="x">Close</button></div>`, { id, on: d => { if (d === 'x') { run++; return close(); } if (left > 0) return; const no = S.coin(BOWL.PLAY); if (no) return note(no + '.', 'bad'); drain(); left = 20; n = 0; stars = []; next = 0; until = 0; } });
    const c = $('game'), at = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; }, hole = i => [60 + (i % 3) * 120, 60 + Math.floor(i / 3) * 90];
    c.onpointermove = e => { pad = at(e)[0]; }; c.onpointerdown = e => { const [x, y] = at(e); pad = x; if (id === 'mole' && left > 0 && !hit) { const [a, b] = hole(mole); if (hyp(x - a, y - b) < 46) { hit = true; n++; until = Math.min(until, .18); } } };
    loop((dt, g) => {
      const dot = (a, b, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); };
      if (left > 0) { left -= dt; if (id === 'mole') { if ((until -= dt) <= 0) { mole = (mole + 1 + Math.floor(Math.random() * 8)) % 9; until = .55 + Math.random() * .4; hit = false; } } else { if ((next -= dt) <= 0) { stars.push({ x: 20 + Math.random() * 320, y: -10, v: 110 + Math.random() * 90 }); next = .55; } for (const s of stars) { s.y += s.v * dt; if (s.y > 262 && s.y < 286 && Math.abs(s.x - pad) < 40) { s.gone = 1; n++; } } stars = stars.filter(s => !s.gone && s.y < 310); }
        if (left <= 0) { const best = S.arcadeBest(id, n); $('said').textContent = 'Time! You got ' + n + '.' + (best ? ' Your best yet!' : ''); } }
      g.fillStyle = id === 'mole' ? '#4f8a45' : '#0f1c3a'; g.fillRect(0, 0, 360, 300);
      if (id === 'mole') for (let i = 0; i < 9; i++) { const [x, y] = hole(i); dot(x, y + 8, 38, '#3a2a1a'); if (left > 0 && i === mole) { dot(x, y - 4, 27, hit ? '#f2d24a' : '#8a5a38'); for (const e of [-1, 1]) dot(x + e * 9, y - 12, 3, '#111'); dot(x, y - 1, 7, '#e8a0a8'); } }
      else { g.font = '24px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ffe36a'; for (const s of stars) g.fillText('★', s.x, s.y); g.fillStyle = '#e8742c'; g.fillRect(pad - 36, 272, 72, 12); }
      g.font = '700 18px sans-serif'; g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText('Score ' + n + (left > 0 ? '   ' + Math.ceil(left) + 's' : ''), 10, 22);
    });
  }
  const M = { bowl, alleybar, claw, prizes, mole: () => game('mole'), catch: () => game('catch') }; return { has: k => k in M || old.has(k), open(s, k, id) { S = s; if (k in M) M[k](id); else old.open(s, k, id); } };
};
})();
