/*
 * para.js: a mesma demo com o nome do cliente, lido do próprio link.
 *   ?nome=Recanto da Dinda&bairro=Santa Teresinha&cidade=São Paulo
 * Quem monta o link é a fila de prospecção. Só entram nome, bairro e cidade, sempre como texto;
 * telefone, nota e endereço nunca vêm do link. A faixa do topo continua dizendo que é demonstração.
 */
(function () {
  'use strict';
  var C = window.CONTEUDO, q;
  if (!C || window.LEAD) return;
  try { q = new URLSearchParams(location.search); } catch (e) { return; }

  /* só letra, número e pontuação de nome; endereço de site e telefone não passam */
  function ler(chave, max) {
    if (/[<>{}]/.test(q.get(chave) || '')) return '';
    var t = (q.get(chave) || '').replace(/[^0-9A-Za-z\u00C0-\u024F &'’´.,()\/-]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!t || t.length > max || /\/\/|www\.|\.(com|net|org|br)\b/i.test(t) || t.replace(/\D/g, '').length > 6) return '';
    return t;
  }
  var nome = ler('nome', 60), bairro = ler('bairro', 40), cidade = ler('cidade', 40) || 'São Paulo';
  if (!nome) return;

  /* "na Vila Augusta", "no Jardim Dourado"; na dúvida, "em", que nunca fica errado */
  function em(lugar) {
    var p = lugar.toLowerCase().split(' ')[0];
    if (/^(vila|chácara|chacara|cidade|água|agua|barra|bela|lapa|penha|saúde|saude|mooca|consolação|consolacao|liberdade|república|republica|casa|ponte|granja|aclimação|aclimacao)$/.test(p)) return 'na ' + lugar;
    if (/^(jardim|jd|parque|pq|tatuapé|tatuape|brooklin|campo|itaim|ipiranga|morumbi|butantã|butanta|belém|belem|brás|bras|bom|alto|centro|cambuci|jaçanã|jacana|tremembé|tremembe|tucuruvi|limão|limao|jaguaré|jaguare|pari|socorro|grajaú|grajau|sacomã|sacoma|cangaíba|cangaiba|sumaré|sumare|pacaembu|paraíso|paraiso|bosque|recreio|conjunto|residencial)$/.test(p)) return 'no ' + lugar;
    return 'em ' + lugar;
  }
  var noBairro = em(bairro || cidade), lugar = bairro ? bairro + ', ' + cidade : cidade;

  window.LEAD = {
    nome: nome, nomeCurto: nome, comArtigo: nome, cidade: cidade, bairro: bairro, endereco: '', telefone: '', whatsapp: '',
    nota: '', avaliacoes: '', desde: '', modelo: false, foco: /piscina/i.test(nome) ? 'piscinas' : 'impermeabilizacao',
    avisos: { demo: 'Prévia feita para {nome}. Textos, serviços e números são exemplos.' }
  };
})();
