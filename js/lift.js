/* The way into your home: the lobby downstairs, the elevator, and the hall upstairs. No drawing: that is js/lobby.js. */
(function (root) {
'use strict';
const G = root.G, { SOLID, FLAT, HOMES, HOMEZ, clamp } = G, P = G.Sim.prototype;

/* ---------- where things are. The two cars are the same, so nobody can tell when one becomes the other ---------- */
const CAR = { w: 1.8, d: 2, h: 2.5, gap: .62 }, // how deep, how wide, how high, half of its door
  LOBBY = { x0: -84.7, x1: -75.7, z0: 45.3, z1: 52.7, h: 3.1, door: 1.25, lx: -75.5, lz: 48.2 }, DOORW = .65,
  hallOf = home => { const z0 = HOMEZ + HOMES[home].d / 2 + .2; return { x0: -2.6, x1: 7.4, z0, z1: z0 + 2.4, h: 2.7, lx: 7.6, lz: z0 + 1.2 }; }; // lx, lz = the middle of the elevator door. The car lies behind it, to the east
{ const flat = SOLID.find(s => s.kind === 'flat'), L = LOBBY, put = (x0, z0, x1, z1) => SOLID.push({ kind: 'lobby', x0, z0, x1, z1, h: FLAT.h || 22 }), c = L.lx + CAR.w, a = L.lz - CAR.d / 2, b = L.lz + CAR.d / 2;
  flat.z1 = L.z0; put(FLAT.x0, L.z0, L.x0, FLAT.z1); put(c, L.z0, FLAT.x1, FLAT.z1); put(L.x1, L.z0, c, a); put(L.x1, b, c, FLAT.z1); put(L.x1, a, L.lx, L.lz - CAR.gap); put(L.x1, L.lz + CAR.gap, L.lx, b); // round the car
  put(L.x0, L.z1, -80 - L.door, FLAT.z1); put(-80 + L.door, L.z1, L.x1, FLAT.z1); put(L.x0, 48.1, L.x0 + .62, 50.3); put(-83.9, L.z0, -81.9, L.z0 + .3); put(-79.6, L.z0, -77.6, L.z0 + .62); }

const homeWalls = P.homeWalls; P.homeWalls = function () {
  homeWalls.call(this); if (!this.lift) this.lift = { o: 0, go: null }; const H = HOMES[this.s.home], w = H.w / 2, z = HOMEZ + H.d / 2, A = this.hall = hallOf(this.s.home), W = (x0, z0, x1, z1) => ({ x0, z0, x1, z1 }), c = A.lx + CAR.w, a = A.lz - CAR.d / 2, b = A.lz + CAR.d / 2; this.rooms.splice(1, 1,
    W(-Math.max(w, 2.6) - .3, z, -DOORW, z + .2), W(DOORW, z, Math.max(w, c) + .3, z + .2), W(A.x0 - .3, A.z1, c + .3, A.z1 + .3), W(A.x0 - .3, z, A.x0, A.z1), W(c, z, c + .3, A.z1), W(A.x1, z, c, a), W(A.x1, b, c, A.z1), W(A.x1, a, A.lx, A.lz - CAR.gap), W(A.x1, A.lz + CAR.gap, A.lx, b));
};

/* ---------- riding ---------- */
P.inHall = function () { return this.p.z > HOMEZ + HOMES[this.s.home].d / 2 + .1; };
P.inLobby = function () { const p = this.p, L = LOBBY; return !p.in && p.x > L.x0 && p.x < L.lx + CAR.w && p.z > L.z0 && p.z < L.z1; };
P.liftAt = function () { return this.p.z > 200 ? this.hall : LOBBY; };
P.inLift = function () { const p = this.p, A = this.liftAt(); return !p.in && p.x > A.lx + .2 && p.x < A.lx + CAR.w && Math.abs(p.z - A.lz) < CAR.d / 2; };
P.ride = function () { // E in the elevator
  const L = this.lift, up = this.p.z < 200; if (L.go || !this.inLift()) return; if (up) { const no = this.noUp(); if (no) return this.say(no); } L.go = { t: 0, up, moved: false }; this.fx('lift', this.p.x, this.p.z);
};
P.liftStep = function (dt) {
  const L = this.lift, p = this.p, g = L.go, A = this.liftAt(); if (!g) { const near = !p.in && p.x > A.lx - 2.4 && p.x < A.lx + CAR.w && Math.abs(p.z - A.lz) < 1.5; if (near && !L.o) this.fx('hello', A.lx, A.lz); L.o = clamp(L.o + (near ? 2.6 : -1.6) * dt, 0, 1); return; }
  g.t += dt; const hold = () => { const A = this.liftAt(); p.x = clamp(p.x, A.lx + .36, A.lx + CAR.w - .33); p.z = clamp(p.z, A.lz - CAR.d / 2 + .33, A.lz + CAR.d / 2 - .33); }; hold(); if (g.t < 2.6) L.o = Math.max(0, L.o - 1.6 * dt);
  if (!g.moved && g.t > 1.7) { g.moved = true; const B = g.up ? this.hall : LOBBY; p.x += B.lx - A.lx; p.z += B.lz - A.lz; if (g.up) { this.palL = null; this.toy = null; this.fresh = true; this.homePet(); this.ev.push({ k: 'home' }); } hold(); }
  if (g.t > 2.6) { L.go = null; this.fx('ding', p.x, p.z); }
};
const step = P.step; P.step = function (dt, inp) {
  step.call(this, dt, inp); this.liftStep(dt); if (this.fresh && this.where !== 'home') this.fresh = false; if (this.fresh && !this.inHall()) { this.fresh = false; const H = this.p.hands; if (H.length && H.every(h => h.k === 'box')) this.unpack(H.splice(0).map(h => h.item)); }
};
for (const k of ['toBed', 'leaveHome']) { const f = P[k]; P[k] = function () { if (this.lift) { this.lift.go = null; this.lift.o = 0; } this.fresh = false; return f.call(this); }; }

/* ---------- what you can do there ---------- */
const things = P.things; P.things = function () {
  const L = things.call(this), S = this.s, p = this.p, up = p.z < 200, out = up ? !this.inLobby() : !this.inHall(); if (out) return L; if (!this.inLift() || this.lift.go) return L.filter(t => t.id === 'mate');
  return [{ id: up ? 'up' : 'down', x: p.x + Math.sin(p.yaw) * .8, z: p.z + Math.cos(p.yaw) * .8, y: 1.6, text: up ? 'Up to your ' + HOMES[S.home].name.toLowerCase() + ', floor ' + HOMES[S.home].floor : 'Down to the lobby', act: () => this.ride() }]; // the button, wherever you look
};
Object.assign(G, { LIFTCAR: CAR, LOBBY, hallOf, DOORW });
})(typeof window === 'undefined' ? global : window);
