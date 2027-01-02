// HUD Premium · esfera de metal líquido que cresce até um carrossel de destaques.
// Destaques: a Loja e os pacotes de serviços (js/servicos.js).
// · Recolhido: esfera cromada que ondula (filtro "goo" em SVG + gradiente metálico).
// · Aberto: cartão que gira os destaques a cada ROTACAO_MS; pausa com mouse ou foco.
// · Na página inicial, um pacote abre o popup (#servico-<id>); nas outras, leva até ele.
// · Fechar (×) recolhe o HUD; ele reaparece recolhido após REAPARECER_MS.

import { SERVICOS, LOJA } from "../servicos.js";
import { url } from "../config.js";

const ROTACAO_MS = 7000;
const REAPARECER_MS = 5000;
const REDUZIR = matchMedia("(prefers-reduced-motion: reduce)");
const naInicial = document.body.classList.contains("page-home");

const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const ITENS = [
  { categoria: "Destaque", titulo: LOJA.titulo, texto: LOJA.chamada, tags: LOJA.tags, href: url("loja.html"), cta: "Abrir a loja" },
  ...SERVICOS.map(s => ({
    categoria: `Pacote ${s.numero}`,
    titulo: s.titulo,
    texto: s.chamada,
    tags: s.tags,
    href: naInicial ? `#servico-${s.id}` : `${url("index.html")}#servico-${s.id}`,
    cta: "Ver pacote"
  }))
];

const FILTRO = `
  <svg class="hud-premium__filtro" width="0" height="0" aria-hidden="true" focusable="false">
    <filter id="hud-goo">
      <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur"/>
      <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="goo"/>
      <feBlend in="SourceGraphic" in2="goo"/>
    </filter>
  </svg>`;

function montar() {
  const raiz = document.createElement("aside");
  raiz.className = "hud-premium";
  raiz.setAttribute("aria-label", "Destaques da SUA MARCA AQUI");
  raiz.innerHTML = `
    ${FILTRO}
    <button type="button" class="hud-premium__orbe" aria-expanded="false" aria-controls="hud-premium-cartao" aria-label="Abrir destaques">
      <span class="hud-premium__mercurio" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="hud-premium__brilho" aria-hidden="true"></span>
      <span class="hud-premium__rotulo">DESTAQUES</span>
    </button>
    <div class="hud-premium__cartao" id="hud-premium-cartao" role="group" aria-roledescription="carrossel" hidden>
      <button type="button" class="hud-premium__fechar" aria-label="Fechar destaques">×</button>
      <a class="hud-premium__slide" data-slide aria-live="polite"></a>
      <div class="hud-premium__pontos" role="group" aria-label="Escolher destaque">
        ${ITENS.map((it, i) => `<button type="button" data-ponto="${i}" aria-label="${esc(it.titulo)}"></button>`).join("")}
      </div>
    </div>`;
  document.body.append(raiz);
  return raiz;
}

function iniciar() {
  const raiz = montar();
  const orbe = raiz.querySelector(".hud-premium__orbe");
  const cartao = raiz.querySelector(".hud-premium__cartao");
  const slide = raiz.querySelector("[data-slide]");
  const pontos = [...raiz.querySelectorAll("[data-ponto]")];
  let atual = 0, timer = 0, pausado = false;

  function mostrar(i) {
    atual = (i + ITENS.length) % ITENS.length;
    const it = ITENS[atual];
    slide.href = it.href;
    slide.innerHTML = `
      <small>${esc(it.categoria)}</small>
      <strong>${esc(it.titulo)}</strong>
      <span class="hud-premium__texto">${esc(it.texto)}</span>
      <span class="hud-premium__tags">${it.tags.map(t => `<em>${esc(t)}</em>`).join("")}</span>
      <span class="hud-premium__cta">${esc(it.cta)} <b aria-hidden="true">↗</b></span>`;
    slide.classList.remove("is-trocando");
    void slide.offsetWidth;
    slide.classList.add("is-trocando");
    pontos.forEach((p, k) => p.setAttribute("aria-current", String(k === atual)));
  }

  const agendar = () => {
    clearTimeout(timer);
    if (!pausado && !REDUZIR.matches && !cartao.hidden) timer = setTimeout(() => { mostrar(atual + 1); agendar(); }, ROTACAO_MS);
  };

  function abrir() {
    cartao.hidden = false;
    raiz.classList.add("is-aberto");
    orbe.setAttribute("aria-expanded", "true");
    mostrar(atual);
    agendar();
  }

  function recolher({ sumir = false } = {}) {
    clearTimeout(timer);
    raiz.classList.remove("is-aberto");
    orbe.setAttribute("aria-expanded", "false");
    cartao.hidden = true;
    if (sumir) {
      raiz.classList.add("is-fora");
      setTimeout(() => raiz.classList.remove("is-fora"), REAPARECER_MS);
    }
  }

  orbe.addEventListener("click", () => (raiz.classList.contains("is-aberto") ? recolher() : abrir()));
  raiz.querySelector(".hud-premium__fechar").addEventListener("click", () => recolher({ sumir: true }));
  pontos.forEach(p => p.addEventListener("click", () => { mostrar(Number(p.dataset.ponto)); agendar(); }));
  slide.addEventListener("click", () => { if (naInicial && slide.getAttribute("href").startsWith("#")) recolher(); });

  // pausa só com mouse ou foco de teclado (toque não congela a rotação)
  cartao.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { pausado = true; clearTimeout(timer); } });
  cartao.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { pausado = false; agendar(); } });
  cartao.addEventListener("focusin", () => { pausado = true; clearTimeout(timer); });
  cartao.addEventListener("focusout", () => { pausado = false; agendar(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && raiz.classList.contains("is-aberto")) recolher(); });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
else iniciar();
