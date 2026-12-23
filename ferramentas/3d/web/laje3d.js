import * as T from 'three';
import { motor, baixarModelo, textura, enquadrar, entre, girar, persegue, suave, lim, mist, reduzido } from './motor.js';

const RUIDO = `float h31(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return vn(p)*.5+vn(p*2.1)*.25+vn(p*4.3)*.125+vn(p*8.7)*.0625; }`;
const P = (x, y, z, az, el, larg, alt, fov = 26) => ({ x, y, z, az, el, larg, alt, fov });

/* ---------- roteiros ---------- */
const LAJE = {
  abre: P(-.75, -.35, 0, 33, 17, 10.6, 7.3), fim: 8, teste: 5, mapa: { 1: 1, 2: 2, 3: 3, 4: 4, 6: 5, 7: 6 }, // passo → camada
  passos: [P(-.4, -.9, 0, 33, 14, 9.4, 6.6), P(.2, -.2, .6, 36, 24, 8.2, 5), P(.1, 0, .3, 30, 30, 7.8, 4.8), P(.1, 0, .2, 22, 33, 7.6, 4.8), P(0, .1, .1, 30, 31, 7.6, 4.9), P(.1, .1, 0, 40, 27, 7.4, 4.7), P(.1, .1, -.1, 24, 33, 7.4, 4.8), P(0, .1, -.1, 34, 36, 7.6, 5), P(-.55, -.45, 0, 33, 18, 10.2, 7)],
  sinais: [P(.6, -.35, .1, 14, -24, 3.1, 2.3, 48), P(.3, -1.32, -2.2, 10, 3, 2.3, 1.9, 40), P(-2.45, -.85, -1.9, 30, -5, 2.5, 2.1, 42), P(-2.75, -1.5, .75, 62, 4, 2.4, 2, 40), P(.42, -2.5, -2.15, 12, 10, 2.1, 1.7, 40), P(-4.1, 1.95, -1.1, 26, 10, 4, 3.1, 32)],
  geral: P(-.6, -1.3, -.4, 24, 9, 7.6, 4.9, 34)
};
const PISCINA = {
  abre: P(-.5, -.35, 0, 36, 27, 8.6, 6), fim: 8, teste: 7, mapa: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 },
  passos: [P(-.4, -.4, 0, 36, 27, 8.4, 5.8), P(.2, -.9, .4, 38, 26, 7, 4.6), P(.1, -.9, .3, 34, 30, 6.8, 4.4), P(.1, -.9, .2, 40, 28, 6.8, 4.4), P(.1, -.8, 0, 32, 30, 6.8, 4.4), P(0, -.8, 0, 40, 28, 6.6, 4.3), P(-.1, -.8, -.1, 34, 32, 6.6, 4.3), P(-.6, -.4, -.2, 30, 34, 7, 4.6), P(-.5, -.3, 0, 36, 26, 8.4, 5.9)]
};

