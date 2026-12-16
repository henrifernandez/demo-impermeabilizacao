/*
 * aplicar-conteudo.js: junta conteudo.js, a variante do foco e o lead.js, e preenche o HTML.
 *
 * Ordem: window.CONTEUDO, depois CONTEUDO.variantes[foco] e por último window.LEAD
 * (de leads/<slug>/lead.js). Objetos se misturam chave a chave; listas e textos são trocados
 * inteiros. O foco pode vir do lead.
 *
 *  [data-c="secao.chave"]                 texto (aceita índice: "prova.itens.0.valor").
 *       O trecho entre *asteriscos* vira <em>. O texto é escapado antes, nunca entra HTML de fora.
 *  [data-c-attr="aria-label:secao.chave"] atributo (vários separados por ";")
 *  [data-whats="visita|foto"]             link https://wa.me/<numero>?text=<mensagem>.
 *       Sem WhatsApp, o link fica no endereço que já está no HTML (#contato).
 *  [data-se="chave"]                      some se o dado do topo estiver vazio
 *  [data-so="modelo|lead"]                só aparece na página modelo ou só na página de um lead
 *
 * Expõe window.aplicarConteudo(raiz) para reaplicar em trechos inseridos depois.
 */
(function () {
  'use strict';

  function ehObjeto(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function misturar(a, b) {
    Object.keys(b).forEach(function (k) {
      if (ehObjeto(a[k]) && ehObjeto(b[k])) misturar(a[k], b[k]);
      else a[k] = b[k];
    });
    return a;
  }

  var C = window.CONTEUDO;
  var L = ehObjeto(window.LEAD) ? window.LEAD : null;

  if (C) {
    var foco = (L && L.foco) || C.foco;
    if (foco !== 'piscinas') foco = 'impermeabilizacao';
    var variante = C.variantes && C.variantes[foco];
    if (ehObjeto(variante)) misturar(C, variante);
    if (L) {
      misturar(C, L);
      C.modelo = L.modelo === true;
    }
    C.foco = foco;
    delete C.variantes;

    var numero = String(C.telefone || '').replace(/\D/g, '');
    if (numero.length > 11 && numero.indexOf('55') === 0) numero = numero.slice(2);
    C.links = {
      mapa: C.endereco ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(C.endereco) : '',
      telefone: numero ? 'tel:+55' + numero : ''
    };
    C.whatsapp = String(C.whatsapp || '').replace(/\D/g, '');
    document.documentElement.dataset.foco = foco;
    document.documentElement.dataset.pagina = C.modelo ? 'modelo' : 'lead';
  }

  function buscar(caminho) {
    return caminho.split('.').reduce(function (no, parte) {
      return no == null ? undefined : no[parte];
    }, C);
  }

  function interpolar(texto) {
    return String(texto).replace(/\{(\w+)\}/g, function (inteiro, chave) {
      return typeof C[chave] === 'string' ? C[chave] : inteiro;
    });
  }

  var PAR_ASTERISCOS = /\*([^*\n]+)\*/g;

  function semAsteriscos(texto) {
    return texto.replace(PAR_ASTERISCOS, '$1');
  }

  function escaparHtml(texto) {
    return texto.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function comEnfase(texto) {
    return escaparHtml(texto).replace(PAR_ASTERISCOS, '<em>$1</em>');
  }

  function texto(caminho) {
    var valor = buscar(caminho);
    if (typeof valor !== 'string') {
      console.warn('conteudo.js: chave sem texto "' + caminho + '"');
      return null;
    }
    return interpolar(valor);
  }

  function vazio(chave) {
    var v = C[chave];
    return typeof v !== 'string' || !v.trim();
  }

  function linkWhats(a) {
    if (!C.whatsapp) return;
    var mensagem = C.whats && C.whats[a.getAttribute('data-whats')];
    if (typeof mensagem !== 'string') return;
    a.href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(semAsteriscos(interpolar(mensagem)));
    a.target = '_blank';
    a.rel = 'noopener';
  }

  function aplicar(raiz) {
    raiz = raiz || document;

    raiz.querySelectorAll('[data-so]').forEach(function (el) {
      var so = el.getAttribute('data-so');
      if ((so === 'modelo') !== (C.modelo === true)) el.remove();
    });

    raiz.querySelectorAll('[data-se]').forEach(function (el) {
      if (vazio(el.getAttribute('data-se'))) el.remove();
    });

    raiz.querySelectorAll('[data-c]').forEach(function (el) {
      var t = texto(el.getAttribute('data-c'));
      if (t === null) return;
      PAR_ASTERISCOS.lastIndex = 0;
      if (PAR_ASTERISCOS.test(t)) {
        PAR_ASTERISCOS.lastIndex = 0;
        el.innerHTML = comEnfase(t);
      } else {
        el.textContent = t;
      }
    });

    raiz.querySelectorAll('[data-c-attr]').forEach(function (el) {
      el.getAttribute('data-c-attr').split(';').forEach(function (par) {
        var corte = par.indexOf(':');
        if (corte < 1) return;
        var t = texto(par.slice(corte + 1).trim());
        if (t !== null) el.setAttribute(par.slice(0, corte).trim(), semAsteriscos(t));
      });
    });

    raiz.querySelectorAll('[data-whats]').forEach(linkWhats);
  }

  function iniciar() {
    try {
      if (!C) throw new Error('conteudo.js não carregou');
      aplicar(document);
      var titulo = texto('meta.titulo');
      if (titulo) document.title = semAsteriscos(titulo);
    } catch (erro) {
      console.error(erro);
    } finally {
      document.documentElement.classList.add('pronto');
    }
  }

  window.aplicarConteudo = aplicar;
  iniciar();
})();
