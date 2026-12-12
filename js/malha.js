/* =========================================================
   MALHA RETEAR · cena "Hoje × Com MALHA RETEAR" (frentes/malha.html)
   V001.0.0 · 11.12.2026
   - Sem bibliotecas: SVG + requestAnimationFrame.
   - Só anda quando o quadro está visível; segurar o mouse ou o dedo pausa.
   - prefers-reduced-motion: mostra o resultado de cada modo, parado.
   Estilos: css/frentes/malha.css
   ========================================================= */
/* Preferência de movimento da página: sistema (prefers-reduced-motion) OU a caixa
   "REDUZIR MOVIMENTOS" do HUD. Com movimento reduzido, nenhuma interação animada roda. */
window.RETEAR_MOV = (() => {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const CHAVE = 'retear.reduzirMovimento';
  let usuario = false;
  try { usuario = localStorage.getItem(CHAVE) === '1'; } catch (e) { usuario = false; }
  const ouvintes = [];
  const reduzido = () => mq.matches || usuario;
  const aplicar = () => {
    document.documentElement.classList.toggle('malha-reduzir', reduzido());
    ouvintes.forEach((fn) => fn(reduzido()));
  };
  mq.addEventListener('change', aplicar);
  document.documentElement.classList.toggle('malha-reduzir', reduzido());
  return {
    reduzido,
    peloSistema: () => mq.matches,
    definir(v) {
      usuario = Boolean(v);
      try { localStorage.setItem(CHAVE, usuario ? '1' : '0'); } catch (e) { /* sem armazenamento: vale só nesta visita */ }
      aplicar();
    },
    ouvir(fn) { ouvintes.push(fn); },
  };
})();

