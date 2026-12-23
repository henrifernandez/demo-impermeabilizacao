import sys, math; sys.path.insert(0, '/home/claude/3d')
from m3 import *
import m3
from casa import cama, criado, vaso, quadro, tabuas, folhagem, folha
X0, X1, Y0, Y1 = -3, 3, -2.4, 2.4      # planta da laje
ESP = .2                                 # laje
RX, RY = 1.55, 1.35                      # ralo
PASSO = .36                              # degrau entre uma camada e outra, na frente
CONC, ARG, MARCA, PRETO = '#A9ABA6', '#C9C7BE', '#FFC21A', '#17191B'

def caim(x, y, alto, baixo):
    d = min(1, math.hypot((x-RX)/4.6, (y-RY)/4)); return baixo + (alto-baixo)*d

def chapa(g, x0, x1, y0, y1, z0, z1, cor, mat='fosco', nx=24, ny=20, q=0, furo=.1):
    """placa com fundo z0(x,y) e topo z1(x,y): acompanha o caimento"""
    f = lambda z, x, y: z(x, y) if callable(z) else z
    bm = bmesh.new(); xs = [x0+(x1-x0)*i/nx for i in range(nx+1)]; ys = [y0+(y1-y0)*j/ny for j in range(ny+1)]
    T = [[bm.verts.new((x, y, f(z1, x, y))) for y in ys] for x in xs]; B = [[bm.verts.new((x, y, f(z0, x, y))) for y in ys] for x in xs]
    for i in range(nx):
        for j in range(ny):
            cx, cy = (xs[i]+xs[i+1])/2, (ys[j]+ys[j+1])/2
            if furo and abs(cx-RX) < furo and abs(cy-RY) < furo: continue
            bm.faces.new([T[i][j], T[i+1][j], T[i+1][j+1], T[i][j+1]])
    for i in range(nx):
        bm.faces.new([B[i][0], B[i+1][0], T[i+1][0], T[i][0]]); bm.faces.new([T[i][ny], T[i+1][ny], B[i+1][ny], B[i][ny]])
    for j in range(ny):
        bm.faces.new([T[0][j], T[0][j+1], B[0][j+1], B[0][j]]); bm.faces.new([B[nx][j], B[nx][j+1], T[nx][j+1], T[nx][j]])
    return g.junta(bm, cor, mat, False, q)

