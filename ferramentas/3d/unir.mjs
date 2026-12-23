// devolve a cor às peças que não passaram pelo forno por vértice (a exportação só leva a cor "ativa")
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS), [a, b, c] = process.argv.slice(2), A = await io.read(a), B = await io.read(b);
for (const n of A.getRoot().listNodes()) { const m = n.getMesh(); if (!m) continue; const o = B.getRoot().listNodes().find(x => x.getName() === n.getName() && x.getMesh());
  m.listPrimitives().forEach((p, i) => { const q = o.getMesh().listPrimitives()[i], ca = p.getAttribute('COLOR_0'), cb = q.getAttribute('COLOR_0'); const uni = x => { const v = [], w = []; x.getElement(0, w); for (let k = 0; k < x.getCount(); k += 7) { x.getElement(k, v); if (Math.abs(v[0] - 1) + Math.abs(v[1] - 1) + Math.abs(v[2] - 1) > .01) return false; } return true; };
    const br = !ca || uni(ca); console.log(n.getName(), i, ca?.getCount(), cb.getCount(), br ? 'branca' : 'ok');
    if (br) { if (ca && ca.getCount() !== cb.getCount()) { console.log('  DIFERENTE'); } else { ca.setArray(cb.getArray().slice()).setNormalized(cb.getNormalized()); } } }); }
// tapete: a sombra do balde caiu nos poucos pontos do meio; usa a luz da borda
for (const n of A.getRoot().listNodes().filter(n => n.getName() === 'quarto')) for (const p of n.getMesh().listPrimitives()) { const P = p.getAttribute('POSITION'), Z = p.getAttribute('_LUZ'); if (!Z) continue; const v = [], t = n.getTranslation(); let k = 0; const perto = [], borda = [0, 0, 0]; let nb = 0;
  for (let i = 0; i < P.getCount(); i++) { P.getElement(i, v); const r = Math.hypot(v[0] + t[0] - .62, v[2] + t[2] - .1), y = v[1] + t[1]; if (y > -2.9 || r > 1.1) continue; const l = []; Z.getElement(i, l); if (r > .6) { l.forEach((q, j) => borda[j] += q); nb++; } else perto.push(i); }
  for (const i of perto) Z.setElement(i, borda.map(q => q / nb)); console.log('tapete', perto.length, nb, borda.map(q => q / nb)); }
await io.write(c, A);