(() => {
  const raiz = document.querySelector('.malha-virada');
  if (!raiz) return;
  const NS = 'http://www.w3.org/2000/svg';
  const reduz = () => window.RETEAR_MOV.reduzido();
  const quadro = raiz.querySelector('.malha-quadro');
  const cena = raiz.querySelector('.malha-cena');
  const legenda = raiz.querySelector('.malha-legenda');
  const cont = { perdidos: raiz.querySelector('[data-contador="perdidos"]'), expedidos: raiz.querySelector('[data-contador="expedidos"]') };
  const botoes = [...raiz.querySelectorAll('.malha-alternar button')];

  const LEGENDA = {
    sem: 'Os pedidos chegam por vários canais e cada setor recebe a informação de um jeito. Sem fila e sem caminho, eles se perdem dentro da empresa e nada chega à expedição.',
    com: 'A MALHA RETEAR recebe cada venda, transforma em pedido com data e lugar na fila, e conduz o trabalho de setor em setor até a expedição. A trama entre os setores é o que sustenta o fluxo.',
  };

  const el = (tag, attrs = {}, pai) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (pai) pai.appendChild(n);
    return n;
  };
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  const acaso = (lista) => lista[Math.floor(Math.random() * lista.length)];

  /* ---------- desenho fixo ----------
     Tela larga: três blocos lado a lado. Tela estreita (celular): os mesmos blocos empilhados,
     para o texto continuar legível. */
  const RETRATO = quadro.clientWidth < 560;
  const L = RETRATO ? {
    caixa: '0 0 480 860',
    blocos: [[14, 34, 452, 170], [14, 224, 452, 410], [14, 654, 452, 190]],
    titulos: [['CANAIS DE VENDA', 240, 62], ['SUA EMPRESA', 240, 252], ['ENTREGAS', 240, 682]],
    canais: [[30, 82], [250, 82], [30, 140], [250, 140]],
    saidaCanal: (x, y) => ({ x: x + 100, y: y + 40 }),
    setores: [['Comercial', 150, 310], ['Desenvolvimento', 330, 310], ['Compras', 150, 420], ['Produção', 330, 420], ['Acabamento', 150, 530], ['Financeiro', 330, 530]],
    vizinho: (a, b) => Math.abs(a.x - b.x) <= 200 && Math.abs(a.y - b.y) <= 120,
    saida: [160, 715, 160, 70], ponto: { x: 240, y: 715 }, nucleo: [160, 596],
    tramaH: (k) => { const y = 280 + k * 56; return `M26 ${y} C 120 ${y - 12}, 180 ${y + 12}, 240 ${y} S 360 ${y - 12}, 454 ${y}`; },
    tramaV: (k) => { const x = 40 + k * 66; return `M${x} 270 C ${x - 12} 340, ${x + 12} 420, ${x} 470 S ${x - 12} 560, ${x} 620`; },
  } : {
    caixa: '0 0 960 460',
    blocos: [[14, 34, 212, 400], [250, 34, 460, 400], [734, 34, 212, 400]],
    titulos: [['CANAIS DE VENDA', 120, 62], ['SUA EMPRESA', 480, 62], ['ENTREGAS', 840, 62]],
    canais: [[30, 90], [30, 170], [30, 250], [30, 330]],
    saidaCanal: (x, y) => ({ x: x + 180, y: y + 20 }),
    setores: [['Comercial', 330, 150], ['Desenvolvimento', 330, 300], ['Compras', 480, 150], ['Produção', 480, 300], ['Acabamento', 630, 150], ['Financeiro', 630, 300]],
    vizinho: (a, b) => Math.abs(a.x - b.x) <= 150 && Math.abs(a.y - b.y) <= 150,
    saida: [760, 185, 160, 70], ponto: { x: 760, y: 220 }, nucleo: [400, 392],
    tramaH: (k) => { const y = 96 + k * 56; return `M262 ${y} C 360 ${y - 14}, 420 ${y + 14}, 480 ${y} S 600 ${y - 14}, 698 ${y}`; },
    tramaV: (k) => { const x = 280 + k * 66; return `M${x} 80 C ${x - 12} 160, ${x + 12} 240, ${x} 300 S ${x - 12} 380, ${x} 420`; },
  };
  const svg = el('svg', { viewBox: L.caixa, 'aria-hidden': 'true' }, cena);
  const camadaFios = el('g', {}, svg);
  const camadaBase = el('g', {}, svg);
  const camadaPedidos = el('g', {}, svg);

  L.blocos.forEach(([x, y, w, h]) => el('rect', { x, y, width: w, height: h, rx: 16, class: 'mc-bloco' }, camadaBase));
  L.titulos.forEach(([t, x, y]) => { el('text', { x, y, class: 'mc-titulo', 'text-anchor': 'middle' }, camadaBase).textContent = t; });

  const CANAIS = ['Loja virtual', 'CRM', 'Marketplace', 'Representantes'].map((nome, i) => {
    const [x, y] = L.canais[i];
    const g = el('g', { class: 'mc-canal' }, camadaBase);
    el('rect', { x, y, width: RETRATO ? 200 : 180, height: 40, rx: 10 }, g);
    el('text', { x: x + 16, y: y + 24.5 }, g).textContent = nome;
    return L.saidaCanal(x, y);
  });

  // Setores em fileiras: o caminho do pedido zigue-zagueia entre elas, como um fio na trama.
  const SETORES = L.setores.map(([nome, x, y]) => {
    const g = el('g', { class: 'mc-setor' }, camadaBase);
    el('circle', { cx: x, cy: y, r: 34 }, g);
    el('text', { x, y: y + 52 }, g).textContent = nome;
    return { nome, x, y, g };
  });
  const CAMINHO = [0, 1, 2, 3, 4];

  const [sx, sy, sw, sh] = L.saida;
  const saida = el('g', { class: 'mc-saida' }, camadaBase);
  el('rect', { x: sx, y: sy, width: sw, height: sh, rx: 12 }, saida);
  el('text', { x: sx + sw / 2, y: sy + 31 }, saida).textContent = 'Expedição';
  const textoSaida = el('text', { x: sx + sw / 2, y: sy + 53, class: 'mc-titulo' }, saida);
  const PONTO_SAIDA = L.ponto;
  const CENTRO_SAIDA = { x: sx + sw / 2, y: sy + sh / 2 };

  const nucleo = el('g', { class: 'mc-nucleo' }, camadaBase);
  el('rect', { x: L.nucleo[0], y: L.nucleo[1], width: 160, height: 28, rx: 14 }, nucleo);
  el('text', { x: L.nucleo[0] + 80, y: L.nucleo[1] + 18 }, nucleo).textContent = 'MALHA RETEAR';

  /* ---------- a malha (aparece no modo "com") ---------- */
  const fios = [];
  const fio = (d, classe = '') => {
    const p = el('path', { d, class: 'mc-fio ' + classe }, camadaFios);
    fios.push(p);
    return p;
  };
  const curva = (a, b, dobra = 0) => {
    const mx = (a.x + b.x) / 2 + (RETRATO ? dobra : 0), my = (a.y + b.y) / 2 + (RETRATO ? 0 : dobra);
    return `M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`;
  };
  CANAIS.forEach((c) => fio(curva(c, SETORES[0], 18)));
  // Trama: cada setor ligado aos vizinhos (fileiras, colunas e diagonais).
  for (let i = 0; i < SETORES.length; i++) {
    for (let j = i + 1; j < SETORES.length; j++) {
      const a = SETORES[i], b = SETORES[j];
      if (L.vizinho(a, b)) fio(curva(a, b, a.y === b.y || a.x === b.x ? -14 : 0));
    }
  }
  fio(curva(SETORES[4], PONTO_SAIDA, -10));
  fio(curva(SETORES[5], PONTO_SAIDA, 10));
  // Fios de trama atravessando a empresa: trama (horizontal) e urdume (vertical) ondulados.
  for (let k = 0; k < 6; k++) fio(L.tramaH(k), 'mc-fio--trama');
  for (let k = 0; k < 7; k++) fio(L.tramaV(k), 'mc-fio--trama');
  fios.forEach((p) => {
    const L = p.getTotalLength();
    p.style.strokeDasharray = `${L}`;
    p.style.strokeDashoffset = `${L}`;
    p.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.2,.8,.2,1), opacity .8s';
  });
  function tecer(ligar) {
    fios.forEach((p, i) => {
      p.style.transitionDelay = ligar ? `${(i % 12) * 0.06}s` : '0s';
      p.style.strokeDashoffset = ligar ? '0' : `${p.getTotalLength()}`;
    });
  }

  /* ---------- estado ---------- */
  const st = { modo: 'sem', pedidos: [], perdidos: 0, expedidos: 0, ultimo: 0, relogio: 0, visivel: false, segurado: false, tocado: false, quadro: 0 };

  function contar() {
    cont.perdidos.textContent = String(st.perdidos);
    cont.expedidos.textContent = String(st.expedidos);
    textoSaida.textContent = st.expedidos ? `${st.expedidos} EXPEDIDOS` : 'NADA SAIU';
    saida.classList.toggle('is-ativa', st.modo === 'com');
  }

  function novoPedido(agora) {
    const canal = acaso(CANAIS);
    const c = el('circle', { r: 6, cx: canal.x, cy: canal.y, class: 'mc-pedido' }, camadaPedidos);
    const trechos = [];
    let de = { x: canal.x, y: canal.y };
    let t = agora;
    if (st.modo === 'com') {
      c.classList.add('is-na-malha');
      for (const i of CAMINHO) {
        const s = SETORES[i];
        trechos.push({ de, para: { x: s.x, y: s.y }, ini: t, dur: 560, setor: s });
        de = { x: s.x, y: s.y };
        t += 620;
      }
      trechos.push({ de, para: CENTRO_SAIDA, ini: t, dur: 600, fim: 'expedir' });
    } else {
      const saltos = 2 + Math.floor(Math.random() * 3);
      for (let k = 0; k < saltos; k++) {
        const s = acaso(SETORES);
        const para = { x: s.x + (Math.random() - 0.5) * 70, y: s.y + (Math.random() - 0.5) * 70 };
        trechos.push({ de, para, ini: t, dur: 700 + Math.random() * 500, setor: s, confuso: true });
        de = para;
        t += 1100 + Math.random() * 400;
      }
      trechos.push({ de, para: de, ini: t, dur: 900, fim: 'perder' });
    }
    st.pedidos.push({ c, trechos, modo: st.modo });
  }

  function interrogacao(x, y) {
    const q = el('text', { x, y: y - 12, class: 'mc-interrogacao' }, camadaPedidos);
    q.textContent = '?';
    setTimeout(() => q.remove(), 900);
  }

  function passo(agora) {
    const intervalo = st.modo === 'com' ? 650 : 900;
    if (agora - st.ultimo > intervalo && st.pedidos.length < 26) { novoPedido(agora); st.ultimo = agora; }
    SETORES.forEach((s) => s.g.classList.remove('is-ativo', 'is-confuso'));
    st.pedidos = st.pedidos.filter((p) => {
      const tr = p.trechos.find((x) => agora < x.ini + x.dur) || p.trechos[p.trechos.length - 1];
      const k = Math.min(1, Math.max(0, (agora - tr.ini) / tr.dur));
      const e = ease(k);
      p.c.setAttribute('cx', lerp(tr.de.x, tr.para.x, e).toFixed(1));
      p.c.setAttribute('cy', lerp(tr.de.y, tr.para.y, e).toFixed(1));
      if (tr.setor && k > 0.6) tr.setor.g.classList.add(tr.confuso ? 'is-confuso' : 'is-ativo');
      if (tr.fim === 'perder') {
        if (!p.marcado && k > 0) { p.marcado = true; p.c.classList.add('is-perdido'); interrogacao(tr.de.x, tr.de.y); }
        p.c.setAttribute('opacity', String(1 - k));
        if (k >= 1) { p.c.remove(); if (p.modo === st.modo) { st.perdidos++; contar(); } return false; }
      }
      if (tr.fim === 'expedir' && k >= 1) { p.c.remove(); if (p.modo === st.modo) { st.expedidos++; contar(); } return false; }
      return true;
    });
  }

  function laco(t) {
    if (st.visivel && !st.segurado) {
      if (!st.ancora) st.ancora = t - st.relogio;
      st.relogio = t - st.ancora;
      passo(st.relogio);
      if (!st.tocado && st.modo === 'sem' && st.relogio > 9000) mudar('com', false);
    } else {
      st.ancora = 0;
    }
    st.quadro = requestAnimationFrame(laco);
  }

  /* ---------- modo parado (movimento reduzido) ---------- */
  function estatico() {
    camadaPedidos.replaceChildren();
    SETORES.forEach((s) => s.g.classList.remove('is-ativo', 'is-confuso'));
    if (st.modo === 'sem') {
      SETORES.forEach((s, i) => {
        el('circle', { r: 6, cx: s.x + 40, cy: s.y - 30, class: 'mc-pedido is-perdido' }, camadaPedidos);
        const q = el('text', { x: s.x + 40, y: s.y - 42, class: 'mc-interrogacao' }, camadaPedidos);
        q.textContent = '?';
        s.g.classList.toggle('is-confuso', i % 2 === 0);
      });
      st.perdidos = 6; st.expedidos = 0;
    } else {
      CAMINHO.forEach((i) => { SETORES[i].g.classList.add('is-ativo'); el('circle', { r: 6, cx: SETORES[i].x + 30, cy: SETORES[i].y - 26, class: 'mc-pedido is-na-malha' }, camadaPedidos); });
      st.perdidos = 0; st.expedidos = 12;
    }
    contar();
  }

  function mudar(modo, porToque) {
    if (porToque) st.tocado = true;
    st.modo = modo;
    st.perdidos = 0; st.expedidos = 0; st.ultimo = 0;
    camadaPedidos.replaceChildren();
    st.pedidos = [];
    botoes.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modo === modo)));
    quadro.classList.toggle('is-com', modo === 'com');
    tecer(modo === 'com');
    legenda.textContent = LEGENDA[modo];
    if (reduz()) estatico(); else contar();
  }

  botoes.forEach((b) => b.addEventListener('click', () => mudar(b.dataset.modo, true)));

  /* ---------- pausa e visibilidade ---------- */
  quadro.tabIndex = 0;
  const dica = document.createElement('span');
  dica.className = 'malha-dica';
  const textoDica = () => (reduz() ? 'Use os botões para comparar' : 'Segure para pausar');
  dica.textContent = textoDica();
  quadro.appendChild(dica);
  {
    const pausar = (v) => { if (reduz()) return; st.segurado = v; quadro.classList.toggle('is-pausado', v); dica.textContent = v ? 'Pausado · solte para continuar' : 'Segure para pausar'; };
    quadro.addEventListener('pointerdown', (e) => { if (e.button === 0) pausar(true); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => quadro.addEventListener(ev, () => pausar(false)));
    quadro.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pausar(!st.segurado); } });
  }
  new IntersectionObserver((itens) => { st.visivel = itens.some((i) => i.isIntersecting); }, { threshold: 0.25 }).observe(quadro);

  mudar('sem', false);
  if (!reduz()) st.quadro = requestAnimationFrame(laco);
  window.RETEAR_MOV.ouvir((r) => {
    cancelAnimationFrame(st.quadro);
    dica.textContent = textoDica();
    mudar(st.modo, false);
    if (!r) st.quadro = requestAnimationFrame(laco);
  });
})();

