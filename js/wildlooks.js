/* What else lies and grows on the ground near you: clover, ferns, tall grass, tulips, poppies, lavender, mushrooms, pebbles, mossy stones, twigs and fallen leaves.
   It comes with the lawn (nature.js): a piece of 9 by 9 metres at a time, made where you walk, every kind drawn in one go (instancing). All looks: you walk through it. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, { SURF } = G.kit, K = G.KIND, P = G.World.prototype, { sin, cos, PI, floor, hypot, max, min } = Math, V3 = T3.Vector3;
const h1 = (a, b = 0) => { const v = Math.abs(sin(a * 127.1 + b * 311.7) * 43758.5453); return v - floor(v); }, dice = s => () => { s = (s * 16807 + 11) % 2147483647; return (s & 0xfffff) / 0x100000; };
const soft = (x, z) => { const i = floor(x), j = floor(z), u = x - i, v = z - j, s = t => t * t * (3 - 2 * t), l = (a, b, t) => a + (b - a) * t, f = (a, b) => h1(a + .5, b * 1.3 + 7); return l(l(f(i, j), f(i + 1, j), s(u)), l(f(i, j + 1), f(i + 1, j + 1), s(u)), s(v)); };

/* ---------- shapes: a list of triangles with colours. Plants are drawn 1 high, so the wind knows where the top is ---------- */
class Shape {
  constructor() { this.p = []; this.c = []; }
  tri(a, b, c, x, y = x, z = x) { this.p.push(...a, ...b, ...c); this.c.push(...x, ...y, ...z); return this; }
  quad(a, b, c, d, x, y = x) { return this.tri(a, b, c, x, x, y).tri(a, c, d, x, y, y); }
  stem(x, z, X, Y, Z, w, c, d = c) { return this.tri([x - w, 0, z], [x + w, 0, z], [X, Y, Z], c, c, d).tri([x, 0, z - w], [x, 0, z + w], [X, Y, Z], c, c, d); }
  geo() { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); return g; }
}
const LO = [.045, .1, .02], MID = [.1, .22, .04], HI = [.2, .36, .08], W = [1, 1, 1], STRAW = [.5, .38, .14];
const MAKE = {
  clover() { const s = new Shape(); for (let k = 0; k < 8; k++) { const a = k * 2.4, r = .5 * Math.sqrt((k + .5) / 8) * 2, x = cos(a) * r, z = sin(a) * r, y = .7 + (k % 3) * .15; s.stem(x * .8, z * .8, x, y, z, .02, LO, MID); for (let q = 0; q < 3; q++) { const t = a + q * 2.094, e = (u, l) => [x + cos(t + u) * l, y + .04 + l * .25, z + sin(t + u) * l]; s.tri([x, y, z], e(-.5, .3), e(0, .26), HI, MID, HI).tri([x, y, z], e(0, .26), e(.5, .3), HI, HI, MID); } } return s; },
  fern() { const s = new Shape(); for (let k = 0; k < 7; k++) { const a = k * .8976 + (k % 2) * .2, l = .85 + (k % 3) * .12, at = u => [cos(a) * l * u, (1.05 * u - .8 * u * u * u) * (1.5 - (k % 2) * .25), sin(a) * l * u]; for (let q = 0; q < 6; q++) { const u = q / 6 + .08, m = at(u), n = at(u + .13), w = .2 * (1 - u) + .03; for (const e of [-1, 1]) s.tri(m, n, [n[0] - sin(a) * w * e, n[1] - .05, n[2] + cos(a) * w * e], MID, HI, [.16, .33, .07]); } } return s; },
  seed() { const s = new Shape(); for (let k = 0; k < 6; k++) { const a = k * 2.4, x = cos(a) * .035, z = sin(a) * .035, X = x + cos(a) * (.09 + (k % 3) * .05), Z = z + sin(a) * (.09 + (k % 3) * .05), y = .68 + (k * 5 % 4) * .09; s.stem(x, z, X, y, Z, .004, MID, STRAW); s.quad([X - .012, y - .02, Z], [X + cos(a) * .01, y + .07, Z + .012], [X + cos(a) * .03, y + .17, Z + sin(a) * .03], [X + .012, y + .07, Z - .012], STRAW, [.72, .58, .3]); } return s; },
  /* of a flower the stem is a shape of its own (…S), or it would get the colour of the flower */
  tulipS() { const s = new Shape(); s.stem(0, 0, 0, .8, 0, .016, MID, HI); for (const a of [.4, 3.3]) s.tri([0, 0, 0], [cos(a) * .12 - sin(a) * .04, .35, sin(a) * .12 + cos(a) * .04], [cos(a) * .2, .62, sin(a) * .2], LO, MID, HI).tri([0, 0, 0], [cos(a) * .2, .62, sin(a) * .2], [cos(a) * .12 + sin(a) * .04, .35, sin(a) * .12 - cos(a) * .04], LO, HI, MID); return s; },
  tulip() { const s = new Shape(); for (let k = 0; k < 6; k++) { const a = k * 1.047, e = (u, r, y) => [cos(a + u) * r, y, sin(a + u) * r]; s.quad([0, .76, 0], e(-.55, .085, .86), e(0, .06, 1.03), e(.55, .085, .86), [.6, .6, .6], W); } return s; },
  poppyS() { return new Shape().stem(0, 0, .03, .93, 0, .009, MID, HI); },
  poppy() { const s = new Shape(); for (let k = 0; k < 5; k++) { const a = k * 1.257, e = (u, r, y) => [.03 + cos(a + u) * r, y, sin(a + u) * r]; s.quad([.03, .93, 0], e(-.6, .1, .99), e(0, .12, 1.01), e(.6, .1, .99), [.18, .1, .1], W); } return s; },
  spikeS() { const s = new Shape(); for (let q = 0; q < 4; q++) { const t = q * 1.9; s.stem(cos(t) * .05, sin(t) * .05, cos(t) * .15, .84 + (q % 3) * .08, sin(t) * .15, .008, MID, HI); } return s; },
  spike() { const s = new Shape(); for (let q = 0; q < 4; q++) { const t = q * 1.9, x = cos(t) * .05, z = sin(t) * .05, X = cos(t) * .15, Z = sin(t) * .15, top = .84 + (q % 3) * .08; for (let k = 0; k < 7; k++) { const u = .5 + k * .07, a = k * 2.4, r = .038 * (1.25 - k * .12), cx = x + (X - x) * u, cz = z + (Z - z) * u, y = top * u + .05; s.tri([cx + cos(a) * r, y, cz + sin(a) * r], [cx + cos(a + 2.1) * r, y + .01, cz + sin(a + 2.1) * r], [cx, y + .075, cz], [.75, .75, .75], W, W).tri([cx + cos(a + 2.1) * r, y, cz + sin(a + 2.1) * r], [cx + cos(a + 4.2) * r, y + .01, cz + sin(a + 4.2) * r], [cx, y + .075, cz], [.75, .75, .75], W, W); } } return s; },
  shroom() { const s = new Shape(), C = [.85, .8, .7]; for (const [x, z, h, r] of [[0, 0, 1, .42], [.5, .22, .62, .28]]) for (let k = 0; k < 7; k++) { const a = k * .8976, b = a + .8976, e = (t, q, y) => [x + cos(t) * q, y, z + sin(t) * q]; s.quad(e(a, .11, 0), e(b, .11, 0), e(b, .09, h * .7), e(a, .09, h * .7), C); s.tri(e(b, r, h * .64), e(a, r, h * .64), [x, h * .74, z], [.6, .52, .42]); s.quad(e(a, r, h * .64), e(b, r, h * .64), e(b, r * .68, h * .9), e(a, r * .68, h * .9), [.8, .8, .8], W); s.tri(e(a, r * .68, h * .9), e(b, r * .68, h * .9), [x, h, z], W); } return s; },
  pebble() { const g = new T3.IcosahedronGeometry(1, 0), a = g.attributes.position, s = new Shape(), v = i => { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), q = .78 + .44 * h1(Math.round(x * 9), Math.round(y * 9) + Math.round(z * 9) * 3); return [x * q, y * q * .62 + .22, z * q * .85]; }, c = p => { const l = .95 + .5 * min(1, max(0, p[1])); return [l, l, l]; }; for (let i = 0; i < a.count; i += 3) { const p = [v(i), v(i + 1), v(i + 2)]; s.tri(...p, ...p.map(c)); } return s; },
  stone() { const g = new T3.IcosahedronGeometry(1, 1), a = g.attributes.position, s = new Shape(), v = i => { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), q = .74 + .4 * h1(Math.round(x * 7), Math.round(y * 7) + Math.round(z * 7) * 3); return [x * q, y * q * .66 + .2, z * q * .8]; }, c = p => { const m = p[1] > .5 ? min(1, (p[1] - .5) * 3) * (.5 + .5 * h1(p[0], p[2])) : 0, l = .85 + .5 * min(1, max(0, p[1])); return [l * (1 - m * .62), l * (1 - m * .3), l * (1 - m * .78)]; }; for (let i = 0; i < a.count; i += 3) { const p = [v(i), v(i + 1), v(i + 2)]; s.tri(...p, ...p.map(c)); } return s; },
  leaf() { const s = new Shape(), a = [0, 0, -1], b = [0, .16, 1], m = [0, .02, .1]; for (const e of [-1, 1]) s.tri(a, [e * .46, .2, -.15], m, [.8, .8, .8], W, [.75, .75, .75]).tri(m, [e * .46, .2, -.15], b, [.75, .75, .75], W, [.9, .9, .9]); return s; },
  twig() { const s = new Shape(), C = [.8, .8, .8], rod = (x, z, X, Z, y, Y, w) => { const l = hypot(X - x, Z - z), u = -(Z - z) / l * w, v = (X - x) / l * w; s.tri([x - u, y, z - v], [x + u, y, z + v], [X, Y + w, Z], C, C, W).tri([x - u, y, z - v], [X, Y + w, Z], [x, y + w * 1.6, z], C, W, W).tri([x + u, y, z + v], [x, y + w * 1.6, z], [X, Y + w, Z], C, W, W); }; rod(0, -1, .1, 1, .02, .05, .05); rod(.03, -.2, .5, .35, .05, .12, .03); rod(.06, .25, -.35, .7, .05, .1, .025); return s; } };
