import sys; sys.path.insert(0,'/home/claude/3d')
import bpy, laje
from assar import uv_plano
O=laje.construir('laje'); uv_plano(O['chao'],-2.8,3,-2.4,2.2)
for o in bpy.data.objects:
    if o.type=='MESH': ca=o.data.color_attributes; ca.active_color=ca['Color']; ca.render_color_index=ca.find('Color')
    o.select_set(o.type=='MESH')
bpy.ops.export_scene.gltf(filepath='/home/claude/3d/laje-cor.glb',use_selection=True,export_attributes=True,export_yup=True,export_texcoords=True,export_vertex_color='ACTIVE')
