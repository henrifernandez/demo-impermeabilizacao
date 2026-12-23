"""Ferramentas de modelagem: peças com quina arredondada e cor por vértice, juntadas em grupos."""
import bpy, bmesh, math, random
from mathutils import Matrix, Vector, noise
rnd = random.Random(7)

def limpar():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c]

def varia(c, q):
    k = 1 + rnd.uniform(-q, q); return [min(1, max(0, x*k)) for x in c]

class Grupo:
    def __init__(s, nome):
        s.nome, s.bm = nome, bmesh.new()
        s.cor = s.bm.loops.layers.float_color.new('Color')
        s.mats, s.pilha = [], [Matrix()]
    # transformações empilhadas: with g.em(x, y, z, giro): ...
    def em(s, x=0, y=0, z=0, rz=0, rx=0, ry=0, esc=1):
        g = s
        class Ctx:
            def __enter__(c): g.pilha.append(g.pilha[-1] @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rz), 4, 'Z') @ Matrix.Rotation(math.radians(ry), 4, 'Y') @ Matrix.Rotation(math.radians(rx), 4, 'X') @ Matrix.Scale(esc, 4)); return g
            def __exit__(c, *a): g.pilha.pop()
        return Ctx()
    def mat(s, m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def pinta(s, faces, cor, mat='fosco', liso=False, q=.0):
        c = lin(cor) if isinstance(cor, str) else cor
        if q: c = varia(c, q)
        i = s.mat(mat)
        for f in faces:
            f.material_index = i; f.smooth = liso
            for l in f.loops: l[s.cor] = (*c, 1)
    def junta(s, bm2, cor, mat='fosco', liso=False, q=0, corf=None):
        me = bpy.data.meshes.new('t'); bm2.to_mesh(me); bm2.free()
        me.transform(s.pilha[-1])
        n = len(s.bm.faces); s.bm.from_mesh(me); bpy.data.meshes.remove(me)
        s.bm.faces.ensure_lookup_table(); novas = s.bm.faces[n:]
        s.pinta(novas, cor, mat, liso, q)
        if corf:
            inv = s.pilha[-1].inverted().to_3x3()
            for f in novas:
                c = corf(inv @ f.normal, f)
                if c:
                    c = lin(c) if isinstance(c, str) else c
                    for l in f.loops: l[s.cor] = (*c, 1)
        return novas
    def caixa(s, x, y, z, sx, sy, sz, cor, b=.012, mat='fosco', q=.0, seg=2, corf=None, base=True, sub=0):
        """centro em x,y; z é a base (ou o centro, com base=False)"""
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
        if sub: b = 0; bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=sub, use_grid_fill=True)
        b = min(b, min(sx, sy, sz)*.45)
        if b > .0005: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=seg, profile=.5, affect='EDGES')
        bmesh.ops.translate(bm, vec=(x, y, z + (sz/2 if base else 0)), verts=bm.verts)
        return s.junta(bm, cor, mat, False, q, corf)
    def almofada(s, x, y, z, sx, sy, sz, cor, mat='fosco', q=0, inch=.35):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(sx, sy, sz)*.42, segments=4, profile=.5, affect='EDGES')
        for v in bm.verts:
            u, w = 2*v.co.x/sx, 2*v.co.y/sy
            v.co.z *= 1 + inch*(1-min(1, u*u))*(1-min(1, w*w))
        bmesh.ops.translate(bm, vec=(x, y, z+sz/2), verts=bm.verts)
        return s.junta(bm, cor, mat, True, q)
    def cil(s, x, y, z, r, h, cor, r2=None, n=20, b=.006, mat='fosco', q=0, liso=True):
        r2 = r if r2 is None else r2; b = min(b, h*.4, r*.4 if r else b)
        perf = [(0, 0), (max(0, r-b), 0), (r, b), (r2, h-b), (max(0, r2-b), h), (0, h)]
        return s.torno(x, y, z, perf, cor, n, mat, q, liso)
    def torno(s, x, y, z, perf, cor, n=24, mat='fosco', q=0, liso=True):
        bm = bmesh.new(); aneis = []
        for r, h in perf:
            if r <= 1e-5: aneis.append([bm.verts.new((0, 0, h))])
            else: aneis.append([bm.verts.new((r*math.cos(2*math.pi*i/n), r*math.sin(2*math.pi*i/n), h)) for i in range(n)])
        for a, c in zip(aneis, aneis[1:]):
            for i in range(n):
                j = (i+1) % n
                vs = [a[0], c[j], c[i]] if len(a) == 1 else [a[i], a[j], c[0]] if len(c) == 1 else [a[i], a[j], c[j], c[i]]
                if len(set(vs)) > 2:
                    try: bm.faces.new(vs)
                    except ValueError: pass
        bmesh.ops.translate(bm, vec=(x, y, z), verts=bm.verts)
        fs = s.junta(bm, cor, mat, liso, q)
        if liso:
            for f in fs:
                if abs((s.pilha[-1].to_3x3().inverted() @ f.normal).z) > .97: f.smooth = False
        return fs
    def bola(s, x, y, z, r, cor, esc=(1, 1, 1), sub=2, mat='fosco', q=0, ruido=0, liso=True):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
        k = rnd.uniform(0, 99)
        if ruido:
            for v in bm.verts: v.co *= 1 + ruido*noise.noise(v.co*(1.7/r)+Vector((k, k, k)))
        bmesh.ops.scale(bm, vec=esc, verts=bm.verts); bmesh.ops.translate(bm, vec=(x, y, z), verts=bm.verts)
        return s.junta(bm, cor, mat, liso, q)
    def tubo(s, pts, r, cor, n=8, mat='fosco', q=0, r2=None):
        pts = [Vector(p) for p in pts]; bm = bmesh.new(); aneis = []; up = None
        for i, p in enumerate(pts):
            d = (pts[min(i+1, len(pts)-1)] - pts[max(i-1, 0)]).normalized()
            if up is None: up = Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0))
            a = d.cross(up).normalized(); up = a.cross(d).normalized()
            rr = r if r2 is None else r + (r2-r)*i/(len(pts)-1)
            aneis.append([bm.verts.new(p + rr*(a*math.cos(2*math.pi*k/n)+up*math.sin(2*math.pi*k/n))) for k in range(n)])
        for a, c in zip(aneis, aneis[1:]):
            for k in range(n): bm.faces.new([a[k], a[(k+1) % n], c[(k+1) % n], c[k]])
        bm.faces.new(aneis[0][::-1]); bm.faces.new(aneis[-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        return s.junta(bm, cor, mat, True, q)
    def placa(s, pts, cor, mat='fosco', esp=0, q=0):
        """polígono no espaço; esp dá espessura para baixo da normal"""
        bm = bmesh.new(); f = bm.faces.new([bm.verts.new(p) for p in pts])
        if esp:
            bm.normal_update(); nn = f.normal.copy()
            r = bmesh.ops.extrude_face_region(bm, geom=[f]); vs = [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]
            bmesh.ops.translate(bm, vec=-nn*esp, verts=vs); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        return s.junta(bm, cor, mat, False, q)
    def objeto(s, mats):
        bmesh.ops.triangulate(s.bm, faces=[f for f in s.bm.faces if len(f.verts) > 4])
        me = bpy.data.meshes.new(s.nome); s.bm.to_mesh(me); s.bm.free()
        for m in s.mats: me.materials.append(mats[m])
        ob = bpy.data.objects.new(s.nome, me); bpy.context.scene.collection.objects.link(ob); return ob

def material(nome, rug=.85, metal=0, emi=None, alfa=1):
    m = bpy.data.materials.new(nome); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Color'
    nt.links.new(a.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    if alfa < 1: b.inputs['Alpha'].default_value = alfa
    return m

def cena(amostras=24, larg=900, alt=700):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = amostras
    sc.cycles.use_denoising = True; sc.render.resolution_x, sc.render.resolution_y = larg, alt; sc.render.threads_mode = 'AUTO'
    sc.cycles.max_bounces = 5; sc.view_settings.view_transform = 'AgX'
    if not sc.world: sc.world = bpy.data.worlds.new('w')
    sc.world.use_nodes = True; return sc

def ceu(cor, forca):
    n = bpy.context.scene.world.node_tree.nodes.get('Background'); n.inputs[0].default_value = (*lin(cor), 1); n.inputs[1].default_value = forca

def foto(arq, de, para, lente=45):
    sc = bpy.context.scene; cam = bpy.data.objects.get('cam')
    if not cam: cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam)
    cam.data.lens = lente; cam.location = de; cam.rotation_euler = (Vector(para)-Vector(de)).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = cam; sc.render.filepath = arq; bpy.ops.render.render(write_still=True)

def sol(rot, forca, cor='#ffe9c8', ang=2):
    l = bpy.data.lights.new('sol', 'SUN'); l.energy = forca; l.color = lin(cor); l.angle = math.radians(ang)
    o = bpy.data.objects.new('sol', l); o.rotation_euler = [math.radians(a) for a in rot]; bpy.context.scene.collection.objects.link(o); return o
