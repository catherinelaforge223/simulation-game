/* Needle Drop: a record store next door to the thrift store. Records, a record player and band posters for your home.
   The rules only, so it also runs in Node. What it looks like, the screens and the music are in recordlooks.js. All the bands are made up. */
(function (root) {
'use strict';
const G = root.G, { SOLID, HOMEZ, inside } = G, P = G.Sim.prototype, own = (T, k) => Object.prototype.hasOwnProperty.call(T, k), usd = n => '$' + n;
const RECORDS = { x0: 94.5, x1: 109.5, z0: -28, z1: -12, h: 3.5, door: { x: 102, z: -12 } };
const RBINS = [{ x: 98, z: -19 }, { x: 98, z: -23 }], RDECK = { x: 108.35, z: -21 }, RTILL = { x: 106.8, z: -15.4 };
{ const s = SOLID.find(s => s.kind === 'house' && s.x0 === RECORDS.x0 && s.z0 === RECORDS.z0); s.open = 1; s.up = 'never'; s.sign = 'Needle Drop';
  const { x0, x1, z0, z1, h, door: D } = RECORDS, w = .3, put = (a, b, c, d, y = h) => SOLID.push({ kind: 'place', x0: a, z0: b, x1: c, z1: d, h: y }); put(x0, z0, x0 + w, z1); put(x1 - w, z0, x1, z1); put(x0, z0, x1, z0 + w); put(x0, z1 - w, D.x - .86, z1); put(D.x + .86, z1 - w, x1, z1);
  for (const q of RBINS) put(q.x - 1.7, q.z - .55, q.x + 1.7, q.z + .55, 1.1); put(RDECK.x - .4, RDECK.z - 1.6, x1 - w, RDECK.z + 1.6, 1.1); put(RTILL.x - .9, RTILL.z - .3, RTILL.x + .9, RTILL.z + .3, 1.1);
  for (const q of SOLID.filter(q => q.kind === 'prop' && q.x1 > x0 && q.x0 < x1 && q.z1 > z1 && q.z0 < -9)) Object.assign(q, { kind: 'gone', k: '', x0: 9e3, x1: 9e3, z0: 9e3, z1: 9e3 }); }
G.WAYS.push({ id: 'records', x: RECORDS.door.x, z: RECORDS.z1 - .15, ax: 'z', r: 2, w: 1 });

/* notes are steps above the lowest note; -1 is a rest. beat is in seconds */
const ALBUM = {
  moths: { name: 'Porch Light', band: 'The Paper Moths', style: 'Soft folk', price: 18, cols: ['#2f4a5c', '#f2d58a'], wave: 'triangle', base: 220, beat: .42, tune: [0, 4, 7, 4, 9, 7, 4, -1, 2, 5, 9, 5, 7, 4, 2, -1] },
  comets: { name: 'Late Orbit', band: 'Velvet Comets', style: 'Dream pop', price: 22, cols: ['#3a2456', '#f08ab0'], wave: 'sine', base: 261.6, beat: .34, tune: [12, 7, 11, 7, 9, 4, 7, -1, 12, 7, 14, 11, 9, 7, 4, -1] },
  foxes: { name: 'Night Bus', band: 'Static Foxes', style: 'Garage rock', price: 20, cols: ['#8a2a22', '#f4ead2'], wave: 'square', base: 146.8, beat: .22, tune: [0, 0, 12, 0, 3, 0, 5, 3, 0, 0, 12, 0, 7, 5, 3, -1] },
  harbor: { name: 'Blue Room', band: 'Harbor Trio', style: 'Slow jazz', price: 24, cols: ['#153a3f', '#8fc0b4'], wave: 'sine', base: 196, beat: .48, tune: [0, 3, 7, 10, 9, 5, 3, -1, 5, 8, 12, 10, 7, 6, 5, -1] },
  neon: { name: 'Arcade Summer', band: 'Neon Orchard', style: 'Synth', price: 21, cols: ['#12224a', '#6ee7d8'], wave: 'sawtooth', base: 220, beat: .19, tune: [0, 7, 12, 7, 3, 10, 15, 10, 5, 12, 17, 12, 7, 14, 19, -1] },
  june: { name: 'Sunday Drive', band: 'June and the Ramblers', style: 'Country', price: 17, cols: ['#8a5a2a', '#f7e3b0'], wave: 'triangle', base: 196, beat: .26, tune: [0, 7, 4, 7, 5, 9, 7, -1, 2, 7, 5, 7, 4, 2, 0, -1] },
  satin: { name: 'Slow Burn', band: 'Satin Avenue', style: 'Soul', price: 23, cols: ['#5a1f3a', '#e0a83a'], wave: 'triangle', base: 174.6, beat: .36, tune: [7, -1, 10, 12, -1, 10, 7, 5, 3, -1, 5, 7, -1, 3, 0, -1] },
  glass: { name: 'Snow Globe', band: 'Glasshouse Choir', style: 'Quiet and bright', price: 19, cols: ['#d8e6ef', '#31506b'], wave: 'sine', base: 329.6, beat: .55, tune: [0, 7, 12, 11, 7, -1, 4, 9, 12, 9, 7, -1] } };
const POSTER = Object.fromEntries(['moths', 'comets', 'foxes', 'harbor', 'neon', 'satin'].map((k, i) => [k, { band: ALBUM[k].band, cols: ALBUM[k].cols, price: 30 + i % 3 * 5, art: ['moon', 'comet', 'bolt', 'waves', 'sun', 'rings'][i] }]));
for (const T of [ALBUM, POSTER]) for (const k in T) T[k].id = k;
G.TESTCASH = Math.ceil((G.TESTCASH + 2 * [...Object.values(ALBUM), ...Object.values(POSTER)].reduce((a, o) => a + o.price, 0)) / 1e4) * 1e4;
G.FURN.record.home = 0; // you can buy it at Needle Drop whatever home you have

Object.defineProperty(P, 'records', { get() { return this.s.records || (this.s.records = []); } });
Object.defineProperty(P, 'posters', { get() { return this.s.posters || (this.s.posters = []); } });
const pay = (S, L, T, k, what) => { if (!own(T, k)) return 'There is no such thing'; if (L.includes(k)) return 'You have that one already'; const s = S.s, n = T[k].price; if (s.cash < n) return 'You need $' + Math.ceil(n - s.cash) + ' more'; s.cash -= n; s.log.other += n; L.push(k); S.fx('cash', S.p.x, S.p.z, { n: -n }); S.say(what); S.ev.push({ k: 'records' }); S.save(); return null; };
P.buyRecord = function (k) { return pay(this, this.records, ALBUM, k, own(ALBUM, k) ? ALBUM[k].name + ' is yours.' + (this.s.furn.includes('record') ? '' : ' You need a record player to hear it.') : ''); };
P.buyPoster = function (k) { return pay(this, this.posters, POSTER, k, own(POSTER, k) ? 'The ' + POSTER[k].band.replace(/^The /, '') + ' poster is up on your wall at home.' : ''); };
P.playRecord = function (k) { if (!this.s.furn.includes('record')) return 'You need a record player first'; if (k && !this.records.includes(k)) return 'You do not have that record'; this.s.playing = k || ''; this.save(); return null; };
const comfort = Object.getOwnPropertyDescriptor(P, 'comfort').get; Object.defineProperty(P, 'comfort', { get() { return comfort.call(this) + this.posters.length; } });
const sleep = P.sleep; P.sleep = function (...a) { this.s.playing = ''; return sleep.apply(this, a); };
const load = G.load; G.load = t => { const n = load(t); if (!n) return n; n.records = []; n.posters = []; n.playing = ''; let o; try { o = JSON.parse(t); } catch (e) { return n; } const list = (v, T) => Array.isArray(v) ? [...new Set(v)].filter(k => typeof k === 'string' && own(T, k)) : []; n.records = list(o.records, ALBUM); n.posters = list(o.posters, POSTER); if (n.furn.includes('record') && n.records.includes(o.playing)) n.playing = o.playing; return n; };

const where = Object.getOwnPropertyDescriptor(P, 'where').get; Object.defineProperty(P, 'where', { get() { const w = where.call(this); return w === 'town' && inside(RECORDS, this.p) ? 'records' : w; } });
const things = P.things; P.things = function () {
  const p = this.p, L = things.call(this); if (p.in || p.sit) return L; const w = this.where, put = (id, x, z, y, text, menu, o) => L.push({ id, x, z, y, text, act: () => this.ev.push({ k: 'open', menu }), ...o });
  if (w === 'records') { RBINS.forEach((q, i) => put('bin-' + i, q.x, q.z, 1.1, 'Flip through the records', 'records', { r: 2.6 })); put('posterwall', 102, RECORDS.z0 + .5, 1.6, 'Look at the band posters', 'posters', { r: 3 }); put('deck', RDECK.x - .2, RDECK.z, 1.2, this.s.furn.includes('record') ? 'Look at the record players' : 'Buy a record player, ' + usd(G.FURN.record.cost), 'deck', { r: 2.4 }); put('rtill', RTILL.x, RTILL.z, 1.2, 'Ask at the counter', 'records', { r: 2.4 }); }
  if (w === 'home' && this.s.furn.includes('record') && !this.inLift() && this.p.z < G.HOMEZ + G.HOMES[this.s.home].d / 2) { const f = this.homeFurn().find(f => f.k === 'record'); if (f) put('spin', f.x, f.z, .9, this.s.playing ? 'Change the record' : 'Put a record on', 'spin', { r: 2.2 }); }
  return L;
};
Object.assign(G, { RECORDS, RBINS, RDECK, RTILL, ALBUM, POSTER });
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
