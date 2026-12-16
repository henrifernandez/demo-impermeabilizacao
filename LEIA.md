# Demo impermeabilização e piscinas

Modelo de site para empresas de impermeabilização e de piscinas. Segue o padrão das outras demos: todo o texto no conteudo.js, o layout no index.html, fontes locais e uma pasta leads/<slug>/ para cada lead. A página principal usa um negócio inventado (Cota Zero) e avisa no topo que nome e números são de exemplo. Nada foi publicado nem enviado.

## Abrir
Duplo clique no index.html. Funciona sem internet e sem servidor. A versão para empresa de piscina fica em leads/exemplo-piscina/index.html.

## Direção
Bloco `direcao` no conteudo.js. Claro absoluto de concreto (#F3F4F1), tinta quase preta (#141618) e amarelo de obra (#FFC21A) como única cor. O amarelo aparece só no botão principal, na manta do desenho e no bloco "Mande uma foto". Big Shoulders Display nos títulos e Archivo no texto, arquivos locais na pasta fontes (licença OFL). Cantos retos em tudo.

Assinatura: o corte técnico numa prancha de desenho, com as seis camadas numeradas, a legenda e o carimbo. No foco `impermeabilizacao` é uma laje com mureta; no foco `piscinas` é a borda de uma piscina de alvenaria. Tocar numa camada da legenda acende a camada no desenho.

Momento (único movimento): quando a prancha aparece, as camadas sobem uma a uma, depois chegam os números e três gotas caem até o piso. Com redução de movimento, tudo já aparece pronto.

## Foco
`foco: "impermeabilizacao"` ou `foco: "piscinas"` no conteudo.js ou no lead.js. O bloco `variantes.piscinas` troca título, desenho, serviços, sinais e passos.

## O que confirmar com cada empresa
Tudo que aparece com a etiqueta "exemplo": teste de 72 horas, garantia de 5 anos, serviços e sistemas, região, horário e os passos. Valores nunca aparecem. Nota do Google e ano do CNPJ só entram com dado conferido; sem eles, o item some.

## Foto (opcional)
Uma vaga só, uma faixa larga entre as seções 01 e 02. O desenho já faz o papel de imagem principal, então a demo funciona sem foto.

- midia/obra.jpg (21:9): laje de cobertura com a manta recém aplicada, no fim da tarde, um aplicador de costas ao fundo alisando a emenda. Sem rosto.
- midia/piscina.jpg (21:9), para o foco piscinas: piscina vazia durante a reforma, metade das pastilhas novas, borda de pedra clara, fim da tarde.

Foto que falta só some, sem buraco. Com foto, a faixa da demo avisa "Imagens ilustrativas.".

## Lead novo
Veja ROTINA.md. Em resumo: um JSON com os dados públicos do lead e `python3 ferramentas/novo_lead.py dados.json`. Cria leads/<slug>/ sem tocar na página principal.

## Publicar
Repositório sugerido: demo-impermeabilizacao (privado, vazio, criado pelo app do GitHub). Depois, o mesmo caminho do hotel de pet: push na main e projeto na Vercel ligado ao repositório. Domínio neutro sugerido: sua-impermeabilizacao.vercel.app. O .vercelignore deixa LEIA.md, ESPEC.md, ROTINA.md e ferramentas/ fora do site.

## Mudar o layout
Os dois desenhos são gerados. Para mudar texto ou layout fora do conteudo.js, edite ferramentas/desenho/index.tpl.html (não o index.html) e rode `python3 ferramentas/desenho/gerar.py`. Depois refaça as páginas de lead com `novo_lead.py --sobrescrever`.
