/* Decide cedo se a página usa a cena em 3D, para nada pular na tela.
   Fica de fora: arquivo aberto com duplo clique, economia de dados e navegador sem WebGL 2.
   ?desenho no endereço mostra a versão com o corte desenhado. */
(function () {
  'use strict';
  var ok = location.protocol !== 'file:' && !/[?&]desenho\b/.test(location.search) &&
    !!window.DecompressionStream && !!window.IntersectionObserver &&
    !(navigator.connection && navigator.connection.saveData);
  if (ok) { try { ok = !!document.createElement('canvas').getContext('webgl2'); } catch (e) { ok = false; } }
  if (ok) document.documentElement.classList.add('tem3d');
})();