export async function montar({ raiz, el, foco, marca }) {
  const pisc = foco === 'piscinas', R = pisc ? PISCINA : LAJE, base = raiz + '3d/';
  const [glb, tChao] = await Promise.all([baixarModelo(base + (pisc ? 'piscina.bin' : 'laje.bin')), pisc ? null : textura(base + 'luz-chao.webp')]);
  const cena = new T.Scene(), camera = new T.PerspectiveCamera(26, 1, .3, 90);
  const cm = new T.Color(marca || '#FFC21A');
  const U = { uCeu: { value: new T.Vector3(1, 1, 1) }, uLamp: { value: new T.Vector3() }, uMarca: { value: new T.Vector3(cm.r, cm.g, cm.b) }, uMolha: { value: 0 }, uAmb: { value: 0 }, uT: { value: 0 }, uFecha: { value: 1 } };
  const neutro = new T.DataTexture(new Uint8Array([255, 0, 255, 255]), 1, 1); neutro.needsUpdate = true;

  /* tipo: o que o ruído imita. corte: como a camada chega ('passa' = espalhada da esquerda para a direita, 'pecas' = piso caindo) */
  function material({ tipo, luz, tex, chega }) {
    const brilho = { louca: [80, '#666666'], piso: [70, '#4a4a4a'], liso: [50, '#777777'], metal: [60, '#999999'], manta: [18, '#2a2a2a'], primer: [22, '#3a3a3a'] }[tipo];
    const m = new T[brilho ? 'MeshPhongMaterial' : 'MeshLambertMaterial']({ vertexColors: true, side: T.FrontSide }); if (brilho) { m.shininess = brilho[0]; m.specular.set(brilho[1]); }
    m.userData.u = { uVai: { value: 1 }, uAceso: { value: 0 } };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, m.userData.u, { uTex: { value: tex || neutro } });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${luz ? 'attribute vec4 _luz;' : ''} varying vec4 vLuz; varying vec3 vL, vNw, vNl; varying vec2 vU2; uniform float uVai;`)
        .replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb *= vColor.rgb;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vLuz = ${luz ? '_luz' : 'vec4(1.)'}; vNw = normalize(mat3(modelMatrix)*normal); vNl = normal; vU2 = ${tex ? 'uv' : 'vec2(0.)'}; vec3 pw = (modelMatrix*vec4(position,1.)).xyz; vL = pw;
          ${chega === 'pecas' ? 'vec2 id = floor(vec2((pw.x+2.725)/.4771, (pw.z+2.13)/.455)); float at = fract(sin(dot(id,vec2(12.98,78.2)))*43758.5)*.18 + (id.x*.055 + (5.-id.y)*.03); float k = clamp((uVai*1.55-at)/.45,0.,1.); k = 1.-pow(1.-k,3.); transformed += vec3(0.,(1.-k)*1.5,0.)/length(modelMatrix[1].xyz); vLuz.a = step(.001,k);' : ''}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n varying vec4 vLuz; varying vec3 vL, vNw, vNl; varying vec2 vU2; uniform sampler2D uTex; uniform vec3 uCeu,uLamp,uMarca; uniform float uMolha,uVai,uAceso,uT,uAmb; ${RUIDO}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          ${chega === 'passa' ? 'if(uVai<.999 && vL.x > mix(-3.1,3.3,uVai)+(fbm(vec3(vL.xz*3.,2.))-.45)*.5*step(.001,uVai)) discard;' : ''}${chega === 'rolo' ? 'if(uVai<.999 && vL.x > mix(-2.8,3.2,uVai)) discard;' : ''}${chega === 'pecas' ? 'if(vLuz.a<.5) discard;' : ''}
          ${tipo === 'manta' ? 'diffuseColor.rgb = uMarca*(.86+.28*vn(vL*95.)); float emenda = abs(fract((vL.x+2.8)/1.16)-.5); if(vNw.y>.5) diffuseColor.rgb *= mix(.72,1.,smoothstep(.496,.486,emenda));' : ''}
          ${tipo === 'concreto' ? `float g1=fbm(vL*3.2), g2=vn(vL*70.); diffuseColor.rgb *= .82+.32*g1; diffuseColor.rgb *= .94+.12*g2; if(abs(vNw.y)<.5){ float b=smoothstep(.6,.68,vn(vL*vec3(17.,17.,17.)+3.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.26,.25,.24)+.22*vn(vL*6.), b*.75); }
            float fis = abs(vn(vec3(vL.x*1.7,0.,vL.z*1.9)+vec3(4.,0.,1.))+.35*vn(vec3(vL.xz*6.,3.))-.66); if(vNw.y>.5){ diffuseColor.rgb *= mix(.35,1.,smoothstep(.0,.012,fis)); float po=smoothstep(.46,.62,fbm(vec3(vL.xz*1.1,7.))*1.15); diffuseColor.rgb *= 1.-uMolha*(.28+.25*po); }` : ''}
          ${tipo === 'argamassa' ? 'diffuseColor.rgb *= .88+.2*fbm(vL*4.); diffuseColor.rgb *= .92+.16*vn(vL*120.);' : ''}
          ${tipo === 'primer' ? 'diffuseColor.rgb = vec3(.022,.023,.026)*(.6+1.1*fbm(vec3(vL.x*1.2,vL.y,vL.z*9.)));' : ''}
          ${tipo === 'terra' ? 'diffuseColor.rgb *= .7+.6*fbm(vL*5.);' : ''}
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*1.25+.04, uAceso);`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          vec3 lz = ${tex ? 'texture2D(uTex, vU2).rgb' : 'vLuz.rgb'}; lz *= lz; lz.g = max(lz.g, uAmb);
          reflectedLight.indirectDiffuse += diffuseColor.rgb*(${luz || tex ? 'uCeu*lz.r*1.1 + uLamp*lz.g*1.4' : 'uCeu*(.5+.38*vNw.y) + uLamp*(.02+uAmb*1.1*step(vNw.y,-.5))'});`);
    };
    m.customProgramCacheKey = () => 'laje' + [tipo, !!luz, !!tex, chega].join(); return m;
  }
  const obj = {}, mats = {}, camadas = {};
  const CHEGA = pisc ? {} : { c2: 'passa', c3: 'passa', c4: 'rolo', c5: 'passa', c6: 'pecas' };
  const TIPO = pisc ? { terreno: 'terra', c1: 'concreto', c2: 'argamassa', c4: 'argamassa' } : { c1: 'concreto', c2: 'argamassa', c5: 'argamassa' };
  glb.scene.updateMatrixWorld(true);
  glb.scene.traverse(o => { if (!o.isMesh) return; const pai = o.parent === glb.scene ? o : o.parent, n = pai.name; obj[n] = pai; const mt = o.material.name, tipo = !pisc && n === 'c3' ? 'primer' : mt === 'fosco' ? TIPO[n] || 'fosco' : mt, luz = !!o.geometry.attributes._luz && !/^c\d|rolo|ralo/.test(n);
    o.material = n === 'cupula' ? new T.MeshBasicMaterial({ color: '#fff0cf' }) : material({ tipo, luz, tex: n === 'chao' ? tChao : null, chega: CHEGA[n] }); (mats[n] ||= []).push(o.material); o.castShadow = !/cupula|chao|c3$/.test(n); o.receiveShadow = n !== 'cupula'; if (/^c\d$/.test(n)) camadas[+n[1]] = pai; });
  cena.add(glb.scene); for (const n in obj) obj[n].userData.y = obj[n].position.y;
  const vai = (n, v) => mats[n]?.forEach(m => { m.userData.u && (m.userData.u.uVai.value = v); });

  const sol = new T.DirectionalLight('#fff', 1); sol.position.set(9, 15, 11); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -7.5, right: 7.5, top: 7.5, bottom: -7.5, near: 4, far: 40 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .02; sol.shadow.radius = 2.2; cena.add(sol, sol.target);
  { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 14, 64, 64, 64); g.addColorStop(0, 'rgba(20,22,24,.42)'); g.addColorStop(.6, 'rgba(20,22,24,.13)'); g.addColorStop(1, 'rgba(20,22,24,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const p = new T.Mesh(new T.PlaneGeometry(pisc ? 10.5 : 13, pisc ? 8 : 9), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); p.rotation.x = -Math.PI / 2; p.position.set(pisc ? -.3 : -.9, pisc ? -2.48 : -3.17, 0); p.renderOrder = -2; cena.add(p); obj.sombra = p; }

  /* ---------- água ---------- */
  const AGUA = `${RUIDO} vec3 onda(vec2 p,float t,float f){ float a=0.; vec2 g=vec2(0.); for(int k=0;k<3;k++){ vec2 q=p*(1.6+float(k)*.9)+float(k)*7.3; vec2 c=floor(q); for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){ vec2 id=c+vec2(i,j); float r=h31(vec3(id,float(k))); float tt=fract(t*.75+r); vec2 ce=id+.2+.6*vec2(h31(vec3(id,3.)),h31(vec3(id,5.))); vec2 d=q-ce; float l=length(d); float w=sin((l-tt*.8)*42.)*exp(-pow((l-tt*.8)*9.,2.))*(1.-tt); g+=w*d/max(l,.02)*f; } } g+=.16*vec2(vn(vec3(p*2.2,t*.5))-.5,vn(vec3(p*2.2+9.,t*.5))-.5); return normalize(vec3(-g.x,1.,-g.y)); }`;
  const agua = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.FrontSide, uniforms: { ...U, uA: { value: 0 }, uPingo: { value: 1 }, uTipo: { value: 0 }, uFundo: { value: pisc ? 1 : 0 } }, vertexShader: 'varying vec3 vP,vN; void main(){ vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `varying vec3 vP,vN; uniform float uT,uA,uPingo,uTipo,uFundo; uniform vec3 uCeu; ${AGUA}
      void main(){ vec3 V=normalize(cameraPosition-vP); float topo=step(.5,vN.y); vec3 N=topo>.5?onda(vP.xz,uT,uPingo):vN; float fr=.03+.97*pow(1.-max(dot(N,V),0.),4.); vec3 H=normalize(V+normalize(vec3(9.,15.,11.))); float sp=pow(max(dot(N,H),0.),240.)*1.1;
      vec3 fundo=mix(vec3(.36,.47,.5),vec3(.06,.36,.46),uFundo); vec3 c=mix(fundo,vec3(.86,.92,.95),clamp(fr,0.,1.))*(.35+.65*uCeu)+sp; float a=mix(mix(.34,.42,uFundo),.92,fr)+sp;
      if(uFundo>.5){ float ca=pow(1.-abs(sin(vn(vec3(vP.xz*2.3,uT*.35))*6.3+vP.y*2.)),9.); c+=ca*.16*uCeu; if(topo<.5) a=.4; }
      if(uTipo>.5){ float po=smoothstep(.43,.6,fbm(vec3(vP.xz*1.1,7.))*1.15); a*=.12+.88*po; }
      gl_FragColor=vec4(c,clamp(a,0.,1.)*uA);
#include <colorspace_fragment>
      }` });
  const pocaM = agua.clone(); pocaM.uniforms = { ...agua.uniforms, uA: { value: 0 }, uTipo: { value: 1 } };
  const poca = new T.Mesh(new T.PlaneGeometry(5.78, 4.58).rotateX(-Math.PI / 2), pocaM); poca.position.set(.1, .012, .1); poca.renderOrder = 3; cena.add(poca); poca.visible = !pisc;
  const lamina = pisc ? new T.Mesh(new T.BoxGeometry(5.04, 1.36, 3.34), agua) : new T.Mesh(new T.BoxGeometry(5.76, .16, 3.5), agua); lamina.position.set(...(pisc ? [.565, -.9, -.73] : [.1, .19, -.44])); lamina.renderOrder = 4; cena.add(lamina); lamina.geometry.translate(0, pisc ? .68 : .08, 0); lamina.position.y -= pisc ? .68 : .08;

  const N = innerWidth < 700 ? 520 : 800, inst = (geo, mat, n) => { const g = new T.InstancedBufferGeometry(); g.index = geo.index; g.attributes = { ...geo.attributes }; const s = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) s[i] = Math.random(); g.setAttribute('sem', new T.InstancedBufferAttribute(s, 4)); g.instanceCount = n; const m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 6; cena.add(m); return m; };
  const chuva = inst(new T.PlaneGeometry(.011, .42), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...U, uA: { value: 0 }, uCorC: { value: new T.Color('#5d6b72') } }, vertexShader: `attribute vec4 sem; uniform float uT; varying float vA; void main(){ float y=5.4-fract(sem.w+uT*(1.15+sem.z*.5))*5.6; vec3 b=vec3(mix(-6.4,4.4,sem.x)+(5.4-y)*.07,y,mix(-3.6,3.4,sem.y)); vec4 c=viewMatrix*vec4(b,1.); c.xy+=vec2(position.x-position.y*.1,position.y); float dentro=step(-3.,b.x)*step(b.x,3.)*step(-2.4,b.z)*step(b.z,2.4); vA=smoothstep(5.4,4.2,y)*mix(1.,step(.1,y),dentro)*smoothstep(-.6,.2,y); gl_Position=projectionMatrix*c; }`, fragmentShader: 'uniform float uA; uniform vec3 uCorC; varying float vA; void main(){ gl_FragColor=vec4(uCorC,vA*uA*.5); }' }), N);
  const pingos = inst(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, uA: { value: 0 }, uY: { value: .02 } }, vertexShader: 'attribute vec4 sem; uniform float uT,uY; varying vec2 u; varying float k; void main(){ float q=uT*(1.3+sem.z)+sem.w*9.; k=fract(q); float n=floor(q); vec2 r=fract(sin(vec2(n+sem.x*91.,n+sem.y*57.))*vec2(4375.5,2351.7)); u=uv-.5; vec3 b=vec3(mix(-2.75,2.95,r.x),uY,mix(-2.1,2.35,r.y)); gl_Position=projectionMatrix*viewMatrix*vec4(b+position*(.06+.2*k),1.); }', fragmentShader: 'uniform float uA; varying vec2 u; varying float k; void main(){ float l=length(u)*2.; gl_FragColor=vec4(.97,.99,1.,smoothstep(.18,.0,abs(l-.8))*(1.-k)*uA); }' }), 90);
  chuva.visible = pingos.visible = false;

  /* correndo para o ralo, na chuva final */
  const corre = new T.Mesh(new T.PlaneGeometry(5.7, 2.72).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, uA: { value: 0 } }, vertexShader: 'varying vec3 vP; void main(){ vec3 p=position; vec4 w=modelMatrix*vec4(p,1.); float d=min(1.,length((w.xz-vec2(1.55,-1.35))/vec2(4.6,4.))); w.y=.035+.07*d+.165; vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `varying vec3 vP; uniform float uT,uA; ${RUIDO} void main(){ vec2 d=vP.xz-vec2(1.55,-1.35); float l=length(d), a=atan(d.y,d.x); float f=vn(vec3(a*7.,l*2.2+uT*1.5,1.))*vn(vec3(a*16.,l*5.+uT*2.6,4.)); float r=smoothstep(.3,.62,f); gl_FragColor=vec4(.88,.95,.98,(r*.55+.1)*uA*smoothstep(.1,.25,l)); }` })); corre.position.set(.14, 0, -.77); corre.renderOrder = 5; corre.visible = false; cena.add(corre);

  /* goteira no quarto e na caixa d'água */
  const gGota = new T.SphereGeometry(.028, 12, 10); { const p = gGota.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { const y = p.getY(i); p.setXYZ(i, p.getX(i) * (1 - y * 24), y * 2.3, p.getZ(i) * (1 - y * 24)); } gGota.computeVertexNormals(); }
  const mGota = new T.MeshPhongMaterial({ color: '#8fb6c6', specular: '#ffffff', shininess: 120, transparent: true, opacity: .92 });
  const anel = new T.RingGeometry(.8, 1, 28).rotateX(-Math.PI / 2);
  const goteira = (x, y0, y1, z, f, esc = 1) => { const g = new T.Mesh(gGota, mGota), a = new T.Mesh(anel, new T.MeshBasicMaterial({ color: '#eaf6fb', transparent: true, depthWrite: false })); a.position.set(x, y1 + .01, z); a.renderOrder = 5; cena.add(g, a); return { passo(t, on) { g.visible = a.visible = on > .02; if (!g.visible) return; const k = ((reduzido ? .3 : t * .62) + f) % 1; const c = k < .45 ? 0 : (k - .45) / .3; g.scale.setScalar(esc * (k < .45 ? .25 + .75 * k / .45 : 1)); g.position.set(x, y0 - .03 - Math.min(1, c * c) * (y0 - y1), z); if (c > 1) g.visible = false; const s = lim((k - .75) / .25); a.visible = k > .75; a.scale.setScalar(.03 + .11 * s * esc); a.material.opacity = (1 - s) * on; } }; };
  const gotas = pisc ? [] : [goteira(.62, -.2, -2.82, .1, 0), goteira(.2, -.2, -2.92, .55, .37, .8), goteira(1.05, -.2, -2.92, .7, .71, .7)];
  const gCaixa = pisc ? null : goteira(-3.17, 1.2, -.3, -1, .2, 1.3);

  /* manchas: planos colados na parede e no teto */
  const decal = async (n, x, y, z, l, a, giro, tom = .62, espelha) => { const t = await new T.TextureLoader().loadAsync(base + n + '.webp'); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(l, a), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0, color: new T.Color(tom, tom, tom), polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(x, y, z); m.rotation.set(giro[0], giro[1], 0); if (espelha) { m.scale.x = -1; m.material.side = T.DoubleSide; } m.renderOrder = 1; m.visible = false; cena.add(m); return m; };
  let mTeto, mPar, mPar2, mLaje, extra = [];
  if (!pisc) { const F = [0, 0], E = [0, Math.PI / 2], TT = [Math.PI / 2, 0];
    [mTeto, mPar, mPar2, mLaje, ...extra] = await Promise.all([decal('mancha', .62, -.203, .2, 2.5, 2.2, TT, .62), decal('escorrido', .55, -1.05, -2.196, 1.5, 1.65, F, .55), decal('escorrido', -2.796, -.95, .5, 1.7, 1.45, E, .55), decal('escorrido', .7, -.1, 2.412, 2.2, .2, F, .55),
      decal('estufado', .3, -1.35, -2.192, 1.15, 1.15, F, .62), decal('mofo', -2.8 + .72, -.2 - .72, -2.19, 1.44, 1.44, F, .6), decal('mofo', -2.79, -.2 - .72, -2.2 + .72, 1.44, 1.44, E, .6, true), decal('salitre', -2.79, -1.55, .8, 1.5, 1.4, E, .8), decal('rodape', .42, -2.5, -2.176, 1.3, .9, F, .62)]); }
  const mostra = (m, o) => { if (m) { m.material.opacity = o; m.visible = o > .01; } };

  const eng = motor({ cena, camera }); eng.r.toneMappingExposure = 1.02;
  const chama = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(.3, 'rgba(255,160,50,.7)'); g.addColorStop(1, 'rgba(255,90,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const m = new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }); return [0, 1, 2, 3].map(i => { const s = new T.Sprite(m); s.position.y = .16; cena.add(s); return s; }); })();
  let ultima = '';

  /* e: estado da cena. passo 0 a 8, chove 0 a 1, noite 0 a 1, sinais 0 a 1 */
  function aplicar(p, e, t, asp) {
    enquadrar(camera, p, asp); U.uT.value = reduzido ? 2.3 : t; const ch = e.chove, no = e.noite || 0;
    sol.intensity = mist(mist(2.7, .95, ch), .12, no); sol.color.set('#fff4e0').lerp(new T.Color('#dfe8ee'), ch); const c = new T.Color('#f2f5f7').lerp(new T.Color('#c9d3d8'), ch).multiplyScalar(mist(mist(.98, .92, ch), .3, no)); U.uCeu.value.set(c.r, c.g, c.b); U.uLamp.value.set(1, .74, .44).multiplyScalar(no * 2.5 + ch * .55);
    U.uMolha.value = ch; U.uAmb.value = e.sinais ? .16 : 0;
    const vel = i => suave((e.passo - i + .72) / .72), at = {}; for (const k in R.mapa) at[R.mapa[k]] = vel(+k);
    if (pisc) { for (let k = 2; k <= 6; k++) { const v = at[k], o = camadas[k]; o.visible = v > .004; o.position.y = o.userData.y + (1 - v) * 1.7; o.position.x = (o.userData.x ??= o.position.x) + (1 - v) * .5; } }
    else {
      for (const k of [2, 3, 5]) { camadas[k].visible = at[k] > .004; vai('c' + k, at[k]); } camadas[6].visible = at[6] > .004; vai('c6', at[6]); obj.c6r.visible = at[6] > .85; obj.c6r.position.y = obj.c6r.userData.y + (1 - suave((at[6] - .85) / .15)) * .4;
      const m = at[4], faixa = m * 5; camadas[4].visible = m > .004; vai('c4', m); const x = mist(-2.8, 3.2, m), r = mist(.95, .25, m); obj.rolo.visible = m > .004 && m < .985; obj.rolo.position.set(x, obj.rolo.userData.y + .1 + .16 * r, -.45); obj.rolo.scale.setScalar(1); obj.rolo.children.length;
      obj.rolo.rotation.set(0, Math.PI / 2, 0); obj.rolo.scale.set(3.3, r, r); obj.rolo.rotation.order = 'YXZ'; obj.rolo.rotation.x = 0; chama.forEach((s, i) => { s.position.set(x - .12, .2, -1.9 + i * 1.05); s.scale.setScalar(.75 + .18 * Math.sin(t * 23 + i * 2)); s.visible = obj.rolo.visible; }); chama[0].material.opacity = .75 * Math.min(1, m * 9, (1 - m) * 9);
      obj.ralo.visible = at[2] > .5 || e.passo > 7;
    }
    // água: poça na laje nua, teste de 72 horas e chuva final
    const cheia = pisc ? suave((e.passo - R.teste + .6) / .7) : suave((e.passo - R.teste + .5) / .45) * (1 - suave((e.passo - R.teste - .45) / .35));
    lamina.visible = cheia > .01; lamina.scale.y = Math.max(.01, cheia); agua.uniforms.uA.value = lim(cheia * 3); agua.uniforms.uPingo.value = pisc ? .35 : .25;
    const nua = 1 - suave((e.passo - .35) / .5); if (!pisc) { mostraAgua(poca, nua * ch * .95); corre.visible = ch > .02 && e.passo > 7.1; corre.material.uniforms.uA.value = ch; }
    chuva.visible = pingos.visible = !pisc && ch > .02 && !reduzido; chuva.material.uniforms.uA.value = ch; pingos.material.uniforms.uA.value = ch * .8; pingos.material.uniforms.uY.value = e.passo > 6 ? .26 : .03;
    if (!pisc) { const m = e.mancha ?? nua; gotas.forEach(g => g.passo(t, Math.max(nua * ch, e.sinais ? 1 : 0))); obj.balde.visible = e.passo < 7.4; const seca = Math.max(.0, 1 - suave((e.passo - 5.2) / 2.2)), f = Math.max(m, seca * .8);
      mostra(mTeto, Math.max(e.sinais || 0, f)); mostra(mPar, (e.sinais ? .25 : f * .9)); mostra(mPar2, (e.sinais ? 0 : f * .8)); mostra(mLaje, nua * .9); extra.forEach(d => mostra(d, e.sinais || 0)); gCaixa.passo(t, e.sinais || 0); }
    const s = [Math.round(e.passo * 40), ch > .5].join(); if (s !== ultima) { ultima = s; eng.sombras(); }
  }
  function mostraAgua(m, a) { m.visible = a > .01; m.material.uniforms.uA.value = a; }

  /* ---------- palcos ---------- */
  if (el.abre) { const g = girar(el.abre); eng.palco({ el: el.abre, quadro(dt, t, asp) { const p = { ...R.abre }; p.az += g.passo(dt) + (reduzido ? 0 : 6 * Math.sin(t * .18)); if (asp < 1) { p.larg *= .93; } aplicar(p, { passo: pisc ? 8 : 0, chove: pisc ? 0 : 1, mancha: 1 }, t, asp); } }); }
  if (el.corte) { let q = 0; const g = girar(el.corte); eng.palco({ el: el.corte, entrou: () => { q = el.corte.progresso(); }, quadro(dt, t, asp, L) { q = persegue(q, lim(el.corte.progresso(), 0, 8), dt, 4.5); const i = lim(Math.floor(q), 0, 7), f = suave((q - i - .15) / .7), p = entre(R.passos[i], R.passos[i + 1], f); p.az += g.passo(dt) + (reduzido ? 0 : 2.5 * Math.sin(t * .25));
      if (L > 860) { p.larg *= 1.62; const s = p.larg * .185, a = p.az * Math.PI / 180; p.x += s * Math.cos(a); p.z -= s * Math.sin(a); } else { p.y -= p.alt * .2; p.alt *= 1.45; }
      aplicar(p, { passo: q, chove: pisc ? 0 : Math.max(1 - suave((q - .3) / .5), suave((q - 7.4) / .4)) }, t, asp); el.corte.mudou?.(q); } }); }
  if (el.sinais && !pisc) { const v = { ...R.geral }; const g = girar(el.sinais); let foi = null; eng.palco({ el: el.sinais, entrou: () => { Object.assign(v, R.geral); }, quadro(dt, t, asp) { const n = el.sinais.escolhido(), a = n == null ? R.geral : R.sinais[n]; if (n !== foi) { foi = n; g.alvo = 0; } for (const k in a) v[k] = persegue(v[k], a[k], dt, 2.8); const p = { ...v }; p.az += lim(g.passo(dt), -30, 30) + (reduzido ? 0 : 1.6 * Math.sin(t * .4)); aplicar(p, { passo: 0, chove: 0, noite: n === 5 ? .35 : .8, sinais: 1 }, t, asp); obj.sombra.visible = false; }, depois() { obj.sombra.visible = true; } }); }
  eng.acorda(); return { eng, cena, camera, aplicar, R, obj };
}
