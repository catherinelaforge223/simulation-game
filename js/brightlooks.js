/* A brighter glow in the evening: beams from the headlights and their light on the road, wider light round lamps and strings of lights, and signs that shine. How strongly everything glows in the picture itself is in post.js. Looks only. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, P = G.World.prototype, CARS = [], VS = 'varying vec3 vP,vN,vV;void main(){vP=position;vN=normalMatrix*normal;vec4 e=modelViewMatrix*vec4(position,1.);vV=-e.xyz;gl_Position=projectionMatrix*e;}';
const END = 'gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}', glowing = (u, fs, o) => { const m = new T3.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: fs + END, transparent: true, depthWrite: false, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneFactor, blendSrcAlpha: T3.ZeroFactor, blendDstAlpha: T3.OneFactor, fog: false, ...o }); m.userData.keep = true; return m; };
const ROAD = new T3.PlaneGeometry(9, 25).rotateX(-Math.PI / 2).translate(0, 0, 7.5), BEAM = new T3.CylinderGeometry(1, .07, 1, 18, 6, true).rotateX(Math.PI / 2).translate(0, 0, .5);
const lit = g => { // two beams and the light on the road, hung on a car. They follow its own lamps (g.lamp)
  if (!g || !g.lamp || g.beams) return g; const box = new T3.Box3().setFromObject(g), at = g.position, f = box.max.z - at.z, r = box.min.z - at.z, u = { a: { value: 0 }, b: { value: 0 }, f: { value: f }, r: { value: r } }, o = g.beams = new T3.Group();
  const road = new T3.Mesh(ROAD, glowing(u, `uniform float a,b,f,r;varying vec3 vP,vN,vV;void main(){float z=vP.z-f,s=0.;for(int i=0;i<2;i++){float x=vP.x-(i==0?-.62:.62)*(1.+max(z,0.)*.05),w=.34+max(z,0.)*.13;s+=exp(-x*x/(w*w))*smoothstep(.1,2.2,z)*exp(-max(z-3.,0.)*.2)*smoothstep(12.4,7.,z);}float t=r-vP.z,q=exp(-vP.x*vP.x/1.1)*smoothstep(-.1,.35,t)*exp(-t*1.5);vec3 c=vec3(1.,.86,.6)*s*a*.34+vec3(1.,.05,.02)*q*b*.22;`, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12 })); road.position.y = .05; road.renderOrder = 1; o.add(road);
  const bm = glowing(u, 'uniform float a;varying vec3 vP,vN,vV;void main(){float k=abs(dot(normalize(vN),normalize(vV))),z=vP.z;vec3 c=vec3(1.,.9,.7)*a*.17*pow(k,1.7)*pow(1.-z,2.2)*smoothstep(0.,.02,z);', { side: T3.DoubleSide }); for (const s of [-1, 1]) { const m = new T3.Mesh(BEAM, bm); m.position.set(s * .66, .7, f - .02); m.scale.set(1.15, .8, 8); m.rotation.set(.035, s * .03, 0); m.renderOrder = 3; o.add(m); }
  o.traverse(m => { m.castShadow = m.receiveShadow = false; m.frustumCulled = true; }); o.visible = false; o.u = u; g.add(o); o.c = g.lamp.map(m => m.color.clone()); CARS.push(g); return g;
};
for (const [o, k] of [[G, 'roadCar'], [G, 'myCar'], [G.DEALER, 'make']]) { const was = o && o[k]; if (was) o[k] = function (...a) { return lit(was.apply(this, a)); }; }
const shoot = P.shoot; P.shoot = function (C) {
  for (let i = CARS.length - 1; i >= 0; i--) { const g = CARS[i], o = g.beams; if (!g.parent) { if (g !== this.car && (g.gone = (g.gone || 0) + 1) > 600) CARS.splice(i, 1); continue; } const a = g.lamp[0].opacity, b = g.lamp[1].opacity; o.visible = this.lv < 2 && (a > .03 || b > .03 && this.night > .2); g.lamp.forEach((m, k) => m.color.copy(o.c[k]).multiplyScalar(this.lv ? 1 : k ? 2 : 3)); o.u.a.value = a; o.u.b.value = b * this.night; }
  return shoot.call(this, C);
};
const shines = new Set(), shine = m => { if (m && !shines.has(m) && !(m.onBeforeCompile && String(m.onBeforeCompile).length > 30)) { shines.add(m); G.shine(m); m.needsUpdate = true; } };
const town = P.town; P.town = function () { town.call(this); for (const q of this.mainM || []) shine(q[0]); shine(this.boards); };
const lamps = P.lamps; P.lamps = function (x, z, n) {
  lamps.call(this, x, z, n); this.glowM.opacity = n * .74; this.halo.material.opacity = Math.min(1, n * .95); this.halo.material.size = 3.3; this.cityG.opacity = n * .85; this.cityP.opacity = n * .66; if (this.nameM) shine(this.nameM);
  const c = this.car, l = this.street && this.street[2]; if (c && l && c.beams && c.lamp[0].opacity > .05 && this.lv < 2) { const h = c.rotation.y; l.position.set(c.position.x + Math.sin(h) * 7.5, c.position.y + 1.5, c.position.z + Math.cos(h) * 7.5); l.intensity = 46 * c.lamp[0].opacity; l.color.set('#fff0cf'); } // your own headlights also light up what is in front of you
};
})();
