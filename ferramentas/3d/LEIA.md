# Laje e piscina em 3D

O site usa só a pasta `3d/`. Aqui ficam as fontes.

- `laje.py` modela a laje e a piscina no Blender (`pip install bpy`), `assar_laje.py` calcula a luz, `exporta_laje.py` e `unir.mjs laje-bruta.glb laje-cor.glb laje-unida.glb` devolvem as cores, `sinais.py` desenha as manchas.
- `comprimir.mjs` e depois `gzip -9 -c laje.glb > ../../3d/laje.bin`.
- `web/laje3d.js` é a cena. `npm install` e `construir.sh laje3d Laje3D ../../3d/laje3d.js` geram o arquivo do site.
- Os scripts usam a pasta `/home/claude/3d` como pasta de trabalho.

A manta segue `direcao.corMarca` do conteudo.js ou do lead.js. `?desenho` no endereço mostra o corte desenhado, que também aparece sem WebGL 2 ou com economia de dados.
