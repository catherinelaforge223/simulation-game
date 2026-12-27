/* The last touch on the picture, on the highest detail level: soft shade where things meet, a glow round lamps and neon, and a little contrast. The level below goes the same way without the shade and the glow: drawing straight to the screen needs other shaders, and making those would stop the game for seconds. The two lowest levels do go straight to the screen. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, P = G.World.prototype, VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', V2 = T3.Vector2;
const DEPTH = 'uniform sampler2D tD;uniform vec4 pr;uniform vec2 nf;float lin(vec2 q){float d=texture2D(tD,q).x*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}uniform vec2 full;vec3 pos(vec2 q){q=(floor(q*full)+.5)/full;float z=lin(q);return vec3((q*2.-1.)*pr.xy*z,-z);}';
const AO = `${DEPTH}uniform vec2 px;varying vec2 u;
void main(){vec3 p=pos(u);if(-p.z>85.){gl_FragColor=vec4(1.,-p.z,0.,1.);return;}
vec3 l=p-pos(u-vec2(px.x,0.)),r=pos(u+vec2(px.x,0.))-p,b=p-pos(u-vec2(0.,px.y)),t=pos(u+vec2(0.,px.y))-p;vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t.z)?b:t));
float a=fract(52.9829189*fract(dot(floor(u/px),vec2(.06711056,.00583715))))*6.2832,o=0.,R=1.;vec2 s=vec2(1./pr.x,1./pr.y)*.5*R/-p.z;s*=min(1.,.16/max(s.x,s.y));
for(int i=0;i<14;i++){float k=(float(i)+.5)/14.,g=a+float(i)*2.4;vec3 v=pos(u+vec2(cos(g),sin(g))*s*k)-p;float d=dot(v,v);o+=max(0.,dot(v,n)-.012+p.z*.0012)/(d+.02)*max(0.,1.-d/(R*R))*sqrt(d+.02);}
o=clamp(1.-o/14.*2.8,0.,1.);gl_FragColor=vec4(mix(o,1.,smoothstep(45.,85.,-p.z)),-p.z,0.,1.);}`;
const BLUR = 'uniform sampler2D tA;uniform vec2 px;varying vec2 u;void main(){vec4 c=texture2D(tA,u);float s=0.,w=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec4 q=texture2D(tA,u+(vec2(float(x),float(y))+.5)*px);float k=1./(.02*c.g+abs(q.g-c.g));s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}';
const DOWN = 'uniform sampler2D tA;uniform vec2 px;uniform float cut;varying vec2 u;vec3 g(vec2 o){vec4 t=texture2D(tA,u+o*px);vec3 c=min(t.rgb,vec3(6.));if(cut>0.){float m=max(c.r,max(c.g,c.b));c*=smoothstep(cut,cut+.7,m)*clamp(1.-t.a,0.,1.);}return c;}void main(){gl_FragColor=vec4((g(vec2(0.))*4.+g(vec2(1.,1.))+g(vec2(-1.,1.))+g(vec2(1.,-1.))+g(vec2(-1.,-1.)))/8.,1.);}';
const UP = 'uniform sampler2D tA,tB;uniform vec2 px;varying vec2 u;vec3 g(vec2 o){return texture2D(tA,u+o*px).rgb;}void main(){vec3 c=(g(vec2(1.,0.))+g(vec2(-1.,0.))+g(vec2(0.,1.))+g(vec2(0.,-1.)))*2.+g(vec2(1.))+g(vec2(-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.));gl_FragColor=vec4(texture2D(tB,u).rgb+c/12.,1.);}';
const LAST = `uniform sampler2D tC,tA,tB;uniform float ao,glow,sat;varying vec2 u;void main(){vec3 c=texture2D(tC,u).rgb;float o=mix(1.,texture2D(tA,u).r,ao);c*=mix(vec3(o),vec3(1.),vec3(.12,.07,.04)*(1.-o));c+=texture2D(tB,u).rgb*glow;float l=dot(c,vec3(.3,.59,.11));c=max(vec3(0.),mix(vec3(l),c,sat));c*=mix(.96,1.02,smoothstep(0.,.35,l));vec2 e=u-.5;c*=1.-dot(e,e)*.3;gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;}`;
const mat = (fs, u, o) => new T3.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }])), depthTest: false, depthWrite: false, toneMapped: false, ...o });
P.postMake = function () {
  const q = this.post = { cam: new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1), s: new T3.Scene(), w: 0, h: 0 }; q.m = new T3.Mesh(new T3.PlaneGeometry(2, 2)); q.m.frustumCulled = false; q.s.add(q.m);
  q.ao = mat(AO, { tD: null, pr: new T3.Vector4(), nf: new V2(), px: new V2(), full: new V2() }); q.blur = mat(BLUR, { tA: null, px: new V2() }); q.down = mat(DOWN, { tA: null, px: new V2(), cut: 0 }); q.up = mat(UP, { tA: null, tB: null, px: new V2() }); q.last = mat(LAST, { tC: null, tA: null, tB: null, ao: 1, glow: .5, sat: 1.08 }, { toneMapped: true });
};
P.postSize = function (w, h) {
  const q = this.post, H = { type: T3.HalfFloatType, depthBuffer: false }, rt = (w, h, o) => new T3.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), o); if (q.main) for (const t of [q.main, q.a, q.b, ...q.g, ...q.k]) if (t) t.dispose(); q.w = w; q.h = h; q.lv = this.lv;
  q.main = rt(w, h, { type: T3.HalfFloatType, samples: 4 }); if (this.lv) { q.a = q.b = null; q.g = []; q.k = []; return; } q.main.depthTexture = new T3.DepthTexture(w, h, T3.UnsignedIntType); q.a = rt(w / 2, h / 2, H); q.b = rt(w / 2, h / 2, H); q.g = [4, 8, 16, 32].map(k => rt(w / k, h / k, H)); q.k = [4, 8, 16].map(k => rt(w / k, h / k, H));
};
P.shoot = function (C) {
  const r = this.r; if (this.lv > 1) { if (this.post && this.post.main) { const q = this.post; for (const t of [q.main, q.a, q.b, ...q.g, ...q.k]) if (t) t.dispose(); q.main = null; q.w = 0; } r.setRenderTarget(null); return r.render(this.s, C); }
  if (!this.post) this.postMake(); const q = this.post, z = r.getDrawingBufferSize(this.sizeV || (this.sizeV = new V2())); if (q.w !== z.x || q.h !== z.y || q.lv !== this.lv) this.postSize(z.x, z.y);
  const pass = (m, to) => { q.m.material = m; r.setRenderTarget(to); r.render(q.s, q.cam); }, U = m => m.uniforms, sh = r.shadowMap.needsUpdate; r.setRenderTarget(q.main); r.shadowMap.needsUpdate = sh; r.render(this.s, C); r.shadowMap.needsUpdate = false; const E = U(q.last); if (this.lv) { E.tC.value = q.main.texture; E.tA.value = E.tB.value = null; E.ao.value = E.glow.value = 0; pass(q.last, null); return; } E.ao.value = 1;
  let u = U(q.ao); u.tD.value = q.main.depthTexture; const t = Math.tan(C.fov * Math.PI / 360); u.pr.value.set(t * C.aspect, t, 0, 0); u.nf.value.set(C.near, C.far); u.px.value.set(1 / q.a.width, 1 / q.a.height); u.full.value.set(q.w, q.h); pass(q.ao, q.a); u = U(q.blur); u.tA.value = q.a.texture; u.px.value.set(1 / q.a.width, 1 / q.a.height); pass(q.blur, q.b);
  let src = q.main; q.g.forEach((g, i) => { u = U(q.down); u.tA.value = src.texture; u.px.value.set((i ? 1 : 1.5) / src.width, (i ? 1 : 1.5) / src.height); u.cut.value = i ? 0 : .6; pass(q.down, g); src = g; }); for (let i = 2; i >= 0; i--) { u = U(q.up); u.tA.value = src.texture; u.tB.value = q.g[i].texture; u.px.value.set(1 / src.width, 1 / src.height); pass(q.up, q.k[i]); src = q.k[i]; }
  u = U(q.last); u.tC.value = q.main.texture; u.tA.value = q.b.texture; u.tB.value = src.texture; u.glow.value = .14 + this.night * .28; pass(q.last, null);
};
})();
