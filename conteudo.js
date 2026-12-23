/*
 * conteudo.js: todo o texto, os dados e a direção visual desta demo.
 *
 * O HTML só tem chaves: data-c="secao.chave" (texto), data-c-attr="atributo:secao.chave",
 * data-whats="chave" (link do WhatsApp com a mensagem de whats.chave) e data-se="chave"
 * (o elemento some se o dado do topo estiver vazio).
 * Marcadores {nome}, {nomeCurto}, {comArtigo}, {cidade}, {bairro}, {telefone}, {nota},
 * {avaliacoes}, {vistoEm}, {desde}, {ano} dentro de qualquer texto viram os dados do topo.
 *
 * Esta é a versão modelo. O negócio abaixo é inventado: nome e números são de exemplo,
 * e não há telefone nem WhatsApp de verdade.
 * Itens com verificado: false ganham a etiqueta "exemplo" e precisam ser confirmados.
 *
 * foco: "impermeabilizacao" (laje, caixa d'água, banheiro, piscina) ou "piscinas"
 * (empresa de piscina). O bloco variantes.piscinas entra por cima do resto quando
 * foco for "piscinas". Uma página de lead pode mudar o foco no lead.js.
 */
(function () {
  'use strict';

  window.CONTEUDO = {

    /* ---------- Dados do negócio (no modelo, todos inventados) ---------- */
    nome: "Cota Zero Impermeabilização",
    nomeCurto: "Cota Zero",
    comArtigo: "a Cota Zero",
    cidade: "Guarulhos",
    bairro: "",
    endereco: "",
    telefone: "",
    whatsapp: "",
    nota: "4,9",
    avaliacoes: "58",
    vistoEm: "",
    desde: "2014",
    ano: "2026",
    modelo: true,
    foco: "impermeabilizacao",

    /* ---------- Direção visual (o gerador só escolhe dentro disto) ---------- */
    direcao: {
      assinatura: "corte-tecnico",
      contraste: "claro",
      corMarca: "#FFC21A",
      fonteTitulo: "Big Shoulders Display",
      fonteTexto: "Archivo",
      tratamentoFoto: "dessaturada",
      momento: "camadas-sobem"
    },

    /* ---------- Mídia (trocável) ----------
     * Uma foto opcional, larga, entre as seções 01 e 02. Ponha o arquivo em midia/obra.jpg.
     * Proporção 21:9 (no celular ela é cortada em 4:3, pelo centro).
     * Sem o arquivo, a faixa da foto some e o site continua inteiro.
     * Com ilustrativa: true, a faixa da demo avisa "Imagens ilustrativas." enquanto houver foto.
     */
    midia: {
      biblioteca: "impermeabilizacao",
      ilustrativa: true,
      fotos: {
        obra: { src: "midia/obra.jpg", alt: "Laje de cobertura com a manta recém aplicada, no fim da tarde. Um aplicador de costas, ao fundo, alisa a emenda." }
      }
    },

    /* ---------- Avisos obrigatórios ---------- */
    avisos: {
      demo: "Site de demonstração feito para {comArtigo}.",
      demoModelo: "Modelo de site para empresas de impermeabilização e piscinas.",
      detalhe: "Informações marcadas como exemplo precisam ser confirmadas.",
      detalheModelo: "O negócio é inventado. Nome, números e serviços são de exemplo.",
      ilustrativa: "Imagens ilustrativas.",
      exemplo: "exemplo",
      rodapeDemo: "{ano}. Site de demonstração.",
      rodapeIndex: "Esta página está marcada como noindex e não aparece em buscadores."
    },

    /* ---------- Mensagens prontas do WhatsApp ---------- */
    whats: {
      visita: "Olá! Vim pelo site e quero marcar uma visita técnica. Endereço e o que está acontecendo:",
      foto: "Olá! Vim pelo site. Vou mandar uma foto do problema. Meu bairro é:"
    },

    meta: {
      titulo: "Impermeabilização em {cidade} | {nomeCurto}",
      descricao: "Impermeabilização de lajes, caixas d'água, banheiros e piscinas em {cidade} e região. Peça uma visita técnica pelo WhatsApp."
    },

    cabecalho: {
      pular: "Pular para o conteúdo",
      inicio: "{nomeCurto}: voltar ao início",
      menu: "Menu principal",
      botao: "Pedir visita técnica"
    },
    menu: {
      servicos: "Serviços",
      como: "Como trabalhamos",
      contato: "Contato"
    },

    /* ---------- Abertura ---------- */
    abertura: {
      titulo: "Fim da infiltração em *{cidade}.*",
      frase: "Impermeabilização de lajes, caixas d'água, banheiros e piscinas, com teste antes de fechar o piso.",
      botao: "Pedir visita técnica",
      link: "Ver os sinais de infiltração"
    },

    /* ---------- Assinatura: o corte técnico ---------- */
    corte: {
      desenhoAlt: "Corte de uma laje impermeabilizada, com as seis camadas numeradas, da laje de concreto até o piso.",
      legendaTitulo: "O que vai em cada camada",
      dica: "Toque numa camada para ver onde ela fica.",
      camadas: [
        { nome: "Laje de concreto", texto: "A estrutura. Sozinha, ela deixa a água passar pelas fissuras." },
        { nome: "Regularização com caimento", texto: "Argamassa que leva a água até o ralo, sem poça parada." },
        { nome: "Primer", texto: "Prepara a superfície para a manta grudar por inteiro." },
        { nome: "Manta impermeável", texto: "A camada que segura a água. Sobe 30 cm na parede, onde a maioria vaza." },
        { nome: "Proteção mecânica", texto: "Argamassa por cima da manta, para o piso não furar a camada." },
        { nome: "Piso", texto: "O acabamento. Fica por cima de tudo e pode ser trocado sem mexer na manta." }
      ],
      cota: "30 cm",
      carimbo: {
        empresa: "{nomeCurto}",
        titulo: "Corte A, laje impermeabilizada",
        escala: "Sem escala",
        folha: "Folha 01"
      }
    },

    /* ---------- A história em 3D ----------
     * passos: 9 paradas da cena, nesta ordem. camada: usa o nome e o texto de corte.camadas.
     */
    historia: {
      titulo: "Da goteira ao teto seco.",
      intro: "Role a página e veja o que é feito em cada etapa.",
      abreAlt: "Laje de um prédio cortada ao meio, em 3D: chove, a água atravessa o concreto e pinga num balde no quarto de baixo. Arraste para girar.",
      sinaisAlt: "O mesmo quarto em 3D, com os sinais de infiltração marcados nas paredes e no teto.",
      sinaisPausar: "Pausar",
      sinaisTocar: "Continuar",
      camadaRotulo: "Camada {n} de 6",
      passos: [
        { rotulo: "Hoje", nome: "A água acha a fissura", texto: "Ela para em cima da laje, desce pelo concreto e pinga no quarto. O balde resolve por uma noite." },
        { camada: 0 }, { camada: 1 }, { camada: 2 }, { camada: 3 },
        { rotulo: "Teste", nome: "72 horas com água parada", texto: "Antes de cobrir a manta, a laje fica cheia. Se não vazar, a obra segue.", verificado: false },
        { camada: 4 }, { camada: 5 },
        { rotulo: "Depois", nome: "Pode chover", texto: "A água corre para o ralo e o quarto fica seco. Agora sim vale a pena pintar o teto." }
      ]
    },

    /* ---------- 01 Prova ---------- */
    prova: {
      numero: "01",
      titulo: "Confira antes de chamar.",
      itens: [
        { valor: "{nota}", legenda: "no Google, com {avaliacoes} avaliações", doLead: true, se: "nota" },
        { valor: "{desde}", legenda: "ano de abertura, no cadastro do CNPJ", doLead: true, se: "desde" },
        { valor: "72 h", legenda: "de teste com água parada antes de fechar o piso", verificado: false },
        { valor: "5 anos", legenda: "de garantia por escrito no orçamento", verificado: false }
      ],
      legendaVisto: "visto em {vistoEm}"
    },

    /* ---------- 02 Serviços ---------- */
    servicos: {
      numero: "02",
      titulo: "Onde a água costuma entrar.",
      colunas: ["Onde", "O que é feito", "Sistema"],
      itens: [
        { onde: "Laje e terraço", como: "Tira o piso, refaz o caimento, aplica a manta e protege antes do novo piso.", sistema: "Manta asfáltica", verificado: false },
        { onde: "Caixa d'água e reservatório", como: "Trata as fissuras por dentro com produto próprio para água de beber.", sistema: "Argamassa polimérica", verificado: false },
        { onde: "Banheiro e área molhada", como: "Impermeabiliza o box e o piso antes do revestimento, subindo pela parede.", sistema: "Manta líquida", verificado: false },
        { onde: "Piscina", como: "Acha o vazamento, troca pastilha e rejunte e refaz a impermeabilização.", sistema: "Argamassa polimérica", verificado: false },
        { onde: "Parede úmida perto do chão", como: "Bloqueia a umidade que sobe da fundação e descasca a pintura.", sistema: "Cristalizante", verificado: false }
      ],
      nota: "Serviços e sistemas de exemplo, a confirmar com {comArtigo}. O valor sai depois da visita, com a área medida."
    },

    /* ---------- 03 Sinais (faixa escura) ---------- */
    sinais: {
      numero: "03",
      titulo: "Sinais de que a água já entrou.",
      intro: "Quanto antes a infiltração é tratada, menor a obra. Se você vê um destes, vale uma visita.",
      itens: [
        ["Mancha escura no teto", "A água atravessa a laje e aparece embaixo, às vezes dias depois da chuva."],
        ["Pintura estufando", "Tem umidade presa atrás da tinta. Pintar de novo só esconde por um tempo."],
        ["Mofo no canto", "Canto de teto e de parede é onde a manta mais falha, na dobra."],
        ["Pó branco na parede", "É sal do cimento que a água arrasta para fora. Sinal de água passando faz tempo."],
        ["Rodapé descascando", "A umidade sobe do chão pela parede. Acontece muito no térreo."],
        ["Conta de água subindo", "Caixa d'água ou piscina com vazamento perde água sem ninguém ver."]
      ]
    },

    /* ---------- 04 Como trabalhamos ---------- */
    como: {
      numero: "04",
      titulo: "Do diagnóstico à garantia.",
      passos: [
        { titulo: "Visita técnica", texto: "Vamos até o local, achamos de onde vem a água e medimos a área.", verificado: false },
        { titulo: "Orçamento por escrito", texto: "Com o sistema, a área em metros quadrados, o prazo e a garantia.", verificado: true },
        { titulo: "Obra com teste", texto: "Antes do piso, a área fica 72 horas com água parada. Se não vazar, fecha.", verificado: false },
        { titulo: "Garantia no papel", texto: "Você recebe o termo de garantia e fotos de cada camada da obra.", verificado: false }
      ]
    },

    /* ---------- Bloco amarelo (aparece uma vez só) ---------- */
    foto: {
      titulo: "Mande uma foto da mancha.",
      texto: "Pelo WhatsApp, com o bairro. Com a foto, a visita já vai com o material certo.",
      botao: "Enviar foto pelo WhatsApp"
    },

    /* ---------- 05 Onde atende ---------- */
    onde: {
      numero: "05",
      titulo: "Atendemos {cidade} e região.",
      regiaoRotulo: "Região",
      regiao: "{cidade} e cidades vizinhas.",
      regiaoVerificado: false,
      horarioRotulo: "Horário",
      horario: "Segunda a sexta, 8h às 18h. Sábado, 8h às 12h.",
      horarioVerificado: false,
      telefoneRotulo: "Telefone e WhatsApp",
      enderecoRotulo: "Endereço",
      mapa: "Abrir no mapa",
      botao: "Pedir visita técnica"
    },

    rodape: {
      voltar: "Voltar ao topo"
    },

    /* ---------- Variante para empresas de piscina ---------- */
    variantes: {
      piscinas: {
        whats: {
          visita: "Olá! Vim pelo site e quero marcar uma visita na minha piscina. Endereço e o que está acontecendo:",
          foto: "Olá! Vim pelo site. Vou mandar uma foto da piscina. Meu bairro é:"
        },
        meta: {
          titulo: "Reforma e vazamento de piscina em {cidade} | {nomeCurto}",
          descricao: "Reforma, troca de pastilha, impermeabilização e conserto de vazamento em piscinas de {cidade} e região. Peça uma visita pelo WhatsApp."
        },
        abertura: {
          titulo: "Piscina sem vazamento em *{cidade}.*",
          frase: "Reforma, troca de pastilha, impermeabilização e conserto de vazamento em piscinas de alvenaria.",
          link: "Ver os sinais de vazamento"
        },
        corte: {
          desenhoAlt: "Corte da borda de uma piscina de alvenaria, com as seis camadas numeradas, do concreto até a pastilha.",
          camadas: [
            { nome: "Estrutura de concreto", texto: "A parede e o fundo. Segura o peso da água, mas não a água." },
            { nome: "Regularização", texto: "Deixa a superfície lisa para a impermeabilização ter a mesma espessura em tudo." },
            { nome: "Impermeabilização", texto: "A camada que segura a água. Contínua da borda ao fundo, sem emenda nos cantos." },
            { nome: "Argamassa colante", texto: "Prende a pastilha sem furar a camada de baixo." },
            { nome: "Pastilha e rejunte", texto: "O acabamento. Rejunte esfarelando deixa a água chegar mais fundo." },
            { nome: "Borda", texto: "A pedra de cima. A junta entre ela e a parede é onde muitas piscinas vazam." }
          ],
          cota: "Nível",
          carimbo: { titulo: "Corte B, piscina de alvenaria" }
        },
        historia: {
          titulo: "Do concreto à água parada.",
          abreAlt: "Piscina de alvenaria cortada ao meio, em 3D, com as camadas da parede e do fundo à mostra. Arraste para girar.",
          passos: [
            { rotulo: "Por dentro", nome: "Onde ninguém vê", texto: "A piscina que vaza quase sempre falha numa camada que fica atrás da pastilha." },
            { camada: 0 }, { camada: 1 }, { camada: 2 }, { camada: 3 }, { camada: 4 }, { camada: 5 },
            { rotulo: "Teste", nome: "72 horas cheia", texto: "Antes de entregar, o nível é marcado na borda. Se não baixar, está pronta.", verificado: false },
            { rotulo: "Depois", nome: "É só mergulhar", texto: "Sem completar a água toda semana e sem terra molhada em volta." }
          ]
        },
        prova: {
          itens: [
            { valor: "{nota}", legenda: "no Google, com {avaliacoes} avaliações", doLead: true, se: "nota" },
            { valor: "{desde}", legenda: "ano de abertura, no cadastro do CNPJ", doLead: true, se: "desde" },
            { valor: "72 h", legenda: "de piscina cheia em teste antes da entrega", verificado: false },
            { valor: "5 anos", legenda: "de garantia por escrito no orçamento", verificado: false }
          ]
        },
        servicos: {
          titulo: "O que a sua piscina pode precisar.",
          itens: [
            { onde: "Vazamento", como: "Teste de nível e de pressão para achar o ponto, e conserto só nele.", sistema: "Detecção e reparo", verificado: false },
            { onde: "Impermeabilização", como: "Esvazia, remove o revestimento solto e refaz a camada inteira.", sistema: "Argamassa polimérica", verificado: false },
            { onde: "Pastilha e rejunte", como: "Troca as peças soltas ou todo o revestimento, com rejunte para piscina.", sistema: "Pastilha de vidro ou porcelana", verificado: false },
            { onde: "Borda e deck", como: "Assenta a borda de novo e veda a junta com a parede.", sistema: "Pedra atérmica", verificado: false },
            { onde: "Casa de máquinas", como: "Revisão da bomba, do filtro e dos canos que levam a água.", sistema: "Manutenção", verificado: false }
          ]
        },
        sinais: {
          titulo: "Sinais de que a piscina está vazando.",
          intro: "Quanto antes o vazamento é achado, menor a obra. Se você vê um destes, vale uma visita.",
          itens: [
            ["O nível desce rápido", "Ponha um balde cheio no degrau. Se a piscina baixar mais que a água do balde em um dia, não é só evaporação."],
            ["Pastilha soltando", "A peça solta deixa a água chegar na camada de baixo."],
            ["Rejunte esfarelando", "É por ele que a água começa a entrar na parede."],
            ["Chão molhado em volta", "Terra úmida ou afundando perto da borda, mesmo sem chuva."],
            ["Trinca na borda", "A junta entre a borda e a parede abre com o tempo e vaza quando a piscina está cheia."],
            ["Conta de água subindo", "Completar a piscina toda semana é dinheiro descendo pelo ralo."]
          ]
        },
        como: {
          passos: [
            { titulo: "Visita técnica", texto: "Testamos o nível e os canos para achar de onde vem a perda.", verificado: false },
            { titulo: "Orçamento por escrito", texto: "Com o que será trocado, a área, o prazo e a garantia.", verificado: true },
            { titulo: "Obra com teste", texto: "Antes de entregar, a piscina fica 72 horas cheia, com o nível marcado.", verificado: false },
            { titulo: "Garantia no papel", texto: "Você recebe o termo de garantia e fotos de cada etapa.", verificado: false }
          ]
        },
        foto: {
          titulo: "Mande uma foto da piscina.",
          texto: "Pelo WhatsApp, com o bairro. Com a foto, a visita já vai com o material certo."
        },
        midia: {
          biblioteca: "piscinas",
          fotos: {
            obra: { src: "midia/piscina.jpg", alt: "Piscina vazia durante a reforma, com metade das pastilhas novas e a borda de pedra clara, no fim da tarde." }
          }
        }
      }
    }
  };
})();
