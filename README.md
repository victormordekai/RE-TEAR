# SUA MARCA AQUI · site modelo de serviços e loja

Site estático (HTML, CSS e JavaScript, sem build obrigatório) pronto para receber a sua marca:

- **Início** (`index.html`): hero, **Pacotes de serviços** em cards que abrem um popup institucional sobre a própria página, card de destaque da **Loja**, seção "Sobre" e contato pelo WhatsApp.
- **Loja** (`loja.html`): catálogo com filtros por categoria e preço, ordenação, ficha do produto em overlay (com endereço compartilhável `loja.html#produto`), vitrine de destaques e carrinho que vira mensagem de WhatsApp.
- **HUD Premium**: esfera de metal líquido no canto da tela que cresce até um carrossel com a Loja e os pacotes.

## Como personalizar

| O quê | Onde |
|---|---|
| Nome, contatos, WhatsApp e links do rodapé | `js/config.js` |
| Cores, fontes e formas | `css/tokens.css` (roxo e laranja por padrão) |
| Pacotes de serviços (cards, popups e HUD) | `js/servicos.js` |
| Produtos da loja | `data/produtos.json` → `python3 tools/gerar_catalogo.py` |
| Logo | `img/logo.svg` (símbolo) e `img/logo-completo.svg` (símbolo + nome) |
| Fotos | `img/produto.jpg` é uma foto ilustrativa repetida em todos os produtos; troque pelas suas |
| Imagem de compartilhamento | `img/og.png` (1200 × 630) |

Procure por **SUA MARCA AQUI** nos arquivos para achar todos os textos a trocar.

## Estrutura

```
index.html · loja.html
css/    tokens · base · components (navbar e footer) · index · loja · hud-premium
js/     config · servicos · site · index
js/components/   <sm-header> e <sm-footer>
js/modules/      reveal, rotator, traco, hud-premium
js/loja/         catálogo, ficha, overlay e carrinho
js/data/         produtos.js (gerado)
data/   produtos.json (fonte do catálogo)
tools/  gerar_catalogo.py
img/    logo, ícones, foto ilustrativa e imagem de compartilhamento
```

## Rodar localmente

Os módulos JavaScript exigem servidor HTTP:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## Marcas oficiais

Este modelo é mantido pela empresa responsável pelas marcas [VMORDEKAI](https://vmordekai.com/) e [TEXTRIA](https://textria.com.br/), citadas no site como referência. Elas não fazem parte do modelo nem são licenciadas por ele (veja `LICENSE`).
