/* The seaside: the land west of town. Its shape, the road over the hill, the beach, the boardwalk, the pier and the harbor, and where you can walk and drive.
   No graphics, so it also runs in Node. What it looks like is in seasidelooks.js.
   The town is flat, but the land here goes up and down: G.landY(x, z) says how high you stand. The sea is at -1.2. */
(function (root) {
'use strict';
const G = root.G || require('./sim.js'), { SOLID } = G, hyp = Math.hypot, sin = Math.sin, cos = Math.cos, PI = Math.PI;
const sm = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t, h1 = (a, b = 0) => { const v = Math.abs(sin(a * 12.9898 + b * 78.233)) * 43758.5453; return v - Math.floor(v); };
const LEVEL = -1.2, HALF = 4.6, HEAD = { x: -326, z: -122, y: 8 }; // the water, half the road, the headland with the lighthouse
const COAST = z => -338 + 5 * sin(z * .045 + 1) + 3 * sin(z * .11) + 34 * sm(98, 112, z) * (1 - sm(176, 200, z)); // where the water starts

/* ---------- the road: from the corner by your apartment over the hill to the lighthouse, and a side road to the harbor ---------- */
const curve = L => { const P = []; for (let i = 0; i < L.length - 1; i++) { const a = L[Math.max(0, i - 1)], b = L[i], c = L[i + 1], d = L[Math.min(L.length - 1, i + 2)], n = Math.ceil(hyp(c[0] - b[0], c[1] - b[1]) / 2); for (let k = 0; k < n; k++) { const t = k / n, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); P.push([f(0), f(1)]); } } P.push(L[L.length - 1].slice()); return P; };
const WAY = curve([[-126, 70], [-150, 70], [-180, 73], [-210, 84], [-238, 93], [-262, 88], [-278, 70], [-284, 46], [-284, 8], [-284, -40], [-284, -78], [-291, -106]]), SPUR = curve([[-262, 88], [-276, 97], [-285, 114], [-288, 146]]);
const LOOP = curve([[-284, 29], [-268, 29], [-250, 29], [-224, 29], [-209, 25], [-204, 12], [-204, -10], [-204, -40], [-204, -78], [-206.2, -87.8], [-216, -90], [-250, -90], [-270, -90], [-286, -90]]), CLOSE = curve([[-204, -53], [-220, -53], [-247, -53]]); // the streets of the little town behind the beach: seatown.js
const LOTS = [{ x0: -280, x1: -259, z0: -8, z1: 22 }], TURNS = [[-292, -110, 11], [-288, 150, 10.5], [-247, -53, 6.5]]; // the car park at the beach, and the places to turn at the ends

/* ---------- the shape of the land ---------- */
function wild(x, z) { // without the road
  let y = -.06; const u = Math.abs(x + 205) / 48; if (u < 1) y += (6.6 + 9 * sm(16, 75, Math.abs(z - 86)) + 14 * sm(120, 260, Math.abs(z - 20))) * cos(u * PI / 2) ** 2;
  const v = sm(-152, -98, z) * (1 - sm(58, 74, z)); if (v && u < 1) { const e = Math.abs(x + 177) / 21; y = mix(y, -.06 + (e < 1 ? (8.6 + 1.6 * sin(z * .06)) * cos(e * PI / 2) ** 2 : 0), v); } // a flat valley for the little town, with a hill between it and yours
  if (x < -294) { const c = COAST(z); y = x > -304 ? mix(-.06, -.62, sm(-294, -304, x)) : x > c ? mix(-.62, LEVEL, (x + 304) / (c + 304 || 1)) : Math.max(-6, LEVEL - (c - x) * .07); const d = z < 0 ? sm(-96, -112, z) : sm(182, 200, z); if (d && x > c) y += d * 1.7 * (.5 + .5 * sin(x * .31 + z * .17)) * sm(c, c + 14, x) * sm(-292, -299, x); }
  const r = hyp(x - HEAD.x, z - HEAD.z); if (r < 34) y = mix(y, HEAD.y, 1 - sm(9, 34, r)); return y;
}
for (const L of [WAY, SPUR, LOOP, CLOSE]) for (const p of L) p[2] = wild(p[0], p[1]);
/* how far you are from a line of points, and how high the line is there: between the points too, or a car goes up a hill like up a staircase */
const along = (L, x, z) => { let m = 1e9, n = 0; for (let i = 0; i < L.length; i++) { const e = (L[i][0] - x) ** 2 + (L[i][1] - z) ** 2; if (e < m) { m = e; n = i; } } let d = Math.sqrt(m), y = L[n][2]; for (const i of [n - 1, n]) { const a = L[i], b = L[i + 1]; if (!a || !b) continue; const u = b[0] - a[0], v = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1))), e = hyp(a[0] + u * t - x, a[1] + v * t - z); if (e < d) { d = e; y = a[2] + (b[2] - a[2]) * t; } } return [d, y]; };
const LIFTED = .085, tar = d => LIFTED * (1 - sm(HALF, HALF + .5, d)); // the tarmac lies a little above the land
function road(x, z) { let d = 1e9, y = 0, on = 0; if (x > -118 || x < -305 || z < -125 || z > 165) return { d, y, on }; (x < -185 && z > -110 && z < 50 ? [WAY, SPUR, LOOP, CLOSE] : [WAY, SPUR]).forEach((L, i) => { const [e, h] = along(L, x, z); if (e < d) { d = e; y = h; on = i; } }); return { d, y, on }; }
const hill = (x, z) => { const y = wild(x, z); if (x > -150) return y; const r = road(x, z); return r.d < 15 ? mix(r.y, y, sm(6.5, 15, r.d)) : y; };
/* what you stand on above the ground */
const DECKS = [{ k: 'walk', x0: -307, x1: -294, z0: -92, z1: 92 }, { k: 'pier', x0: -400, x1: -307, z0: 3, z1: 15 }, { k: 'head', x0: -436, x1: -400, z0: -10, z1: 28 }, { k: 'quay', x0: -307, x1: -277, z0: 104, z1: 168 }, { k: 'dock', x0: -337, x1: -307, z0: 118, z1: 121.5 }, { k: 'dock', x0: -337, x1: -307, z0: 142, z1: 145.5 }];
const STEPS = [-66, -28, 38, 74], SW = 2.2, deck = (x, z) => DECKS.find(d => x >= d.x0 && x <= d.x1 && z >= d.z0 && z <= d.z1); // the stairs from the boardwalk to the sand
G.landY = (x, z) => { if (x > -129 || z > 199) return 0; if (deck(x, z)) return .02; if (x > -150) return tar(road(x, z).d) * .3 * sm(-131, -150, x); const y = hill(x, z) + (x > -305 ? tar(road(x, z).d) : 0); if (x > -309 && x <= -307 && STEPS.some(s => Math.abs(z - s) < SW)) return mix(.02, y, (-307 - x) / 2); return Math.max(y, LEVEL - 1.3); }; // deeper than that you swim