const FORM = {}; const form = k => FORM[k] || (FORM[k] = MAKE[k]().geo());

/* what only lies there: it has its own light and does not move, and it sinks into the ground at the edge of what you see */
function still() { const m = new T3.MeshLambertMaterial({ vertexColors: true, side: T3.DoubleSide }); m.customProgramCacheKey = () => 'still'; m.onBeforeCompile = q => { q.uniforms.near = P.wildNear; q.uniforms.uN = SURF.u.night; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 near;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed*=1.-smoothstep(near.z*.66,near.z,distance(instanceMatrix[3].xz,near.xy));'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uN;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.06*(1.-uN);'); }; return m; }
const MOVES = new Set(['clover', 'fern', 'seed', 'tulip', 'poppy', 'spike', 'tulipS', 'poppyS', 'spikeS']);
const SAND = ['#d9ccb0', '#cdbf9f', '#e2d8c0', '#c4b594'], ROCKS = ['#aaa294', '#9a9894', '#bbb09c', '#8f8a84', '#a89a88', '#c6c0b4'], TULIP = ['#d8342f', '#f2b92c', '#f4eee2', '#e46a9a', '#8a4aa0', '#f0843a'], SPIKE = ['#7a62c0', '#8f74d2', '#a88ae0'], CAP = ['#c23a28', '#a8764a', '#d9b88a', '#8a5a3c'];
const DEAD = { cherry: ['#a8442c', '#c0603a'], oak: ['#8a5a30', '#a06a34', '#7a4c2a'], linden: ['#c9a040', '#b88a34'], birch: ['#d8b848', '#c8a038'] }, FALLEN = { cherry: ['#c8472c', '#d5602f', '#a83828'], oak: ['#b5642a', '#c47a30', '#8a4a26'], linden: ['#e0b23a', '#d9a232', '#c08a2a'], birch: ['#ecc548', '#e6b63c', '#d0a030'] }, PETALS = ['#ffc9da', '#ffe3ea', '#ffb3cc'];

