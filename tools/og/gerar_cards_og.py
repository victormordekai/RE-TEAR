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

# arquivo, url canônica, card (assets/og), texto alternativo e o modelo visual do card.
# Cada modelo reproduz o hero da própria página (cores, fonte, imagem). OURELA-IA já tem card próprio.
PAGINAS = [
    {"html": "index.html", "url": "/", "card": "retear-og-1200x630.jpg", "modelo": "ecossistema",
     "alt": "RETEAR · Sistemas criam continuidade. Infraestrutura operacional regenerativa."},
    {"html": "arquitetura-operacional.html", "url": "/arquitetura-operacional.html",
     "card": "arquitetura-operacional-og-1200x630.jpg", "modelo": "arquitetura",
     "alt": "RETEAR · Uma arquitetura para organizar e evoluir. Manifesto, departamentos e governança."},
    {"html": "campaigns/nr1.html", "url": "/campaigns/nr1.html", "card": "nr1-og-1200x630.jpg", "modelo": "nr1",
     "alt": "NR-1 na prática · Riscos psicossociais não são mais opcionais."},
    {"html": "campaigns/feitura.html", "url": "/campaigns/feitura.html", "card": "feitura-og-1200x630.jpg",
     "modelo": "feitura", "alt": "FEITURA em lançamento · Todo produto tem um trabalho por trás."},
    {"html": "frentes/gabardine.html", "url": "/frentes/gabardine.html", "card": "gabardine-og-1200x630.jpg",
     "modelo": "gabardine", "alt": "GABARDINE · Creative-tech R&D aplicada a marcas, operações e experiências digitais."},
    {"html": "frentes/ourela.html", "url": "/frentes/ourela.html", "card": "ourela-frente-og-1200x630.jpg",
     "alt": "OURELA-IA · Sua gestão não para quando você para."},
    {"html": "frentes/ourela_escrito_manual.html", "url": "/frentes/ourela_escrito_manual.html",
     "card": "ourela-frente-og-1200x630.jpg", "alt": "OURELA-IA · Sua gestão não para quando você para."},
    {"html": "frentes/ourela_v0-agente.html", "url": "/frentes/ourela.html",
     "card": "ourela-frente-og-1200x630.jpg", "alt": "OURELA-IA · Sua gestão não para quando você para."},
]

# Fontes das páginas (Inter instalada; as demais vêm em tools/og/fontes, licença OFL).
FONTES = RAIZ / "tools/og/fontes"


def data_uri(caminho: Path) -> str:
    tipo = {"svg": "image/svg+xml", "png": "image/png", "jpg": "image/jpeg", "webp": "image/webp",
            "ttf": "font/ttf"}[caminho.suffix[1:]]
    return f"data:{tipo};base64,{base64.b64encode(caminho.read_bytes()).decode()}"


def font_face() -> str:
    regras = []
    for familia, arquivo, estilo, peso in [("Libre Baskerville", "LibreBaskerville-Regular.ttf", "normal", 400),
                                           ("DM Mono", "DMMono-Regular.ttf", "normal", 400)]:
        caminho = FONTES / arquivo
        if caminho.exists():
            regras.append(f"@font-face{{font-family:'{familia}';src:url({data_uri(caminho)});"
                          f"font-style:{estilo};font-weight:{peso}}}")
    return "".join(regras)


def marca(negativa: bool = False) -> str:
    simbolo = data_uri(RAIZ / f"assets/marca/RETEAR_simbolo_{'negativa' if negativa else 'principal'}.svg")
    cor = "#fff" if negativa else "#1f387b"
    return (f'<div class="marca"><img src="{simbolo}" alt=""><span style="color:{cor}">RETEAR</span></div>')


BASE = """*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden;font-family:Inter,sans-serif}
body{position:relative}
.marca{position:absolute;left:64px;top:46px;display:flex;align-items:center;gap:12px;z-index:5}
.marca img{height:30px}.marca span{font-size:15px;letter-spacing:.32em;font-weight:500}
.url{position:absolute;left:64px;bottom:42px;font-size:14px;letter-spacing:.24em;text-transform:uppercase;z-index:5}
"""


def modelo_ecossistema(p):
    logo = data_uri(RAIZ / "assets/marca/RETEAR_logo_principal.svg")
    return f"""<style>{BASE}
body{{background:radial-gradient(circle at 70% 50%,rgba(46,188,82,.20),transparent 38%),
 radial-gradient(circle at 20% 30%,rgba(131,180,187,.18),transparent 40%),#e4e6e6;color:#111}}
.txt{{position:absolute;left:64px;top:150px;width:640px}}
small{{display:block;font-size:13px;letter-spacing:.34em;text-transform:uppercase;color:#6c7478}}
h1{{margin-top:22px;font-size:92px;line-height:.98;letter-spacing:-.055em;font-weight:500}}
p{{margin-top:26px;font-size:21px;line-height:1.55;color:#4a5257;max-width:560px}}
.logo{{position:absolute;right:70px;top:120px;width:380px}}
.url{{color:#4a5257}}
</style>{marca()}<div class="txt"><small>Infraestrutura operacional regenerativa</small>
<h1>Sistemas criam continuidade.</h1>
<p>Inteligência operacional, rastreabilidade e automação progressiva para a indústria têxtil.</p></div>
<img class="logo" src="{logo}" alt=""><div class="url">retear.com.br</div>"""


