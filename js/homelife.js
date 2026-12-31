/* What you can do at home in your apartment: sit down, watch TV, light the fire, play the piano, look at the stars, take a shower. Without graphics; how it looks is in inside.js.
   What is on is not saved: when you load a game everything is off. */
(function () {
'use strict';
const G = typeof window !== 'undefined' ? window.G : require('./sim.js'), P = G.Sim.prototype, { HOMES, HOMEZ } = G, PI = Math.PI, hyp = Math.hypot, rnd = Math.random;
const BATH = [[3.3, -1.75, -PI / 2], [4.5, -1.5, -PI / 2], [-3.2, 4.75, PI], [-3.2, 6, PI]], GUITAR = { x: -3.2, z: -.75 }; // where the bathroom door is, and how it is turned
const NIGHT = ['You find Saturn. You can see its ring!', 'The moon is so close that you can count the craters.', 'A shooting star! Make a wish.', 'You find the Big Dipper, right over the water tower.', 'Jupiter, with four little moons in a row.', 'Somebody across town waves at you.'], POOL = ['Two balls in one shot!', 'The eight ball rolls past the pocket. So close.', 'You sink three in a row.', 'The white ball falls in. It happens to the best.'];
G.HOMEBATH = BATH; G.HOMEGUITAR = GUITAR;
Object.defineProperty(P, 'homeOn', { get() { return this._on || (this._on = { tv: 0, fire: 0, dim: 0 }); } }); // what is on in the apartment
const things = P.things; P.things = function () {
  const p = this.p, L = things.call(this); if (p.in || p.sit || this.where !== 'home' || this.inHall && this.inHall() || this.inLift && this.inLift()) return L;
  const S = this.s, h = S.home, d = HOMES[h].d / 2, on = this.homeOn, late = S.min >= 1140 || S.min < 330, put = (id, x, z, y, text, act, o) => { if (hyp(p.x - x, p.z - z) < 4) L.push({ id, x, z, y, text, act, r: 2, ...o }); }, flip = (k, x, z, t) => () => { on[k] = on[k] ? 0 : 1; this.fx('pick', x, z); if (t && on[k]) this.say(t); }, tune = (x, z) => () => { const A = Object.keys(G.ALBUM || {}); if (A.length) this.fx('sample', x, z, { g: A[(this._tune = (this._tune || 0) + 1) % A.length] }); };
  this.homeFurn().forEach((f, i) => {
    const { k, x, z } = f, id = 'at-' + k + (k === 'arm' ? i : '');
    if (k === 'sofa') put(id, x, z, .6, 'Sit down on the sofa', () => this.sitOn({ x: x + .1, z, h: PI / 2 }, 1.12)); else if (k === 'arm') put(id, x, z, .6, 'Sit down by the fire', () => this.sitOn({ x, z: z - .1, h: PI }, 1.12));
    else if (k === 'tv') put(id, x, z, .95, on.tv ? 'Turn the TV off' : 'Turn the TV on', flip('tv', x, z)); else if (k === 'stove' || k === 'hearth') put(id, x, z, .6, on.fire ? 'Put the fire out' : 'Light the fire', flip('fire', x, z, 'That is warm and cozy.'), { r: 2.3 });
    else if (k === 'piano') put(id, x, z + .5, .9, 'Play the piano', tune(x, z)); else if (k === 'desk') put(id, x + .35, z, .8, 'Sit down at your desk', () => this.sitOn({ x: x - .12, z: z + .55, h: PI }, 1.18)); else if (k === 'dining') put(id, x, z, .8, 'Sit down at the table', () => this.sitOn({ x: x + .64, z: z + .36, h: -PI / 2 }, 1.2));
    else if (k === 'scope') put(id, x, z, 1.2, 'Look through the telescope', () => { this.fx('pick', x, z); if (!late) return this.say('It is too light for stars. Try again after 19:00.'); this.say(NIGHT[(this._star = (this._star === undefined ? Math.floor(rnd() * NIGHT.length) : this._star + 1)) % NIGHT.length]); });
    else if (k === 'fish') put(id, x, z, 1, 'Feed the fish', () => { this.fx('pick', x, z); if (this._fish === S.day) return this.say('They have had enough for today.'); this._fish = S.day; this.say('They all swim up to the top. Hungry little things!'); });
    else if (k === 'arcade') put(id, x, z, 1.2, 'Play a game', () => { const A = this.house, n = Math.floor(rnd() * 90 + 10) * 100, best = n > (A.hi || 0); this.fx('beep', x, z); A.hi = Math.max(A.hi || 0, n); this.say(n + ' points. ' + (best ? 'Your best so far!' : 'Your best is ' + A.hi + '.')); }); else if (k === 'pool') put(id, x, z, .9, 'Take a shot', () => { this.fx('pick', x, z); this.say(POOL[Math.floor(rnd() * POOL.length)]); }, { r: 2.4 });
    else if (k === 'easel') put(id, x, z, 1.1, 'Paint a little', () => { this.fx('pick', x, z); this._art = (this._art || 0) + 1; this.say('Not bad at all! A new picture stands on the easel.'); });
  });
  const [bx, bz] = BATH[h]; put('at-bath', bx, HOMEZ + bz, 1.2, 'Take a shower', () => { this.fx('pour', bx, HOMEZ + bz); if (this._wash === S.day) return this.say('Clean as a whistle already.'); this._wash = S.day; this.say('Fresh and awake!'); }, { r: 1.8 }); put('at-light', -.9, HOMEZ + d, 1.15, on.dim ? 'Turn the lights up' : 'Turn the lights down', flip('dim', -.9, HOMEZ + d), { r: 1.6 });
  if (h === 0) put('at-guitar', GUITAR.x, HOMEZ + GUITAR.z, 1.5, 'Play the guitar', tune(GUITAR.x, HOMEZ + GUITAR.z)); return L;
};
if (typeof module !== 'undefined') module.exports = G;
})();
