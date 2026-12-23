/*
 * palco.js: monta os passos da história e os botões dos sinais e liga a cena 3D (3d/laje3d.js).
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

  /* ---------- sinais ---------- */
  var sinais = null;
  if (!pisc) {
    sinais = document.querySelector('.palco-sinais');
    var caixa = document.querySelector('.sinais-botoes'), texto = document.querySelector('.sinais-texto'), escolhido = 0;
    var botoes = C.sinais.itens.map(function (s, i) {
      var b = cria('button', '', s[0]);
      b.type = 'button';
      b.addEventListener('click', function () { escolher(i); });
      caixa.appendChild(b);
      return b;
    });
    var escolher = function (i) {
      escolhido = i;
      texto.textContent = C.sinais.itens[i][1];
      botoes.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
      if (caixa.scrollWidth > caixa.clientWidth) caixa.scrollTo({ left: botoes[i].offsetLeft - 20, behavior: 'smooth' });
    };
    escolher(0);
    sinais.escolhido = function () { return escolhido; };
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
