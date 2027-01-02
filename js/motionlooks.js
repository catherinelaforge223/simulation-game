/* Motion blur, only on cars that drive fast past you and on wheels that spin: the road, the houses and your own car stay sharp. On the highest detail level, and it can be turned off in the options (W.blur).
   It works on the finished picture: for every point near a fast car it looks which way that car moved across the picture, and mixes the colors along that way. Wheels are mixed round their own axle. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, P = G.World.prototype, N = 6, CARS = [], OPEN = 1 / 34, TURN = 1 / 26; // OPEN = how long the "camera" looks, in seconds
const FS = `uniform sampler2D tC,tD;uniform vec4 pr;uniform vec2 nf,full;uniform int n;uniform mat4 loc[${N}],clip[${N}];uniform vec3 lo[${N}],hi[${N}],go[${N}];uniform vec4 rect[${N}],axle[${N}];uniform float arc[${N}];varying vec2 u;
vec3 pos(vec2 q){q=(floor(q*full)+.5)/full;float d=texture2D(tD,q).x*2.-1.,z=2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));return vec3((q*2.-1.)*pr.xy*z,-z);}
bool in1(vec3 p,vec3 a,vec3 b){return all(greaterThan(p,a))&&all(lessThan(p,b));}
void main(){vec4 me=texture2D(tC,u);gl_FragColor=me;vec3 p=pos(u);float jit=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
for(int i=0;i<${N};i++){if(i>=n)break;vec4 b=rect[i];if(u.x<b.x||u.y<b.y||u.x>b.z||u.y>b.w)continue;mat4 L=loc[i],C=clip[i];vec3 a0=lo[i],a1=hi[i],v=go[i],l=(L*vec4(p,1.)).xyz,q=l;bool mine=in1(l,a0,a1),turn=false;vec2 hub=vec2(0.);float w=arc[i],len=length(v);
if(mine&&w>.05&&abs(l.x)>axle[i].w){hub=vec2(axle[i].z,l.z>0.?axle[i].x:axle[i].y);turn=distance(l.yz,hub)<axle[i].z*1.03;}
if(!turn&&len<.02)continue;
if(!mine){vec3 o=(L*vec4(0.,0.,0.,1.)).xyz,d=l-o,e=abs(v)*.5,t0=(a0-e-o)/d,t1=(a1+e-o)/d,m=min(t0,t1),M=max(t0,t1);float s=max(m.x,max(m.y,m.z)),f=min(M.x,min(M.y,M.z));if(s>f||s>1.||f<0.)continue;q=o+d*max(s,0.);}
vec4 sum=vec4(0.);for(int k=0;k<16;k++){float s=(float(k)+jit)/16.-.5;vec3 r=q;if(turn){float g=s*w,c=cos(g),e=sin(g);vec2 h=q.yz-hub;r.yz=hub+vec2(h.x*c-h.y*e,h.x*e+h.y*c);}vec4 c=C*vec4(r+v*(turn?.6*(fract(float(k)*.4375+jit)-.5):s),1.);vec2 x=c.xy/c.w*.5+.5;if(x.x<0.||x.y<0.||x.x>1.||x.y>1.){sum+=me;continue;}
vec3 y=pos(x);bool car=in1((L*vec4(y,1.)).xyz,a0,a1);sum+=car?texture2D(tC,x):mine&&!turn&&y.z<p.z+.3?texture2D(tC,x):me;}
gl_FragColor=sum/16.;if(mine)break;me=gl_FragColor;}}`;
const box = new T3.Box3(), V3 = T3.Vector3, v = new V3(), M = new T3.Matrix4();
const known = g => { // how big it is and where its wheels are, measured once
  if (!g || !g.wheels || g.size) return g; const p = g.position.clone(), r = g.rotation.clone(), b = g.beams; if (b) g.remove(b); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.updateMatrixWorld(true); box.setFromObject(g); if (b) g.add(b); g.position.copy(p); g.rotation.copy(r); g.updateMatrixWorld(true);
  const W = g.wheels.map(w => w.position); g.size = { lo: box.min.clone().setY(.03), hi: box.max.clone().setY(box.max.y + .3), /* with the sign on a taxi */ axle: new T3.Vector4(Math.max(...W.map(w => w.z)), Math.min(...W.map(w => w.z)), W[0].y, Math.abs(W[0].x) - .2) }; g.was = null; g.vel = new V3(); CARS.push(g); return g;
};
for (const [o, k] of [[G, 'roadCar'], [G, 'myCar'], [G.DEALER, 'make']]) { const was = o && o[k]; if (was) o[k] = function (...a) { return known(was.apply(this, a)); }; }
const frame = P.frame; P.frame = function (S, dt, ...a) { this.step1 = dt; this.riding = !!(S.p && S.p.in); return frame.call(this, S, dt, ...a); };
function speeds(W) { // how fast every car went since the last picture
  const dt = W.step1; if (!(dt > 0)) return; W.step1 = 0; for (let i = CARS.length - 1; i >= 0; i--) { const g = CARS[i]; if (!g.parent) { g.was = null; if (g !== W.car && (g.out1 = (g.out1 || 0) + 1) > 900) CARS.splice(i, 1); continue; } if (!g.was) { g.was = g.position.clone(); g.vel.set(0, 0, 0); continue; } v.copy(g.position).sub(g.was).divideScalar(dt); g.was.copy(g.position); if (v.length() > 60) v.set(0, 0, 0); g.vel.lerp(v, Math.min(1, dt * 14)); }
}
const blurM = W => { if (W.motionM) return W.motionM; const m = W.motionM = new T3.ShaderMaterial({ vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FS, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { tC: { value: null }, tD: { value: null }, pr: { value: new T3.Vector4() }, nf: { value: new T3.Vector2() }, full: { value: new T3.Vector2() }, n: { value: 0 }, loc: { value: [] }, clip: { value: [] }, lo: { value: [] }, hi: { value: [] }, go: { value: [] }, rect: { value: [] }, axle: { value: [] }, arc: { value: [] } } }), U = m.uniforms;
  for (let i = 0; i < N; i++) { U.loc.value.push(new T3.Matrix4()); U.clip.value.push(new T3.Matrix4()); for (const k of ['lo', 'hi', 'go']) U[k].value.push(new V3()); U.rect.value.push(new T3.Vector4()); U.axle.value.push(new T3.Vector4()); U.arc.value.push(0); } return m; };
