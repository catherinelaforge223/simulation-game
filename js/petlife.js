/* The lifelike dogs and cats in the game: the shelter's, yours and the ones people walk in town. animals.js draws them. If their data can't be loaded, the simple ones from petlooks.js and yards.js stay. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, AN = window.AN, P = G.World.prototype; if (!AN || !window.ANIMALS) return; const make = G.petMake, pose = G.petPose, pics = G.petPics, people = G.people;
G.people = lv => Promise.all([people ? people(lv) : 0, AN.load().catch(e => console.warn('the simple pets are used', e))]);
const own = (id, o) => { const g = AN.make(id, o), q = g.pet, z = g.S.J[AN.NECK].z; q.zs = z - .04; return g; };
G.petMake = id => AN.ready && window.ANIMALS.pets[id] ? own(id) : make(id); G.petPose = (o, r, t, dt, me) => (o.S ? AN.pose : pose)(o, r, t, dt, me);
G.dogMake = (d, collar) => { if (!AN.ready || !window.ANIMALS.pets[d.breed]) return null; const o = own(d.breed, { collar }), r = { pet: 0 }; o.live = (d, t, dt, you) => { r.x = d.x; r.z = d.z; r.h = d.h; r.go = d.ride ? 0 : d.go; r.pet = d.pet; r.glad = d.happy; r.mode = d.box && !d.ride && !d.happy && Math.sin(t * .13 + d.i * 2.1) > .35 ? 'sit' : 'stand'; AN.pose(o, r, t, dt, you); }; return o; };
const detail = P.detail; P.detail = function (l) { AN.lv = l; AN.best = [3.2, 1.9, 0, 0][l] || 0; /* closer than this (metres) every hair is real */ AN.hairs = l ? 90000 : 150000; return detail.call(this, l); };
const frame = P.frame; P.frame = function (...a) { if (AN.half) AN.half.value = this.r.domElement.height / 2; AN.tick(this.cam); return frame.apply(this, a); };
const poster = P.posterMake; if (poster) P.posterMake = function (me) { poster.call(this, me); for (const [o] of this.sit) if (o.S) o.star = 1; };
G.petPics = W => { if (!AN.ready || !G.snap || !G.ui) return pics(W); const out = {}, v = new T3.Vector3(); for (const D of G.PETS) { const o = own(D.id), cat = D.kind === 'cat', r = { x: 0, z: 0, h: .3, go: 0, mode: 'sit', pet: 0 }; for (let i = 0; i < 3; i++) AN.pose(o, r, 1, 1, null); o.pet.hx = .04; o.pet.hy = -.12; o.pet.hz = 0; o.pet.lid = 0; AN.pose(o, r, 4.3 * 3 + 1 - o.pet.off, 0, null); AN.lod(o, .5); o.updateMatrixWorld(true); o.head.getWorldPosition(v); const k = o.S.A.hs * o.S.W * (cat ? 1.55 : 1.1); out[D.id] = G.snap(o, 200, c => { c.fov = 24; c.position.set(v.x + .02 * k, v.y + .06 * k, v.z + 1.4 * k); c.lookAt(v.x, v.y - .05 * k, v.z); }, '#e9dfcc'); o.free(); } return out; };
})();
