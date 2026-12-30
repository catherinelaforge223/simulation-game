/* Where the strings of lights hang: slim posts along the kerbs, one side after the other, with a string from each post to the next across the road.
   The rules only (the posts are solid), so it also runs in Node. city.js draws them. */
(function (root) {
'use strict';
const G = root.G, { SOLID, VR, HR, STREETS } = G, KERB = 7.25, MASTS = [], STRINGS = [];
const DOORS = [[-80, 62], [-80, -7], [-80, 7], [80, 62]], free = (x, z) => !DOORS.some(d => Math.abs(x - d[0]) < 5 && Math.abs(z - d[1]) < 3) && !SOLID.some(s => { const m = s.kind === 'tree' ? Math.min(2.6, (s.r || 1.6) * .95) : s.k === 'pole' || s.kind === 'lamp' ? 1 : .45; return x > s.x0 - m && x < s.x1 + m && z > s.z0 - m && z < s.z1 + m; }) && !(G.GATES || []).some(q => x > q.box[0] - .8 && x < q.box[2] + .8 && z > q.box[1] - .8 && z < q.box[3] + .8);
const street = (from, to, at) => { // from one crossing to the next. A post that finds no room moves along the kerb a little
  const a = from + 15, L = to - 15 - a, n = Math.max(1, Math.round(L / 11.5)); let last = -1;
  for (let k = 0; k <= n; k++) { const u = a + L * k / n, s = k % 2 ? 1 : -1; let p = null; for (let d = 0; d <= 5.2 && !p; d += .4) for (const e of d ? [d, -d] : [0]) { const q = at(u + e, s * KERB); if (free(...q)) { p = q; break; } } if (!p) { last = -1; continue; } const i = MASTS.push(p) - 1; if (last >= 0) STRINGS.push([last, i]); last = i; }
};
VR.forEach((x, i) => HR.forEach((z, j) => { if (i + 1 < VR.length && STREETS.link(i, j, 0)) street(x, VR[i + 1], (u, v) => [u, z + v]); if (j + 1 < HR.length && STREETS.link(i, j, 1)) street(z, HR[j + 1], (u, v) => [x + v, u]); }));
for (const [x, z] of MASTS) SOLID.push({ kind: 'prop', k: 'mast', x0: x - .08, x1: x + .08, z0: z - .08, z1: z + .08, h: 6.4, r: 0 });
const DSIGN = [-70.2, -10.35]; SOLID.push({ kind: 'prop', k: 'dsign', x0: DSIGN[0] - .3, x1: DSIGN[0] + .3, z0: DSIGN[1] - .3, z1: DSIGN[1] + .3, h: 7.5, r: 0 }); // the diner's sign by the car park, drawn in dinerout.js
const bed = (x0, x1, z0, up, z1 = -10.7) => SOLID.push({ kind: 'prop', k: 'bed', x0, x1, z0, z1, h: .8, r: 0, ...(up && { up }) }); bed(-70.84, -69.66, -18.6); G.WESTS.forEach((w, i) => { for (const [a, e] of [[-25.6, -16.95], [-14.95, -10.7]]) bed(w - 1.1, w - .16, a, ['!exp1', 'exp1!exp2', 'exp2'][i], e); }); // the door to the patio is between them // the flower beds along its sides
const MSIGN = [75.8, 60.15]; for (const [k, x0, x1, z0, z1, h] of [['msign', MSIGN[0] - .3, MSIGN[0] + .3, MSIGN[1] - .7, MSIGN[1] + .7, 5], ['stand', 65.3, 71.1, 46, 47.05, 1], ['stand', 89.9, 95.1, 46, 47.15, 1], ['stand', 85.7, 88.9, 46.3, 47.12, 1], ['portal', 74.78, 77.26, 46, 46.72, 6], ['portal', 82.74, 85.22, 46, 46.72, 6]]) SOLID.push({ kind: 'prop', k, x0, x1, z0, z1, h, r: 0 }); // the supermarket's sign, the stands and the towers by its door, drawn in marketout.js
Object.assign(G, { MASTS, STRINGS, DSIGN, MSIGN });
})(typeof window === 'undefined' ? global : window);
