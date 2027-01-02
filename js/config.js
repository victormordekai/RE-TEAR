// Configuração do site: nome, versão, contatos e endereços das páginas.
// Troque os valores marcados como SUA MARCA AQUI pelos dados da sua empresa.

/** Raiz do site, calculada a partir deste arquivo (js/config.js → ../). */
export const ROOT = new URL("../", import.meta.url);

/** Caminho relativo à raiz → endereço absoluto. Ex.: url("loja.html") */
export const url = path => new URL(path, ROOT).href;

/** Endereços das páginas (um só lugar para renomear ou mover). */
export const PAGES = Object.freeze({
  home: url("index.html"),
  shop: url("loja.html"),
  product: slug => `${url("loja.html")}#${slug}`
});

export const SITE = Object.freeze({
  name: "SUA MARCA AQUI",
  version: "V1.0 | 27.01",
  copy: "© 2027 SUA MARCA AQUI",
  logo: url("img/logo.svg")
});

export const CONTACT = Object.freeze({
  email: "contato@suamarca.com.br",        // SUA MARCA AQUI
  phone: "5500000000000",                  // WhatsApp com DDI e DDD, só números
  instagram: "https://instagram.com/",     // perfil da SUA MARCA AQUI
  vmordekai: "https://vmordekai.com/",
  textria: "https://textria.com.br/"
});

/** Mapa do site exibido no footer de todas as páginas. */
export const SITE_MAP = Object.freeze([
  { label: "INÍCIO", href: PAGES.home },
  { label: "SERVIÇOS", href: `${PAGES.home}#servicos` },
  { label: "LOJA", href: PAGES.shop },
  { label: "CONHEÇA VMORDEKAI", href: CONTACT.vmordekai },
  { label: "CONHEÇA TEXTRIA", href: CONTACT.textria }
]);

/** Link de WhatsApp com mensagem pronta (ex.: interesse em um produto). */
export const whatsappWith = text => `https://wa.me/${CONTACT.phone}?text=${encodeURIComponent(text)}`;

/** Externo = outro domínio. Links internos (inclusive absolutos) ficam na mesma aba. */
export function isExternal(href) {
  try {
    return new URL(href, location.href).origin !== location.origin;
  } catch {
    return false;
  }
}