/* ---------- where you can go: asked for every place outside the old edge of town ---------- */
const EDGES = { z0: -150, z1: 172 };
G.beyond = (x, z, car) => {
  if (x > -129) return false; if (car) { if (x > -150 && Math.abs(z - 70) < 6) return true; return road(x, z).d < 5.8 || LOTS.some(q => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) || TURNS.some(([a, b, r]) => hyp(x - a, z - b) < r); }
  return z > EDGES.z0 && z < EDGES.z1 && x > -437 && (!!deck(x, z) || hill(x, z) > LEVEL - .6 || x > COAST(z) - 40 && z > -86 && z < 92); // from the beach you can swim out to the buoys
};

/* ---------- what stands there ---------- */
for (let i = SOLID.length - 1; i >= 0; i--) { const s = SOLID[i]; if (s.kind === 'house' && s.x1 < -135 && s.z0 > 50 && s.z1 < 90 || s.kind === 'prop' && s.x1 < -130 && s.z0 > 60 && s.z1 < 80) SOLID.splice(i, 1); } // two houses and a bench made room for the road
const put = (k, x0, z0, x1, z1, h, o) => { const s = { kind: 'sea', k, x0, z0, x1, z1, h, ...o }; SOLID.push(s); return s; }, at = (k, x, z, w, d, h, o) => put(k, x - w / 2, z - d / 2, x + w / 2, z + d / 2, h, { x, z, ...o });
const RAILS = [], rail = (x0, z0, x1, z1) => { RAILS.push([x0, z0, x1, z1]); put('rail', Math.min(x0, x1) - .07, Math.min(z0, z1) - .07, Math.max(x0, x1) + .07, Math.max(z0, z1) + .07, 1.1); };
{ let a = -92; for (const [m, w] of [...STEPS.map(s => [s, SW]), [9, 6]].sort((p, q) => p[0] - q[0]).concat([[92, 0]])) { rail(-306.9, a, -306.9, m - w); a = m + w; } }
rail(-307, 3.1, -400, 3.1); rail(-307, 14.9, -400, 14.9); rail(-400, 3.1, -400, -9.9); rail(-400, 14.9, -400, 27.9); rail(-400, -9.9, -435.9, -9.9); rail(-400, 27.9, -435.9, 27.9); rail(-435.9, -9.9, -435.9, 27.9);
const STALLS = [['ICE CREAM', '#f29cb4', -78], ['HOT DOGS', '#d8503c', -52], ['LEMONADE', '#f0b83a', -14], ['FISH & CHIPS', '#3f8fb0', 24], ['RING TOSS', '#8a5fb0', 52], ['SOUVENIRS', '#4fa08a', 64]].map(([n, c, z]) => at('stall', -296, z, 2.6, 5, 3, { n, c }));
const HOUSES = [['#f2b8a0', 0], ['#9fd0cf', 1], ['#f4dc93', 2], ['#b9c9ea', 0], ['#d6e6b0', 1]].map(([c, t], i) => at('home', -264, -78 + i * 14, 11, 9.4, 8, { c, t })), SURF = at('surf', -268, 43, 12, 13, 6), CAFE = at('gull', -268, 118, 12, 15, 6);
const LIGHT = at('light', HEAD.x, HEAD.z, 5.4, 5.4, 26), COTTAGE = at('cottage', HEAD.x + 6.6, HEAD.z - 4.6, 6, 5, 4), WHEEL = { x: -419, z: 9, y: 20, r: 17 }; for (const s of [-1, 1]) at('leg', WHEEL.x, WHEEL.z + s * 9, 5.4, 1.4, 20);
const BOOTH = at('booth', -407, 9 + 11, 3, 3, 3), GUARD = at('guard', -322, 8 - 24, 2.4, 2.4, 4.6), HUTS = Array.from({ length: 8 }, (_, i) => at('hut', -313, -88 + i * 2.9 - (i > 6 ? 0 : 0), 2.6, 2.2, 3, { i })).filter(h => Math.abs(h.z + 66) > 4 || (SOLID.splice(SOLID.indexOf(h), 1), false));
const LAMPS = [], lamp = (x, z) => { LAMPS.push([x, z]); at('lamp', x, z, .24, .24, 4); }; for (let z = -84; z <= 88; z += 14.3) lamp(-294.5, z); for (let x = -322; x > -398; x -= 15) { lamp(x, 3.5); lamp(x, 14.5); } for (const [x, z] of [[-404, -8], [-404, 26], [-432, -8], [-432, 26], [-305.5, 110], [-305.5, 131], [-305.5, 160], [-277.6, 107.5]]) lamp(x, z);
const BENCHES = []; for (const z of [-73, -42, -20, 32, 45, 83]) { BENCHES.push([-305.4, z]); at('bench', -305.4, z, .7, 1.8, .8); }
const SHADES = []; for (let k = 0; k < 26; k++) { const x = -314 - h1(k, 3) * 13, z = -58 + k * 5.1 + h1(k, 5) * 2; if (Math.abs(z - 9) < 9 || Math.abs(z + 16) < 4 || STEPS.some(s => Math.abs(z - s) < 2.4) && x > -315) continue; SHADES.push([x, z, k]); at('shade', x, z, .16, .16, 2.4); }
const BOATS = [[-314, 114.6, 0, 'sail'], [-326, 114.8, 0, 'row'], [-317, 125.2, 0, 'fish'], [-330, 125, 0, 'sail'], [-315, 138.4, 0, 'row'], [-327, 138, 0, 'sail'], [-316, 149.4, 0, 'fish'], [-330, 149, 0, 'row']];
const TREES = []; for (let k = 0; k < 520 && TREES.length < 78; k++) { const x = -154 - h1(k, 21) * 100, z = -146 + h1(k, 22) * 314; if (road(x, z).d < 9.5 || x < -198 && z > -100 && z < 60 || TREES.some(t => hyp(t[0] - x, t[1] - z) < 6.5) || h1(Math.floor(x / 22), Math.floor(z / 22)) < .3) continue; TREES.push([x, z, 5.5 + h1(k, 23) * 3.6, 2.1 + h1(k, 24) * 1.1, k]); at('tree', x, z, .5, .5, 5); }
for (const [x, z] of [[-273, -57], [-273, -29], [-259, 57], [-258, 104]]) { TREES.push([x, z, 5.2, 2, TREES.length]); at('tree', x, z, .5, .5, 5); }

G.SEA = { LEVEL, HALF, HEAD, COAST, WAY, SPUR, LOOP, CLOSE, LOTS, TURNS, wild, hill, road, deck, DECKS, STEPS, SW, RAILS, STALLS, HOUSES, SURF, CAFE, LIGHT, COTTAGE, WHEEL, BOOTH, GUARD, HUTS, LAMPS, BENCHES, SHADES, BOATS, TREES, sm, mix, h1, along, tar };
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);
