"""Assa as luzes: R = céu sem telhado, G = lâmpadas, B = céu com telhado. Piso e paredes em textura; o resto, por vértice."""
import sys, time; sys.path.insert(0, '/home/claude/3d')
import bpy, numpy as np, math
from m3 import *

def uv_plano(ob, x0, x1, y0, y1):
    me = ob.data; uv = me.uv_layers.new(name='UVMap'); co = np.empty(len(me.vertices)*3, 'f'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    li = np.empty(len(me.loops), 'i'); me.loops.foreach_get('vertex_index', li); p = co[li]
    uv.data.foreach_set('uv', np.stack([(p[:, 0]-x0)/(x1-x0), (p[:, 1]-y0)/(y1-y0)], 1).astype('f').ravel())

def uv_inteligente(ob, margem=.004):
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    ob.data.uv_layers.new(name='UVMap'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=margem, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')

def assar_tex(ob, larg, alt, am):
    img = bpy.data.images.new('b', larg, alt, float_buffer=True); img.colorspace_settings.name = 'Non-Color'
    for m in ob.data.materials:
        n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; m.node_tree.nodes.active = n; n.name = 'alvo'
    bpy.context.scene.cycles.samples = am; seleciona(ob)
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=6, target='IMAGE_TEXTURES')
    a = np.empty(larg*alt*4, 'f'); img.pixels.foreach_get(a); bpy.data.images.remove(img)
    for m in ob.data.materials: m.node_tree.nodes.remove(m.node_tree.nodes['alvo'])
    return a.reshape(alt, larg, 4)[::-1, :, :3].mean(2)

def seleciona(ob):
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob

def assar_vert(ob, am):
    me = ob.data
    if 'tmp' not in me.color_attributes: me.color_attributes.new('tmp', 'FLOAT_COLOR', 'CORNER')
    me.color_attributes.active_color = me.color_attributes['tmp']; bpy.context.scene.cycles.samples = am; seleciona(ob)
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS')
    a = np.empty(len(me.loops)*4, 'f'); me.color_attributes['tmp'].data.foreach_get('color', a); a = a.reshape(-1, 4)[:, :3].mean(1)
    # média por vértice e normal parecida, para tirar o ruído sem borrar as quinas
    li = np.empty(len(me.loops), 'i'); me.loops.foreach_get('vertex_index', li)
    nn = np.array([l.normal[:] for l in me.corner_normals] if False else [c.vector[:] for c in me.corner_normals], 'f')
    ch = np.concatenate([li[:, None], np.round(nn*2).astype('i')], 1); _, inv = np.unique(ch, axis=0, return_inverse=True); inv = inv.ravel()
    s = np.bincount(inv, a)/np.bincount(inv); return s[inv]

def grava_vert(ob, rgb):
    me = ob.data
    if 'tmp' in me.color_attributes: me.color_attributes.remove(me.color_attributes['tmp'])
    at = me.attributes.new('_LUZ', 'FLOAT_VECTOR', 'CORNER'); at.data.foreach_set('vector', np.stack(rgb, 1).astype('f').ravel())
    me.color_attributes.active_color = me.color_attributes['Color']; me.color_attributes.render_color_index = me.color_attributes.find('Color')

def cod(a, mx): return np.clip(np.sqrt(np.clip(a, 0, None)/mx), 0, 1)   # raiz: guarda mais detalhe no escuro

def lampada(x, y, z, w, r=.18):
    l = bpy.data.lights.new('l', 'POINT'); l.energy = w; l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = (x, y, z); bpy.context.scene.collection.objects.link(o); return o
