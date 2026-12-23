/*
 * palco.js: monta os passos da história e a sequência dos sinais e liga a cena 3D (3d/laje3d.js).
 * Se o modelo não baixar, recarrega com o corte desenhado.
 */
(function () {
  'use strict';
  var C = window.CONTEUDO, html = document.documentElement;
  if (!C || !html.classList.contains('tem3d')) return;
  var raiz = html.getAttribute('data-raiz') || '';
  if (raiz !== '' && raiz !== '../../') raiz = '';
  var pisc = C.foco === 'piscinas';

  function cria(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto) e.textContent = texto;
    return e;
  }

  /* ---------- história ---------- */
  var h = C.historia, lista = document.querySelector('.historia-passos');
  var itens = h.passos.map(function (p) {
    var cam = p.camada != null ? C.corte.camadas[p.camada] : null;
    var li = cria('li', 'passo3d'), cartao = cria('div', 'passo3d-cartao');
    cartao.appendChild(cria('span', 'passo3d-rotulo', cam ? h.camadaRotulo.replace('{n}', p.camada + 1) : p.rotulo));
    var nome = cria('h3', '', cam ? cam.nome : p.nome);
    if (p.verificado === false) nome.appendChild(cria('em', 'tag-exemplo', C.avisos.exemplo));
    cartao.appendChild(nome);
    cartao.appendChild(cria('p', '', cam ? cam.texto : p.texto));
    li.appendChild(cartao);
    lista.appendChild(li);
    return li;
  });
  var corte = document.querySelector('.palco-corte');
  corte.progresso = function () {
    var meio = innerHeight * .5, antes = null, i, b, c;
    for (i = 0; i < itens.length; i++) {
      b = itens[i].getBoundingClientRect();
      c = b.top + b.height / 2;
      if (c > meio) return antes === null ? 0 : i - 1 + (meio - antes) / (c - antes);
      antes = c;
    }
    return itens.length - 1;
  };

  /* ---------- sinais: passam sozinhos e recomeçam, como um vídeo ---------- */
  var sinais = null, DURA = 5200;
  if (!pisc) {
    sinais = document.querySelector('.palco-sinais');
    var legenda = document.querySelector('.sinais-legenda'), tempo = document.querySelector('.sinais-tempo');
    var pausa = document.querySelector('.sinais-pausa'), atual = 0, andou = 0, antes = 0, aVista = false;
    var parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fios = C.sinais.itens.map(function () {
      var f = cria('span');
      f.appendChild(cria('i'));
      tempo.appendChild(f);
      return f.firstChild;
    });
    var mostrar = function (i) {
      atual = i;
      andou = 0;
      legenda.children[0].textContent = C.sinais.itens[i][0];
      legenda.children[1].textContent = C.sinais.itens[i][1];
      legenda.classList.remove('entra');
      void legenda.offsetWidth;   /* reinicia a entrada da legenda */
      legenda.classList.add('entra');
      fios.forEach(function (f, k) { f.style.transform = 'scaleX(' + (k < i ? 1 : 0) + ')'; });
    };
    var rotulo = function () { pausa.textContent = parado ? h.sinaisTocar : h.sinaisPausar; };
    var passo = function (agora) {
      if (!aVista) { antes = 0; return; }
      /* o tempo só conta com a cena pronta e a seção na tela */
      if (antes && !parado && window.cena3d) {
        andou += Math.min(agora - antes, 100);
        if (andou >= DURA) mostrar((atual + 1) % C.sinais.itens.length);
        fios[atual].style.transform = 'scaleX(' + andou / DURA + ')';
      }
      antes = agora;
      requestAnimationFrame(passo);
    };
    pausa.addEventListener('click', function () { parado = !parado; rotulo(); });
    new IntersectionObserver(function (es) {
      var v = es[es.length - 1].isIntersecting;
      if (v && !aVista) requestAnimationFrame(passo);
      aVista = v;
    }, { threshold: .35 }).observe(sinais);
    mostrar(0);
    rotulo();
    sinais.escolhido = function () { return atual; };
  } else {
    html.classList.add('sem-sinais-3d');
    document.querySelector('.sinais-3d').remove();
  }

  function desistir(erro) {
    if (erro) console.error(erro);
    try {
      if (sessionStorage.getItem('sem3d')) return;
      sessionStorage.setItem('sem3d', '1');
    } catch (e) { return; }
    location.replace(location.pathname + '?desenho' + location.hash);
  }
  var s = document.createElement('script');
  s.src = raiz + '3d/laje3d.js';
  s.onerror = desistir;
  s.onload = function () {
    window.Laje3D.montar({
      raiz: raiz, foco: C.foco, marca: C.direcao && C.direcao.corMarca,
      el: { abre: document.querySelector('.palco-abre'), corte: corte, sinais: sinais }
    }).then(function (m) { window.cena3d = m; }, desistir);
  };
  document.head.appendChild(s);
})();
