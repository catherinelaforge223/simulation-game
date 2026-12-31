/* The whole menu is on from the start, in every game mode, with the oven that the pies and pizzas need. Seasonal things are on in their season. */
(function (root) {
'use strict';
const G = root.G, { DISH, ITEMS, PIECES } = G, P = G.Sim.prototype;
const SEASONAL = Object.keys(DISH).filter(d => DISH[d].season !== undefined), ALWAYS = Object.keys(DISH).filter(d => DISH[d].season === undefined);
P.fullMenu = function () {
  const S = this.s; S.seas = SEASONAL.slice(); S.menu = ALWAYS.concat(SEASONAL.filter(d => DISH[d].season === this.season));
  if (!S.ups.includes('oven')) { if (S.layout && Object.keys(S.layout).length && Object.values(PIECES).some(p => p.up === 'oven')) S.layout = this.fit('oven') || S.layout; S.ups.push('oven'); } // a moved table may be where the oven goes
  if (!S.full) { S.full = 1; for (const d of ALWAYS) for (const k in DISH[d].use) if (ITEMS[k] && !(S.stock[k] > 0)) S.stock[k] = ITEMS[k].n; for (const k in G.CROP) if (!(S.stock[k] > 0)) S.stock[k] = G.CROP[k].n; } // one pack of everything new, once
  if (S.full < 2) { S.full = 2; for (const k of ['pasta', 'tortillas', 'fish']) if (!(S.stock[k] > 0)) S.stock[k] = ITEMS[k].n; } // the dishes that came later
};
const hire = P.hire; P.hire = function (...a) { if (!this.filled) { this.filled = 1; this.fullMenu(); } return hire.apply(this, a); };
const load = G.load; G.load = t => { const n = load(t); if (!n) return n; let o; try { o = JSON.parse(t); } catch (e) { return n; } if (o.full) { n.full = o.full === 2 ? 2 : 1; } return n; };
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
