import sys; sys.path.insert(0, '/home/claude/3d')
from assar import *; import laje
from PIL import Image
import cv2
Q = float(sys.argv[1]) if len(sys.argv) > 1 else 1
def exporta(arq):
    for o in bpy.data.objects: o.select_set(o.type == 'MESH')
    bpy.ops.export_scene.gltf(filepath=arq, use_selection=True, export_attributes=True, export_yup=True, export_texcoords=True, export_vertex_color='ACTIVE')
O = laje.construir('laje'); sc = cena(16); sc.cycles.use_denoising = False
for n in ('rolo', 'cupula'): O[n].hide_render = True
uv_plano(O['chao'], -2.8, 3, -2.4, 2.2)
L = [lampada(-.25, 1.89, -2.0, 26, .1), lampada(.4, -.2, -.75, 46, .25)]
R = {n: [] for n in ('chao', 'predio', 'quarto', 'mureta', 'caixa', 'balde')}
for passo in ('ceu', 'lamp'):
    ceu('#ffffff', 0 if passo == 'lamp' else 1)
    for l in L: l.hide_render = passo == 'ceu'
    for n in R:
        t = time.time(); a = assar_tex(O[n], 768, 608, int(200*Q)) if n == 'chao' else assar_vert(O[n], int(300*Q)); R[n].append(a); print('ASSOU', passo, n, round(a.mean(), 3), f'{time.time()-t:.0f}s', flush=True)
for n in R:
    r = [cod(R[n][0], 1.1), cod(R[n][1], 1.4), cod(R[n][0], 1.1)]
    if n == 'chao': im = cv2.fastNlMeansDenoisingColored((np.stack(r, 2)*255).astype('uint8'), None, 5, 5, 5, 11); Image.fromarray(im).save('luz-chao.png')
    else: grava_vert(O[n], r)
exporta('laje-bruta.glb')
O = laje.construir('piscina'); sc = cena(16); sc.cycles.use_denoising = False; ceu('#ffffff', 1)
for n in O:
    t = time.time(); a = cod(assar_vert(O[n], int(300*Q)), 1.1); grava_vert(O[n], [a, a*0, a]); print('ASSOU', n, f'{time.time()-t:.0f}s', flush=True)
exporta('piscina-bruta.glb')
