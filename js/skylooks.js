/* A richer sky on the two higher detail levels: clouds with real thickness, lit by the sun, and at night stars, the Milky Way and a moon with its dark seas. Looks only. The two lower levels keep the simple sky of town.js (rich = 0). */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, P = G.World.prototype, C3 = T3.Color;
/* a block of noise that repeats without a seam: round lumps in red, small crumbs in green */
const lumps = () => {
  const N = 64, n = N * N * N, A = new Float32Array(n), B = new Float32Array(n), h = (x, y, z, s) => { let a = Math.imul(x + 71, 374761393) ^ Math.imul(y + 113, 668265263) ^ Math.imul(z + 197, 1274126177) ^ Math.imul(s + 1, 1103515245); a = Math.imul(a ^ a >>> 13, 1274126177); return ((a ^ a >>> 16) >>> 0) / 4294967296; };
  const cells = (F, s, out, w) => { const S = N / F, X = new Float32Array(F * F * F * 3); for (let i = 0; i < F * F * F; i++) { const x = i % F, y = (i / F | 0) % F, z = i / F / F | 0; for (let k = 0; k < 3; k++) X[i * 3 + k] = h(x, y, z, s + k); }
    for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const px = (x + .5) / S, py = (y + .5) / S, pz = (z + .5) / S, cx = px | 0, cy = py | 0, cz = pz | 0; let m = 9; for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const j = ((cx + a + F) % F + ((cy + b + F) % F + (cz + c + F) % F * F) * F) * 3, dx = cx + a + X[j] - px, dy = cy + b + X[j + 1] - py, dz = cz + c + X[j + 2] - pz, d = dx * dx + dy * dy + dz * dz; if (d < m) m = d; } out[i] += w * (1 - Math.min(1, Math.sqrt(m))); } };
  cells(4, 1, A, .6); cells(8, 5, A, .28); cells(16, 9, A, .12); cells(8, 13, B, .5); cells(16, 17, B, .5);
  const D = new Uint8Array(n * 2); [A, B].forEach((a, k) => { let lo = 9, hi = -9; for (let i = 0; i < n; i++) { if (a[i] < lo) lo = a[i]; if (a[i] > hi) hi = a[i]; } for (let i = 0; i < n; i++) D[i * 2 + k] = 255 * (a[i] - lo) / (hi - lo); });
  const t = new T3.Data3DTexture(D, N, N, N); t.format = T3.RGFormat; t.type = T3.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = T3.RepeatWrapping; t.minFilter = T3.LinearMipmapLinearFilter; t.magFilter = T3.LinearFilter; t.generateMipmaps = true; t.unpackAlignment = 1; t.needsUpdate = true; return t;
};
const CLOUD = `precision highp sampler3D;uniform sampler3D tN;uniform float rich,cover;const float TH=.42;
float den(vec3 q,float l,float fine){float k=q.y/TH;if(k<0.||k>1.)return 0.;float c=textureLod(tN,vec3(q.x*.113+.3,.37,q.z*.113+.1),0.).r,C=cover+(c-.5)*1.1,hT=clamp(C*1.25,.25,1.);
float b=textureLod(tN,q*vec3(.47,.6,.47),l).r,d=b*smoothstep(0.,.09,k)*smoothstep(hT,hT*.35,k)-(1.-C);if(d<=0.)return 0.;if(fine>0.)d-=(1.-textureLod(tN,q*1.9+.5,l+1.).g)*.27*fine;return clamp(d*8.,0.,1.);}
vec4 clouds(vec3 v,vec3 L,vec3 lit,vec3 up,vec3 under){float e=1./(v.y+.13),T=1.,l=clamp(log2(e*.55),0.,3.),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 w=vec3(time*.0035,0.,time*.0012),s=vec3(0.);float mu=max(dot(v,L),0.),ph=.75+.5*mu*mu+1.6*pow(mu,14.),ds=TH/18.*sqrt(1.+min(e*e,9.));
for(int i=0;i<18;i++){float k=(float(i)+j)/18.;vec3 q=vec3(v.x*e*(1.+k*TH),k*TH,v.z*e*(1.+k*TH))+w;float d=den(q,l,1.);if(d>.004){float o=0.;vec3 g=vec3(L.x,max(L.y,.22),L.z)*.07;o+=den(q+g*.6,l,.7);o+=den(q+g*1.7,l,0.)*1.5;o+=den(q+g*3.6,l,0.)*2.2;float sh=exp(-o*1.15)*.8+exp(-o*.3)*.2,a=1.-exp(-d*ds*34.);s+=T*a*(lit*sh*ph*(.55+.45*min(1.,d*2.))+mix(under,up,k));T*=1.-a;if(T<.02)break;}}
return vec4(s/max(1.-T,.001),1.-T);}
float h3(vec3 p){p=fract(p*vec3(.1031,.1137,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
vec3 dots(vec3 v,float S,float many,float size){vec3 q=v*S,i=floor(q),p=i+.25+.5*vec3(h3(i),h3(i+17.),h3(i+41.));float r=length(p),a=h3(i+73.);if(a>many||abs(r-S)>.3)return vec3(0.);float b=h3(i+97.),m=b*b*b*b,d=length(p/r*S-q),z=size*(.7+m);vec3 c=mix(vec3(1.,.78,.58),vec3(.66,.8,1.),smoothstep(.2,.8,h3(i+131.)));return mix(vec3(1.),c,.7)*(.16+2.6*m)*smoothstep(z,z*.25,d)*(1.+.35*m*sin(time*3.+b*400.));}
vec3 heaven(vec3 v){vec3 n=normalize(vec3(.62,.38,-.52)),x=normalize(cross(n,vec3(0.,1.,0.)));float b=dot(v,n),a=atan(dot(v,cross(n,x)),dot(v,x));vec3 q=v*.55+.2;float f=textureLod(tN,q,0.).r*.6+textureLod(tN,q*2.7,0.).r*.4,g=textureLod(tN,v*.9+.6,0.).r*.55+textureLod(tN,v*3.1,0.).g*.45,core=.55+.45*cos(a-1.9);
float band=exp(-b*b*26./(.5+core))*(.35+1.1*f*f*1.6),lane=smoothstep(.13+.1*core,0.,abs(b+.03+(f-.5)*.16))*smoothstep(.3,.62,g);vec3 m=mix(vec3(.30,.38,.62),vec3(.95,.72,.55),core*exp(-b*b*40.))*band*(1.-.82*lane)*(.35+.65*core);
return m*.3+dots(v,38.,.5,.045)*1.3+dots(v,95.,.25+.6*band*(1.-lane),.075)*.5+dots(v,210.,.9*band*(1.-.9*lane),.13)*.28;}
vec3 moon(vec3 v,vec3 m){float d=dot(v,m);if(d<.9985)return vec3(0.);vec3 x=normalize(cross(m,vec3(0.,1.,0.))),y=cross(x,m);vec2 p=vec2(dot(v,x),dot(v,y))/.0315;float r=length(p);vec3 c=vec3(.95,.94,.88)*(.75+.25*sqrt(max(0.,1.-r*r)))*(1.-.5*smoothstep(.45,.62,textureLod(tN,vec3(p*.17+.31,.6),0.).r)-.15*textureLod(tN,vec3(p*.6,.2),0.).g);return c*smoothstep(1.,.95,r)*.72;}
`;
const skyMake = P.skyMake; P.skyMake = function (g) {
  skyMake.call(this, g); const m = this.skyM, u = this.skyU, f = m.fragmentShader, o = g.children.find(c => c.material === m);
  u.tN = { value: lumps() }; u.rich = { value: 1 }; u.cover = { value: .5 }; if (o) o.renderOrder = 10; // after the town, so only the sky that you can see is worked out
  m.fragmentShader = f.replace('varying vec3 d;void main(){', () => 'varying vec3 d;' + CLOUD + 'void main(){')
    .replace('if(v.y>.015){', () => `vec3 mo=normalize(vec3(-.45,.55,-.5));if(rich>.5){float low1=smoothstep(.0,.25,v.y);if(night>.02)c+=heaven(v)*night*night*(.15+.85*low1);
c+=sunC*(smoothstep(.99935,.9996,dot(v,sun))*4.+pow(s,900.)*1.2)*(1.-night);vec3 ms=moon(v,mo)*night;c=c*(1.-step(.9995,dot(v,mo))*night)+ms+vec3(.5,.6,.85)*pow(max(dot(v,mo),0.),160.)*.07*night;
if(v.y>.012){vec2 z=v.xz/(v.y+.2);z+=time*vec2(.0011,.0004);float ci=textureLod(tN,vec3(z.x*.17+z.y*.1,.8,z.y*.62-z.x*.3),0.).r*.6+textureLod(tN,vec3(z.x*.5+z.y*.3,.2,z.y*1.7-z.x*.8),0.).g*.4,cw=smoothstep(.5,.95,ci)*smoothstep(.3,.7,textureLod(tN,vec3(z*.09,.55),0.).r)*.5*smoothstep(.03,.3,v.y);
vec3 day=sunC*(1.-night),warm=mix(vec3(.85,.34,.3),vec3(1.7,.66,.17),s);c=mix(c,mix(day*.85+low*.25,warm*.8,gold*.8)+vec3(.05,.06,.1)*night,cw*(1.-.75*night));
vec3 L=night>.5?mo:normalize(vec3(sun.x,max(sun.y,.08),sun.z)),lit=mix(day*1.2,warm*1.15,gold*.85)+vec3(.075,.09,.14)*night,up=mix(low,top,.4)*mix(.62,.42,gold)*(1.-.5*night),un=mix(mix(low,top,.45)*.5,mix(vec3(.19,.12,.24),vec3(.34,.13,.13),s),gold*.8)*(1.-.55*night);
vec4 k=clouds(v,L,lit,up,un);float far=exp(-max(1./(v.y+.13)-1.6,0.)*.2);c=mix(c,mix(dusk(mix(low,top,.12),v,sun,gold),k.rgb,far),k.a*smoothstep(.012,.11,v.y));}}
else if(v.y>.015){`)
    .replace('c+=sunC*smoothstep(.9991', 'if(rich<.5){c+=sunC*smoothstep(.9991').replace('vec3 mo=normalize(vec3(-.45,.55,-.5));c+=', 'c+=').replace('gl_FragColor=vec4(c,1.);', '}gl_FragColor=vec4(c,1.);');
};
/* some days are clearer than others; it changes slowly, never from one moment to the next */
const sky = d => { const x = Math.sin(d * 12.9898 + 4.1) * 43758.5453; return .4 + .24 * (x - Math.floor(x)); };
const light = P.light; P.light = function (min, home) { light.call(this, min, home); const u = this.skyU; if (!u.rich) return; u.rich.value = this.lv > 1 ? 0 : 1; const d = min / 1440 + (this.dayNo || 0), a = Math.floor(d), t = d - a; u.cover.value = sky(a) + (sky(a + 1) - sky(a)) * t - .2 * this.night; /* clearer at night, for the stars */ };
const frame = P.frame; P.frame = function (S, ...a) { this.dayNo = S.s.day || 0; return frame.call(this, S, ...a); };
})();
