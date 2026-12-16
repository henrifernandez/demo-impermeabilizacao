#!/usr/bin/env python3
"""Gera os dois desenhos (laje e piscina) e monta o index.html da demo a partir do index.tpl.html.

Para mudar texto ou layout fora dos desenhos, edite index.tpl.html (não o index.html) e rode:
    python3 ferramentas/desenho/gerar.py
Depois refaça as páginas de lead com novo_lead.py --sobrescrever.
"""
import random
from pathlib import Path

AQUI = Path(__file__).parent
DEMO = AQUI.parent.parent  # raiz da demo
random.seed(7)


def n(v):
    return f'{v:.1f}'.rstrip('0').rstrip('.')


def cruzam(a, b):
    """Testa se dois segmentos se cruzam (fora das pontas)."""
    (p1, p2), (p3, p4) = a, b
    def o(p, q, r):
        return (q[0]-p[0])*(r[1]-p[1]) - (q[1]-p[1])*(r[0]-p[0])
    return (o(p1, p2, p3) * o(p1, p2, p4) < 0) and (o(p3, p4, p1) * o(p3, p4, p2) < 0)


def chamadas(pontos):
    segs = [((x, y), (486, cy)) for _, x, y, cy in pontos]
    for i in range(len(segs)):
        for j in range(i + 1, len(segs)):
            assert not cruzam(segs[i], segs[j]), (pontos[i][0], pontos[j][0])
    linhas = []
    for num, x, y, cy in pontos:
        linhas.append(
            f'                <g class="chamada" data-n="{num}"><path d="M{n(x)} {n(y)}L486 {cy}"/>'
            f'<circle class="ponto" cx="{n(x)}" cy="{n(y)}" r="2.6"/><circle cx="486" cy="{cy}" r="15"/>'
            f'<text x="486" y="{cy}">{num}</text></g>')
    return '\n'.join(linhas)


PADROES = '''                <pattern id="{p}-concreto" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <path class="hachura" d="M0 0V12"/>
                </pattern>
                <pattern id="{p}-brita" width="23" height="17" patternUnits="userSpaceOnUse">
                  <circle class="grao" cx="5" cy="6" r="1.6"/><circle class="grao" cx="16" cy="12" r="2.2"/><circle class="grao" cx="19" cy="3" r="1"/>
                </pattern>
                <pattern id="{p}-argamassa" width="7" height="7" patternUnits="userSpaceOnUse">
                  <rect class="pat-fundo" width="7" height="7"/><circle class="grao" cx="2" cy="2" r=".7"/><circle class="grao" cx="5.5" cy="5" r=".6"/>
                </pattern>'''


def laje():
    f = lambda x: 234 + (x - 72) * 8 / 368          # topo da regularização (caimento para a direita)
    D = 440
    reg = f'M72 250H{D}V{n(f(D))}L72 {n(f(72))}Z'
    primer = f'M72 182V{n(f(72))}L{D} {n(f(D))}'
    manta = f'M72 182H80V{n(f(80)-8)}L{D} {n(f(D)-8)}V{n(f(D))}L72 {n(f(72))}Z'
    prot = f'M80 192H86V{n(f(86)-21)}L{D} {n(f(D)-21)}V{n(f(D)-8)}L80 {n(f(80)-8)}Z'
    piso = f'M86 {n(f(86)-31)}L{D} {n(f(D)-31)}V{n(f(D)-21)}L86 {n(f(86)-21)}Z'
    juntas = ''.join(f'M{x} {n(f(x)-31)}V{n(f(x)-21)}' for x in range(130, D, 44))
    chuva = ''.join(f'M{random.randint(110, 420)} {random.randint(26, 150)}l-5 13' for _ in range(26))
    gotas = []
    for i, (x, topo) in enumerate(((180, 60), (290, 44), (372, 66))):
        base = topo + 17.5
        d = f(x) - 31 - base
        gotas.append(f'                <path class="gota" style="--g:{i};--d:{n(d)}px" d="M{x} {topo}c3 5 6 8.5 6 11.5a6 6 0 0 1-12 0c0-3 3-6.5 6-11.5Z"/>')
    pts = [
        (6, 350, f(350) - 26, 150),
        (5, 375, f(375) - 14.5, 186),
        (4, 400, f(400) - 4, 222),
        (3, 414, f(414), 258),
        (2, 426, (f(426) + 250) / 2, 294),
        (1, 420, 275, 330),
    ]
    return f'''            <!-- Corte A: laje impermeabilizada (foco impermeabilizacao). Gerado por gerar.py -->
            <svg class="corte corte-laje" viewBox="0 18 520 336" role="img" data-c-attr="aria-label:corte.desenhoAlt" focusable="false">
              <defs>
{PADROES.format(p="laje")}
                <pattern id="laje-tijolo" width="24" height="16" patternUnits="userSpaceOnUse">
                  <path class="hachura" d="M0 .5H24M0 8.5H24M6 .5V8.5M18 8.5V16.5"/>
                </pattern>
              </defs>

              <g class="chuva" aria-hidden="true"><path d="{chuva}"/></g>

              <g class="camada" data-n="1" style="--i:0">
                <path class="fundo-branco" d="M24 250H{D}V300H24Z"/>
                <path fill="url(#laje-concreto)" d="M24 250H{D}V300H24Z"/>
                <path fill="url(#laje-brita)" class="contorno" d="M24 250H{D}V300H24Z"/>
              </g>
              <g class="alvenaria" aria-hidden="true">
                <path class="fundo-branco" d="M24 70H72V250H24Z"/>
                <path fill="url(#laje-tijolo)" class="contorno" d="M24 70H72V250H24Z"/>
                <path class="rufo" d="M16 62H80V70H16Z M16 70V76M80 70V76"/>
              </g>
              <g class="camada" data-n="2" style="--i:1"><path fill="url(#laje-argamassa)" class="contorno" d="{reg}"/></g>
              <g class="camada" data-n="3" style="--i:2"><path class="primer" d="{primer}"/></g>
              <g class="camada camada-marca" data-n="4" style="--i:3"><path class="manta" d="{manta}"/></g>
              <g class="camada" data-n="5" style="--i:4"><path fill="url(#laje-argamassa)" class="contorno" d="{prot}"/></g>
              <g class="camada" data-n="6" style="--i:5"><path class="piso" d="{piso}"/><path class="junta" d="{juntas}"/></g>

              <g class="interrupcao" aria-hidden="true"><path d="M{D} 186V256l-7 5 14 8-7 5V310"/></g>

              <g class="cota" aria-hidden="true">
                <path d="M15 182V{n(f(72))}M9 182H24M9 {n(f(72))}H24"/>
                <text x="11" y="{n((182 + f(72)) / 2)}" transform="rotate(-90 11 {n((182 + f(72)) / 2)})" text-anchor="middle" data-c="corte.cota">30 cm</text>
              </g>

              <g class="gotas" aria-hidden="true">
{chr(10).join(gotas)}
              </g>

              <g class="chamadas" aria-hidden="true">
{chamadas(pts)}
              </g>
            </svg>'''


