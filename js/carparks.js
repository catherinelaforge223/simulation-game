/* The car parks: every one has a way in and a way out, with a dropped kerb, arrows and signs. Where they are is in shops.js (GATES). */
(function () {
'use strict';
const G = window.G, { sign } = G.kit, K = G.KIND, { GATES, PLACES, AREAS, PAWS, SALON } = G, P = G.World.prototype, PI = Math.PI, ASPH = '#707374', LINE = '#f0ede2', STONE = '#a8a294', WALK = '#c3bcae', CONC = '#aba598';
const paved = G.paved; G.paved = (x, z) => paved(x, z) || AREAS.some(q => x > q[0] - .5 && x < q[2] + .5 && z > q[1] - .5 && z < q[3]);
const F = '800 {}px sans-serif', GREEN = { bg: '#2f7a4a', fg: '#fff', edge: '#fff', font: F }, BLUE = { bg: '#2f62a8', fg: '#fff', edge: '#fff', font: F }, RED = { bg: '#c0322c', fg: '#fff', edge: '#fff', font: F };
/* a way in or out. Here +z goes from the street into the car park, so who drives in keeps to -x */
function gate(b, g, q) {
  const a = q.al ? (q.s > 0 ? PI / 2 : -PI / 2) : q.s > 0 ? 0 : PI, z0 = 7, d = Math.abs(q.e - q.r) - z0, w = q.w / 2, X = q.al ? q.r + q.s * z0 : q.u, Z = q.al ? q.u : q.r + q.s * z0, sa = Math.sin(a), ca = Math.cos(a), both = q.t === 'io';
  const hang = (t, x, z, y, W, H, o, back) => { const m = sign(t, W, H, o); m.position.set(X + x * ca + z * sa, y, Z - x * sa + z * ca); m.rotation.y = a + (back ? 0 : PI); g.add(m); }, arrow = (x, z, up) => { const s = up ? 1 : -1; b.kind(K.paint).box(x, .026, z - s * .3, .17, .005, 1.5, LINE); for (const e of [-1, 1]) b.box(x + e * .2, .026, z + s * .38, .15, .005, .75, LINE, -e * s * .7); };
  b.at(X, Z, a); b.kind(K.road).slab(-w, -.3, w, d + .05, -.03, .02, CONC); b.kind(K.stone).slab(-w, .02, w, .22, 0, .026, '#cfc9bb'); for (const e of [-1, 1]) { b.slab(e * w - .1, .02, e * w + .1, d + .1, 0, .075, STONE); b.kind(0).box(e * w, .3, d - .1, .1, .6, .1, '#f4f0e4'); b.box(e * w, .5, d - .1, .108, .12, .108, '#c0322c'); b.kind(K.stone); } b.kind(K.dirt); for (let i = 1; i < 3; i++) b.box(0, .021, d * i / 3, q.w - .2, .003, .025, '#8f897c');
  if (both) b.kind(K.paint).box(0, .024, d / 2 + .6, .12, .005, d + 1.4, '#e8c84a'); const l = both ? w / 2 : 0; if (q.t !== 'out') arrow(-l, d + 1.7, true); if (q.t !== 'in') { arrow(l, d + 2.3, false); b.kind(K.paint).box(l, .026, d + .35, both ? w - .3 : q.w - .4, .005, .3, LINE); }
  const post = e => { b.kind(K.metal).cyl(e * (w + .3), 1.15, d - .2, .045, 2.3, '#8d9698'); b.kind(0).box(e * (w + .3), 2.2, d - .2, 1.16, .5, .05, '#26302e'); };
  if (q.t !== 'out') { post(-1); hang('ENTRANCE', -w - .3, d - .235, 2.2, 1.1, .44, GREEN); hang(both ? 'THANK YOU' : 'NO EXIT', -w - .3, d - .165, 2.2, 1.1, .44, both ? GREEN : RED, 1); } if (q.t !== 'in') { post(1); hang('EXIT', w + .3, d - .165, 2.2, 1.1, .44, BLUE, 1); hang(both ? 'EXIT' : 'NO ENTRY', w + .3, d - .235, 2.2, 1.1, .44, both ? BLUE : RED); }
  b.at();
}
/* the edge of a car park along the pavement: a kerb with grass behind it, open where a gate is */
function edge(b, n, z, s, x0, x1) { const L = GATES.filter(q => q.n === n && !q.al).sort((p, q) => p.u - q.u); let a = x0; for (const q of [...L, null]) { const e = q ? q.u - q.w / 2 : x1; if (e - a > .3) { b.kind(K.stone).slab(a, z - .08 + (s > 0 ? 0 : -.55), e, z + .08 + (s > 0 ? .55 : 0), 0, .1, STONE); b.kind(K.grass).slab(a + .12, z + (s > 0 ? .05 : -.5), e - .12, z + (s > 0 ? .5 : -.05), .05, .125, '#7fa254'); b.kind(K.leaf); for (let x = a + .5; x < e - .3; x += .62) b.ball(x, .2, z + s * .28, .27, x * 7 % 2 > 1 ? '#5c8f46' : '#699b50', .2); } if (q) a = q.u + q.w / 2; } }
const city = P.city; P.city = function (b, g) {
  city.call(this, b, g); b.at(); const bay = (x, z, d) => b.kind(K.paint).box(x, .021, z, .12, .01, d, LINE), post = (x, z, t, w, h, o) => { b.kind(K.metal).cyl(x, .8, z, .05, 1.64, '#8d9698'); b.kind(0).box(x, 2.05, z, w + .06, h + .06, .06, '#26302e'); for (const e of [0, 1]) { const q = sign(t, w, h, o); q.position.set(x, 2.05, z + (e ? -.04 : .04)); q.rotation.y = e ? PI : 0; g.add(q); } };
  // the shelter and the hairdresser: a lane from the way in to the way out, and places along the path to the door
  for (const [B, xs] of [[PAWS, [[-87.6, -81.6], [-78.4, -72.4]]], [SALON, [[-58.6, -52.7]]]]) { const D = B.door.x; b.kind(K.road).slab(B.x0, 9, B.x1, 14.9, -.03, .014, ASPH); b.kind(K.pave).slab(B.x0, 14.9, B.x1, B.z0, -.03, .03, '#c3bcae'); b.kind(K.stone).slab(B.x0, 14.84, B.x1, 14.98, -.03, .05, STONE); for (const [p, q] of xs) { b.kind(K.paint).box((p + q) / 2, .021, 12.4, q - p, .01, .12, LINE); for (const x of [p, q]) bay(x, 13.6, 2.4); } if (B === PAWS) for (let z = 9.7; z < 14.8; z += 1.05) b.kind(K.paint).box(D, .019, z, 2.1, .01, .55, LINE);
    b.kind(K.leaf); for (const x of [B.x0, B.x1]) for (let z = 9.9; z < 14; z += 1.1) if (x !== SALON.x0) b.ball(x + (x === B.x0 ? -.45 : .45), .3, z, .5, '#5c8f46', .42); post((GATES.find(q => q.n === (B === PAWS ? 'shelter' : 'salon') && q.t === 'in').u + D) / 2, 9.3, ['P', B === PAWS ? 'HAPPY TAILS' : 'SHEAR JOY'], 1.15, .8, BLUE); }
  // the big ones reached over the pavement: lay the pavement through again
  for (const [x0, x1, z0, z1] of [[-69.5, -49.05, -9.4, -7.1], [49.05, 96, 60.6, 62.9], [-92, -49.05, 60.6, 62.9], [130.5, 149.5, 60.6, 62.9]]) b.kind(K.pave).slab(x0, z0, x1, z1, -.03, .017, WALK);
  b.kind(K.road).slab(-49.1, -16.4, -46.7, -10.8, -.03, .017, ASPH);
  // the supermarket and your apartment building: the asphalt beside the building, places with room to turn, hedges, a crossing to the door
  b.kind(K.road).slab(49.2, 37.4, 64, 63.2, -.03, .012, ASPH); b.slab(-67.7, 35.6, -66, 63.2, -.03, .012, ASPH); b.slab(-66, 35.6, -49.1, 63.2, -.03, .012, ASPH); b.kind(K.pave).slab(64, 46, 96, 47.8, -.03, .03, WALK); b.kind(K.stone).slab(64, 47.76, 96, 47.88, -.03, .05, STONE);
  const drawn = new Set(); for (const q of PLACES) { const al = q.a % 2; for (const e of [-1.55, 1.55]) { const x = al ? q.x : q.x + e, z = al ? q.z + e : q.z, k = x.toFixed(1) + ',' + z.toFixed(1); if (drawn.has(k)) continue; drawn.add(k); b.kind(K.paint).box(x, .021, z, al ? 5.2 : .12, .01, al ? .12 : 5.2, LINE); } }
  for (const [x0, x1] of [[-89.3, -83.3], [-76.5, -70.5]]) { for (const x of [x0, x1]) bay(x, 55.6, 2.3); b.kind(K.paint).box((x0 + x1) / 2, .021, 56.75, x1 - x0, .01, .12, LINE); } // two along the front, beside the door
  for (let z = 48.5; z < 59; z += 1.05) b.kind(K.paint).box(80, .02, z, 3.4, .01, .55, LINE); for (let z = 55; z < 60; z += 1.05) b.box(-80, .02, z, 2.6, .01, .55, LINE);
  const hedge = (x0, z0, x1, z1) => { const L = Math.max(x1 - x0, z1 - z0), al = x1 - x0 > z1 - z0; b.kind(K.stone).slab(x0 - (al ? 0 : .3), z0 - (al ? .3 : 0), x1 + (al ? 0 : .3), z1 + (al ? .3 : 0), 0, .12, STONE); b.kind(K.leaf); for (let u = .35; u < L; u += .62) G.bush(b, al ? x0 + u : x0, .42, al ? z0 : z0 + u, .42, .46, .36, u * 7 % 2 > 1 ? '#5c8f46' : '#699b50'); };
  hedge(-67.65, 36.2, -67.65, 52.6); hedge(-67.3, 35.75, -49.4, 35.75); hedge(-49.3, 36.4, -49.3, 42.2); hedge(-49.3, 43.1, -49.3, 53.1); hedge(-49.3, 54.1, -49.3, 59.8); hedge(49.35, 38, 49.35, 47.1); hedge(49.35, 48.1, 49.35, 59.8); hedge(49.7, 37.5, 63.1, 37.5); hedge(63.4, 38, 63.4, 41.5); hedge(63.4, 42.5, 63.4, 47.2);
  post(-74, 60.2, ['P', 'CEDAR COURT'], 1.15, .8, BLUE); post(72, 60.2, ['P', 'GREENLEAF'], 1.15, .8, BLUE);
  edge(b, 'diner', -9.4, -1, -69.5, -49.05); edge(b, 'shelter', 9, 1, PAWS.x0, PAWS.x1); edge(b, 'salon', 9, 1, SALON.x0, SALON.x1); edge(b, 'shop', 60.6, -1, 49.1, 96); edge(b, 'home', 60.6, -1, -92, -49.1); edge(b, 'store', 60.6, -1, 130.5, 149.5);
  for (const [n, z, s, x0, x1] of [['bakery', 9, 1, 129.6, 136.4], ['farm', -9, -1, 129.6, 136.4], ['care', 9, 1, 153.6, 160.4], ['bloom', -9, -1, 150.4, 156.9], ['clay', -9, -1, 171.6, 178.1]]) edge(b, n, z, s, x0, x1);
  for (const q of GATES) gate(b, g, q); b.at();
};
})();
