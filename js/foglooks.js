/* Morning fog, on some days: over the river, over Pine Lake and in the valleys of the mountains. It is there when you get up, and the sun has it gone before noon. Looks only, and only on the highest detail level.
   Cold air runs down and stays in the low places: TOP is a small map of how high the fog reaches there (G.landY, smoothed). The fog is worked out at half size (fog below) and laid over the picture in post.js. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, P = G.World.prototype, { landY, PEAKS, RIVERSIDE, clamp } = G, A = { x: -150, z: -600, w: 492, d: 492, step: 6 }, sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const FS = `precision highp sampler3D;uniform sampler2D tD,tH;uniform sampler3D tN;uniform vec4 pr,box,room;uniform vec2 nf,full,some;uniform mat4 cw;uniform float time;varying vec2 u;
float lin(vec2 q){float d=texture2D(tD,q).x*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}
vec2 hit(vec3 o,vec3 v,vec3 a,vec3 b){vec3 s=(a-o)/v,t=(b-o)/v,m=min(s,t),M=max(s,t);return vec2(max(m.x,max(m.y,m.z)),min(M.x,min(M.y,M.z)));}
float puffs(vec3 p){vec3 q=p*vec3(.021,.05,.021)+vec3(time*.004,0.,time*.0022);return textureLod(tN,q,0.).r*.62+textureLod(tN,q*2.7+.4,0.).r*.38;}
float hills(vec3 p){vec2 e=(p.xz-box.xy)/box.zw;float n=puffs(p),top=textureLod(tH,e,0.).r*64.+(n-.5)*9.;return clamp((top-p.y)/4.5,0.,1.)*smoothstep(.18,.55,n);}
float bend(float z){float t=clamp((z-135.)/165.,0.,1.);return 256.+10.*sin(z*.035+.6)+70.*t*t*(3.-2.*t);}
float water(vec3 p){float n=puffs(p*1.5+40.),d=abs(p.x-bend(p.z));return clamp((1.1+n*4.6-p.y)/2.2,0.,1.)*smoothstep(27.,9.,d)*smoothstep(.2,.6,n)*smoothstep(-108.,-90.,p.z);}
void main(){vec2 q=(floor(u*full)+.5)/full;float z=lin(q);vec3 p=vec3((q*2.-1.)*pr.xy*z,-z),w=(cw*vec4(p,0.)).xyz,o=cw[3].xyz;float d=length(w),T=0.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 v=w/d+1e-5;
float in0=0.;if(room.x<8e6){vec2 r=hit(o,v,vec3(room.x,-9.,room.y),vec3(room.z,o.y+3.,room.w));if(r.x<r.y&&r.x<.01)in0=r.y;}
for(int k=0;k<2;k++){float much=k==0?some.x:some.y;if(much<=.001)continue;vec2 h=k==0?hit(o,v,vec3(box.x,-2.,box.y),vec3(box.x+box.z,62.,box.y+box.w)):hit(o,v,vec3(226.,-3.,-108.),vec3(350.,5.5,290.));float a=max(h.x,in0),b=min(min(h.y,d),a+460.);if(a>=b)continue;
float s=0.,was=0.;for(int i=0;i<26;i++){float f=(float(i)+j)/26.,n=(float(i)+1.)/26.,t=a+(b-a)*f*sqrt(f),to=(b-a)*n*sqrt(n);vec3 x=o+v*t;s+=(k==0?hills(x):water(x))*(to-was)*smoothstep(1.,16.,t-in0);was=to;}T+=s*much*(k==0?.05:.075);}
gl_FragColor=vec4(1.-exp(-T),z,0.,1.);}`;
/* how high the fog reaches, over the mountains */
const topMap = () => {
  const n = A.w / A.step, H = new Float32Array(n * n), at = (F, i, j) => F[clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)], L = PEAKS.LAKE; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) H[j * n + i] = landY(A.x + (i + .5) * A.step, A.z + (j + .5) * A.step);
  let B = H; for (let k = 0; k < 2; k++) for (const [a, b] of [[1, 0], [0, 1]]) { const C = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let s = 0; for (let r = -5; r <= 5; r++) s += at(B, i + r * a, j + r * b); C[j * n + i] = s / 11; } B = C; }
  const D = new Uint8Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = A.x + (i + .5) * A.step, z = A.z + (j + .5) * A.step, g = H[j * n + i], lake = 1 - sm(.95, 1.35, Math.hypot((x - L.x) / L.rx, (z - L.z) / L.rz)), edge = sm(-112, -165, z) * sm(-150, -110, x) * (1 - sm(290, 338, x)) * Math.min(1, ...G.TRIP.TRIPS.map(T => sm(26, 58, Math.hypot(x - T.mid.x, z - T.mid.z)))); /* none in the tunnel */ let t = Math.min(B[j * n + i] + 3, g + 10); t = Math.max(t, lake * (PEAKS.LEVEL + 4.2)); if (lake > 0) t = Math.min(t, PEAKS.LEVEL + 4.2 + (1 - lake) * 40); D[j * n + i] = clamp(Math.round((g - 4 + (t - g + 4) * edge) * 4), 0, 255); }
  const t = new T3.DataTexture(D, n, n, T3.RedFormat, T3.UnsignedByteType); t.minFilter = t.magFilter = T3.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
};
const fogM = W => W.fogMat || (W.fogMat = new T3.ShaderMaterial({ vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FS, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { tD: { value: null }, tH: { value: topMap() }, tN: W.skyU.tN, pr: { value: new T3.Vector4() }, box: { value: new T3.Vector4(A.x, A.z, A.w, A.d) }, room: { value: new T3.Vector4() }, nf: { value: new T3.Vector2() }, full: { value: new T3.Vector2() }, some: { value: new T3.Vector2() }, cw: { value: new T3.Matrix4() }, time: W.skyU.time } }));
/* which mornings: about every second one, more in autumn. k = 0 the mountains, 1 the river */
const luck = (d, k) => { const x = Math.sin(d * 78.233 + k * 37.7 + 2.3) * 43758.5453; return x - Math.floor(x); };
G.fogAt = (day, min, k) => { const autumn = ((day - 1) / 7 | 0) % 4 === 2; return luck(day, k) < (autumn ? .75 : .5) ? sm(200, 300, min) * (1 - sm(k ? 530 : 560, k ? 620 : 670, min)) * (.75 + .25 * luck(day, k + 5)) : 0; };
const warm = P.warm; P.warm = function (...a) { const x = warm.apply(this, a); if (!this.lv && this.skyU.tN) { const o = new T3.Mesh(new T3.PlaneGeometry(2, 2), fogM(this)), s = new T3.Scene(), t = new T3.WebGLRenderTarget(4, 4, { type: T3.HalfFloatType }); o.frustumCulled = false; s.add(o); this.r.setRenderTarget(t); this.r.render(s, this.cam); this.r.setRenderTarget(null); t.dispose(); } return x; }; // made ready while the game loads
const light = P.light; P.light = function (min, home) { light.call(this, min, home); this.fogNow = home ? null : [0, 1].map(k => this.fogSet !== undefined ? this.fogSet : G.fogAt(Math.floor(this.dayNo || 1), min, k)); };
P.fogPass = function (C, q, pass, blur) { // gives back how much fog lies before every point, or nothing
  const F = this.fogNow; if (!F || this.lv || this.zoomed || !this.skyU.tN || !(F[0] + F[1] > .002)) return null; const c = C.position, near = [c.z < 60 && c.x > -500 && c.x < 700, c.x > 40 && c.x < 620 && c.z > -330 && c.z < 480]; if (!(near[0] && F[0] || near[1] && F[1])) return null;
  const U = fogM(this).uniforms, w = q.w >> 1, h = q.h >> 1; if (!this.fogT || this.fogT[0].width !== w || this.fogT[0].height !== h) { if (this.fogT) this.fogT.forEach(t => t.dispose()); this.fogT = [0, 1].map(() => new T3.WebGLRenderTarget(w, h, { type: T3.HalfFloatType, depthBuffer: false })); }
  const t = Math.tan(C.fov * Math.PI / 360); U.tD.value = q.main.depthTexture; U.pr.value.set(t * C.aspect, t, 0, 0); U.nf.value.set(C.near, C.far); U.full.value.set(q.w, q.h); U.cw.value.copy(C.matrixWorld); U.some.value.set(near[0] ? F[0] : 0, near[1] ? F[1] : 0); U.room.value.set(9e6, 9e6, 9e6, 9e6); for (const r of G.INDOORS) if (c.x > r.x && c.x < r.z && c.z > r.y && c.z < r.w) U.room.value.copy(r);
  pass(this.fogMat, this.fogT[0]); const b = blur.uniforms; b.tA.value = this.fogT[0].texture; b.px.value.set(1 / w, 1 / h); pass(blur, this.fogT[1]); return this.fogT[1].texture;
};
})();