def piscina():
    D = 440
    juntas = ''.join(f'M149 {y}h8' for y in range(127, 271, 9)) + ''.join(f'M{x} 271v8' for x in range(166, D, 9))
    ondas = []
    for y in range(168, 262, 16):
        x = 166 + (y % 3) * 14
        while x < 425:
            w = random.choice([18, 26, 34])
            if x + w > 432:
                break
            ondas.append(f'M{x} {y}q{n(w/4)} -3 {n(w/2)} 0t{n(w/2)} 0')
            x += w + random.choice([14, 22, 30])
    pts = [
        (6, 158, 104, 120),
        (5, 360, 275, 214),
        (4, 385, 281.5, 248),
        (3, 405, 288, 282),
        (2, 420, 296, 316),
        (1, 428, 315, 350),
    ]
    return f'''            <!-- Corte B: borda de piscina de alvenaria (foco piscinas). Gerado por gerar.py -->
            <svg class="corte corte-piscina" viewBox="0 84 520 284" role="img" data-c-attr="aria-label:corte.desenhoAlt" focusable="false">
              <defs>
{PADROES.format(p="pisc")}
                <pattern id="pisc-terra" width="18" height="14" patternUnits="userSpaceOnUse">
                  <circle class="grao" cx="3" cy="4" r="1"/><path class="hachura" d="M10 10l4-3"/><circle class="grao" cx="14" cy="2" r=".8"/>
                </pattern>
              </defs>

              <g class="terreno" aria-hidden="true">
                <path fill="url(#pisc-terra)" d="M0 110H96V330H{D}V362H0Z"/>
                <path class="piso-externo" d="M0 102H84V110H0Z"/>
              </g>

              <g class="camada" data-n="1" style="--i:0">
                <path class="fundo-branco" d="M96 110H128V300H{D}V330H96Z"/>
                <path fill="url(#pisc-concreto)" d="M96 110H128V300H{D}V330H96Z"/>
                <path fill="url(#pisc-brita)" class="contorno" d="M96 110H128V300H{D}V330H96Z"/>
              </g>
              <g class="camada" data-n="2" style="--i:1"><path fill="url(#pisc-argamassa)" class="contorno" d="M128 110H136V292H{D}V300H128Z"/></g>
              <g class="camada camada-marca" data-n="3" style="--i:2"><path class="manta" d="M136 110H144V284H{D}V292H136Z"/></g>
              <g class="camada" data-n="4" style="--i:3"><path class="contorno fundo-claro" d="M144 110H149V279H{D}V284H144Z"/></g>
              <g class="camada" data-n="5" style="--i:4"><path class="piso" d="M149 118H157V271H{D}V279H149Z"/><path class="junta" d="{juntas}"/></g>
              <g class="camada" data-n="6" style="--i:5">
                <path class="borda" d="M84 98H158a6 6 0 0 1 6 6v0a6 6 0 0 1-6 6H84Z"/>
                <path fill="url(#pisc-argamassa)" d="M84 98H158a6 6 0 0 1 6 6v0a6 6 0 0 1-6 6H84Z" class="contorno"/>
              </g>

              <g class="agua" aria-hidden="true">
                <path class="nivel" d="M157 150H{D}"/>
                <path class="ondas" d="{''.join(ondas)}"/>
                <path class="marcador" d="M372 140h14l-7 9Z"/>
                <text x="392" y="146" data-c="corte.cota">Nível</text>
              </g>

              <g class="interrupcao" aria-hidden="true"><path d="M{D} 262V290l-7 5 14 8-7 5V346"/></g>

              <g class="chamadas" aria-hidden="true">
{chamadas(pts)}
              </g>
            </svg>'''


def montar():
    tpl = (AQUI / 'index.tpl.html').read_text(encoding='utf-8')
    tpl = tpl.replace('{{SVG_LAJE}}', laje()).replace('{{SVG_PISC}}', piscina())
    assert '{{' not in tpl
    (DEMO / 'index.html').write_text(tpl, encoding='utf-8')
    print('index.html montado')


if __name__ == '__main__':
    montar()
