# Abertura RETEAR "Tecelagem" · V001 (teste)

Situação: **NO AR** desde 30/11/2026. Toca para todos os visitantes a cada carregamento do index.

## Como ver
| Endereço | Tema |
|---|---|
| `retear.com.br/?abertura` | claro (branco com a esfera em degradê), o padrão escolhido em 30/11 |
| `?abertura=verde` | verde |
| `?abertura=preto` | preto |

- **Movimento reduzido:** acrescente `&movimento=reduzido` ao endereço.
- **Configuração atual:** `ativa: true` e `umaVezPorSessao: false`, ou seja, toca a cada carregamento.
- **Uma vez por sessão:** `umaVezPorSessao: true`.
- **Desligar:** `ativa: false`; aí ela só toca com `?abertura` no endereço.

## Sequência (base de 3.800 ms; no ar com `duracaoMs: 2500`, então cada tempo abaixo × 0,66)
| Etapa | ms | O que acontece |
|---|---|---|
| 01 · Urdume | 80–1.050 | Os quatro fios azuis descem do alto da tela em close, cada um no seu tempo, sorteado a cada visita. |
| 02 · Trama | 700–2.300 | Dois fios entram pela direita, um claro e outro cinza, e passam por cima e por baixo como num tafetá. O urdume se abre onde o fio passa por cima. |
| 03 · Ourela | dentro da trama | Os fios fazem a volta nos U da esquerda e trocam de cor sob o primeiro fio azul, como no logo. |
| 04 · Conexão | 2.300–2.750 | Os dois fios se encontram na bifurcação, e o conector do meio fecha o circuito com um pulso. |
| 05 · Câmera | 1.850–2.800 | A câmera se afasta do close até o logo inteiro, centralizado, com o tamanho do logo do hero × 1,1. |
| 06 · Cor e nome | 2.250–3.100 | A trama assenta nas cores do tema, e o nome RETEAR passa por uma varredura nas três cores. |
| 07 · Cortina | 3.250–3.800 | A tela sobe com a borda inferior em curva ascendente e leva o logo junto. A página aparece por baixo. |

## Fidelidade ao logo
- **Geometria:** medida de `assets/logo/logo-corpo.png` (1500 × 1500).
- **Sobreposição** com o PNG oficial, em escala 1: IoU de 0,89, contorno externo com diferença de 1 a 3 px, franjas de até cerca de 6 px nas bordas (menos de 1 px no tamanho do hero).
- **Nome:** vetorizado a partir do `logo.png` oficial (IoU de 0,975 com o original), o mesmo de `assets/logo/RETEAR_logo.svg`.
- **Sem contorno preto** (Diretoria, 30/11): a borda das formas tem a cor da própria forma, o que preserva a espessura do logo oficial.
- **Logo vetorial:** `assets/logo/RETEAR_logo.svg` e `RETEAR_simbolo.svg`, com PNGs de 2000 px. São usados no hero e no menu da home.

## Segurança e acessibilidade
- **Pular:** sem botão visível (`botaoPular: false`); toque ou clique em qualquer ponto, ou a tecla Esc, encerram.
- **Movimento reduzido:** o logo pronto, parado por 0,7 s.
- **Travas:**
  - a camada some sozinha por CSS em 8 s;
  - um temporizador encerra em 8 s;
  - qualquer erro libera a página.
- **Página:** continua carregando por baixo. Ao terminar, emite o evento `retear:abertura:fim` com o motivo.
- **HUD de campanhas:** fica oculto durante a abertura e faz a própria entrada quando ela termina, inclusive ao pular.

## Testes feitos
- Chromium headless, com relógio controlado, em 1440 × 900 e 390 × 844, nos três temas.
- Terminou como "concluída", sem camada residual e sem erro de script.
- Ainda não testada em Safari/iOS, Firefox ou celular real.
