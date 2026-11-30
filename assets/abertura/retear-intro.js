/*!
 * RETEAR · abertura "Tecelagem" V001 (teste)
 *
 * O urdume azul desce sobre a tela, os fios da trama entram pela direita e
 * passam por cima e por baixo como num tafetá, fazem a volta na ourela (os U
 * da esquerda) e se encontram no conector do meio. A câmera se afasta, o
 * logo assenta no tamanho do hero e a cortina sobe em curva levando o logo.
 *
 * Geometria medida do logo oficial (assets/logo/logo-corpo.png, 1500 × 1500):
 * as coordenadas abaixo estão nesse espaço.
 *
 * Teste sem mexer na home:  /?abertura          (tema padrão: claro)
 *                           /?abertura=claro | verde | preto
 *                           /?abertura&movimento=reduzido
 * Para ligar para todos:    CONFIG.ativa = true
 */
(function () {
  'use strict';

  var CONFIG = {
    ativa: true,               // true: toca para todos; false: só com ?abertura na URL
    umaVezPorSessao: false,    // false: toca a cada carregamento do index (decisão da Diretoria em 30/11)
    tema: 'claro',             // claro | verde | preto (escolha da Diretoria em 30/11: claro)
    duracaoMs: 2500,           // de 2.000 a 5.500; toda a linha do tempo é reescalada (Diretoria em 30/11: mais rápido)
    escalaFinal: 1.1,          // tamanho final = largura do logo do hero × escalaFinal
    botaoPular: false,         // sem botão visível; Esc e toque na tela continuam encerrando
    pularComToque: true,
    limiteMs: 8000             // trava de segurança
  };

  var TEMAS = {
    verde: {
      fundo: '#1f6154', grade: 'rgba(255,255,255,.05)', orbe: 0.35, pular: 'rgba(255,255,255,.8)',
      contorno: '#0e221d', barra: '#2d3468',
      tramaA: ['#ffffff', '#f2f6f4'], tramaB: ['#a9b8b6', '#93a7a5'],
      nomeVarredura: ['#8f99e0', '#d5dfdd', '#7fd6b8'], nomeFinal: ['#ffffff', '#ffffff']
    },
    claro: {
      fundo: '#f6f6f4', grade: 'rgba(0,0,0,.045)', orbe: 1, pular: 'rgba(0,0,0,.6)',
      contorno: '#141a22', barra: '#2d3468',
      tramaA: ['#83b4bb', '#1f6154'], tramaB: ['#9aa9a9', '#687d7d'],
      nomeVarredura: ['#2d3468', '#687d7d', '#1f6154'], nomeFinal: ['#2d3468', '#1f6154']
    },
    preto: {
      fundo: '#060606', grade: 'rgba(255,255,255,.04)', orbe: 0.55, pular: 'rgba(255,255,255,.8)',
      contorno: 'rgba(255,255,255,.22)', barra: '#2d3468',
      tramaA: ['#ffffff', '#1f6154'], tramaB: ['#a9b8b6', '#687d7d'],
      nomeVarredura: ['#8f99e0', '#d5dfdd', '#7fd6b8'], nomeFinal: ['#2d3468', '#1f6154']
    }
  };

  /* ---------- ativação ---------- */
  var url = new URLSearchParams(location.search);
  var porUrl = url.has('abertura');
  if (!CONFIG.ativa && !porUrl) return;
  try {
    if (!porUrl && CONFIG.umaVezPorSessao && sessionStorage.getItem('retear:abertura')) return;
  } catch (e) { /* armazenamento indisponível: segue */ }
  if (document.querySelector('.retear-intro')) return;

  var tema = TEMAS[url.get('abertura')] || TEMAS[CONFIG.tema];
  var reduzido = url.get('movimento') === 'reduzido' ||
    (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var DUR = Math.min(5500, Math.max(2000, CONFIG.duracaoMs));
  var K = DUR / 3800;

  /* linha do tempo na base de 3.800 ms */
  var T = {
    fundo: [0, 250], barras: [80, 1050], trama: [700, 2300], zoom: [1850, 2800],
    cor: [2250, 2700], conexao: [2300, 2750], nome: [2550, 3100], cortina: [3250, 3800]
  };
  Object.keys(T).forEach(function (k) { T[k] = [T[k][0] * K, T[k][1] * K]; });

  /* ---------- geometria do logo ---------- */
  var BARRAS = [486, 654, 826, 987];      // centros x
  var BARRA_Y = [255, 1214];              // extremos (pontas arredondadas)
  var LINHAS = [515, 671, 825, 983];      // centros y
  var W_BARRA = 66, W_FIO = 50, W_RAMO = 40, CONT = 4, FOLGA = 25;
  var CONECTORES = [[1327, 477], [1322, 716], [1325, 981]];
  var R_CON = 44, W_CON = 26;
  var FIOS = {
    A1: 'M1296 508 C1262 525 1245 566 1200 568 C1150 570 1140 515 1060 515 L327 515 A78 78 0 0 0 327 671 L486 671',
    A2: 'M486 671 L1060 671 C1140 671 1140 717 1185 717 L1278 717',
    B1: 'M1294 950 C1265 925 1240 893 1195 893 C1150 893 1120 983 1060 983 L486 983',
    B2: 'M486 983 L327 983 A79 79 0 0 1 327 825 L1060 825 C1140 825 1140 717 1185 717 L1278 717'
  };
  var NOME = { x: 120, y: 1412, w: 1322, h: 220, corte: 0.3116 };
  var BLOCO = { x0: 120, x1: 1442, y0: 219, y1: 1632 };
  var NUCLEO = { x0: 453, x1: 1020, y0: 465, y1: 1033 };

  /* ---------- utilidades ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, at, pai) {
    var n = document.createElementNS(NS, tag);
    for (var k in at) n.setAttribute(k, at[k]);
    if (pai) pai.appendChild(n);
    return n;
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function fase(t, f) { return clamp((t - f[0]) / (f[1] - f[0])); }
  function easeOut(p) { return 1 - Math.pow(1 - p, 3); }
  function easeInOut(p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function bezierCortina(p) { // cubic-bezier(.7,0,.2,1), aproximação por Newton
    var x = p, i, cx = 3 * .7, bx = 3 * (.2 - .7) - cx, ax = 1 - cx - bx, cy = 0, by = 3, ay = -2;
    for (i = 0; i < 6; i++) {
      var fx = ((ax * x + bx) * x + cx) * x - p, d = (3 * ax * x + 2 * bx) * x + cx;
      if (Math.abs(d) < 1e-6) break; x -= fx / d;
    }
    return ((ay * x + by) * x + cy) * x;
  }
  function hexRgb(h) {
    if (h.indexOf('rgb') === 0) return h.match(/[\d.]+/g).slice(0, 3).map(Number);
    h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); });
  }
  function mistura(a, b, p) {
    var x = hexRgb(a), y = hexRgb(b);
    return 'rgb(' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * p); }).join(',') + ')';
  }
  var base = (function () {
    var s = document.currentScript && document.currentScript.src;
    return s ? s.slice(0, s.lastIndexOf('/') + 1) : 'assets/abertura/';
  })();

  /* ---------- montagem ---------- */
  var raiz = document.createElement('div');
  raiz.className = 'retear-intro';
  raiz.setAttribute('role', 'presentation');
  raiz.style.setProperty('--ri-fundo', tema.fundo);
  raiz.style.setProperty('--ri-grade', tema.grade);
  raiz.style.setProperty('--ri-pular', tema.pular);
  raiz.style.animationDelay = (CONFIG.limiteMs / 1000) + 's';

  var cortina = document.createElement('div');
  cortina.className = 'retear-intro__cortina';
  raiz.appendChild(cortina);
  var orbe = document.createElement('div'); orbe.className = 'retear-intro__orbe'; cortina.appendChild(orbe);
  var grade = document.createElement('div'); grade.className = 'retear-intro__grade'; cortina.appendChild(grade);

  var svg = el('svg', { 'class': 'retear-intro__palco', 'aria-hidden': 'true' });
  cortina.appendChild(svg);
  var defs = el('defs', {}, svg);
  var GRANDE = { maskUnits: 'userSpaceOnUse', x: -2000, y: -2000, width: 6000, height: 6000 };

  var mBarras = el('mask', Object.assign({ id: 'ri-m-barras' }, GRANDE), defs);
  el('rect', { x: -2000, y: -2000, width: 6000, height: 6000, fill: '#fff' }, mBarras);
  var mFios = el('mask', Object.assign({ id: 'ri-m-fios' }, GRANDE), defs);
  el('rect', { x: -2000, y: -2000, width: 6000, height: 6000, fill: '#fff' }, mFios);

  var vaos = []; // aberturas na barra onde o fio passa por cima
  LINHAS.forEach(function (y, r) {
    BARRAS.forEach(function (x, c) {
      if ((r + c) % 2 === 0) {
        var meia = W_FIO / 2 + FOLGA;
        vaos.push({ r: r, c: c, x: x, y: y, meia: meia, quando: null,
          n: el('rect', { x: x - W_BARRA, y: y, width: W_BARRA * 2, height: 0, fill: '#000' }, mBarras) });
      } else {
        var mx = W_BARRA / 2 + FOLGA, my = W_FIO / 2 + CONT + 2;
        el('rect', { x: x - mx, y: y - my, width: mx * 2, height: my * 2, fill: '#000' }, mFios);
      }
    });
  });

  var mNome = el('mask', Object.assign({ id: 'ri-m-nome' }, GRANDE), defs);
  el('image', { href: base + 'retear-nome.png', x: NOME.x, y: NOME.y, width: NOME.w, height: NOME.h,
    preserveAspectRatio: 'none' }, mNome);
  var gVarre = el('linearGradient', { id: 'ri-g-varre', gradientUnits: 'userSpaceOnUse',
    x1: NOME.x, x2: NOME.x + NOME.w, y1: 0, y2: 0, spreadMethod: 'reflect' }, defs);
  tema.nomeVarredura.forEach(function (c, i) { el('stop', { offset: i / 2, 'stop-color': c }, gVarre); });
  var gFinal = el('linearGradient', { id: 'ri-g-final', gradientUnits: 'userSpaceOnUse',
    x1: NOME.x, x2: NOME.x + NOME.w, y1: 0, y2: 0 }, defs);
  el('stop', { offset: NOME.corte, 'stop-color': tema.nomeFinal[0] }, gFinal);
  el('stop', { offset: NOME.corte, 'stop-color': tema.nomeFinal[1] }, gFinal);

  var camera = el('g', { visibility: 'hidden' }, svg);
  var gLogo = el('g', {}, camera);

  /* barras: contorno + cor, desenhadas de cima para baixo */
  var gBarras = el('g', { mask: 'url(#ri-m-barras)' }, gLogo);
  var barras = BARRAS.map(function (x) {
    var L = BARRA_Y[1] - BARRA_Y[0];
    var a = { x1: x, x2: x, y1: BARRA_Y[0], y2: BARRA_Y[1], 'stroke-linecap': 'round', fill: 'none',
      'stroke-dasharray': L + ' ' + (L + 200), 'stroke-dashoffset': L };
    var c = el('line', Object.assign({ stroke: tema.contorno, 'stroke-width': W_BARRA + CONT * 2 }, a), gBarras);
    var b = el('line', Object.assign({ stroke: tema.barra, 'stroke-width': W_BARRA }, a), gBarras);
    return { c: c, b: b, L: L, atraso: Math.random() * 0.4, dur: 0.5 + Math.random() * 0.35 };
  });

  /* fios: contorno + cor, tecidos a partir dos conectores */
  var gFios = el('g', { mask: 'url(#ri-m-fios)' }, gLogo);
  var fios = {};
  Object.keys(FIOS).forEach(function (k) {
    var larg = W_FIO;
    var a = { d: FIOS[k], fill: 'none', 'stroke-linecap': 'butt', 'stroke-linejoin': 'round',
      'stroke-dasharray': '0 100000' };
    var c = el('path', Object.assign({ stroke: tema.contorno, 'stroke-width': larg + CONT * 2 }, a), gFios);
    var p = el('path', Object.assign({ stroke: '#fff', 'stroke-width': larg }, a), gFios);
    fios[k] = { c: c, p: p, L: 1 };
  });

  /* conectores */
  var gCon = el('g', {}, gLogo);
  var conectores = CONECTORES.map(function (pt) {
    var g = el('g', { transform: 'translate(' + pt[0] + ' ' + pt[1] + ') scale(0)' }, gCon);
    el('circle', { r: R_CON, fill: 'none', stroke: tema.contorno, 'stroke-width': W_CON + CONT * 2 }, g);
    var anel = el('circle', { r: R_CON, fill: 'none', stroke: '#fff', 'stroke-width': W_CON }, g);
    var brilho = el('circle', { r: R_CON, fill: 'none', stroke: '#fff', 'stroke-width': 6, opacity: 0 }, g);
    return { g: g, anel: anel, brilho: brilho, pt: pt };
  });

  /* nome */
  var gNome = el('g', { mask: 'url(#ri-m-nome)', opacity: 0 }, gLogo);
  var nomeVarre = el('rect', { x: NOME.x - 10, y: NOME.y - 10, width: NOME.w + 20, height: NOME.h + 20, fill: 'url(#ri-g-varre)' }, gNome);
  var nomeFinal = el('rect', { x: NOME.x - 10, y: NOME.y - 10, width: NOME.w + 20, height: NOME.h + 20, fill: 'url(#ri-g-final)', opacity: 0 }, gNome);

  var pular = document.createElement('button');
  pular.type = 'button';
  pular.className = 'retear-intro__pular';
  pular.textContent = 'Pular';
  pular.setAttribute('aria-label', 'Pular abertura');
  if (CONFIG.botaoPular) raiz.appendChild(pular);

  document.documentElement.appendChild(raiz);
  // o HUD de campanhas espera a abertura terminar (ver retear-intro.css)
  document.documentElement.classList.add('retear-abertura-ativa');

  /* ---------- medidas que dependem do layout ---------- */
  var vw, vh, S0, S1, C0, C1, A, B;
  function medir() {
    vw = window.innerWidth; vh = window.innerHeight;
    S0 = Math.min(0.8 * vw / (NUCLEO.x1 - NUCLEO.x0), 0.8 * vh / (NUCLEO.y1 - NUCLEO.y0));
    var alvo = 460;
    var heroi = document.querySelector('.hero-core');
    if (heroi) { var r = heroi.getBoundingClientRect(); if (r.width > 40) alvo = r.width * CONFIG.escalaFinal; }
    var bw = BLOCO.x1 - BLOCO.x0, bh = BLOCO.y1 - BLOCO.y0;
    S1 = Math.min(alvo / bw, 0.84 * vw / bw, 0.72 * vh / bh);
    C0 = [(NUCLEO.x0 + NUCLEO.x1) / 2, (NUCLEO.y0 + NUCLEO.y1) / 2];
    C1 = [(BLOCO.x0 + BLOCO.x1) / 2, (BLOCO.y0 + BLOCO.y1) / 2];
  }
  function percursos() {
    Object.keys(fios).forEach(function (k) {
      var L = fios[k].p.getTotalLength();
      fios[k].L = L;
      [fios[k].c, fios[k].p].forEach(function (n) {
        n.setAttribute('stroke-dasharray', L + ' ' + (L + 400));
        n.setAttribute('stroke-dashoffset', L);
      });
    });
    A = fios.A1.L + fios.A2.L; B = fios.B1.L + fios.B2.L;
    // instante (fração do percurso) em que cada fio chega a cada vão que ele cobre
    var dono = { 0: ['A1', 0], 1: ['A2', fios.A1.L], 2: ['B2', fios.B1.L], 3: ['B1', 0] };
    vaos.forEach(function (v) {
      var k = dono[v.r][0], ini = dono[v.r][1], p = fios[k].p, L = fios[k].L, melhor = null;
      for (var s = 0; s <= L; s += 3) {
        var q = p.getPointAtLength(s);
        if (Math.abs(q.y - v.y) < 6 && Math.abs(q.x - v.x) < 3) { melhor = s; break; }
      }
      var total = k.charAt(0) === 'A' ? A : B;
      v.quando = melhor === null ? 0.5 : (ini + melhor) / total;
    });
  }

  /* ---------- quadro ---------- */
  function desenhar(t) {
    // fundo
    var pf = easeOut(fase(t, T.fundo));
    grade.style.opacity = (0.35 * pf).toFixed(3);
    orbe.style.opacity = (tema.orbe * pf).toFixed(3);

    // urdume descendo, cada fio no seu tempo
    var pb = fase(t, T.barras);
    barras.forEach(function (b) {
      var p = easeOut(clamp((pb - b.atraso) / b.dur));
      var off = (b.L * (1 - p)).toFixed(1);
      b.c.setAttribute('stroke-dashoffset', off); b.b.setAttribute('stroke-dashoffset', off);
    });

    // trama: os dois fios correm juntos, da direita para a esquerda e de volta
    var pt0 = fase(t, T.trama), pt = 0.5 * pt0 + 0.5 * easeInOut(pt0);
    function avancar(k1, k2, total) {
      var feito = pt * total;
      [[k1, 0], [k2, fios[k1].L]].forEach(function (par) {
        var f = fios[par[0]], d = clamp((feito - par[1]) / f.L);
        var off = (f.L * (1 - d)).toFixed(1);
        f.c.setAttribute('stroke-dashoffset', off); f.p.setAttribute('stroke-dashoffset', off);
      });
    }
    avancar('A1', 'A2', A); avancar('B1', 'B2', B);

    // o urdume se abre quando o fio passa por cima
    vaos.forEach(function (v) {
      var antes = 45 / (v.r < 2 ? A : B);
      var p = easeOut(clamp((pt - (v.quando - antes)) / 0.04));
      var m = v.meia * p;
      v.n.setAttribute('y', (v.y - m).toFixed(1)); v.n.setAttribute('height', (m * 2).toFixed(1));
    });

    // cor: a trama clara assenta nas cores da marca
    var pc = easeInOut(fase(t, T.cor));
    var corA = mistura(tema.tramaA[0], tema.tramaA[1], pc), corB = mistura(tema.tramaB[0], tema.tramaB[1], pc);
    fios.A1.p.setAttribute('stroke', corA); fios.B1.p.setAttribute('stroke', corA);
    fios.A2.p.setAttribute('stroke', corB); fios.B2.p.setAttribute('stroke', corB);

    // conectores: as duas fontes nascem com a trama; o do meio fecha o circuito
    var pIni = easeOut(fase(t, [T.trama[0], T.trama[0] + 250 * K]));
    var pCon = fase(t, T.conexao);
    conectores.forEach(function (c, i) {
      var s = i === 1 ? easeOut(clamp(pCon * 2.2)) : pIni;
      c.g.setAttribute('transform', 'translate(' + c.pt[0] + ' ' + c.pt[1] + ') scale(' + s.toFixed(3) + ')');
      c.anel.setAttribute('stroke', i === 1 ? corB : corA);
      var pulso = i === 1 ? pCon : clamp((pCon - 0.25) / 0.75);
      c.brilho.setAttribute('r', (R_CON + 70 * easeOut(pulso)).toFixed(1));
      c.brilho.setAttribute('opacity', (pulso > 0 && pulso < 1 ? 0.7 * (1 - pulso) : 0).toFixed(3));
      c.brilho.setAttribute('stroke', i === 1 ? corB : corA);
    });

    // nome: varredura nas três cores e assentamento
    var pn = fase(t, T.nome);
    gNome.setAttribute('opacity', easeOut(clamp(pn * 2.5)).toFixed(3));
    var desl = (1 - easeInOut(pn)) * NOME.w * 1.2;
    gVarre.setAttribute('x1', (NOME.x - desl).toFixed(1)); gVarre.setAttribute('x2', (NOME.x + NOME.w - desl).toFixed(1));
    nomeFinal.setAttribute('opacity', easeInOut(clamp((pn - 0.55) / 0.45)).toFixed(3));

    // câmera: do urdume em close ao logo inteiro no tamanho do hero
    var pz = easeInOut(fase(t, T.zoom));
    var s = Math.exp(Math.log(S0) + (Math.log(S1) - Math.log(S0)) * pz);
    var cx = C0[0] + (C1[0] - C0[0]) * pz, cy = C0[1] + (C1[1] - C0[1]) * pz;

    // cortina: sobe com a borda em curva e leva o logo junto
    var pk = bezierCortina(fase(t, T.cortina));
    var amp = Math.min(0.32 * vh, 0.22 * vw);
    var yb = (vh + amp) * (1 - pk);
    if (pk > 0) {
      var pts = ['0 0', vw + 'px 0'];
      for (var i = 48; i >= 0; i--) {
        var x = vw * i / 48;
        pts.push(x.toFixed(1) + 'px ' + (yb - amp * Math.sin(Math.PI * i / 48)).toFixed(1) + 'px');
      }
      cortina.style.clipPath = 'polygon(' + pts.join(',') + ')';
    }
    var sobe = (vh + amp) * pk;
    camera.setAttribute('transform', 'translate(' + (vw / 2 - cx * s).toFixed(2) + ' ' +
      (vh / 2 - cy * s - sobe).toFixed(2) + ') scale(' + s.toFixed(4) + ')');
    camera.setAttribute('visibility', 'visible');
  }

  /* ---------- ciclo ---------- */
  var inicio = null, rodando = true, quadro = 0;
  function terminar(motivo) {
    if (!rodando) return;
    rodando = false;
    cancelAnimationFrame(quadro);
    try { if (CONFIG.ativa) sessionStorage.setItem('retear:abertura', '1'); } catch (e) {}
    var fim = function () {
      if (raiz.parentNode) raiz.parentNode.removeChild(raiz);
      document.documentElement.classList.remove('retear-abertura-ativa');
      document.removeEventListener('keydown', teclas, true);
      document.dispatchEvent(new CustomEvent('retear:abertura:fim', { detail: { motivo: motivo } }));
    };
    if (motivo === 'concluida') { fim(); return; }
    raiz.classList.add('retear-intro--saindo');
    setTimeout(fim, 260);
  }
  function passo(agora) {
    if (!rodando) return;
    if (inicio === null) inicio = agora;
    var t = agora - inicio;
    try { desenhar(Math.min(t, DUR)); } catch (e) { terminar('erro'); return; }
    if (t >= DUR) { terminar('concluida'); return; }
    quadro = requestAnimationFrame(passo);
  }
  function teclas(e) {
    if (!rodando) return;
    if (e.key === 'Escape') { e.preventDefault(); terminar('pulada'); return; }
    if ([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End', 'Tab'].indexOf(e.key) >= 0) e.preventDefault();
  }
  pular.addEventListener('click', function (e) { e.stopPropagation(); terminar('pulada'); });
  if (CONFIG.pularComToque) raiz.addEventListener('click', function () { if (inicio !== null) terminar('pulada'); });
  ['wheel', 'touchmove'].forEach(function (ev) {
    raiz.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });
  document.addEventListener('keydown', teclas, true);
  setTimeout(function () { terminar('limite'); }, CONFIG.limiteMs);

  function comecar() {
    try { medir(); percursos(); } catch (e) { terminar('erro'); return; }
    if (reduzido) {
      // movimento reduzido: o logo pronto, parado, e saída curta
      T.zoom = [-2, -1]; T.trama = [-2, -1]; T.barras = [-2, -1]; T.cor = [-2, -1];
      T.conexao = [-2, -1]; T.nome = [-2, -1]; T.fundo = [-2, -1];
      desenhar(0);
      setTimeout(function () { terminar('reduzida'); }, 700);
      return;
    }
    quadro = requestAnimationFrame(passo);
  }
  window.addEventListener('resize', function () { if (rodando) medir(); });
  // começa assim que a camada existe; quando o hero carregar, o tamanho final é remedido
  comecar();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { if (rodando) medir(); });
  }

  window.RetearAbertura = { pular: function () { terminar('pulada'); } };
})();
