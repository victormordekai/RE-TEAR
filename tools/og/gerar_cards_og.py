"""Gera os cards de compartilhamento (Open Graph, 1200x630) das páginas RETEAR.

Uso (na raiz do repositório):
    python3 tools/og/gerar_cards_og.py          # gera assets/og/*.jpg
    python3 tools/og/gerar_cards_og.py --meta   # gera e atualiza as metatags das páginas

Página nova: acrescente uma entrada em PAGINAS e rode com --meta.
Requer Playwright (Chromium) e a fonte Inter instalada.
"""
import base64
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
SITE = "https://retear.com.br"

# arquivo, url canônica, card (assets/og), texto alternativo e, quando gerado aqui, o conteúdo do card.
PAGINAS = [
    {"html": "index.html", "url": "/", "card": "retear-og-1200x630.jpg",
     "eyebrow": "Infraestrutura operacional", "a": "Gestão que", "b": "se regenera.",
     "lead": "Processos, rastreabilidade e automação progressiva para a indústria têxtil."},
    {"html": "arquitetura-operacional.html", "url": "/arquitetura-operacional.html",
     "card": "arquitetura-operacional-og-1200x630.jpg",
     "eyebrow": "Manifesto · departamentos · governança", "a": "Arquitetura", "b": "operacional.",
     "lead": "Pesquisa, desenvolvimento, tecnologia e engenharia aplicada, com governança e contratos."},
    {"html": "campaigns/nr1.html", "url": "/campaigns/nr1.html", "card": "nr1-og-1200x630.jpg",
     "eyebrow": "Governança organizacional", "a": "NR-1", "b": "na prática.",
     "lead": "Riscos psicossociais, capacitação de lideranças e rastreabilidade decisória."},
    {"html": "campaigns/feitura.html", "url": "/campaigns/feitura.html", "card": "feitura-og-1200x630.jpg",
     "eyebrow": "Lista de interesse aberta", "a": "FEITURA", "b": "em lançamento.",
     "lead": "Custo, tempo e capacidade produtiva na mesma conversa.",
     "foto": "assets/img/feitura-banner-atelie-site.jpg"},
    {"html": "frentes/gabardine.html", "url": "/frentes/gabardine.html", "card": "gabardine-og-1200x630.jpg",
     "eyebrow": "Frente estrutural", "a": "GABARDINE", "b": "creative-tech R&D.",
     "lead": "Branding, UX/UI e engenharia visual-tecnológica para marcas e experiências digitais."},
    # OURELA-IA já tem card próprio (assets/og/ourela-frente-og-1200x630.jpg).
    {"html": "frentes/ourela.html", "url": "/frentes/ourela.html", "card": "ourela-frente-og-1200x630.jpg",
     "alt": "OURELA-IA · Sua gestão não para quando você para."},
    {"html": "frentes/ourela_escrito_manual.html", "url": "/frentes/ourela_escrito_manual.html",
     "card": "ourela-frente-og-1200x630.jpg", "alt": "OURELA-IA · Sua gestão não para quando você para."},
    {"html": "frentes/ourela_v0-agente.html", "url": "/frentes/ourela.html",
     "card": "ourela-frente-og-1200x630.jpg", "alt": "OURELA-IA · Sua gestão não para quando você para."},
]

NAVY, TEAL, STEEL, TEXT = "#1f387b", "#276d64", "#657d88", "#1c2430"


def data_uri(caminho: Path) -> str:
    tipo = {"svg": "image/svg+xml", "png": "image/png", "jpg": "image/jpeg"}[caminho.suffix[1:]]
    return f"data:{tipo};base64,{base64.b64encode(caminho.read_bytes()).decode()}"


