#!/usr/bin/env python3
"""Cria a página de um lead em leads/<slug>/ a partir da página principal da demo.

Uso:
    python3 ferramentas/novo_lead.py dados.json [--url-base https://seu-dominio.vercel.app]

dados.json (só o que for público e conferido; o resto fica de fora):
    {
      "slug": "aqua-seal-mogi",                obrigatório, a-z 0-9 e hífen
      "nome": "Aqua Seal Impermeabilizações",  obrigatório, como está na ficha
      "nomeCurto": "Aqua Seal",                obrigatório
      "comArtigo": "a Aqua Seal",              artigo + nome curto ("a Aqua Seal", "o Grupo Lajes")
      "cidade": "Mogi das Cruzes",             obrigatório
      "bairro": "Vila Oliveira",               opcional
      "foco": "impermeabilizacao",             "impermeabilizacao" ou "piscinas"
      "endereco": "Rua ..., 123, Vila Oliveira, Mogi das Cruzes, SP",   só se a ficha mostra
      "telefone": "(11) 4799-0000",
      "whatsapp": "5511999998888",             só se o próprio negócio divulga o número como WhatsApp
      "nota": "4,8", "avaliacoes": "37", "vistoEm": "20/12/2026",
      "desde": "2015",                         ano de abertura no CNPJ
      "corMarca": "#1E6FD9",                   opcional: a cor que o negócio já usa (hex de 6 dígitos); o texto por cima vira branco ou tinta sozinho
      "extra": { ... }                         opcional: qualquer bloco do conteudo.js a trocar,
                                               por exemplo {"onde": {"horario": "Segunda a sábado, 7h às 17h.", "horarioVerificado": true}}
    }

O script não inventa nada: o que não vier no JSON continua como no modelo, com a etiqueta
"exemplo" onde o modelo já marca. Sem nota, o item da nota some; sem ano, o item do CNPJ some.
Sem WhatsApp, os botões levam para a seção de contato. A página principal e as outras páginas
de lead não são tocadas. Só usa a biblioteca padrão do Python.
"""
import argparse
import html
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
OBRIGATORIOS = ("slug", "nome", "nomeCurto", "cidade")
TEXTOS = ("nome", "nomeCurto", "comArtigo", "cidade", "bairro", "endereco", "telefone", "whatsapp",
          "nota", "avaliacoes", "vistoEm", "desde", "foco")
FOCOS = ("impermeabilizacao", "piscinas")


def falhar(msg):
    sys.exit("novo_lead: " + msg)


def carregar(caminho):
    try:
        dados = json.loads(Path(caminho).read_text(encoding="utf-8"))
    except (OSError, ValueError) as erro:
        falhar(f"não consegui ler {caminho}: {erro}")
    if not isinstance(dados, dict):
        falhar("o JSON precisa ser um objeto")
    for chave in OBRIGATORIOS:
        if not isinstance(dados.get(chave), str) or not dados[chave].strip():
            falhar(f"falta o campo {chave}")
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", dados["slug"]) or len(dados["slug"]) > 60:
        falhar("slug só com letras minúsculas sem acento, números e hífen")
    for chave in TEXTOS + ("corMarca",):
        if chave in dados and not isinstance(dados[chave], str):
            falhar(f"o campo {chave} precisa ser texto")
    if dados.get("foco", "impermeabilizacao") not in FOCOS:
        falhar("foco precisa ser impermeabilizacao ou piscinas")
    if dados.get("corMarca") and not re.fullmatch(r"#[0-9a-fA-F]{6}", dados["corMarca"]):
        falhar("corMarca precisa ser um hex de 6 dígitos, como #1E6FD9")
    if "extra" in dados and not isinstance(dados["extra"], dict):
        falhar("extra precisa ser um objeto")
    return dados


