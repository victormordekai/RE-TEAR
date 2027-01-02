// Página inicial: cards dos pacotes de serviços e popup institucional de cada um.
// Um pacote abre em popup sobre a própria página; o endereço ganha #servico-<id>,
// então o link é compartilhável e "voltar" fecha o popup.

import "./site.js";
import { SERVICOS } from "./servicos.js";
import { whatsappWith } from "./config.js";
import { initReveal } from "./modules/reveal.js";

const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const PREFIXO = "#servico-";

const cardHtml = s => `
  <a class="card-servico reveal" href="${PREFIXO}${s.id}" data-abrir-servico="${s.id}">
    <span class="card-servico__numero">${s.numero}</span>
    <h3>${esc(s.titulo)}</h3>
    <p>${esc(s.chamada)}</p>
    <ul class="card-servico__tags">${s.tags.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
    <span class="card-servico__cta">Ver detalhes <b aria-hidden="true">+</b></span>
  </a>`;

const popupHtml = s => `
  <span class="tag-section">PACOTE ${s.numero} · SUA MARCA AQUI</span>
  <h2 id="popup-servico-titulo">${esc(s.titulo)}</h2>
  <p class="popup-servico__chamada">${esc(s.chamada)}</p>
  <p>${esc(s.descricao)}</p>
  <h3>O que está incluído</h3>
  <ul class="popup-servico__itens">${s.itens.map(i => `<li>${esc(i)}</li>`).join("")}</ul>
  <div class="popup-servico__acoes">
    <a class="btn-primary btn-primary--lg" href="${whatsappWith(`Olá! Tenho interesse no pacote "${s.titulo}" da SUA MARCA AQUI.`)}" target="_blank" rel="noopener noreferrer">SOLICITAR PROPOSTA</a>
    <button type="button" class="btn-ghost" data-fechar>VOLTAR AOS SERVIÇOS</button>
  </div>`;

/* ---------- cards ---------- */
const grade = document.querySelector("[data-servicos]");
grade.innerHTML = SERVICOS.map(cardHtml).join("");
initReveal(grade);

document.querySelectorAll("[data-whatsapp]").forEach(a => {
  a.href = whatsappWith(a.dataset.whatsapp);
  a.target = "_blank";
  a.rel = "noopener noreferrer";
});

/* ---------- popup ---------- */
const popup = document.getElementById("popup-servico");
const conteudo = popup.querySelector("[data-conteudo]");

function abrir(id, { empilhar = true } = {}) {
  const s = SERVICOS.find(x => x.id === id);
  if (!s) return;
  conteudo.innerHTML = popupHtml(s);
  if (!popup.open) popup.showModal();
  popup.querySelector(".popup-servico__painel").scrollTop = 0;
  if (empilhar && location.hash !== PREFIXO + id) history.pushState({ servico: id }, "", PREFIXO + id);
}

function fechar({ voltar = true } = {}) {
  if (!popup.open) return;
  popup.close();
}

popup.addEventListener("close", () => {
  if (location.hash.startsWith(PREFIXO)) history.pushState(null, "", location.pathname + location.search + "#servicos");
});
popup.addEventListener("click", e => {
  if (e.target === popup || e.target.closest("[data-fechar]")) fechar();
});

document.addEventListener("click", e => {
  const link = e.target.closest("[data-abrir-servico]");
  if (!link) return;
  e.preventDefault();
  abrir(link.dataset.abrirServico);
});

function sincronizar() {
  const id = location.hash.startsWith(PREFIXO) ? location.hash.slice(PREFIXO.length) : "";
  if (id) abrir(id, { empilhar: false });
  else fechar({ voltar: false });
}
addEventListener("popstate", sincronizar);
addEventListener("hashchange", sincronizar);
sincronizar();
