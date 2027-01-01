/* What the seasons look like: falling leaves and snow, pumpkins on the doorsteps, and lights along the roofs in winter. The colours of the grass, the leaves
   and the snow that lies are in the material itself (YEAR in world.js). Which season it is comes from days.js. For the eye only. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, { Batch, SURF, sign } = G.kit, K = G.KIND, { SOLID, HR, DINER, SHOP, FLAT, PAWS, STORE, SALON, BAKERY, FARM, HOMESTEADS } = G, P = G.World.prototype, sin = Math.sin, cos = Math.cos, PI = Math.PI, h1 = (a, b = 0) => { const v = Math.abs(sin(a * 12.9898 + b * 78.233)) * 43758.5453; return v - Math.floor(v); };
[{ x0: G.WESTS[2], x1: DINER.x1, z0: DINER.z0, z1: DINER.z1 }, SHOP, FLAT, PAWS, STORE, SALON, BAKERY, FARM, G.CARE, G.BLOOM, G.CLAY, G.BOOKS, G.THRIFT, G.RECORDS, G.MART, G.ALLEY].forEach((b, i) => G.INDOORS[i].set(b.x0, b.z0, b.x1, b.z1));

/* ---------- what falls: always round you, never inside a building ---------- */
const BOX = 34, HIGH = 16;
function falls(n, leaf) {
  const g = new T3.BufferGeometry(), p = [], c = [], q = new T3.Color(); for (let k = 0; k < n; k++) { p.push(h1(k, 1) * BOX, h1(k, 2) * HIGH, h1(k, 3) * BOX); q.set(leaf ? ['#c8441e', '#e0862a', '#e2b53a', '#9a4a22'][k % 4] : '#f6faff'); c.push(q.r, q.g, q.b); } g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(c, 3));
  const m = new T3.ShaderMaterial({ transparent: true, depthWrite: false, vertexColors: true, uniforms: { t: { value: 0 }, h: { value: 500 }, dim: { value: 1 }, uS: { value: 0 }, uI: { value: G.INDOORS } }, vertexShader: `uniform float t,h;uniform vec4 uI[18];varying vec3 vC;varying float vA,vR;void main(){vC=color;float k=fract(position.x*7.31+position.z*3.17);vec3 p=position;p.y-=t*(${leaf ? '.75+k*.5' : '1.1+k*.8'});p.x+=sin(t*(.6+k)+k*30.)*${leaf ? '1.1' : '.5'}+t*.35;p.z+=cos(t*(.5+k)+k*17.)*${leaf ? '.9' : '.4'};
vec3 b=vec3(${BOX}.,${HIGH}.,${BOX}.),o=cameraPosition-b*.5;o.y=0.;p=mod(p-o,b)+o;float a=1.;for(int i=0;i<18;i++){vec4 q=uI[i];if(p.x>q.x-.2&&p.z>q.y-.2&&p.x<q.z+.2&&p.z<q.w+.2&&p.y<4.6)a=0.;}vec4 e=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;float d=length(p.xz-cameraPosition.xz);vA=a*smoothstep(${BOX}.*.5,${BOX}.*.34,d)*smoothstep(.4,1.2,-e.z);vR=t*(1.+k*2.)+k*40.;gl_PointSize=h*${leaf ? '.13' : '.045'}*(.7+k*.6)/max(.5,-e.z);if(a<.5)gl_Position=vec4(2.,2.,2.,1.);}`, fragmentShader: `uniform float dim;varying vec3 vC;varying float vA,vR;void main(){vec2 u=gl_PointCoord*2.-1.;${leaf ? 'float c=cos(vR),s=sin(vR);u=mat2(c,-s,s,c)*u;u.y*=1.6+sin(vR*1.7);float d=abs(u.x)+u.y*u.y*1.2;if(d>.8)discard;gl_FragColor=vec4(vC*dim,vA);' : 'float d=dot(u,u);if(d>1.)discard;gl_FragColor=vec4(vC*dim,vA*(1.-d)*.95);'}}` });
  const o = new T3.Points(g, m); o.frustumCulled = false; o.visible = false; o.renderOrder = 3; return o;
}

