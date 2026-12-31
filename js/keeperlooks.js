/* What you see in a shop of yours, whichever it is: boxes where the van puts them, the box in your hands with an arrow to where it goes, the people who look round, and the sign in the window until it is yours.
   G.keeperLooks(D, O) sets it up for one shop from keeper.js. Only looks. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, { Batch, sign } = G.kit, K = G.KIND, P = G.World.prototype, sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot, h1 = (a, b = 0) => { const v = Math.abs(sin(a * 12.9898 + b * 78.233)) * 43758.5453; return v - Math.floor(v); };
const box = (q, x, y, z, c, a = 0) => { q.at(x, z, a, y); q.kind(K.cloth).box(0, .17, 0, .5, .34, .38, '#c39a63'); q.kind(0).box(0, .342, 0, .5, .004, .07, '#e6d3a4'); q.box(0, .19, .192, .26, .13, .004, c); q.box(0, .19, .195, .2, .02, .004, '#fff6e0'); q.at(); };
let mark = null; const asks = () => { if (mark) return mark; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fbf5e6'; g.beginPath(); g.arc(64, 54, 46, 0, 7); g.fill(); g.beginPath(); g.moveTo(44, 88); g.lineTo(64, 124); g.lineTo(84, 88); g.fill(); g.fillStyle = '#b93129'; g.font = '900 72px "Trebuchet MS", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 64, 58); mark = new T3.CanvasTexture(c); mark.colorSpace = T3.SRGBColorSpace; return mark; };
G.askMark = asks; const wipe = g => { for (const m of g.children.slice()) { m.traverse(o => { if (o.geometry) o.geometry.dispose(); }); g.remove(m); } };

/* O: in(W) and out(W) = the groups the room is in, sale = where the sign hangs (a = turned), color(k), stock = where the clerk who fills up stands [x, z, turn], tone, bag = what somebody carries (a mesh), build(W, M, add), change(W, S, M, wipe), live(W, S, t, p, M, who), asks(q) = shows a ? */
G.keeperLooks = (D, O) => {
  const { key, UPS } = D, name = 'keep_' + key;
  const at = O.hook || 'town', town = P[at]; P[at] = function () { // after the step that builds the room
    town.call(this); const I = O.in(this), M = this[name] = { key: '', up: {} }, add = m => (I.add(m), m); for (const k in UPS) M.up[k] = null; O.build(this, M, add);
    const g = M.sale = new T3.Group(), u = new Batch(), A = O.sale; u.kind(0).box(0, 0, -.012, .96, .62, .014, '#fff6e0'); u.kind(K.metal); for (const e of [-.36, .36]) u.box(e, .72, -.012, .008, .84, .008, '#8d9698'); g.add(u.mesh(), sign(['FOR SALE', '$' + D.cost0.toLocaleString('en-US')], .94, .6, { bg: '#c8281e', fg: '#fff', edge: '#fff', font: '900 {}px "Trebuchet MS", sans-serif' })); g.position.set(A.x, A.y || 1.62, A.z); g.rotation.y = A.a || 0; O.out(this).add(g);
    M.dyn = add(new T3.Group()); M.held = new T3.Group(); M.held.visible = false; this.cam.add(M.held); M.arrow = add(new T3.Mesh(new T3.ConeGeometry(.13, .28, 4), new T3.MeshBasicMaterial({ color: '#ffcf2e' }))); M.arrow.rotation.x = PI; M.arrow.visible = false;
    M.ask = Array.from({ length: 3 }, () => { const s = add(new T3.Sprite(new T3.SpriteMaterial({ map: asks(), depthWrite: false }))); s.scale.set(.42, .42, 1); s.visible = false; return s; }); M.hold = Array.from({ length: 9 }, () => { const o = O.bag(); o.visible = false; return add(o); });
  };
  const change = (W, S, M) => {
    const A = S[key], B = D.now(S), k = [A.own, A.up.join(), A.box.map(q => q.g).join(), B.held ? B.held.g : '', Object.values(A.n).join(), O.key ? O.key(S) : ''].join('|'); if (k === M.key) return; M.key = k; M.sale.visible = !A.own; for (const u in M.up) if (M.up[u]) M.up[u].visible = A.up.includes(u); wipe(M.dyn); wipe(M.held); const L = A.box.slice(0, 12), X = D.boxes, q = new Batch();
    q.kind(K.wood).box(X.x, .05, X.z, 1.2, .08, .9, '#b98a58'); for (let i = 0; i < 4; i++) q.box(X.x - .45 + i * .3, .1, X.z, .2, .02, .9, '#c9a06e'); L.forEach((b, i) => { const n = L.length - 1 - i; box(q, X.x - .28 + n % 2 * .55, .11 + (n >> 2) * .345, X.z - .21 + (n >> 1) % 2 * .42, O.color(b.g), h1(n) * .2 - .1); }); if (A.own) M.dyn.add(q.mesh()); if (B.held) { const h = new Batch(); box(h, 0, 0, 0, O.color(B.held.g), .05); M.held.add(h.mesh()); } O.change(W, S, M, wipe);
  };
  const clerks = P.clerks; P.clerks = function (S, t, who, put, p) {
    clerks.call(this, S, t, who, put, p); const M = this[name]; if (!M || p.z > 200 || hyp(p.x - D.mid.x, p.z - D.mid.z) > 60) return; change(this, S, M); const B = D.now(S), here = D.inside(S), near = hyp(p.x - D.mid.x, p.z - D.mid.z) < 30; M.hold.forEach(m => { m.visible = false; }); let n = 0;
    if (near && S[key].staff.includes('stock')) { const [x, z, h] = O.stock, o = { id: 1, tone: O.tone, walk: 0, path: [], state: '' }, H = who(key + '-stock', o, 'host'); if (H) { H.g.position.set(x, 0, z); H.g.rotation.y = h; H.pose(o, t, 0, true); H.face(t, p); if (H.card) H.card.visible = false; } }
    if (near) B.folk.forEach((q, i) => {
      const H = who(key + q.id, q); if (!H) return; H.g.position.set(q.x, 0, q.z); H.g.rotation.y = q.h; const holds = q.bag.length > 0 || !!q.deal || !!q.got, still = !q.path.length, talk = still && O.asks(q); H.pose(q, t, 0, holds); if (H.card) H.card.visible = false; H.face(t, talk ? p : null); if (still && !holds && (q.st === 'look' || q.st === 'dig')) { const k = .5 + .5 * sin(t * (q.st === 'dig' ? 3 : 1.2) + q.id); H.arm[1].rotation.set(-1.1 - k * .4, 0, 0); H.arm[1].j.rotation.set(-.3, 0, 0); if (q.st === 'dig') { H.arm[0].rotation.set(-1.3 + k * .3, 0, 0); H.arm[0].j.rotation.set(-.3, 0, 0); } }
      if (talk && n < 3) { const s = M.ask[n++]; s.visible = true; s.position.set(q.x, 2.12 + sin(t * 3 + q.id) * .04, q.z); } const m = M.hold[i]; if (holds && m && !q.got) { m.visible = true; m.position.set(q.x + sin(q.h) * .36, 1.04, q.z + cos(q.h) * .36); m.rotation.y = q.h; m.scale.set(1, 1, .6 + D.count(q.bag) * .4); } if (O.folk) O.folk(this, S, q, H, t, M);
    });
    for (; n < 3; n++) M.ask[n].visible = false; const h = B.held; M.held.visible = !!h && here; M.arrow.visible = !!h; if (h) { M.held.position.set(0, -.72 + sin(t * 2) * .004, -.86); M.held.rotation.set(-.12, 0, 0); const a = D.shelf(h.g); M.arrow.position.set(a.x, (a.y || 1.1) + .75 + sin(t * 4) * .07, a.z); M.arrow.rotation.y = t * 2; } if (O.live) O.live(this, S, t, p, M, who, near);
  };
  const frame = P.frame; P.frame = function (S, ...a) { const r = frame.call(this, S, ...a), M = this[name]; if (M && !D.inside(S)) M.held.visible = false; return r; };
};
})();