def montar_lead_js(dados):
    lead = {k: dados[k].strip() for k in TEXTOS if k in dados}
    lead["whatsapp"] = re.sub(r"\D", "", lead.get("whatsapp", ""))
    for k in ("bairro", "endereco", "telefone", "nota", "avaliacoes", "vistoEm", "desde"):
        lead.setdefault(k, "")
    lead.setdefault("foco", "impermeabilizacao")
    if not lead.get("comArtigo"):
        lead["comArtigo"] = "a " + lead["nomeCurto"]
    lead["modelo"] = False
    for bloco, valor in dados.get("extra", {}).items():
        lead[bloco] = valor
    if dados.get("corMarca"):
        lead.setdefault("direcao", {})["corMarca"] = dados["corMarca"]
    corpo = json.dumps(lead, ensure_ascii=False, indent=2).replace("</", "<\\/")
    return (
        "/* lead.js: dados deste lead. Entra por cima do conteudo.js da raiz.\n"
        "   Só o que é público e foi conferido. Gerado por ferramentas/novo_lead.py. */\n"
        f"window.LEAD = {corpo};\n"
    )


def montar_index(base, dados, url_base):
    curto = html.escape(dados["nomeCurto"].strip())
    cidade = html.escape(dados["cidade"].strip())
    com_artigo = html.escape((dados.get("comArtigo") or ("a " + dados["nomeCurto"])).strip())
    piscina = dados.get("foco") == "piscinas"
    oque = "reforma e vazamento de piscina" if piscina else "impermeabilização"
    texto = base
    texto = texto.replace('<html lang="pt-BR">', '<html lang="pt-BR" data-raiz="../../">', 1)
    for antes in ('href="fontes/', 'href="css/', 'src="js/', 'src="conteudo.js"'):
        texto = texto.replace(antes, antes.replace('="', '="../../', 1))
    texto = texto.replace(
        '<script src="../../conteudo.js"></script>',
        '<script src="../../conteudo.js"></script>\n  <script src="lead.js"></script>', 1)
    titulo = f"{curto} | Site de demonstração"
    descricao = f"Prévia de site para {com_artigo}, {oque} em {cidade}."
    texto = re.sub(r"<title>.*?</title>", f"<title>{titulo}</title>", texto, count=1)
    texto = re.sub(r'<meta name="description" content="[^"]*"', f'<meta name="description" content="{descricao}"', texto, count=1)
    texto = re.sub(r'<meta property="og:title" content="[^"]*"', f'<meta property="og:title" content="{titulo}"', texto, count=1)
    texto = re.sub(r'<meta property="og:description" content="[^"]*"', f'<meta property="og:description" content="{descricao}"', texto, count=1)
    if url_base and (RAIZ / "midia" / "previa.png").exists():
        imagem = html.escape(url_base.rstrip("/") + "/midia/previa.png")
        texto = texto.replace('<meta property="og:description"', f'<meta property="og:image" content="{imagem}">\n  <meta property="og:description"', 1)
    if 'data-raiz="../../"' not in texto or '<script src="lead.js"></script>' not in texto:
        falhar("o index.html da raiz mudou de forma e o script não achou onde mexer")
    return texto


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("dados")
    p.add_argument("--url-base", default="", help="endereço do site, para a imagem de prévia no WhatsApp")
    p.add_argument("--sobrescrever", action="store_true", help="refazer um lead que já existe")
    args = p.parse_args()
    if args.url_base and not re.fullmatch(r"https://[a-z0-9.-]+", args.url_base.rstrip("/")):
        falhar("--url-base precisa ser https://dominio, sem caminho")

    dados = carregar(args.dados)
    destino = RAIZ / "leads" / dados["slug"]
    if destino.exists() and not args.sobrescrever:
        falhar(f"leads/{dados['slug']} já existe (use --sobrescrever para refazer)")
    base = (RAIZ / "index.html").read_text(encoding="utf-8")
    destino.mkdir(parents=True, exist_ok=True)
    (destino / "index.html").write_text(montar_index(base, dados, args.url_base), encoding="utf-8")
    (destino / "lead.js").write_text(montar_lead_js(dados), encoding="utf-8")
    print(f"leads/{dados['slug']}/ criado")


if __name__ == "__main__":
    main()