def modelo_arquitetura(p):
    capas = "".join(
        f'<img class="capa c{i}" src="{data_uri(RAIZ / f"imagens/governanca/capa-{n}.webp")}" alt="">'
        for i, n in enumerate(["memorando", "contrato", "postulado", "manifesto"]))
    return f"""<style>{BASE}
body{{color:#fff;background:radial-gradient(circle at 80% 30%,rgba(131,180,187,.22),transparent 34%),
 radial-gradient(circle at 12% 90%,rgba(46,188,82,.16),transparent 36%),#060606}}
.txt{{position:absolute;left:64px;top:160px;width:640px;z-index:3}}
small{{display:block;font-size:13px;letter-spacing:.3em;text-transform:uppercase;color:#83b4bb}}
h1{{margin-top:24px;font-size:68px;line-height:1;letter-spacing:-.07em;font-weight:500;white-space:nowrap}}
h1 span{{display:block;color:#83b4bb}}
p{{margin-top:28px;font-size:20px;line-height:1.6;color:rgba(255,255,255,.66);max-width:520px}}
.capa{{position:absolute;width:215px;border-radius:6px;box-shadow:0 24px 60px rgba(0,0,0,.6)}}
.c0{{right:250px;top:170px;transform:rotate(-12deg);opacity:.55}}
.c1{{right:175px;top:140px;transform:rotate(-6deg);opacity:.75}}
.c2{{right:100px;top:115px;transform:rotate(0deg);opacity:.9}}
.c3{{right:26px;top:98px;transform:rotate(6deg)}}
.url{{color:rgba(255,255,255,.55)}}
</style>{marca(True)}<div class="txt"><small>RETEAR / Estrutura institucional</small>
<h1>Uma arquitetura para<span>organizar e evoluir.</span></h1>
<p>Manifesto, departamentos e governança: pesquisa, desenvolvimento, tecnologia e engenharia aplicada.</p></div>
{capas}<div class="url">retear.com.br · Governança e contratos</div>"""


def modelo_nr1(p):
    foto = data_uri(RAIZ / "imagens/costureira-editorial.jpg")
    return f"""<style>{BASE}
body{{background:#eceef0;color:#151515}}
.folha{{position:absolute;inset:22px;background:#fff;border-radius:30px}}
.txt{{position:absolute;left:64px;top:118px;width:640px;z-index:3}}
.badges{{display:flex;align-items:center;gap:16px}}
.badge{{padding:9px 18px;border-radius:999px;background:#e6ebf4;color:#1f387b;font-size:13px;font-weight:700;letter-spacing:.12em}}
.data{{font-size:14px;color:#6b7280}}
h1{{margin-top:26px;font-family:Montserrat,sans-serif;font-weight:800;font-size:64px;line-height:.94;letter-spacing:-.045em;text-transform:uppercase}}
p{{margin-top:24px;font-size:21px;line-height:1.5;color:#1f387b;max-width:560px}}
.foto{{position:absolute;right:52px;top:52px;width:400px;height:526px;border-radius:26px;
 background:url({foto}) center/cover;clip-path:polygon(9% 0,100% 0,100% 100%,0 100%)}}
.chip{{position:absolute;right:76px;width:330px;padding:14px 18px;border-radius:14px;color:#fff;
 background:rgba(20,22,26,.55);backdrop-filter:blur(8px);font-size:15px}}
.chip small{{display:block;font-size:10px;letter-spacing:.2em;text-transform:uppercase;opacity:.7;margin-bottom:4px}}
.chip.a{{top:76px}}.chip.b{{bottom:76px}}
.url{{color:#6b7280;bottom:52px}}
</style><div class="folha"></div>{marca()}<div class="txt">
<div class="badges"><span class="badge">NR-1 NA PRÁTICA</span><span class="data">Adequação obrigatória a partir de 26/05/2026</span></div>
<h1>Riscos psicossociais não são mais opcionais.</h1>
<p>Adequação legal virando resultado operacional, proteção jurídica e cultura saudável para a sua confecção.</p></div>
<div class="foto"></div><div class="chip a"><small>Governança operacional</small>Monitoramento contínuo</div>
<div class="chip b"><small>Indicadores organizacionais</small>Liderança rastreável</div><div class="url">retear.com.br</div>"""