/* Cards recolhidos (seis fios e pilares de governança): o título fica à vista e o texto
   abre ao passar o mouse (CSS), ao tocar, clicar ou com Enter/Espaço. O painel azul de
   governança guarda a altura que tem com tudo aberto, para não mudar de tamanho. */
(() => {
  const cards = [...document.querySelectorAll('.malha-abrivel')];
  if (!cards.length) return;
  // Com mouse, o card também abre ao passar por cima. "is-contido" segura fechado um card
  // recolhido pelo clique até o mouse sair, para RECOLHER valer mesmo com o mouse em cima.
  const PASSA = window.matchMedia('(hover: hover)');
  const alternar = (card) => {
    const visivel = card.classList.contains('is-aberto') || (PASSA.matches && card.matches(':hover') && !card.classList.contains('is-contido'));
    card.classList.toggle('is-aberto', !visivel);
    card.classList.toggle('is-contido', visivel);
    card.setAttribute('aria-expanded', String(!visivel));
  };
  cards.forEach((card) => {
    // Gatilho discreto: "MAIS +" em baixo contraste; some quando o card está aberto.
    const mais = document.createElement('span');
    mais.className = 'malha-mais';
    mais.setAttribute('aria-hidden', 'true');
    mais.innerHTML = '<b class="malha-mais__mais">MAIS +</b><b class="malha-mais__recolher">RECOLHER ^</b>';
    card.appendChild(mais);
    card.addEventListener('mouseleave', () => card.classList.remove('is-contido'));
    card.addEventListener('click', () => alternar(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alternar(card); }
    });
  });

  const painel = document.querySelector('.malha-governanca');
  if (!painel) return;
  const pilares = [...painel.querySelectorAll('.malha-abrivel')];
  const fixarAltura = () => {
    painel.style.minHeight = '';
    const antes = pilares.map((li) => li.classList.contains('is-aberto'));
    pilares.forEach((li) => li.classList.add('is-aberto', 'sem-transicao'));
    painel.style.minHeight = `${painel.getBoundingClientRect().height}px`;
    pilares.forEach((li, i) => { li.classList.toggle('is-aberto', antes[i]); });
    requestAnimationFrame(() => pilares.forEach((li) => li.classList.remove('sem-transicao')));
  };
  fixarAltura();
  let espera;
  window.addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(fixarAltura, 150); });
})();

