# Como criar a página de um lead

1. Clone o repositório da demo (henrifernandez/demo-impermeabilizacao, quando existir).
2. Para cada empresa, escreva ferramentas/leads-json/<slug>.json só com dados públicos e conferidos (ficha do Google, site ou rede social do próprio negócio, cadastro do CNPJ). Campos: slug, nome, nomeCurto, comArtigo ("a Aqua Seal", "o Grupo Lajes"), cidade, bairro, foco ("impermeabilizacao" ou "piscinas"), endereco (só se a ficha mostra), telefone, whatsapp (só se o negócio divulga o número como WhatsApp), nota, avaliacoes, vistoEm, desde (ano de abertura no CNPJ). Opcional: corMarca, a cor que o negócio já usa; e extra, com qualquer bloco do conteudo.js a trocar por algo que o negócio divulga.
3. Rode `python3 ferramentas/novo_lead.py ferramentas/leads-json/<slug>.json`.
4. Não invente nada. Sem nota, o item da nota some. Sem ano, o item do CNPJ some. Sem WhatsApp, os botões levam ao contato. O que o modelo marca como exemplo continua marcado.
5. Empresa que faz as duas coisas fica com foco impermeabilizacao: a tabela de serviços já tem a linha de piscina.
6. Commit só com leads/<slug>/ e o JSON novo. Não altere a página principal nem leads de semanas anteriores. Push na main, nunca com --force.
7. Link do lead: https://<dominio-neutro>/leads/<slug>/

Teste local: abrir leads/<slug>/index.html no navegador.
