import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { weld, quantize, reorder, prune, dedup } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'; import zlib from 'zlib'; import fs from 'fs';
await MeshoptEncoder.ready; const [,, ent, sai, semUv=''] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(ent);
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  const c = p.getAttribute('COLOR_0'), n = c.getCount(), a = new Uint8Array(n*4), v = [];
  for (let i=0;i<n;i++){ c.getElement(i,v); for(let k=0;k<3;k++) a[i*4+k]=Math.round(Math.sqrt(Math.max(0,Math.min(1,v[k])))*255); a[i*4+3]=255; }  // cor guardada em raiz
  p.setAttribute('COLOR_0', doc.createAccessor().setType('VEC4').setArray(a).setNormalized(true).setBuffer(doc.getRoot().listBuffers()[0]));
  const l = p.getAttribute('_LUZ');
  if (l) { const b = new Uint8Array(n*4); for (let i=0;i<n;i++){ l.getElement(i,v); for(let k=0;k<3;k++) b[i*4+k]=Math.round(Math.max(0,Math.min(1,v[k]))*255);} p.setAttribute('_LUZ', doc.createAccessor().setType('VEC4').setArray(b).setNormalized(true).setBuffer(doc.getRoot().listBuffers()[0])); }
  for (const s of p.listSemantics()) if (/^COLOR_[1-9]|TANGENT/.test(s)) p.setAttribute(s, null);
}
await doc.transform(dedup(), weld(), prune({keepAttributes:true}), reorder({encoder: MeshoptEncoder}), quantize({pattern: /^(POSITION|NORMAL|TEXCOORD_0)$/, quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12}));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
const bin = await io.writeBinary(doc); fs.writeFileSync(sai, bin);
for (const m of doc.getRoot().listMeshes()) console.log(m.getName(), m.listPrimitives().map(p=>p.getMaterial().getName()+':'+p.getAttribute('POSITION').getCount()+'v '+p.getIndices().getCount()/3+'t '+p.listSemantics()).join(' | '));
console.log(bin.length, 'gz', zlib.gzipSync(bin).length);
