/* The picture behind the start screen: the diner seen straight on, with you, Bear and Pirate in front of it.
   Nobody else is about: guests, walkers and cars are hidden while it shows, and posterOff brings them back. */
(() => {
const G = globalThis.G, T3 = THREE, P = G.World.prototype, { Batch } = G.kit, K = G.KIND, X = -80, FRONT = -10, sin = Math.sin, cos = Math.cos;
const Z = 7, FOV = 44; // where the camera stands
P.posterMake = function (tone) { // tone picks your face and hair
  const g = this.pic = new T3.Group(), b = new Batch(), flower = (x, z, s) => { // a clay pot, full
    b.kind(0).cyl(x, .24 * s, z, .3 * s, .48 * s, '#b9573a', .21 * s); b.cyl(x, .47 * s, z, .33 * s, .08 * s, '#a34a30'); b.cyl(x, .5 * s, z, .28 * s, .04 * s, '#4a3626'); b.kind(K.leaf); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .09 + (i % 4) * .075; b.ball(x + sin(a) * r * s, (.62 + (i % 3) * .1 + (.3 - r) * .5) * s, z + cos(a) * r * s, .13 * s, i % 2 ? '#4f8a45' : '#6fa552', .15 * s); } b.kind(0); const c = ['#e0506a', '#f2c338', '#f7f2ea', '#e8743a']; for (let i = 0; i < 18; i++) { const a = i * 1.9, r = .06 + (i % 5) * .068; b.ball(x + sin(a) * r * s, (.8 + (i % 4) * .055 + (.32 - r) * .5) * s, z + cos(a) * r * s + .05, .052 * s, c[(i + (x > X ? 1 : 0)) % 4], .045 * s); } };
  const box = x => { for (let k = 0; k < 13; k++) { const u = x - .86 + k * .143, z = FRONT + .42; b.kind(K.leaf).ball(u, .6 + (k % 3) * .07, z + sin(k * 2.3) * .1, .15, k % 2 ? '#4f8a45' : '#6fa552', .19); b.kind(0); for (let i = 0; i < 2; i++) b.ball(u + sin(k * 4 + i * 3) * .06, .78 + ((k + i) % 3) * .07, z + .06 + cos(k * 3 + i * 2) * .1, .052, ['#e0506a', '#f2c338', '#f7f2ea', '#a77bd1'][(k + i * 2) % 4], .046); } };
  flower(X - 2.55, FRONT + .75, 1.15); flower(X + 2.55, FRONT + .75, 1.15); for (const x of [-87.4, -84.6, -75.4, -72.6]) box(x); g.add(b.mesh());
  const you = this.you = new G.Person(tone, 'waiter'); g.add(you.g); { const m = new Batch(); for (let i = -3; i <= 3; i++) m.box(i * .0105, .091 + i * i * .0021, .1145 - i * i * .0008, .013, .009, .012, '#7a2f2a', i * .1, 0, i * .32); const o = m.mesh(); o.position.z = .002; you.head.add(o); } // a smile
  this.sit = [['bear', -1], ['pirate', 1]].map(([id, e]) => { const o = G.petMake(id), r = { id, x: X + e * 1.6, z: FRONT + 1.5, h: -e * .16, go: 0, mode: 'sit', pet: 0, glad: 1 }; o.scale.setScalar(1.5); g.add(o); return [o, r]; });
  if (this.plain) g.traverse(m => { if (m.material) m.material = this.plain(m.material); }); this.s.add(g); this.envV = null;
};
P.poster = function (S, tone = 47) {
  if (!this.pic) this.posterMake(tone); const C = this.cam, A = innerWidth / innerHeight, wide = A > 1.15;
  this.frame(S, .016, { yaw: 0, pitch: 0 }, () => {
    const hide = this.gone || (this.gone = new Map()), off = o => { if (!o) return; if (!hide.has(o)) hide.set(o, o.visible); o.visible = false; };
    for (const k in this.crowd.mk) off(this.crowd.mk[k]); for (const p of this.people.values()) off(p.g); for (const m of this.cars) off(m); off(this.car); for (const id in this.pets || {}) off(this.pets[id]); this.pic.visible = true; this.nearOnly(true); this.out.traverse(o => { if (o.isLineSegments) off(o); }); C.far = 95; // without the wires over the street and the towers of the city, so there is only sky over the diner
    const w = innerWidth, h = innerHeight; C.fov = wide ? FOV : Math.min(80, FOV * 1.15 / A * .8); C.setViewOffset(w, h, wide ? -w * .1 : 0, wide ? -h * .2 : -h * .1, w, h); C.updateProjectionMatrix(); C.position.set(X, 1.7, Z); C.lookAt(X, 1.7, FRONT); // moved in the lens, so the walls stay upright
    for (const [o, r] of this.sit) for (let i = 0; i < 40; i++) G.petPose(o, r, 2 + i * .03, .05); const y = this.you, near = 5.6, half = Math.tan(C.fov * Math.PI / 360) * near * A; y.g.position.set(X + (wide ? half * .56 : half * .5), 0, Z - near); y.g.rotation.y = wide ? -.38 : -.2; y.pose({ walk: 0 }, 1); y.arm[0].rotation.set(-2.5, 0, -.35); y.arm[0].j.rotation.set(-.35, 0, .2); y.arm[1].rotation.set(.12, 0, .5); y.arm[1].j.rotation.set(-1.5, 0, -.9); y.eyes.scale.y = 1; y.head.rotation.set(0, .1, 0);
  });
};
P.posterOff = function () { if (!this.pic) return; this.s.remove(this.pic); this.pic = null; for (const [o, v] of this.gone) o.visible = v; this.gone = null; const C = this.cam; C.clearViewOffset(); C.fov = 68; C.far = 620; C.updateProjectionMatrix(); };
})();