const warm = P.warm; P.warm = function (...a) { const x = warm.apply(this, a); if (!this.lv) { const o = new T3.Mesh(new T3.PlaneGeometry(2, 2), blurM(this)), s = new T3.Scene(), t = new T3.WebGLRenderTarget(4, 4, { type: T3.HalfFloatType }); o.frustumCulled = false; s.add(o); this.r.setRenderTarget(t); this.r.render(s, this.cam); this.r.setRenderTarget(null); t.dispose(); } return x; }; // made ready while the game loads
P.motion = function (C, q, pass) { // gives back the picture with the blur, or nothing when no fast car is in sight
  speeds(this); if (this.blur === false || this.lv) return null; const mine = this.riding ? this.car : null, L = []; for (const g of CARS) { if (!g.parent || !g.visible || g.vel.length() < 2.5) continue; const d = g.position.distanceTo(C.position); if (d < 48) L.push([d, g]); } if (!L.length) return null; L.sort((a, b) => a[0] - b[0]);
  const m = blurM(this), U = m.uniforms;
  let n = 0; for (const [, g] of L) { if (n === N) break; const s = g.size, go = U.go.value[n], k = Math.min(1, (g.vel.length() - 2.5) / 3); go.copy(g.vel); if (mine) go.sub(mine.vel); const len = Math.min(1.6, go.length() * OPEN * k); M.copy(g.matrixWorld).invert(); go.transformDirection(M).multiplyScalar(len); // how far it moves past you, in its own directions
    U.loc.value[n].multiplyMatrices(M, C.matrixWorld); const c = U.clip.value[n].multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse).multiply(g.matrixWorld);
    let x0 = 9, y0 = 9, x1 = -9, y1 = -9, near = false; const e = c.elements; for (let i = 0; i < 8; i++) { v.set(i & 1 ? s.hi.x + Math.abs(go.x) / 2 : s.lo.x - Math.abs(go.x) / 2, i & 2 ? s.hi.y : s.lo.y, i & 4 ? s.hi.z + Math.abs(go.z) / 2 : s.lo.z - Math.abs(go.z) / 2); const w = e[3] * v.x + e[7] * v.y + e[11] * v.z + e[15]; if (w < .1) { near = true; continue; } v.applyMatrix4(c); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    if (near) { if (x1 < -8) continue; x0 = y0 = -1; x1 = y1 = 1; } if (x1 < -1 || y1 < -1 || x0 > 1 || y0 > 1) continue; U.rect.value[n].set(x0 / 2 + .5, y0 / 2 + .5, x1 / 2 + .5, y1 / 2 + .5); U.lo.value[n].copy(s.lo); U.hi.value[n].copy(s.hi); U.axle.value[n].copy(s.axle); U.arc.value[n] = Math.min(1.26, g.vel.length() / s.axle.z * TURN) * k; n++; }
  if (!n) return null; if (!this.motionT || this.motionT.width !== q.w || this.motionT.height !== q.h) { if (this.motionT) this.motionT.dispose(); this.motionT = new T3.WebGLRenderTarget(q.w, q.h, { type: T3.HalfFloatType, depthBuffer: false }); }
  const t = Math.tan(C.fov * Math.PI / 360); U.n.value = n; U.tC.value = q.main.texture; U.tD.value = q.main.depthTexture; U.pr.value.set(t * C.aspect, t, 0, 0); U.nf.value.set(C.near, C.far); U.full.value.set(q.w, q.h); pass(m, this.motionT); return this.motionT;
};
})();
