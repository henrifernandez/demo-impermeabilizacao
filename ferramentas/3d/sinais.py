import numpy as np, cv2; from PIL import Image
rng = np.random.default_rng(5); N = 512; yy, xx = np.mgrid[0:N, 0:N]/N
def ruido(esc, oit=5, n=N):
    s = np.zeros((n, n)); a = 1
    for o in range(oit):
        k = max(2, int(esc*2**o)+1); s += a*cv2.resize(rng.random((k, k)).astype('f'), (n, n), interpolation=cv2.INTER_CUBIC); a *= .5
    return (s-s.min())/(s.max()-s.min())
def salva(nome, rgb, a): Image.fromarray(np.dstack([np.broadcast_to(np.array(rgb, 'f'), (N, N, 3)) if np.ndim(rgb) == 1 else rgb, np.clip(a, 0, 1)*255]).astype('uint8')).save(f'web/{nome}.webp', quality=82)
s = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
r = np.hypot((xx-.5)*1.05, (yy-.5)*1.1); n1, n2 = ruido(4), ruido(9)
# mancha no teto: anéis de secagem, borda mais escura
c = r + (n1-.5)*.34 + (n2-.5)*.1; m = 1-s(.33, .37, c); borda = np.exp(-((c-.34)/.018)**2); anel = np.exp(-((c-.24)/.02)**2)*.5+np.exp(-((c-.15)/.02)**2)*.4
cor = np.dstack([mist for mist in [150-70*np.clip(borda+anel, 0, 1), 122-68*np.clip(borda+anel, 0, 1), 78-50*np.clip(borda+anel, 0, 1)]])
salva('mancha', cor, m*(.34+.16*n2)+borda*.55+anel*.3)
# escorrido na parede (de cima para baixo)
col = ruido(16, 4)[:1].repeat(N, 0); comp = .25+.75*cv2.GaussianBlur(col.astype('f'), (0, 0), 5); f = 1-s(comp*.55, comp, yy); lat = s(0, .16, xx)*s(0, .16, 1-xx)
salva('escorrido', np.dstack([138-30*n2, 110-28*n2, 72-22*n2]), f*lat*(.35+.4*n1))
# mofo: pontinhos juntos no canto de cima à esquerda
d = np.hypot(xx, yy); p = np.zeros((N, N), 'f')
for _ in range(2600):
    x, y = np.abs(rng.normal(0, .3, 2)); q = rng.uniform(.8, 5.5)*(1-.6*min(1, np.hypot(x, y)))
    if x < 1 and y < 1: cv2.circle(p, (int(x*N), int(y*N)), max(1, int(q)), float(rng.uniform(.4, .95)), -1, cv2.LINE_AA)
salva('mofo', np.dstack([38+30*n1, 46+30*n1, 40+22*n1]), cv2.GaussianBlur(p, (0, 0), .8)*(1-s(.5, .95, d+.3*(n1-.5)))+.3*(1-s(.1, .7, d+.4*(n1-.5))))
# salitre: pó branco
c = ruido(6, 6); e = s(.5, .72, c)*(1-s(.36, .5, r+(n1-.5)*.25)); salva('salitre', [250, 250, 246], e*(.75+.25*rng.random((N, N))))
# pintura estufada: relevo da própria tinta (sombra de um lado, brilho do outro) e o reboco onde ela já caiu
h = np.zeros((N, N), 'f'); wx, wy = xx+(ruido(7, 4)-.5)*.05, yy+(ruido(7, 4)-.5)*.05
for _ in range(46):
    x, y = np.clip(rng.normal(.5, .16, 2), .12, .88); q = rng.uniform(.03, .1); dd = np.hypot((wx-x)*rng.uniform(.75, 1.25), (wy-y)*rng.uniform(.75, 1.25)); h = np.maximum(h, q*(np.clip(1-(dd/q)**2, 0, 1)**.8).astype('f'))
gx, gy = np.gradient(cv2.GaussianBlur(h, (0, 0), 3.2))[::-1]; lz = np.clip(-(gx*1.0+gy*1.4)*60, -1, 1)
campo = ruido(6, 6)*(1-s(.12, .34, r)); desc = s(.40, .425, campo); beira = np.clip(cv2.GaussianBlur(desc.astype('f'), (0, 0), 5)-desc, 0, 1)*1.5
al = np.where(lz < 0, -lz*.62, lz*.75); cor = np.where((lz < 0)[..., None], np.array([92., 70, 44]), np.array([255., 250, 238]))
reb = np.dstack([150+40*n2, 138+38*n2, 118+34*n2]); cor = cor*(1-desc[..., None])+reb*desc[..., None]; al = al*(1-desc)+desc; al = np.maximum(al, beira*.7); cor = np.where((beira > .12)[..., None] & (desc < .5)[..., None], np.array([84., 64, 42]), cor)
salva('estufado', cor, al)
# rodapé descascando: umidade que sobe
c = (1-yy)+(ruido(7, 5)-.5)*.5; m = 1-s(.38, .5, c); b = np.exp(-((c-.42)/.03)**2); d2 = s(.55, .6, ruido(10, 5))*(1-s(.12, .3, c)); cor = np.dstack([176-26*n2, 158-30*n2, 126-30*n2]); cor = cor*(1-d2[..., None])+np.array([140, 134, 124])*d2[..., None]
salva('rodape', cor, (m*.45+b*.35+d2)*s(0, .08, xx)*s(0, .08, 1-xx))