/* ---------- winter: lights along the roofs, and a tree in the park ---------- */
const OCT = new T3.OctahedronGeometry(1), WARM = ['#ffd27a', '#ff5a4a', '#ffd27a', '#57c26a', '#ffd27a', '#5aa2ff'];
const front = s => { if (s.f !== undefined) return s.f; const n = v => Math.min(...HR.map(q => Math.abs(q - v))); return n(s.z0) < n(s.z1) ? 2 : 0; };
function lights(b, x0, y, z0, x1, z1, warm) { G.EAVES.push([x0, y, z0, x1, z1]); /* icicles hang here too: glowlooks.js */ const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / .42)); for (let i = 0; i <= n; i++) { const u = i / n, s = Math.abs(sin(u * L * .75)) * .2; b.kind(K.neon).put(OCT, x0 + (x1 - x0) * u, y - s, z0 + (z1 - z0) * u, .055, .075, .055, warm ? '#ffd27a' : WARM[i % 6]); } }
G.EAVES = [];
function winter(b, g) {
  G.EAVES.length = 0;
  let i = 0; for (const s of SOLID) if (s.lost) i++; else if (s.kind === 'house' && Math.abs(s.x0) < 130 && Math.abs(s.z0) < 86) { const f = front(s), m = G.mainOf && G.mainOf(s), y = m ? 4.34 : s.shop ? 4.05 : Math.min(s.h - .15, 6.2), e = m ? .62 : .34, w = i++ % 3 > 0; if (f % 2) { const x = f === 1 ? s.x1 + e : s.x0 - e; lights(b, x, y, s.z0 + .3, x, s.z1 - .3, w); } else { const z = f ? s.z0 - e : s.z1 + e; lights(b, s.x0 + .3, y, z, s.x1 - .3, z, w); } }
  lights(b, DINER.x0 + .2, 3.72, DINER.z1 + .62, DINER.x1 - .2, DINER.z1 + .62); lights(b, BAKERY.x0 - .4, 3.95, BAKERY.z0 - .72, BAKERY.x1 + .4, BAKERY.z0 - .72, 1); lights(b, FARM.x0 - .4, 2.88, FARM.z1 + 1.92, FARM.x1 + .4, FARM.z1 + 1.92); for (const [a, e] of [[SALON.x0, SALON.door.x - 1.9], [SALON.door.x + 1.9, SALON.x1]]) lights(b, a, 8.04, SALON.z0 - .28, e, SALON.z0 - .28, 1); for (const e of [-1, 1]) lights(b, G.CARE.door.x + e * 1.4, 2.74, G.CARE.z0 - 1.27, G.CARE.door.x + e * 5, G.CARE.z0 - 1.27, 1); for (const [a, e] of [[PAWS.x0, -83.3], [-76.7, PAWS.x1]]) lights(b, a, 3.3, PAWS.z0 - 1.55, e, PAWS.z0 - 1.55, 1); lights(b, G.BLOOM.x0, G.BLOOM.h + .1, G.BLOOM.z1 + .36, G.BLOOM.x1, G.BLOOM.z1 + .36, 1); lights(b, G.CLAY.x0, 2.74, G.CLAY.z1 + 1.29, G.CLAY.x1, G.CLAY.z1 + 1.29, 1); for (const [a, e] of [[STORE.x0, STORE.door.x - 2.7], [STORE.door.x + 2.7, STORE.x1]]) lights(b, a, 8.12, STORE.z1 + .3, e, STORE.z1 + .3); lights(b, STORE.door.x - 2.5, 9.84, STORE.z1 + .58, STORE.door.x + 2.5, STORE.z1 + .58, 1); lights(b, SHOP.x0, 5.1, SHOP.z1 + .4, SHOP.x1, SHOP.z1 + .4, 1); lights(b, G.MART.x0 + 1.8, 3.2, G.MART.z1 + 1.38, G.MART.x1 - .3, G.MART.z1 + 1.38);
  const X = 8, Z = 19, CONE = new T3.ConeGeometry(1, 1, 18); b.kind(K.bark).cyl(X, .5, Z, .22, 1, '#5b4030'); b.kind(K.leaf); for (let k = 0; k < 6; k++) b.put(CONE, X, 1.6 + k * .92, Z, 2.3 - k * .36, 1.75, 2.3 - k * .36, k % 2 ? '#2f6b4a' : '#36754f', k); for (let k = 0; k < 90; k++) { const u = k / 90, r = (1 - u) * 2.2 + .12, a = u * 40; b.kind(K.neon).put(OCT, X + cos(a) * r, 1.1 + u * 5.7, Z + sin(a) * r, .07, .09, .07, WARM[k % 6]); } for (let k = 0; k < 26; k++) { const u = k / 26, r = (1 - u) * 2.1 + .1, a = u * 23 + 1; b.kind(K.metal).ball(X + cos(a) * r, 1.0 + u * 5.4, Z + sin(a) * r, .12, ['#c8372f', '#e0a83a', '#e9e4da'][k % 3]); }
  b.kind(K.neon); for (let k = 0; k < 5; k++) b.box(X, 7.25, Z, .1, .75, .1, '#ffe08a', 0, 0, k * PI / 5 * 2); for (let k = 0; k < 6; k++) { const a = k * 1.05, r = 1.5; b.kind(K.cloth).box(X + cos(a) * r, .22, Z + sin(a) * r, .5, .42, .42, ['#c8372f', '#2f6f73', '#e0a83a', '#7a4fa0'][k % 4], a); b.box(X + cos(a) * r, .22, Z + sin(a) * r, .1, .43, .43, '#fff6e0', a); }
  // a snowman, between the benches
  { const x = 12.4, z = 17.6; b.kind(K.cloth).ball(x, .42, z, .5, '#f2f6fa'); b.ball(x, 1.05, z, .36, '#f2f6fa'); b.ball(x, 1.52, z, .25, '#f2f6fa'); b.kind(0); for (const e of [-1, 1]) b.ball(x + e * .08, 1.58, z - .225, .028, '#1c1c1c'); for (let k = 0; k < 3; k++) b.ball(x, .95 + k * .14, z - .35 + k * .02, .03, '#1c1c1c'); b.put(CONE, x, 1.5, z - .36, .035, .26, .035, '#e8792a', 0, -PI / 2); b.kind(K.cloth).cyl(x, 1.32, z, .26, .1, '#c8372f'); b.box(x + .14, 1.12, z - .3, .1, .36, .05, '#c8372f'); b.kind(0).cyl(x, 1.76, z, .27, .03, '#26282a'); b.cyl(x, 1.9, z, .17, .28, '#26282a'); b.kind(K.bark); for (const e of [-1, 1]) b.box(x + e * .55, 1.2, z, .5, .035, .035, '#5b4030', 0, 0, e * .5); }
  void g;
}
/* autumn: pumpkins by the doors */
const pumpkin = (b, x, y, z, r, k) => { b.kind(0); for (let i = 0; i < 6; i++) { const a = i * 1.047; b.ball(x + cos(a) * r * .38, y + r * .72, z + sin(a) * r * .38, r * .68, ['#df7a22', '#ee9036', '#d96b1a'][(i + k) % 3], r * .72); } b.kind(K.bark).box(x, y + r * 1.5, z, r * .16, r * .5, r * .16, '#5a7a34', k, .2); };
function autumn(b) { let k = 0; const at = [[-82.1, -9.35], [-77.9, -9.35], [-77.4, -9.3], ...HOMESTEADS.map(h => [h.x + 1.25, h.z - .2]), [140.9, 13.4], [150.2, 13.5], [139, -15.2], [146.2, -15.1], [-82.6, 14.2], [-59.8, 11.4], [77, 46.8], [83, 46.8], [142.75, 38.6]]; for (const [x, z] of at) { pumpkin(b, x, 0, z, .24 + h1(k) * .08, k); pumpkin(b, x + .5, 0, z + .08, .16 + h1(k, 2) * .05, k + 1); k++; } }