def html_card(p: dict) -> str:
    logo = data_uri(RAIZ / "assets/marca/RETEAR_logo_principal.svg")
    foto = p.get("foto")
    direita = (f'<div class="foto" style="background-image:url({data_uri(RAIZ / foto)})"></div>' if foto
               else f'<div class="marca"><img src="{logo}" alt=""></div>')
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1200px;height:630px;font-family:Inter,sans-serif;color:{TEXT}}}
body{{display:flex;background:radial-gradient(ellipse at 78% 55%,#dfe9e6 0,#eef2f3 45%,#f6f7f8 100%)}}
.txt{{flex:1;padding:58px 0 52px 72px;display:flex;flex-direction:column}}
.eyebrow{{margin-top:auto;font-size:17px;letter-spacing:.22em;text-transform:uppercase;color:{TEAL};font-weight:600}}
h1{{margin-top:18px;font-size:76px;line-height:1.02;letter-spacing:-.035em;font-weight:600;color:{NAVY}}}
h1 span{{display:block;color:{STEEL}}}
p{{margin-top:24px;font-size:25px;line-height:1.38;max-width:600px;color:#3a4652}}
.rodape{{margin-top:auto;padding-top:28px;font-size:16px;letter-spacing:.2em;text-transform:uppercase;color:{STEEL};display:flex;gap:14px;align-items:center}}
.rodape i{{display:block;width:40px;height:2px;background:{TEAL}}}
.marca{{width:430px;display:flex;align-items:center;justify-content:center;padding-right:40px}}
.marca img{{width:330px}}
.foto{{width:440px;background-size:175%;background-position:42% 18%;border-left:6px solid {TEAL}}}
</style></head><body>
<div class="txt"><div class="eyebrow">{p['eyebrow']}</div>
<h1>{p['a']}<span>{p['b']}</span></h1><p>{p['lead']}</p>
<div class="rodape"><i></i>retear.com.br</div></div>{direita}</body></html>"""


def gerar_cards() -> None:
    from playwright.sync_api import sync_playwright
    destino = RAIZ / "assets/og"
    destino.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        nav = pw.chromium.launch()
        pagina = nav.new_page(viewport={"width": 1200, "height": 630})
        for p in PAGINAS:
            if "a" not in p:
                continue
            pagina.set_content(html_card(p))
            pagina.wait_for_timeout(300)
            pagina.screenshot(path=str(destino / p["card"]), type="jpeg", quality=88)
            print("card:", p["card"])
        nav.close()


TAG_SOCIAL = re.compile(r'[ \t]*<meta\s[^>]*?(?:property|name)\s*=\s*"(?:og|twitter):[^"]*"[^>]*>[ \t]*\r?\n?', re.S)
CANONICO = re.compile(r'([ \t]*)<link\s[^>]*?rel\s*=\s*"canonical"[^>]*>', re.S)
ATTR = lambda nome, html: (re.search(r'<meta\s[^>]*?(?:property|name)\s*=\s*"' + re.escape(nome)
                                     + r'"[^>]*?content\s*=\s*"([^"]*)"', html, re.S) or [None, None])[1]


def bloco_meta(p: dict, html: str, recuo: str) -> str:
    cabeca = html[: html.find("</head>")]
    titulo = ATTR("og:title", cabeca) or " ".join(re.search(r"<title>(.*?)</title>", cabeca, re.S).group(1).split())
    descricao = ATTR("og:description", cabeca) or ATTR("description", cabeca)
    imagem = f"{SITE}/assets/og/{p['card']}"
    alt = p.get("alt") or f"{p['a']} {p['b']} {p['lead']}"
    linhas = [
        "<!-- Card de compartilhamento (Open Graph / X): gerado por tools/og/gerar_cards_og.py -->",
        '<meta property="og:type" content="website">',
        '<meta property="og:site_name" content="RETEAR">',
        '<meta property="og:locale" content="pt_BR">',
        f'<meta property="og:title" content="{titulo}">',
        f'<meta property="og:description" content="{descricao}">',
        f'<meta property="og:url" content="{SITE}{p["url"]}">',
        f'<meta property="og:image" content="{imagem}">',
        f'<meta property="og:image:secure_url" content="{imagem}">',
        '<meta property="og:image:type" content="image/jpeg">',
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        f'<meta property="og:image:alt" content="{alt}">',
        '<meta name="twitter:card" content="summary_large_image">',
        f'<meta name="twitter:title" content="{titulo}">',
        f'<meta name="twitter:description" content="{descricao}">',
        f'<meta name="twitter:image" content="{imagem}">',
        f'<meta name="twitter:image:alt" content="{alt}">',
    ]
    return "".join(f"\n{recuo}{l}" for l in linhas)


def atualizar_meta() -> None:
    for p in PAGINAS:
        arq = RAIZ / p["html"]
        html = arq.read_text(encoding="utf-8")
        recuo = CANONICO.search(html).group(1)
        bloco = bloco_meta(p, html, recuo)          # lê título/descrição antes de remover as tags antigas
        html = re.sub(r"[ \t]*<!-- Card de compartilhamento[^\n]*\n", "", html)
        html = TAG_SOCIAL.sub("", html)
        html = CANONICO.sub(lambda m: m.group(0) + bloco, html, count=1)
        arq.write_text(html, encoding="utf-8")
        print("meta:", p["html"])


if __name__ == "__main__":
    gerar_cards()
    if "--meta" in sys.argv:
        atualizar_meta()
