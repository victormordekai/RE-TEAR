"""Gera js/data/produtos.js a partir de data/produtos.json.

Edite data/produtos.json (referência, nome, categoria, preço) e rode:
    python3 tools/gerar_catalogo.py
Campos que você não preencher recebem um texto de exemplo para SUA MARCA AQUI.
"""
import json
import re
import unicodedata
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent


def slug(texto: str) -> str:
    t = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def completar(p: dict, imagem: str) -> dict:
    nome = p["nome"]
    base = {
        "slug": slug(nome),
        "linha": p["categoria"],
        "resumo": f"Descrição curta do {nome.lower()} da SUA MARCA AQUI.",
        "descricao": f"Texto completo do {nome.lower()}: para que serve, diferenciais e cuidados. Troque este texto pela descrição real do produto da SUA MARCA AQUI.",
        "volume": "", "dimensoes": "00 × 00 × 00 cm", "material": "Material principal",
        "forro": "", "destaques": ["Diferencial 1", "Diferencial 2", "Diferencial 3"],
        "cores": "Cor principal · outras cores sob consulta", "complementos": [],
        "disponibilidade": "Disponível" if p.get("preco") else "Sob encomenda",
        "instagram": "",
        "imagens": [{"src": imagem, "alt": f"Foto ilustrativa do {nome.lower()}", "rotulo": "Foto ilustrativa"}],
    }
    base.update(p)
    return base


def main() -> None:
    dados = json.loads((RAIZ / "data/produtos.json").read_text(encoding="utf-8"))
    produtos = [completar(p, dados["imagem_padrao"]) for p in dados["produtos"]]
    catalogo = {"versao": dados["versao"], "moeda": dados["moeda"], "produtos": produtos}
    saida = RAIZ / "js/data/produtos.js"
    saida.write_text(
        "// GERADO por tools/gerar_catalogo.py a partir de data/produtos.json — não editar à mão.\n"
        f"export const CATALOGO = {json.dumps(catalogo, ensure_ascii=False, indent=2)};\n",
        encoding="utf-8",
    )
    print(f"{len(produtos)} produtos → {saida.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