/* Trama do card de abertura. Em repouso os fios ficam retos. A cada 10 s uma onda de
   choque atravessa a trama da esquerda para a direita, com uma faixa de energia em
   gradiente; os fios tremulam e voltam retos. Com o mouse ou o dedo sobre o card, a
   perturbação segue o cursor e a onda periódica espera. Só anima com o card visível;
   prefers-reduced-motion deixa a trama parada e reta. */
(() => {
  const card = document.querySelector('.malha-hero-aside');
  const trama = card && card.querySelector('.malha-trama');
  if (!trama) return;
  const NS = 'http://www.w3.org/2000/svg';
  const reduz = () => window.RETEAR_MOV.reduzido();
  const INTERVALO = 10000, DURACAO = 1700, PONTOS = 56;
  const POS = [0.14, 0.38, 0.62, 0.86];
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = '<defs>'
    + '<linearGradient id="tr-energia" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1" y2="0">'
    + '<stop offset="0" stop-color="#2ebc52" stop-opacity="0"/><stop offset=".55" stop-color="#83b4bb" stop-opacity=".55"/>'
    + '<stop offset=".85" stop-color="#7dffa0" stop-opacity="1"/><stop offset="1" stop-color="#2ebc52" stop-opacity="0"/></linearGradient>'
    + '<radialGradient id="tr-cursor" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1">'
    + '<stop offset="0" stop-color="#7dffa0" stop-opacity="1"/><stop offset=".45" stop-color="#83b4bb" stop-opacity=".55"/>'
    + '<stop offset="1" stop-color="#2ebc52" stop-opacity="0"/></radialGradient>'
    // fios com as pontas esmaecidas, como na versão inicial (userSpaceOnUse: linha reta não tem altura)
    + '<linearGradient id="tr-fio-v" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1">'
    + '<stop offset="0" stop-color="#83b4bb" stop-opacity="0"/><stop offset=".5" stop-color="#83b4bb"/><stop offset="1" stop-color="#83b4bb" stop-opacity="0"/></linearGradient>'
    + '<linearGradient id="tr-fio-h" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1" y2="0">'
    + '<stop offset="0" stop-color="#2ebc52" stop-opacity="0"/><stop offset=".5" stop-color="#2ebc52"/><stop offset="1" stop-color="#2ebc52" stop-opacity="0"/></linearGradient></defs>';
  trama.appendChild(svg);
  trama.classList.add('is-svg');
  const linear = svg.querySelector('#tr-energia');
  const radial = svg.querySelector('#tr-cursor');

  const fios = [];
  POS.forEach((p) => { fios.push({ eixo: 'v', p }); fios.push({ eixo: 'h', p }); });
  fios.forEach((f, i) => {
    f.base = document.createElementNS(NS, 'path');
    f.base.setAttribute('class', `tr-base tr-${f.eixo}`);
    f.base.setAttribute('stroke', `url(#tr-fio-${f.eixo})`);
    f.base.style.animationDelay = `${-i * 0.8}s`;
    f.onda = document.createElementNS(NS, 'path');
    f.onda.setAttribute('class', 'tr-onda');
    svg.append(f.base, f.onda);
  });

  let L = 0, A = 0;
  const est = { frente: -1e4, forca: 0, cx: 0, cy: 0, cursor: 0, alvoCursor: 0 };

  // Deslocamento de um ponto do fio: soma da onda periódica e da perturbação do cursor.
  const deslocar = (x, y, eixo, t) => {
    let d = 0;
    if (est.forca > 0.001) {
      const dx = x - est.frente, env = Math.exp(-((dx / (L * 0.16)) ** 2));
      const amp = Math.min(L, A) * 0.035 * est.forca;
      d += eixo === 'h' ? amp * env * Math.sin(dx / (L * 0.035))
        : amp * 0.8 * env * Math.sin(y / (A * 0.06) - dx / (L * 0.05));
    }
    if (est.cursor > 0.001) {
      const dist = Math.hypot(x - est.cx, y - est.cy), raio = Math.min(L, A) * 0.42;
      const env = Math.exp(-((dist / raio) ** 2));
      d += Math.min(L, A) * 0.03 * est.cursor * env * Math.sin(dist / (raio * 0.18) - t * 0.009);
    }
    return d;
  };

  const desenhar = (t) => {
    fios.forEach((f) => {
      let d = '';
      for (let k = 0; k <= PONTOS; k += 1) {
        const s = k / PONTOS;
        let x, y;
        if (f.eixo === 'h') { x = -0.05 * L + s * 1.1 * L; y = f.p * A; y += deslocar(x, y, 'h', t); }
        else { y = -0.05 * A + s * 1.1 * A; x = f.p * L; x += deslocar(x, y, 'v', t); }
        d += `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      f.base.setAttribute('d', d);
      f.onda.setAttribute('d', d);
    });
    const usaCursor = est.cursor >= est.forca;
    const brilho = Math.max(est.cursor, est.forca);
    linear.setAttribute('x1', String(est.frente - L * 0.45));
    linear.setAttribute('x2', String(est.frente + L * 0.08));
    radial.setAttribute('cx', String(est.cx));
    radial.setAttribute('cy', String(est.cy));
    radial.setAttribute('r', String(Math.min(L, A) * 0.6));
    fios.forEach((f) => {
      f.onda.setAttribute('stroke', usaCursor ? 'url(#tr-cursor)' : 'url(#tr-energia)');
      f.onda.style.opacity = String(brilho);
    });
  };

  const medir = () => {
    const r = trama.getBoundingClientRect();
    L = r.width; A = r.height;
    svg.setAttribute('viewBox', `0 0 ${L} ${A}`);
    svg.querySelector('#tr-fio-v').setAttribute('y2', String(A));
    svg.querySelector('#tr-fio-h').setAttribute('x2', String(L));
    desenhar(performance.now());
  };
  medir();
  new ResizeObserver(medir).observe(trama);
  // Clique, toque ou Enter no card leva à simulação "Hoje × Com MALHA RETEAR".
  const destino = document.querySelector(card.dataset.destino || '');
  if (destino) {
    const abrir = () => destino.scrollIntoView({ behavior: reduz() ? 'auto' : 'smooth', block: 'start' });
    card.addEventListener('click', abrir);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } });
  }

  let visivel = false, rodando = false, onda0 = null;
  const quadro = (agora) => {
    if (onda0 !== null) {
      const t = Math.min(1, (agora - onda0) / DURACAO);
      est.frente = -0.2 * L + (1 - (1 - t) ** 2) * 1.5 * L;
      est.forca = Math.max(0, Math.sin(Math.PI * Math.min(1, t * 1.15)));
      if (t >= 1) { onda0 = null; est.forca = 0; }
    }
    est.cursor += (est.alvoCursor - est.cursor) * 0.08;
    if (est.alvoCursor === 0 && est.cursor < 0.002) est.cursor = 0;
    desenhar(agora);
    if (onda0 !== null || est.cursor > 0 || est.alvoCursor > 0) requestAnimationFrame(quadro);
    else { rodando = false; desenhar(agora); }
  };
  const acordar = () => { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } };

  const onda = () => {
    if (reduz() || !visivel || document.hidden || onda0 !== null || est.alvoCursor > 0) return;
    onda0 = performance.now();
    acordar();
  };

  const mover = (e) => {
    if (reduz()) return;
    const r = trama.getBoundingClientRect();
    est.cx = e.clientX - r.left; est.cy = e.clientY - r.top;
    est.alvoCursor = 1;
    onda0 = null; est.forca = 0;
    acordar();
  };
  const sair = () => { est.alvoCursor = 0; acordar(); };
  card.addEventListener('pointermove', mover);
  card.addEventListener('pointerdown', mover);
  card.addEventListener('pointerleave', sair);
  card.addEventListener('pointercancel', sair);
  card.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') sair(); });

  window.RETEAR_MOV.ouvir((r) => {
    if (!r) return;
    onda0 = null; est.forca = 0; est.cursor = 0; est.alvoCursor = 0;
    desenhar(performance.now());
  });
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }, { threshold: 0.2 }).observe(trama);
  setTimeout(() => { onda(); setInterval(onda, INTERVALO); }, 1200);
})();

/* "Para quem": a seção é uma malha viva, com deformação discreta.
   - Malha oculta: módulos de 4 fios verticais e 4 horizontais (alusão ao logo) cobrem a
     seção sem aparecer. O cursor é uma lanterna-lupa: revela a malha em gradiente radial
     e a curva de leve em volta dele. Quanto mais fundo na seção, mais fraca; perto da
     seção seguinte, nada.
   - Fronteira de cima: uma corda de pontos com mola, ligados aos vizinhos. Só vibra
     quando o cursor ou o dedo passa por ela (afunda alguns pixels sob ele e a onda corre
     de um canto ao outro); se o cursor desce para dentro da seção, ela se acalma e para.
   Com movimento reduzido (sistema ou HUD), nada disso aparece. */
(() => {
  const secao = document.querySelector('#para-quem');
  if (!secao) return;
  const reduz = () => window.RETEAR_MOV.reduzido();
  const SOBRA = 40;                 // a tela de desenho sobe 40 px para a borda poder oscilar
  const tela = document.createElement('canvas');
  tela.className = 'malha-campo';
  tela.setAttribute('aria-hidden', 'true');
  secao.prepend(tela);
  const ctx = tela.getContext('2d');
  if (!ctx) return;

  // Malha: módulos de 4 fios com passo P, separados por um vão (o "#" do logo diluído).
  const P = 22, MODULO = 4 * P + 40;
  const posicoes = (total) => {
    const v = [];
    for (let m = -MODULO; m < total + MODULO; m += MODULO) for (let k = 0; k < 4; k += 1) v.push(m + 20 + k * P);
    return v;
  };

  let L = 0, A = 0, dpr = 1, xs = [], ys = [], corFundoAcima = '#e6e6e6';
  const borda = { n: 0, y: [], v: [], passo: 24 };
  const cur = { x: -999, y: -999, cx: -999, cy: -999, pres: 0, alvo: 0 };

  const medir = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    L = secao.clientWidth; A = secao.clientHeight;
    tela.width = Math.round(L * dpr); tela.height = Math.round((A + SOBRA) * dpr);
    tela.style.height = `${A + SOBRA}px`;
    xs = posicoes(L); ys = posicoes(A);
    borda.n = Math.max(12, Math.round(L / borda.passo));
    borda.y = new Array(borda.n + 1).fill(0); borda.v = new Array(borda.n + 1).fill(0);
    const ant = secao.previousElementSibling;
    const bg = ant && getComputedStyle(ant).backgroundColor;
    corFundoAcima = bg && bg !== 'rgba(0, 0, 0, 0)' ? bg : getComputedStyle(document.body).backgroundColor;
    desenhar(performance.now());
  };
  const fundo = (y) => Math.max(0, Math.min(1, 1 - y / (A * 0.85))) ** 1.5;

  // Física da borda: mola de volta ao reto + acoplamento aos vizinhos + amortecimento.
  // O cursor perto da linha a afunda até 16 px sob ele. Energia ~0 => para.
  const fisica = () => {
    const { y, v, n } = borda;
    const perto = cur.alvo > 0 && cur.y > -30 && cur.y < 70;
    let energia = 0;
    for (let i = 1; i < n; i += 1) {
      const x = (i / n) * L;
      let a = -0.012 * y[i] + 0.22 * (y[i - 1] + y[i + 1] - 2 * y[i]) - 0.06 * v[i];
      if (perto) {
        const dx = Math.abs(x - cur.x);
        if (dx < 110) {
          const alvo = Math.min(16, Math.max(0, cur.y + 30) * 0.25) * (1 - dx / 110);
          a += (alvo - y[i]) * 0.05;
        }
      }
      v[i] += a;
      energia += Math.abs(v[i]) + Math.abs(y[i]) * 0.02;
    }
    for (let i = 1; i < n; i += 1) y[i] += v[i];
    return energia;
  };

  function desenhar(t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, L, A + SOBRA);
    ctx.translate(0, SOBRA);

    // 1) lanterna-lupa sobre a malha oculta
    const forca = cur.pres * fundo(cur.cy);
    if (forca > 0.003) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, L, A); ctx.clip();   // a malha não sobe na seção de cima
      const R = Math.min(190, Math.max(120, L * 0.16)), cx = cur.cx, cy = cur.cy;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
      g.addColorStop(0, `rgba(125, 255, 160, ${0.85 * forca})`);
      g.addColorStop(0.5, `rgba(131, 180, 187, ${0.4 * forca})`);
      g.addColorStop(1, 'rgba(46, 188, 82, 0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
      const lupa = (px, py) => {
        const vx = px - cx, vy = py - cy, r = Math.hypot(vx, vy) || 1;
        const env = Math.exp(-((r / R) ** 2));
        const k = 1 + 0.14 * forca * env + (1.5 * forca * env * Math.sin(r / 14 - t * 0.006)) / r;
        return [cx + vx * k, cy + vy * k];
      };
      ctx.beginPath();
      xs.forEach((x0) => {
        if (Math.abs(x0 - cx) > R) return;
        for (let k = 0; k <= 32; k += 1) {
          const [px, py] = lupa(x0, cy - R + (k / 32) * 2 * R);
          if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        }
      });
      ys.forEach((y0) => {
        if (Math.abs(y0 - cy) > R) return;
        for (let k = 0; k <= 32; k += 1) {
          const [px, py] = lupa(cx - R + (k / 32) * 2 * R, y0);
          if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        }
      });
      ctx.stroke();
      ctx.restore();
    }

    // 2) fronteira: a cor da seção de cima "afunda" junto com a linha
    const { y, n } = borda;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let i = 0; i <= n; i += 1) ctx.lineTo((i / n) * L, Math.max(0, y[i]));
    ctx.lineTo(L, 0); ctx.closePath();
    ctx.fillStyle = corFundoAcima; ctx.fill();
    ctx.beginPath();
    for (let i = 0; i <= n; i += 1) { const px = (i / n) * L; if (i) ctx.lineTo(px, y[i]); else ctx.moveTo(px, y[i]); }
    const lg = ctx.createLinearGradient(0, 0, L, 0);
    lg.addColorStop(0, 'rgba(46, 188, 82, .2)'); lg.addColorStop(0.5, 'rgba(125, 255, 160, .95)'); lg.addColorStop(1, 'rgba(46, 188, 82, .2)');
    ctx.strokeStyle = lg; ctx.lineWidth = 2; ctx.stroke();
  }

  let rodando = false;
  const quadro = (t) => {
    cur.pres += (cur.alvo - cur.pres) * 0.08;
    if (cur.alvo === 0 && cur.pres < 0.004) cur.pres = 0;
    cur.cx += (cur.x - cur.cx) * 0.2; cur.cy += (cur.y - cur.cy) * 0.2;
    const energia = fisica();
    desenhar(t);
    if (cur.pres > 0 || cur.alvo > 0 || energia > 0.05) requestAnimationFrame(quadro);
    else { borda.y.fill(0); borda.v.fill(0); desenhar(t); rodando = false; }
  };
  const acordar = () => { if (!rodando && !reduz()) { rodando = true; requestAnimationFrame(quadro); } };

  const mover = (e) => {
    if (reduz()) return;
    const r = secao.getBoundingClientRect();
    cur.x = e.clientX - r.left; cur.y = e.clientY - r.top;
    if (cur.alvo === 0) { cur.cx = cur.x; cur.cy = cur.y; }
    cur.alvo = 1;
    acordar();
  };
  const sair = () => { cur.alvo = 0; acordar(); };
  // A borda fica nos 30 px acima da seção também: escuta no documento e filtra pela faixa.
  document.addEventListener('pointermove', (e) => {
    const r = secao.getBoundingClientRect();
    const dentro = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 30 && e.clientY <= r.bottom;
    if (dentro) mover(e); else if (cur.alvo) sair();
  }, { passive: true });
  secao.addEventListener('pointerdown', mover);
  ['pointerleave', 'pointercancel'].forEach((ev) => secao.addEventListener(ev, (e) => {
    const r = secao.getBoundingClientRect();
    if (e.type === 'pointercancel' || e.clientY > r.top) sair();
  }));
  secao.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') sair(); });

  window.RETEAR_MOV.ouvir((r) => {
    if (!r) return;
    cur.pres = 0; cur.alvo = 0; borda.y.fill(0); borda.v.fill(0);
    desenhar(0);
  });
  medir();
  new ResizeObserver(medir).observe(secao);
})();

/* HUD permanente "[ ] REDUZIR MOVIMENTOS": recolhido mostra só a caixa; abre ao passar o
   mouse ou com o foco. Se o sistema já pede menos movimento, vem marcado e travado. */
(() => {
  const hud = document.createElement('div');
  hud.className = 'malha-hud';
  hud.innerHTML = '<label><input type="checkbox"><span class="malha-hud__caixa" aria-hidden="true"></span>'
    + '<span class="malha-hud__texto">REDUZIR MOVIMENTOS</span></label>';
  document.body.appendChild(hud);
  const caixa = hud.querySelector('input');
  const sincronizar = () => {
    caixa.checked = window.RETEAR_MOV.reduzido();
    caixa.disabled = window.RETEAR_MOV.peloSistema();
    hud.title = caixa.disabled ? 'Movimentos reduzidos pelo seu sistema' : '';
  };
  caixa.addEventListener('change', () => window.RETEAR_MOV.definir(caixa.checked));
  window.RETEAR_MOV.ouvir(sincronizar);
  sincronizar();
  // Família de HUDs: some junto quando o HUD de destaques é fechado; volta ao recarregar.
  // A escolha de reduzir movimentos continua valendo.
  window.addEventListener('retear:fechar-huds', () => hud.remove());
  if (window.__retearHudsFechados) hud.remove();
})();
