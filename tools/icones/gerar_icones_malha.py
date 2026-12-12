"""Ícones autorais da MALHA RETEAR (traço, 48x48). Gera SVG, ICO e inline.json.
Uso: python tools/icones/gerar_icones_malha.py assets/icon/malha  (requer cairosvg e Pillow)"""
import io, json, pathlib, sys
import cairosvg
from PIL import Image

PAPEL = '<path d="M10 5h19l9 9v29H10z"/><path d="M29 5v9h9"/><path d="M15 17h10M15 23h15M15 29h9"/>'
CANETA = ('<path class="ico-fundo" d="M40.9 14.9 45.1 19.1 29.1 35.1 23 37 24.9 30.9z"/>'
          '<path d="M38.8 17 43 21.2M24.9 30.9l4.2 4.2"/>')
ICONES = {
    "write": PAPEL + CANETA,
    "prioridade": '<path d="M8 12h4M8 24h4M8 36h4M18 12h22M18 24h16M18 36h10"/>',
    "integracao": '<circle cx="12" cy="14" r="5"/><circle cx="36" cy="14" r="5"/><circle cx="24" cy="36" r="5"/><path d="M17 14h14M14.5 18.5l7 13M33.5 18.5l-7 13"/>',
    "custo": '<path d="M24 6h16a2 2 0 0 1 2 2v16L22 44 4 26z"/><circle cx="34" cy="14" r="3"/>',
    "capacidade": '<path d="M8 34a16 16 0 0 1 32 0"/><path d="M24 34l9-12"/><path d="M6 40h36"/>',
    "confianca": '<path d="M24 5l16 6v11c0 10-7 18-16 21C15 40 8 32 8 22V11z"/><path d="M17 24l5 5 9-10"/>',
    "alcadas": '<circle cx="15" cy="24" r="8"/><path d="M23 24h19M36 24v7M41 24v5"/>',
    "registro": '<rect x="10" y="8" width="28" height="35" rx="3"/><path d="M18 8V5h12v3"/><circle cx="24" cy="28" r="8"/><path d="M24 23v5l4 2"/>',
    "conformidade": '<rect x="11" y="21" width="26" height="21" rx="3"/><path d="M17 21v-6a7 7 0 0 1 14 0v6M24 29v5"/>',
    "administracao": '<path d="M22 14l3-3a8 8 0 0 1 12 12l-3 3M26 34l-3 3a8 8 0 0 1-12-12l3-3M20 28l8-8"/>',
}
ATTR = 'viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"'

def arquivo(nome: str) -> str:
    corpo = ICONES[nome].replace('class="ico-fundo"', 'fill="#fff"')
    return f'<svg xmlns="http://www.w3.org/2000/svg" {ATTR} color="#1f387b">{corpo}</svg>\n'

def inline(nome: str) -> str:
    return f'<svg {ATTR} aria-hidden="true" focusable="false">{ICONES[nome]}</svg>'

if __name__ == "__main__":
    raiz = pathlib.Path(sys.argv[1])
    (raiz / "ico").mkdir(parents=True, exist_ok=True)
    for nome in ICONES:
        svg = arquivo(nome)
        (raiz / f"{nome}.svg").write_text(svg, encoding="utf-8")
        png = cairosvg.svg2png(bytestring=svg.encode(), output_width=256, output_height=256)
        Image.open(io.BytesIO(png)).save(raiz / "ico" / f"{nome}.ico", sizes=[(16,16),(32,32),(48,48),(64,64),(128,128),(256,256)])
    json.dump({n: inline(n) for n in ICONES}, open(raiz / "inline.json", "w"), ensure_ascii=False)