/* ---------- a piece of ground ---------- */
const PIECE = 9, lawnPiece = P.lawnPiece;
P.lawnPiece = function (i, j) {
  const o = lawnPiece.call(this, i, j), N = this.nat, S = N.map, R = dice((i + 700) * 6007 + (j + 700) * 90001), put = {}, add = (k, x, y, z, s, sy, c, yaw = R() * 6.283, tilt = 0) => (put[k] = put[k] || []).push([x, y, z, s, sy, c, yaw, tilt]), pick = L => L[R() * L.length | 0], season = N.now || 0;
  const ground = (x, z) => { const a = S.at(x, z); if (a < 0) { const y = G.meadow ? G.meadow(x, z, .5) : null; return y === null ? null : [K.grass, y + .02, 1]; } const g = S.top[a]; return g === K.grass || g === K.pave || g === K.road || g === K.gravel || g === K.dirt ? [g, max(0, S.hi[a]), 0, a] : null; };
  const rim = a => a !== undefined && [3, -3, 1520 * 3, -1520 * 3].some(d => { const t = S.top[a + d]; return t === K.pave || t === K.road || t === K.gravel || t === K.stone; }), x0 = i * PIECE, z0 = j * PIECE, trees = N.trees.filter(t => t.x > x0 - t.r * 1.3 && t.x < x0 + PIECE + t.r * 1.3 && t.z > z0 - t.r * 1.3 && t.z < z0 + PIECE + t.r * 1.3);
  const flat = (q, x, z) => q[2] && R() < .25 ? .35 : 0;

  for (let n = 0; n < 620; n++) { const x = x0 + R() * PIECE, z = z0 + R() * PIECE, q = ground(x, z); if (!q) continue; const [g, y, wild, a] = q, t = R(), u = R(), m = soft(x * .19 + 31, z * .19), edge = rim(a);
    if (g === K.gravel || g === K.dirt) { const s = .008 + u * u * .018; add('pebble', x, y, z, s, s, t < .8 ? pick(SAND) : pick(ROCKS)); continue; }
    if (g === K.road || g === K.pave) { if (t < .05) { const s = .006 + u * u * .01; add('pebble', x, y, z, s, s, pick(ROCKS)); } continue; }
    if (t < (edge ? .2 : .012 + .05 * max(0, m - .55))) { const s = .012 + u * u * (wild ? .055 : .024); add('pebble', x, y, z, s, s, pick(ROCKS)); }
    else if (t > .5 && m > .48 && m < .7) add('clover', x, y, z, .11 + u * .07, .06 + u * .04, 1);
    else if (t > .8 && m >= .7) add('seed', x, y, z, .6 + u * .3, .26 + u * .22 + (wild ? .14 : 0), 1);
    else if (wild && t > .84 && m < .36) add('seed', x, y, z, .55 + u * .3, .4 + u * .35, 1);
    else if (wild && t > .655 && t < .663) { const s = .09 + u * u * .24; add('stone', x, y - s * .15, z, s, s, pick(ROCKS)); } }

  /* flowers stand together, one kind in a place */
  for (let n = 0; n < 5; n++) { const cx = x0 + R() * PIECE, cz = z0 + R() * PIECE, c = ground(cx, cz), w = soft(cx * .07 + 3, cz * .07 + 11); if (!c || c[0] !== K.grass || R() > (c[2] ? .8 : .6)) continue; const k = season === 2 ? 'spike' : season === 1 ? w < .5 ? 'poppy' : 'spike' : w < .42 ? 'tulip' : w < .6 ? 'poppy' : 'spike', two = pick(TULIP), N0 = 9 + R() * 22; for (let e = 0; e < N0; e++) { const a = R() * 6.283, r = Math.sqrt(R()) * 1.5, x = cx + cos(a) * r, z = cz + sin(a) * r, q = ground(x, z); if (!q || q[0] !== K.grass) continue; const h = k === 'tulip' ? .26 + R() * .1 : k === 'poppy' ? .3 + R() * .16 : .36 + R() * .18, w = k === 'tulip' ? .62 : k === 'poppy' ? .8 : 1, yaw = R() * 6.283; add(k + 'S', x, q[1], z, w, h, 1, yaw); add(k, x, q[1], z, w, h, k === 'tulip' ? R() < .8 ? two : pick(TULIP) : k === 'poppy' ? R() < .9 ? '#e0452c' : '#f08a5a' : pick(SPIKE), yaw); } }

  /* under the trees: leaves, twigs, mushrooms, ferns in the shade */
  for (const t of trees) { const area = t.r * t.r * 3.1, pine = t.n === 'pine', some = (d, r, f) => { const n = floor(area * d + h1(t.x + i, t.z + j + d)); for (let k = 0; k < n; k++) { const a = R() * 6.283, e = Math.sqrt(R()) * t.r * r, x = t.x + cos(a) * e, z = t.z + sin(a) * e; if (x < x0 || x >= x0 + PIECE || z < z0 || z >= z0 + PIECE || e < .3) { R(); continue; } const q = ground(x, z); if (q) f(x, q[1], z, q); } };
    if (!pine) some(season === 2 ? 15 : season === 0 && t.n === 'cherry' ? 26 : 2.4, 1.25, (x, y, z, q) => { const pet = season === 0 && t.n === 'cherry', s = pet ? .03 + R() * .02 : .045 + R() * .035; add('leaf', x, y + .012 + R() * (season === 2 ? .03 : .006), z, s, s * (.6 + R()), pet ? pick(PETALS) : pick((season === 2 ? FALLEN : DEAD)[t.n] || DEAD.oak), undefined, (R() - .5) * .5); });
    some(pine ? .5 : .3, 1, (x, y, z, q) => { const s = .1 + R() * .14; if (q[0] === K.grass) add('twig', x, y + .008, z, s, s, pick(['#6b5340', '#7d6650', '#58463a'])); });
    some(.16, .95, (x, y, z, q) => { if (q[0] !== K.grass) return; const c = pick(CAP), n = 2 + R() * 3; for (let k = 0; k < n; k++) { const s = .045 + R() * .05; add('shroom', x + (R() - .5) * .35, y, z + (R() - .5) * .35, s, s * 1.15, c); } });
    some(q0(t), 1, (x, y, z, q) => { if (q[0] === K.grass) add('fern', x, y, z, .24 + R() * .18, .24 + R() * .16, 1); }); }

  const X = new T3.Matrix4(), Q = new T3.Quaternion(), E = new T3.Euler(), p = new V3(), s = new V3(), c = new T3.Color(); o.w = [];
  for (const k in put) { const A = put[k], m = new T3.InstancedMesh(form(k), MOVES.has(k) ? N.wild : N.still || (N.still = still()), A.length); A.forEach((a, n) => { m.setMatrixAt(n, X.compose(p.set(a[0], a[1], a[2]), Q.setFromEuler(E.set(a[7], a[6], a[7] * .7)), s.set(a[3], a[4], a[3]))); m.setColorAt(n, a[5] === 1 ? c.setScalar(.85 + (n * 7 % 10) * .035) : c.set(a[5]).multiplyScalar(.88 + (n * 7 % 10) * .025)); }); m.computeBoundingSphere(); m.boundingSphere.radius += .5; m.receiveShadow = true; m.visible = false; m.all = A.length; N.g.add(m); o.w.push(m); }
  return o; };
const q0 = t => t.n === 'pine' ? .22 : t.r > 2 ? .12 : .05;

/* what you see: close by all of it, further off less. Another season = other leaves, so everything is made anew */
const lawns = P.lawns; P.lawns = function (S) {
  const N = this.nat; if (N.now !== S.season) { N.now = S.season; for (const p of N.pieces.values()) for (const o of [p.a, p.f, ...(p.w || [])]) if (o) { N.g.remove(o); o.dispose(); } N.pieces.clear(); } lawns.call(this, S); };
})();