def laje():
    G = {n: Grupo(n) for n in ('predio', 'chao', 'quarto', 'mureta', 'caixa', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c6r', 'rolo', 'ralo', 'balde')}
    # ---- quarto embaixo
    p, q = G['predio'], G['quarto']; ZP = -2.95
    TI = '#B4603F'
    def tijolo(x, y, z0, z1, comp, eixo, esp=.2):
        h, l, k = .075, .21, 0; z = z0
        while z < z1-.01:
            hh = min(h, z1-z); a = -comp/2 - (l/2 if k % 2 else 0)
            while a < comp/2:
                s0, s1 = max(a, -comp/2), min(a+l-.012, comp/2); a += l
                if s1-s0 > .02:
                    c = m3.varia(lin(m3.rnd.choice([TI, '#A9573A', '#C06C49'])), .08)
                    (p.caixa(x+(s0+s1)/2, y, z, s1-s0, esp-.02, hh-.012, c, .004, seg=1) if eixo == 'x' else p.caixa(x, y+(s0+s1)/2, z, esp-.02, s1-s0, hh-.012, c, .004, seg=1))
            z += h; k += 1
        (p.caixa(x, y, z0, comp, esp-.035, z1-z0, '#D8D3C6', 0) if eixo == 'x' else p.caixa(x, y, z0, esp-.035, comp, z1-z0, '#D8D3C6', 0))
    q.caixa(0, Y1-.1, ZP+.001, X1-X0, .2, -ESP-ZP-.002, '#E9E2D2', 0, sub=44); q.caixa(X0+.1, -.1, ZP+.001, .2, Y1-Y0-.2, -ESP-ZP-.002, '#E9E2D2', 0, sub=44)
    # reboco cortado mostrando o tijolo na ponta das paredes
    tijolo(X1+.17, Y1-.1, ZP, -ESP, .32, 'x'); tijolo(X0+.1, Y0-.16, ZP, -ESP, .32, 'y')
    p.caixa(0, 0, ZP-.2, X1-X0+.7, Y1-Y0+.7, .2, '#A2A49F', .01)
    with G['chao'].em(0, 0, ZP-.018): tabuas(G['chao'], X0+.2, X1, Y0, Y1-.2, '#B98552', .2)
    q.caixa(.1, Y1-.215, ZP, X1-X0-.2, .03, .12, '#F7F3E8', .006); q.caixa(X0+.215, 0, ZP, .03, Y1-Y0-.2, .12, '#F7F3E8', .006)
    cup = Grupo('cupula'); G['cupula'] = cup
    with q.em(-1.35, .95, ZP): cama(q, 0, 0, 0, '#8FA9B0', '#C9B48A')
    with q.em(-.35, 1.85, ZP):
        with cup.em(-.35, 1.85, ZP): criado(q, 0, 0, 0, cup, False)
    quadro(q, -1.35, Y1-.22, -1.35, 0, .7, .5, '#17191B', '#D8B45A')
    # guarda-roupa, tapete, cadeira
    q.caixa(1.75, 1.88, ZP, 1.3, .56, 2.05, '#EDE6D8', .02)
    for d in (-.32, .32): q.caixa(1.75+d, 1.59, ZP+.08, .6, .02, 1.9, '#F6F1E6', .01); q.caixa(1.75+d*.16, 1.57, ZP+.95, .02, .03, .22, '#17191B', .004)
    q.cil(.6, -.2, ZP, .95, .02, '#D9CDB4', n=48); q.cil(.6, -.2, ZP+.012, .8, .012, '#8FA9B0', n=48); q.cil(.6, -.2, ZP+.018, .66, .01, '#D9CDB4', n=48)
    with q.em(0, 0, ZP): vaso(q, -2.5, -1.75, 0, .2, '#D8D3C6', 'espada', .95)
    b = G['balde']; b.torno(.62, -.1, ZP+.02, [(0, 0), (.13, 0), (.175, .3), (.188, .3), (.188, .318), (.165, .318), (.125, .02), (0, .02)], '#D65A3A', 28); b.cil(.62, -.1, ZP+.12, .142, .004, '#7FA7B5', n=28, mat='louca')
    b.tubo([(.62+.185*math.cos(t), -.1-.05-.1*math.sin(t), ZP+.31-.07*math.sin(t)) for t in [math.pi*i/14 for i in range(15)]], .007, '#9EA3A5', 6, mat='metal')
    # ---- laje com ferragem à mostra
    c = G['c1']; c.caixa(0, 0, -ESP, X1-X0, Y1-Y0, ESP, CONC, .006, seg=1)
    for i in range(14): c.tubo([(X0+.25+i*.42, Y0-.1, -.14), (X0+.25+i*.42, Y0+.02, -.14)], .012, '#7A4A34', 8)
    for i in range(11): c.tubo([(X1-.02, Y0+.25+i*.42, -.125), (X1+.1, Y0+.25+i*.42, -.125)], .012, '#7A4A34', 8)
    # ---- camadas em degrau
    e2 = lambda x, y: caim(x, y, .105, .035); e3 = lambda x, y: e2(x, y)+.012; e4 = lambda x, y: e3(x, y)+.028; e5 = lambda x, y: e4(x, y)+.075; e6 = lambda x, y: e5(x, y)+.012
    x0, y1 = X0+.2, Y1-.2
    chapa(G['c2'], x0, X1, Y0+PASSO, y1, 0, e2, ARG)
    chapa(G['c3'], x0, X1, Y0+2*PASSO, y1, lambda x, y: e2(x, y)+.002, e3, PRETO, 'liso'); 
    G['c3'].caixa((x0+X1)/2, y1-.004, .05, X1-x0, .008, .43, PRETO, 0, 'liso'); G['c3'].caixa(x0+.004, (Y0+2*PASSO+y1)/2, .05, .008, y1-Y0-2*PASSO, .43, PRETO, 0, 'liso')
    # manta: 5 faixas com sobreposição, subindo 30 cm na mureta
    m = G['c4']; larg = (X1-x0)/5; ya = Y0+3*PASSO
    for k in range(5):
        a, b_ = x0+k*larg-(.05 if k else 0), x0+(k+1)*larg; dz = .003*(k % 2)
        chapa(m, a, b_, ya, y1-.01, lambda x, y, d=dz: e3(x, y)+.002+d, lambda x, y, d=dz: e4(x, y)+d, MARCA, 'manta', 6, 24)
        m.caixa((a+b_)/2, y1-.022, .06, b_-a, .024, .36, MARCA, .004, 'manta', seg=1)
    m.caixa(x0+.02, (ya+y1)/2, .06, .024, y1-ya, .36, MARCA, .004, 'manta', seg=1)
    chapa(G['c5'], x0+.03, X1, Y0+4*PASSO, y1-.035, lambda x, y: e4(x, y)+.004, e5, '#D3D1C8'); 
    G['c5'].caixa((x0+X1)/2+.02, y1-.05, .12, X1-x0-.04, .03, .32, '#D3D1C8', .004); G['c5'].caixa(x0+.05, (Y0+4*PASSO+y1)/2, .12, .03, y1-Y0-4*PASSO, .32, '#D3D1C8', .004)
    s = G['c6']; L = .445; ys, xs = Y0+5*PASSO, x0+.075; nx, ny = int((X1-xs)/L), int((y1-.07-ys)/L); lx, ly = (X1-xs)/nx, (y1-.07-ys)/ny
    for i in range(nx):
        for j in range(ny):
            cx, cy = xs+(i+.5)*lx, ys+(j+.5)*ly
            if abs(cx-RX) < .22 and abs(cy-RY) < .22: 
                for sx in (-1, 1): s.caixa(cx+sx*lx*.36, cy, e5(cx, cy)+.004, lx*.26, ly-.012, .03, '#EFEDE6', .004, 'piso'); s.caixa(cx, cy+sx*ly*.36, e5(cx, cy)+.004, lx*.44, ly*.26, .03, '#EFEDE6', .004, 'piso')
                continue
            gx, gy = (e5(cx+.2, cy)-e5(cx-.2, cy))/.4, (e5(cx, cy+.2)-e5(cx, cy-.2))/.4
            with s.em(cx, cy, e5(cx, cy)+.004, rx=math.degrees(gy), ry=-math.degrees(gx)): s.caixa(0, 0, 0, lx-.012, ly-.012, .03, '#EFEDE6', .005, 'piso', q=.025)
    s = G['c6r']; s.caixa((xs+X1)/2, y1-.074, .2, X1-xs, .018, .14, '#EFEDE6', .004, 'piso'); s.caixa(x0+.074, (ys+y1)/2-.03, .2, .018, y1-ys-.06, .14, '#EFEDE6', .004, 'piso')
    r = G['ralo']; r.cil(RX, RY, .02, .115, .17, '#B9BDBA', n=32, mat='metal'); r.cil(RX, RY, .19, .1, .003, '#2A2D2F', n=32)
    for k in range(-3, 4): w = math.sqrt(max(0, .1**2-(k*.026)**2)); r.caixa(RX+k*.026, RY, .19, .012, 2*w, .01, '#D5D8D6', .002, 'metal')
    r.tubo([(RX, RY, .02), (RX, RY, -.42), (RX, RY, -.5), (RX, RY+.2, -.62), (RX, Y1-.24, -.64)], .05, '#F1F1EC', 14, mat='louca')
    # rolo da manta (anda no navegador)
    o = G['rolo']; 
    with o.em(0, 0, 0, ry=90): o.cil(0, 0, -.55, .16, 1.1, MARCA, n=36, mat='manta'); o.cil(0, 0, -.553, .15, .004, PRETO, n=36); o.cil(0, 0, .55, .15, .004, PRETO, n=36); o.cil(0, 0, .553, .05, .004, '#C9A46A', n=20); o.cil(0, 0, -.556, .05, .004, '#C9A46A', n=20)
    # ---- mureta, com rufo, e a casinha da caixa d'água
    w = G['mureta']; HM = 1.0
    w.caixa(0-.0, Y1-.1, 0, X1-X0, .2, HM, '#E7E3D8', 0, sub=16); w.caixa(X0+.1, -.1, 0, .2, Y1-Y0-.2, HM, '#E7E3D8', 0, sub=16)
    w.caixa(0, Y1-.1, HM, X1-X0+.06, .3, .045, '#8E9493', .012, 'metal'); w.caixa(X0+.1, -.1, HM, .3, Y1-Y0-.1, .045, '#8E9493', .012, 'metal')
    def tj(x, y, comp, eixo):
        z, k = 0, 0
        while z < HM-.01:
            a = -comp/2-(.1 if k % 2 else 0)
            while a < comp/2:
                s0, s1 = max(a, -comp/2), min(a+.2, comp/2); a += .212
                if s1-s0 > .02: c_ = m3.varia(lin(TI), .1); w.caixa(x+(s0+s1)/2 if eixo == 'x' else x, y if eixo == 'x' else y+(s0+s1)/2, z, s1-s0 if eixo == 'x' else .18, .18 if eixo == 'x' else s1-s0, .063, c_, .004, seg=1)
            z += .075; k += 1
        w.caixa(x, y, 0, comp if eixo == 'x' else .165, .165 if eixo == 'x' else comp, HM, '#D8D3C6', 0)
    tj(X1+.17, Y1-.1, .32, 'x'); tj(X0+.1, Y0-.16, .32, 'y')
    d = G['caixa']; CX, CY = -4.35, 1.2
    d.caixa(CX, CY, ZP-.2, 2.5, 2.4, 4.6, '#DAD5C8', .01); d.caixa(CX, CY, 1.65, 2.7, 2.6, .12, '#8E9493', .012)
    d.caixa(CX, CY-1.21, ZP+2.2+.8, .8, .03, 1.05, '#3E4A4E', .008, 'metal')
    for k in range(7): d.caixa(CX, CY-1.235, ZP+3.08+k*.13, .7, .03, .05, '#55636A', .006, 'metal')
    d.torno(CX, CY, 1.78, [(0, 0), (.78, 0), (.8, .04), (.95, .86), (1.0, .88), (1.0, .95), (.94, .96), (.9, 1.0), (.45, 1.1), (.16, 1.12), (.15, 1.16), (0, 1.17)], '#2F6FA8', 48, 'louca')
    for z in (.2, .4, .6): d.torno(CX, CY, 1.78+z, [(.8+.15*z/.86+.002, 0), (.8+.15*z/.86+.018, .018), (.8+.15*z/.86+.002, .036)], '#2A6397', 48, 'louca')
    d.tubo([(CX+.86, CY-.2, 1.95), (CX+1.12, CY-.2, 1.95), (CX+1.18, CY-.2, 1.9), (CX+1.18, CY-.2, 1.2)], .035, '#F1F1EC', 12, mat='louca')
    return G

def piscina():
    G = {n: Grupo(n) for n in ('terreno', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'moveis')}
    XA, XB_, YA, YB, FU = -2.2, 3.1, -2.4, 2.4, -1.7   # face interna do concreto
    T = [0, .2, .07, .04, .025, .05]                     # espessura de cada camada
    t = G['terreno']
    t.caixa(-3.2, 0, FU-.75, 1.6, YB-YA, -FU+.7, '#8A6A4C', .02); t.caixa(.35, 0, FU-.75, XB_*2-.7, YB-YA, .55, '#8A6A4C', .02)
    for k in range(110):
        lado = m3.rnd.random() < .45; x = m3.rnd.uniform(-3.95, -2.5) if lado else m3.rnd.uniform(-3.9, XB_-.1); z = m3.rnd.uniform(FU-.65, -.15) if lado else m3.rnd.uniform(FU-.7, FU-.25)
        t.bola(x, YA+.005, z, m3.rnd.uniform(.02, .06), m3.rnd.choice(['#A58D74', '#6F5238', '#B9A78F']), (1, .4, 1), 1, ruido=.3)
    # descarta pedra solta fora da terra
    acc = 0; lay = [('c1', '#A9ABA6', 'fosco'), ('c2', ARG, 'fosco'), ('c3', MARCA, 'manta'), ('c4', '#E4E1D8', 'fosco')]
    esp = [.2, .07, .04, .025]
    base = -.2
    for k, ((n, cor, mt), e) in enumerate(zip(lay, esp)):
        a0 = base + sum(esp[:k]); ya = YA + k*PASSO
        G[n].caixa(XA+a0+e/2, (ya+YB)/2, FU+a0, e-.001, YB-ya, -FU-a0-.02, cor, .003, mt, seg=1)
        G[n].caixa((XA+a0+e+XB_)/2, (ya+YB)/2, FU+a0, XB_-XA-a0-e, YB-ya, e-.001, cor, .003, mt, seg=1)
    for i in range(12): G['c1'].tubo([(XB_-.02, YA+.2+i*.4, FU-.1), (XB_+.1, YA+.2+i*.4, FU-.1)], .012, '#7A4A34', 8)
    # pastilhas
    a0, ya, L = base+sum(esp), YA+4*PASSO, .2; p = G['c5']; cores = ['#3E8FB0', '#4C9DBB', '#357F9F', '#6BB2C9', '#2F7492']
    ny = int((YB-ya)/L); ly = (YB-ya)/ny; nz = int((-FU-a0-.05)/L); lz = (-FU-a0-.05)/nz; nx = int((XB_-XA-a0-.02)/L); lx = (XB_-XA-a0-.02)/nx
    p.caixa(XA+a0+.006, (ya+YB)/2, FU+a0, .012, YB-ya, -FU-a0-.04, '#D9E3E4', 0); p.caixa((XA+a0+XB_)/2, (ya+YB)/2, FU+a0, XB_-XA-a0, YB-ya, .012, '#D9E3E4', 0)
    for j in range(ny):
        for k in range(nz): p.caixa(XA+a0+.02, ya+(j+.5)*ly, FU+a0+.012+k*lz+.006, .02, ly-.014, lz-.014, m3.rnd.choice(cores), .004, 'piso', q=.05, seg=1)
        for i in range(nx): p.caixa(XA+a0+.03+(i+.5)*lx, ya+(j+.5)*ly, FU+a0+.012, lx-.014, ly-.014, .02, m3.rnd.choice(cores), .004, 'piso', q=.05, seg=1)
    b = G['c6']; yb = YA+4.0*PASSO
    n = 6
    for k in range(n): w = (YB-yb)/n; b.caixa(XA-.02, yb+(k+.5)*w, -.02, .62, w-.012, .07, '#E3DCCB', .025, q=.03, seg=3)
    # deque, grama, espreguiçadeira e guarda-sol
    f = G['moveis']
    for k in range(11):
        y = YA+.22+k*.436
        if y < YB: f.caixa(-3.15, y, -.045, 1.62, .42, .05, '#B98552', .01, q=.07)
    with f.em(-3.2, .95, .01, 90):
        f.caixa(0, 0, .22, .6, 1.25, .05, '#F6F1E6', .02); f.almofada(0, -.05, .26, .54, 1.1, .08, '#FFC21A', inch=.05)
        with f.em(0, .6, .27, rx=48): f.caixa(0, .28, -.03, .6, .6, .05, '#F6F1E6', .02); f.almofada(0, .28, .01, .54, .54, .08, '#FFC21A', inch=.05)
        for sx in (-.24, .24):
            for sy in (-.5, .5): f.caixa(sx, sy, 0, .05, .05, .24, '#F6F1E6', .01)
    f.cil(-3.55, 1.95, 0, .22, .07, '#A9ABA6', n=28); f.tubo([(-3.55, 1.95, .05), (-3.55, 1.95, 2.1)], .025, '#F6F1E6', 10)
    bm = bmesh.new(); topo = bm.verts.new((0, 0, .38)); an = [bm.verts.new((1.15*math.cos(2*math.pi*i/16), 1.15*math.sin(2*math.pi*i/16), 0 if i % 2 == 0 else -.0)) for i in range(16)]
    fs = [bm.faces.new([topo, an[i], an[(i+1) % 16]]) for i in range(16)]; bmesh.ops.solidify(bm, geom=fs, thickness=.02); bmesh.ops.translate(bm, vec=(-3.55, 1.95, 1.8), verts=bm.verts)
    ang = lambda f_: int(((math.atan2(f_.calc_center_median().y-1.95, f_.calc_center_median().x+3.55)+2*math.pi) % (2*math.pi))/(math.pi/8)) if True else 0
    novas = f.junta(bm, '#F6F1E6')
    for F in novas:
        if ang(F) % 4 < 2:
            for l in F.loops: l[f.cor] = (*lin('#FFC21A'), 1)
    with f.em(-2.45, -1.9, 0): vaso(f, 0, 0, 0, .2, '#F1F1EC', 'espada', .9)
    return G

MATS = lambda: dict(fosco=material('fosco', .85), louca=material('louca', .25), metal=material('metal', .35, .8), manta=material('manta', .6), liso=material('liso', .35), piso=material('piso', .3), cupula=material('cupula', .9), vidro=material('vidro', .1))
def construir(qual):
    limpar(); G = laje() if qual == 'laje' else piscina(); M = MATS(); return {n: g.objeto(M) for n, g in G.items() if len(g.bm.faces)}

if __name__ == '__main__':
    for qual in ('laje', 'piscina'):
        O = construir(qual); print(qual, {n: sum(len(p.vertices)-2 for p in o.data.polygons) for n, o in O.items()})
        cena(16, 900, 700); ceu('#e8edf0', .8); sol((48, 6, 32), 3.6)
        if qual == 'laje': O['rolo'].hide_render = True; foto('/tmp/l1.png', (9, -14, 5.2), (-.5, 0, -.7), 40)
        else: foto('/tmp/l2.png', (9, -12.5, 8), (-.4, 0, -.7), 40)
