/*
 * direcao.js: aplica os blocos "direcao" e "midia" de conteudo.js e liga o corte técnico.
 * Só lê valores conhecidos. Nada de estilo é inventado aqui.
 */
(function () {
  'use strict';
  var C = window.CONTEUDO;
  if (!C || !C.direcao) return;
  var raiz = document.documentElement;
  var d = C.direcao;

  /* Páginas de lead ficam em leads/<slug>/ e marcam data-raiz="../../" no <html> */
  var prefixo = raiz.getAttribute('data-raiz') || '';
  if (prefixo !== '' && prefixo !== '../../') prefixo = '';

  function buscar(caminho) {
    return caminho.split('.').reduce(function (no, parte) {
      return no == null ? undefined : no[parte];
    }, C);
  }

  /* Cor de marca: aceita só hex de 6 dígitos */
  if (/^#[0-9a-fA-F]{6}$/.test(d.corMarca || '')) {
    raiz.style.setProperty('--marca', d.corMarca);
    /* Texto sobre a cor: tinta ou branco, o que tiver mais contraste */
    var lum = function (hex) {
      return [1, 3, 5].map(function (i) {
        var c = parseInt(hex.substr(i, 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      }).reduce(function (t, c, i) { return t + c * [0.2126, 0.7152, 0.0722][i]; }, 0);
    };
    var m = lum(d.corMarca);
    var comTinta = (m + 0.05) / (lum('#141618') + 0.05);
    var comBranco = 1.05 / (m + 0.05);
    if (comBranco > comTinta) raiz.style.setProperty('--sobre-marca', '#FFFFFF');
  }
  raiz.dataset.contraste = d.contraste === 'escuro' ? 'escuro' : 'claro';

  /* Links de telefone e mapa (montados no aplicar-conteudo.js) */
  document.querySelectorAll('[data-link]').forEach(function (a) {
    var url = C.links && C.links[a.getAttribute('data-link')];
    if (url) a.href = url; else a.removeAttribute('href');
  });

  /* Etiqueta "exemplo": item com verificado: false, valor false, ou dado do lead na página modelo */
  var rotulo = (C.avisos && C.avisos.exemplo) || 'exemplo';
  document.querySelectorAll('[data-verificar]').forEach(function (el) {
    var item = buscar(el.getAttribute('data-verificar'));
    var marcar = item === false ||
      (item && typeof item === 'object' && (item.verificado === false || (item.doLead && C.modelo === true)));
    if (marcar) {
      var tag = document.createElement('em');
      tag.className = 'tag-exemplo';
      tag.textContent = rotulo;
      el.appendChild(tag);
    }
  });

  /* Só um desenho fica na página: o do foco */
  var foco = raiz.dataset.foco === 'piscinas' ? 'piscinas' : 'impermeabilizacao';
  document.querySelectorAll(foco === 'piscinas' ? '.corte-laje' : '.corte-piscina').forEach(function (s) { s.remove(); });
  var corte = document.querySelector('.corte');

  /* Fotos trocáveis: cada <figure data-foto="nome"> recebe midia.fotos[nome].
     Se o arquivo faltar ou não abrir, a figura sai e o aviso de imagens ilustrativas também. */
  var m = C.midia || {};
  var fotos = m.fotos || {};
  var CAMINHO = /^[\w\-./]+\.(jpe?g|png|webp|avif)$/i;
  var aviso = document.querySelector('.aviso-ilustrativa');

  function revisarAviso() {
    if (aviso && (m.ilustrativa !== true || !document.querySelector('figure[data-foto]:not([hidden])'))) {
      aviso.remove();
      aviso = null;
    }
  }

  document.querySelectorAll('figure[data-foto]').forEach(function (figura) {
    var f = fotos[figura.getAttribute('data-foto')];
    if (!f || typeof f.src !== 'string' || !CAMINHO.test(f.src) || f.src.indexOf('..') !== -1) {
      figura.remove();
      return;
    }
    var img = document.createElement('img');
    var tamanho = (figura.getAttribute('data-tamanho') || '').split('x');
    if (tamanho.length === 2) {
      img.width = parseInt(tamanho[0], 10);
      img.height = parseInt(tamanho[1], 10);
    }
    img.alt = typeof f.alt === 'string' ? f.alt : '';
    img.decoding = 'async';
    img.loading = 'lazy';
    function tirar() { figura.remove(); revisarAviso(); }
    img.addEventListener('error', tirar);
    img.addEventListener('load', function () { if (!img.naturalWidth) tirar(); });
    figura.appendChild(img);
    figura.hidden = false;
    img.src = prefixo + f.src;
  });
  revisarAviso();

  if (!corte) return;

  /* Legenda: passar o dedo ou o mouse numa camada acende a camada no desenho */
  var botoes = Array.prototype.slice.call(document.querySelectorAll('.camadas button'));
  var fixa = null;

  function acender(n) {
    if (n) corte.setAttribute('data-ativa', n);
    else corte.removeAttribute('data-ativa');
  }

  botoes.forEach(function (b) {
    var n = b.getAttribute('data-n');
    b.addEventListener('mouseenter', function () { acender(n); });
    b.addEventListener('mouseleave', function () { acender(fixa); });
    b.addEventListener('focus', function () { acender(n); });
    b.addEventListener('blur', function () { acender(fixa); });
    b.addEventListener('click', function () {
      fixa = fixa === n ? null : n;
      botoes.forEach(function (o) { o.setAttribute('aria-pressed', String(o.getAttribute('data-n') === fixa)); });
      acender(fixa || n);
      if (!fixa) acender(null);
    });
  });

  /* Momento único: as camadas sobem uma a uma, depois os números e a água */
  var calmo = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (d.momento !== 'camadas-sobem' || calmo) return;

  raiz.dataset.momento = d.momento;
  var comecou = false;

  function montar() {
    if (comecou) return;
    comecou = true;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { corte.classList.add('montado'); });
    });
    /* Depois da subida, o destaque das camadas responde sem atraso */
    setTimeout(function () { corte.classList.add('solto'); }, 2200);
  }

  if (!('IntersectionObserver' in window)) { montar(); return; }
  var olhar = new IntersectionObserver(function (entradas) {
    if (entradas.some(function (e) { return e.isIntersecting; })) {
      olhar.disconnect();
      montar();
    }
  }, { threshold: 0.3 });
  olhar.observe(corte);

  /* Rede de segurança: nada fica escondido se o observador não disparar */
  setTimeout(montar, 4000);
})();
