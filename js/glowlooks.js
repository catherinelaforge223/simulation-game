/* Light through thin things, on the two higher detail levels: the sun glows through leaves, grass and petals, through curtains, awnings and parasols, and through snow and ice. Looks only.
   Whether the sun is on the other side comes from the shadow picture: ask it for a spot a little nearer to the sun, and if there is light there, it shines through. */
(function () {
'use strict';
const G = window.G, T3 = window.THREE, { SURF } = G.kit, P = G.World.prototype;
const thin = { value: 1 }, win = { value: new T3.Vector4(0, 0, 0, 0) }, winC = { value: new T3.Color(0) };
const HEAD = `uniform float uL;
float beyond(float far){
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
return getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias-far/219.5,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
#else
return 1.;
#endif
}
`;
const add = (m, u, ...L) => { const was = m.onBeforeCompile; m.onBeforeCompile = (q, r) => { was.call(m, q, r); Object.assign(q.uniforms, { uL: thin }, u); let f = q.fragmentShader; f = f.replace('void main() {', () => HEAD + (L[0] || '') + 'void main() {'); for (const [a, b] of L.slice(1)) { if (!f.includes(a)) console.warn('glowlooks: not found', a.slice(0, 40)); f = f.replace(a, () => b); } q.fragmentShader = f; }; m.needsUpdate = true; };
const SUN = '#if NUM_DIR_LIGHTS>0\n', END = '\n#endif\n', EM = '#include <emissivemap_fragment>';
/* snow: the light goes in and comes out again, blue where it is deep and warm towards the sun; and single grains that glitter */
const SNOW = (w, p) => `if(uL>.5&&${w}>.02){vec3 vv=normalize(vViewPosition),ld=directionalLights[0].direction,lc=directionalLights[0].color;float t=max(dot(vv,-ld),0.),b=beyond(.25),near=clamp(1.-length(vViewPosition)/16.,0.,1.);totalEmissiveRadiance+=${w}*(vec3(.05,.17,.4)*.5*(1.-b)*max(lc.r,lc.b)*.33+lc*vec3(1.,.95,.88)*(.01+.13*t*t*t)*b);
if(near>0.){vec2 g=floor(${p}.xz*85.);float h=hs(g+floor(vv.xy*34.)*.37);totalEmissiveRadiance+=${w}*lc*b*near*step(.9965,h)*1.6;}}`;
add(SURF, { uW: win, uWc: winC }, 'uniform vec4 uW;uniform vec3 uWc;float sW;',
  ['{int k=int(sK+.5);vec3 n=normalize(sN),a=abs(n);', 'sW=0.;{int k=int(sK+.5);vec3 n=normalize(sN),a=abs(n);'],
  ['a*up*dry(sP));}}', 'a*up*dry(sP));sW=a*up*dry(sP);}}'],
  [EM, EM + '\n' + SUN + `{int k=int(sK+.5);if(k==14&&uL>.5){
if(uS<-.5){vec2 w=uW.w>.5?sP.xz:sP.zx;float on=step(abs(w.x-uW.x),.42)*smoothstep(uW.z+.75,uW.z+.1,abs(w.y-uW.y));totalEmissiveRadiance+=diffuseColor.rgb*mix(vec3(1.),diffuseColor.rgb*1.6,.45)*uWc*on*(.75+.5*ns(vec2(w.y*9.,1.)));}
else{float s=-dot(normalize(vNormal),directionalLights[0].direction);if(s>-.15)totalEmissiveRadiance+=diffuseColor.rgb*mix(vec3(1.),diffuseColor.rgb*1.7,.5)*directionalLights[0].color*(.2+.75*max(s,0.))*beyond(sN.y<-.3?.6:.2);}}
` + SNOW('sW', 'sP') + '}' + END]);
const back = (k, far) => EM + '\n' + SUN + `if(uL>.5){float t=max(dot(normalize(vViewPosition),-directionalLights[0].direction),0.);if(t>.12){t=t*t*(.16+.84*t*t);totalEmissiveRadiance+=diffuseColor.rgb*${k}*directionalLights[0].color*t*beyond(${far});}}` + END;
const town = P.town; P.town = function () {
  town.call(this); const N = this.nat, seen = new Set(), once = (m, ...a) => { if (!m || seen.has(m)) return; seen.add(m); add(m, {}, '', ...a); }, rock = (m, ...a) => { if (!seen.has(m)) { seen.add(m); add(m, {}, 'float snowy=0.;', ...a); } };
  for (const s of N.sets) once(s.o.material, [EM, back('vec3(.62,.66,.24)', '.7')]);
  once(this.grassM, [EM, back('vec3(.75,.85,.3)', '.12')]); once(N.wild, [EM, back('vec3(.7)', '.12')]); once(N.bits.material, [EM, back('vec3(.8)', '.1')]);
  for (const p of N.pieces.values()) for (const o of p.w || []) if (!seen.has(o.material) && o.material.customProgramCacheKey() === 'still') once(o.material, [EM, back('vec3(.5)', '.12')]);
  this.out.traverse(o => { const m = o.material; if (m && m.onBeforeCompile && String(m.onBeforeCompile).includes('snow=smoothstep(uS>2.5')) rock(m, ['diffuseColor.rgb=c;}', 'snowy=snow;diffuseColor.rgb=c;}'], [EM, EM + '\n' + SUN + '{' + SNOW('snowy', 'sP') + '}' + END]); });
  this.icicles();
};
/* ---------- icicles along the roofs in winter ---------- */
P.icicles = function () {
  const L = [], h = (a, b) => { const v = Math.abs(Math.sin(a * 12.9898 + b * 78.233)) * 43758.5453; return v - Math.floor(v); }; for (const [n, [x0, y, z0, x1, z1]] of (G.EAVES || []).entries()) { const l = Math.hypot(x1 - x0, z1 - z0); for (let i = 0; i < l / .13; i++) { const c = h(Math.floor(i / 9), n + 3); if (h(i, n) > .25 + c * .6) continue; const u = (i + h(i, n + 9) * .8) * .13 / l; if (u > 1) break; L.push([x0 + (x1 - x0) * u, y + .03, z0 + (z1 - z0) * u, .022 + h(i, n + 5) * .024, .12 + Math.pow(h(i, n + 7), 2.2) * (.35 + .5 * c)]); } }
  if (!L.length) return; const g = new T3.ConeGeometry(1, 1, 6, 3).translate(0, -.5, 0); g.rotateX(Math.PI).translate(0, -1, 0);
  const m = new T3.MeshStandardMaterial({ color: '#b9dff0', roughness: .06, metalness: 0, transparent: true, opacity: .86, envMapIntensity: .6 }); m.userData.keep = true; m.customProgramCacheKey = () => 'icicle'; add(m, { uN: SURF.u.night }, 'uniform float uN;', [EM, EM + '\n' + SUN + '{float t=max(dot(normalize(vViewPosition),-directionalLights[0].direction),0.),e=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));totalEmissiveRadiance+=vec3(.2,.5,.66)*(.1+.5*e)*(1.-.9*uN)+directionalLights[0].color*vec3(.75,.92,1.)*(.05+.5*t*t*t)*beyond(.2);}' + END]);
  const o = this.iceO = new T3.InstancedMesh(g, m, L.length), X = new T3.Matrix4(); L.forEach((p, i) => o.setMatrixAt(i, X.makeScale(p[3], p[4], p[3]).setPosition(p[0], p[1], p[2]))); o.frustumCulled = false; o.visible = false; o.renderOrder = 2; const hold = new T3.Group(); hold.add(o); this.out.add(hold); /* in a group of its own: what lies straight in "out" is switched on and off by how far away it is */
};
/* the window at home: its curtains glow by day */
const homeBuild = P.homeBuild; P.homeBuild = function (S) { homeBuild.call(this, S); const k = S.s.home, H = G.HOMES[k], w = H.w / 2, d = H.d / 2, hw = [1.5, 2.2, 5, 8][k] / 2; if (k > 1) win.value.set(-w, G.HOMEZ + .6, hw, 1); else win.value.set(G.HOMEZ - d, -w + 2.1, hw, 0); };
const light = P.light; P.light = function (min, home) { light.call(this, min, home); thin.value = this.lv > 1 ? 0 : 1; winC.value.copy(this.skyU.sunC.value).multiplyScalar(1.7 * (1 - this.night)); if (this.iceO) this.iceO.visible = SURF.u.season.value > 2.5 && this.lv < 2; };
})();
