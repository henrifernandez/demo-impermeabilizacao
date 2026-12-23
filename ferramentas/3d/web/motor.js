/* Motor dos palcos 3D: um só canvas, que muda de lugar conforme a seção visível. */
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const mist = (a, b, t) => a + (b - a) * t;
export const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const suave = t => { t = lim(t); return t * t * (3 - 2 * t); };
export const persegue = (a, b, dt, v = 4) => reduzido ? b : a + (b - a) * (1 - Math.exp(-v * dt));

export async function baixarModelo(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
  let buf = await r.arrayBuffer(); const c = new Uint8Array(buf, 0, 2);
  if (c[0] === 31 && c[1] === 139) buf = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(buf, '');
}
export const textura = url => new Promise((ok, no) => new T.TextureLoader().load(url, t => { t.flipY = false; t.colorSpace = T.NoColorSpace; t.anisotropy = 4; ok(t); }, undefined, no));

/* Câmera descrita como num roteiro: para onde olha, de que lado, de que altura e quanto cabe no quadro. */
export function enquadrar(cam, p, asp) {
  const fov = p.fov || 28, v = Math.tan(fov * Math.PI / 360), d = Math.max(p.larg / (2 * v * asp), p.alt / (2 * v));
  const az = p.az * Math.PI / 180, el = p.el * Math.PI / 180;
  cam.fov = fov; cam.near = Math.max(.2, d - 24); cam.far = d + 45;
  cam.position.set(p.x + d * Math.cos(el) * Math.sin(az), p.y + d * Math.sin(el), p.z + d * Math.cos(el) * Math.cos(az));
  cam.lookAt(p.x, p.y, p.z);
}
export const entre = (a, b, t) => { const o = {}; for (const k in a) o[k] = typeof a[k] === 'number' ? mist(a[k], b[k] ?? a[k], t) : a[k]; return o; };

export function motor({ cena, camera, sombra = true }) {
  const tela = document.createElement('canvas'); tela.className = 'palco3d__tela'; tela.setAttribute('aria-hidden', 'true');
  const r = new T.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setClearColor(0, 0); r.shadowMap.enabled = sombra; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  r.toneMapping = T.NeutralToneMapping;
  const palcos = []; let atual = null, ant = 0, rodando = false, dpr = Math.min(devicePixelRatio || 1, 2), piso = Math.min(dpr, 1.5), L = 0, A = 0, medias = [], leve = false;
  const visivel = p => { const b = p.el.getBoundingClientRect(), h = innerHeight; p.caixa = b; return Math.max(0, Math.min(b.bottom, h) - Math.max(b.top, 0)) * Math.min(1, b.width); };
  function mede() { const w = atual.el.clientWidth, h = atual.el.clientHeight; if (w !== L || h !== A || r.getPixelRatio() !== dpr) { L = w; A = h; r.setPixelRatio(dpr); r.setSize(w, h, false); } }
  function desenha(dt, agora) { mede(); if (!L || !A) return; camera.aspect = L / A; atual.quadro(dt, agora / 1000, L / A, L, A); camera.updateProjectionMatrix(); r.render(cena, camera); atual.depois?.(L, A); }
  function troca(p) {
    if (atual && r.domElement.parentNode) {  // deixa uma foto do último quadro no palco que sai
      const f = atual.foto || (atual.foto = Object.assign(document.createElement('canvas'), { className: 'palco3d__tela' })); desenha(0, performance.now());
      f.width = tela.width; f.height = tela.height; f.getContext('2d').drawImage(tela, 0, 0); atual.el.prepend(f);
    }
    atual = p; L = 0; p.el.prepend(tela); p.entrou?.(); desenha(0, performance.now()); p.foto?.remove(); p.el.classList.add('palco3d--pronto');
  }
  function laco(agora) {
    let melhor = null, area = 8; for (const p of palcos) { const v = visivel(p) * (p === atual ? 1.15 : 1); if (v > area) { area = v; melhor = p; } }
    if (!melhor || document.hidden) { rodando = false; ant = 0; return; }
    requestAnimationFrame(laco);
    if (melhor !== atual) troca(melhor);
    const dt = ant ? Math.min(.1, (agora - ant) / 1000) : .016; ant = agora; desenha(dt, agora);
    medias.push(dt); if (medias.length > 50) { const m = medias.sort((a, b) => a - b)[25]; medias = [];  // aparelho lento: primeiro alivia a sombra, depois a nitidez, nunca abaixo de 1,5
      if (m > 1 / 34) { if (!leve) leve = true; else if (dpr > piso) dpr = Math.max(piso, dpr - .25); } }
  }
  const acorda = () => { if (!rodando) { rodando = true; medias = []; requestAnimationFrame(laco); } };
  addEventListener('scroll', acorda, { passive: true }); addEventListener('resize', acorda); document.addEventListener('visibilitychange', acorda);
  tela.addEventListener('webglcontextlost', e => { e.preventDefault(); });
  return { r, tela, acorda, get leve() { return leve; }, sombras() { r.shadowMap.needsUpdate = true; }, palco(p) { palcos.push(p); p.el.classList.add('palco3d'); acorda(); return p; } };
}

/* Arrastar para os lados gira; a rolagem da página continua normal. */
export function girar(el, aoSoltar) {
  const g = { v: 0, alvo: 0 }; let x0 = null, a0 = 0, andou = 0; el.style.touchAction = 'pan-y';
  el.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; x0 = e.clientX; a0 = g.alvo; andou = 0; });
  addEventListener('pointermove', e => { if (x0 === null) return; andou = Math.max(andou, Math.abs(e.clientX - x0)); g.alvo = a0 - (e.clientX - x0) * .35; });
  const fim = e => { if (x0 === null) return; x0 = null; if (andou < 6 && e.type === 'pointerup') aoSoltar?.(e); };
  addEventListener('pointerup', fim); addEventListener('pointercancel', fim);
  g.passo = dt => (g.v = persegue(g.v, g.alvo, dt, 7)); return g;
}