def modelo_feitura(p):
    foto = data_uri(RAIZ / "assets/img/feitura-banner-atelie-site.jpg")
    return f"""<style>{BASE}
body{{background:#e8e3d8;color:#171713}}
.folha{{position:absolute;inset:20px;background:#f5f1e8;border:1px solid #d8cfbf}}
.txt{{position:absolute;left:64px;top:104px;width:600px;z-index:3}}
.tags{{display:flex;align-items:center;gap:18px;font-family:'DM Mono',monospace;font-size:13px;letter-spacing:.14em;color:#394337}}
.tag{{padding:8px 14px;border:1px solid #394337;text-transform:uppercase}}
.tags i{{display:inline-block;width:8px;height:8px;border-radius:50%;background:#a65f43;margin-right:8px}}
.tags em{{font-style:normal;font-family:Inter,sans-serif;letter-spacing:0;font-size:14px;color:#716f66}}
h1{{margin-top:40px;font-family:'Libre Baskerville',Georgia,serif;font-weight:400;font-size:56px;line-height:1.14;letter-spacing:-.035em}}
h1 i{{font-style:italic}}
p{{margin-top:26px;font-size:21px;line-height:1.55;color:#3c3b35;max-width:540px}}
.foto{{position:absolute;right:20px;top:20px;bottom:20px;width:470px;background:url({foto}) 50% 60%/cover;
 clip-path:polygon(12% 0,100% 0,100% 100%,0 100%)}}
.url{{font-family:'DM Mono',monospace;color:#716f66;left:64px;bottom:50px}}
</style><div class="folha"></div>{marca()}<div class="txt">
<div class="tags"><span class="tag">FEITURA · Lançamento</span><em><i></i>Lista de interesse aberta</em></div>
<h1>Todo produto tem um <i>trabalho</i> por trás.</h1>
<p>Custo, tempo e capacidade produtiva na mesma conversa, para quem produz e para quem precisa produzir.</p></div>
<div class="foto"></div><div class="url">retear.com.br</div>"""


def modelo_gabardine(p):
    return f"""<style>{BASE}
body{{background:radial-gradient(circle at 46% 40%,rgba(46,188,82,.16),transparent 34%),
 radial-gradient(circle at 80% 70%,rgba(131,180,187,.22),transparent 40%),#dcdfde;color:#111}}
.txt{{position:absolute;left:64px;top:130px;width:660px;z-index:3}}
small{{display:block;font-size:13px;letter-spacing:.34em;text-transform:uppercase;color:#6c7478}}
h1{{margin-top:20px;font-size:84px;line-height:.98;letter-spacing:-.05em;font-weight:500}}
h2{{margin-top:28px;font-size:25px;line-height:1.35;font-weight:700;max-width:600px}}
.vidro{{position:absolute;right:56px;top:120px;width:390px;padding:34px 32px;border-radius:24px;
 background:rgba(255,255,255,.42);border:1px solid rgba(255,255,255,.7);box-shadow:0 30px 70px rgba(30,40,45,.14)}}
.vidro small{{font-size:11px;letter-spacing:.26em}}
.vidro h3{{margin-top:16px;font-size:31px;line-height:1.16;font-weight:500;letter-spacing:-.02em}}
.chips{{margin-top:26px;display:flex;gap:10px;flex-wrap:wrap}}
.chips span{{padding:9px 14px;border-radius:999px;background:#fff;font-size:12px;letter-spacing:.14em;font-weight:600}}
.url{{color:#4a5257}}
</style>{marca()}<div class="txt"><small>Frente estrutural</small>
<h1>GABARDINE ·<br>Creative-tech</h1>
<h2>R&amp;D aplicada à materialização estratégica de marcas, operações e experiências digitais.</h2></div>
<div class="vidro"><small>Infraestrutura front-end</small><h3>Marca, interface e experiência como infraestrutura estratégica.</h3>
<div class="chips"><span>CREATIVE-TECH</span><span>UX/UI SYSTEMS</span></div></div><div class="url">retear.com.br</div>"""


MODELOS = {"ecossistema": modelo_ecossistema, "arquitetura": modelo_arquitetura, "nr1": modelo_nr1,
           "feitura": modelo_feitura, "gabardine": modelo_gabardine}


def html_card(p: dict) -> str:
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{font_face()}</style></head><body>{MODELOS[p["modelo"]](p)}</body></html>'


def gerar_cards() -> None:
    from playwright.sync_api import sync_playwright
    destino = RAIZ / "assets/og"
    destino.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        nav = pw.chromium.launch()
        pagina = nav.new_page(viewport={"width": 1200, "height": 630})
        for p in PAGINAS:
            if "modelo" not in p:
                continue
            pagina.set_content(html_card(p))
            pagina.wait_for_timeout(600)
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
    alt = p["alt"]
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