const town = P.town; P.town = function () {
  town.call(this); const Y = this.year = { on: -2, w: new T3.Group(), a: new T3.Group(), snow: falls(1500), leaf: falls(170, 1) }; let b = new Batch(); winter(b, Y.w); Y.w.add(...b.split(52, 150)); b = new Batch(); autumn(b); Y.a.add(...b.split(52, 150)); for (const m of Y.w.children) m.castShadow = false; Y.w.visible = Y.a.visible = false; this.out.add(Y.w, Y.a, Y.snow, Y.leaf); void sign;
};
const frame = P.frame; P.frame = function (S, dt, ...r) {
  const home = S.where === 'home', n = S.season, Y = this.year; SURF.u.season.value = home ? -1 : n; if (Y.on !== n) { Y.on = n; Y.w.visible = n === 3; Y.a.visible = n === 2; }
  for (const [o, on] of [[Y.snow, n === 3], [Y.leaf, n === 2]]) { o.visible = on && this.lv < 3 && !home; if (o.visible) { const u = o.material.uniforms; u.t.value = S.t; u.h.value = this.r.domElement.height; u.dim.value = 1 - (this.night || 0) * .62; } }
  frame.call(this, S, dt, ...r);
};
const live = P.live; P.live = function (S, dt) { live.call(this, S, dt); if (S.season === 3) { if (this.alive) this.alive.wings.visible = false; } };
Object.assign(G, { pumpkinOn: pumpkin });
})();
