// Albor América · comportamento da página
// A experiência segue o site de referência (era-residence.com): portal na entrada,
// rolagem suave, textos que entram letra a letra ou linha a linha, imagens que se
// abrem em diagonal, botões magnéticos. Tempos e curvas são os mesmos de lá.

// WhatsApp do treino: o P&D informa o número antes do encontro 1.
// Formato: só números, com 55 e DDD. Ex.: "5512900000000".
// Enquanto estiver vazio, o botão abre o WhatsApp com a mensagem pronta
// e a pessoa escolhe o contato.
const NUMERO_WHATSAPP = "";
const MENSAGEM_WHATSAPP = "Olá! Quero saber mais sobre o Albor América.";

const raiz = document.documentElement;
const menosMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const comMouse = window.matchMedia("(hover: hover) and (min-width: 992px)").matches;
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (a, b, v) => { const t = limitar((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// as bibliotecas vêm de fora; se não carregarem, a página funciona parada
const temGsap = !!(window.gsap && window.ScrollTrigger && window.SplitText && window.CustomEase);
const anima = temGsap && !menosMovimento;

const DUR_S = 0.4, DUR_M = 0.8, DUR_L = 1.2, PASSO = 0.1, ATRASO = 0.3;
if (temGsap) {
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
  CustomEase.create("InOut", "0.75,0,0.25,1");
  CustomEase.create("Out", "0.25,1,0.5,1");
  CustomEase.create("In", "0.5,0,0.75,0");
  CustomEase.create("Ease", "0.25,0.1,0.25,1");
  CustomEase.create("diveIn", "0.6,0,0,1");
  // a linha de carregamento anda, hesita e termina: a mesma curva da referência
  CustomEase.create("carrega", "M0,0,C0,0,0.13,0.34,0.238,0.442,0.305,0.506,0.322,0.514,0.396,0.54,0.478,0.568,0.468,0.56,0.522,0.584,0.572,0.606,0.61,0.719,0.714,0.826,0.798,0.912,1,1,1,1");
}
if ("scrollRestoration" in history) history.scrollRestoration = "manual";

/* =========================================================
   Rolagem suave (Lenis), ligada ao relógio do GSAP
   ========================================================= */
let lenis = null;
if (anima && window.Lenis) {
  lenis = new Lenis({
    duration: 1.2,
    smoothWheel: true,
    touchMultiplier: 2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  window.__lenis = lenis;
}

function travarRolagem() { if (lenis) lenis.stop(); raiz.style.overflow = "hidden"; }
function soltarRolagem() { raiz.style.overflow = ""; if (lenis) lenis.start(); }

function irPara(alvo) {
  if (lenis) lenis.scrollTo(alvo, { duration: 1.8, easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
  else if (typeof alvo === "number") window.scrollTo({ top: alvo, behavior: menosMovimento ? "auto" : "smooth" });
  else alvo.scrollIntoView({ behavior: menosMovimento ? "auto" : "smooth" });
}

/* =========================================================
   Nuvens de verdade: ruído em camadas, base mais achatada e
   sombra embaixo. A galeria usa esta fábrica.
   ========================================================= */
let texturasDeNuvem = null;
function texturaDeNuvem(semente) {
  const w = 160, h = 80;
  const peq = document.createElement("canvas");
  peq.width = w; peq.height = h;
  const g = peq.getContext("2d");
  const img = g.createImageData(w, h);
  const ruido = new Float32Array(w * h);
  let aleatorio = semente * 9973 + 1;
  const rnd = () => { aleatorio = (aleatorio * 16807) % 2147483647; return aleatorio / 2147483647; };
  for (const [celula, peso] of [[20, 0.55], [9, 0.28], [4, 0.17]]) {
    const gw = Math.ceil(w / celula) + 2, gh = Math.ceil(h / celula) + 2;
    const grade = Array.from({ length: gw * gh }, rnd);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const gx = x / celula, gy = y / celula, x0 = Math.floor(gx), y0 = Math.floor(gy);
      const fx = gx - x0, fy = gy - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      const a = grade[y0 * gw + x0], b = grade[y0 * gw + x0 + 1], c = grade[(y0 + 1) * gw + x0], d = grade[(y0 + 1) * gw + x0 + 1];
      ruido[y * w + x] += peso * (a + (b - a) * sx + (c - a + (a - b + d - c) * sx) * sy);
    }
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (x / w - 0.5) / 0.5, dy = (y / h - 0.58) / (y / h > 0.58 ? 0.32 : 0.6);
    const forma = 1 - (dx * dx + dy * dy);
    const dens = ruido[y * w + x] * 0.95 + forma * 0.75 - 0.62;
    const a = limitar(dens / 0.3);
    const sombra = limitar((y / h - 0.3) * 1.1) * 0.22;
    const i = (y * w + x) * 4;
    // o claro da nuvem é o off-white da página, para a emenda com as partes claras sumir
    img.data[i] = 247 - sombra * 180;
    img.data[i + 1] = 245 - sombra * 132;
    img.data[i + 2] = 240 - sombra * 92;
    img.data[i + 3] = a * a * (3 - 2 * a) * 255;
  }
  g.putImageData(img, 0, 0);
  const grande = document.createElement("canvas");
  grande.width = 640; grande.height = 320;
  const gg = grande.getContext("2d");
  gg.imageSmoothingQuality = "high";
  gg.drawImage(peq, 0, 0, 640, 320);
  return grande.toDataURL("image/png");
}

// monta um céu de nuvens dentro de "palco" e devolve atualizar(p): 0 fechado, 1 aberto.
// Por quadro só mudam transform e opacity, que a placa de vídeo resolve sem redesenhar a página.
function criarNuvens(palco) {
  if (!texturasDeNuvem) texturasDeNuvem = [1, 2, 3, 4, 5].map(texturaDeNuvem);
  const base = document.createElement("div");
  base.className = "nuvens__base";
  palco.appendChild(base);
  const borda = document.createElement("div");
  borda.className = "nuvens__borda";
  const nuvens = [];
  const linhas = 4, colunas = 4;
  for (let l = 0; l < linhas; l++) for (let c = 0; c < colunas; c++) {
    const el = document.createElement("div");
    el.className = "nuvem";
    el.style.backgroundImage = `url(${texturasDeNuvem[(l * colunas + c) % texturasDeNuvem.length]})`;
    palco.appendChild(el);
    nuvens.push({
      el,
      x: (c + 0.5) / colunas + (Math.random() - 0.5) * 0.16,
      y: (l + 0.5) / linhas + (Math.random() - 0.5) * 0.18,
      tamanho: 0.8 + Math.random() * 0.4,
      velocidade: 0.75 + Math.random() * 0.6,
      espelho: Math.random() < 0.5 ? -1 : 1,
    });
  }
  palco.appendChild(borda); // por cima das nuvens
  palco.style.background = "transparent";

  let W = 0, H = 0;
  function medirNuvens() {
    W = palco.clientWidth || window.innerWidth;
    H = palco.clientHeight || window.innerHeight;
    for (const n of nuvens) {
      n.w = Math.max(W, 700) * n.tamanho;
      n.h = n.w / 2;
      n.el.style.width = `${n.w}px`;
      n.el.style.height = `${n.h}px`;
      const dx = n.x - 0.5, dy = (n.y - 0.48) * 0.8;
      const d = Math.hypot(dx, dy) || 0.01;
      n.dirX = dx / d; n.dirY = dy / d;
      n.baseX = n.x * W - n.w / 2;
      n.baseY = n.y * H - n.h / 2;
    }
  }
  medirNuvens();
  window.addEventListener("resize", medirNuvens);

  let ultimo = -1;
  return function atualizar(p) {
    if (Math.abs(p - ultimo) < 0.0008) return;
    ultimo = p;
    const abre = suave(0.06, 0.78, p);
    base.style.opacity = (1 - suave(0, 0.3, p)).toFixed(3);
    borda.style.opacity = (1 - suave(0.1, 0.6, p)).toFixed(3);
    const alcance = Math.max(W, H) * 1.05;
    const anda0 = Math.pow(abre, 1.6) * alcance;
    const escala = 1 + abre * 0.9;
    const alfa = (1 - Math.pow(abre, 2.2)).toFixed(3);
    for (const n of nuvens) {
      const anda = anda0 * n.velocidade;
      n.el.style.transform = `translate3d(${(n.baseX + n.dirX * anda).toFixed(1)}px, ${(n.baseY + n.dirY * anda - abre * 60).toFixed(1)}px, 0) scale(${(escala * n.espelho).toFixed(3)}, ${escala.toFixed(3)})`;
      n.el.style.opacity = alfa;
    }
  };
}

/* =========================================================
   Textos que entram: os quatro jeitos do site de referência
   a     manuscrito: letra a letra, girando de pé e vindo da direita
   h     título: letra a letra, girando de lado e subindo
   p     parágrafo: linha a linha, subindo por trás de uma máscara
   ctn   bloco: sobe e aparece
   linha um traço que se desenha
   ========================================================= */
const EFEITOS = {
  a: {
    pedacos: (d) => d.chars,
    de: () => ({ opacity: 0, rotateX: 90, x: Math.min(window.innerWidth * 0.1, 160), transformOrigin: "50% 100%" }),
    para: { opacity: 1, rotateX: 0, x: 0 },
    passo: PASSO,
  },
  h: {
    pedacos: (d) => d.chars,
    de: () => ({ opacity: 0, yPercent: 50, rotateY: 90 }),
    para: { opacity: 1, yPercent: 0, rotateY: 0 },
    passo: PASSO * 0.5,
  },
  p: {
    pedacos: (d) => d.lines,
    de: () => ({ yPercent: 110 }),
    para: { yPercent: 0 },
    passo: PASSO,
  },
};

function dividir(el, tipo) {
  if (el._div) return el._div;
  el._div = tipo === "p"
    ? new SplitText(el, { type: "lines", mask: "lines", linesClass: "linha-div" })
    : new SplitText(el, { type: "words,chars", wordsClass: "palavra-div", charsClass: "letra-div" });
  return el._div;
}

const linhaVertical = (el) => el.classList.contains("portal__progresso");

function esconder(el, tipo) {
  if (tipo === "ctn") gsap.set(el, { opacity: 0, y: 48 });
  else if (tipo === "linha") gsap.set(el, { clipPath: linhaVertical(el) ? "inset(0% 0% 100% 0%)" : "inset(0% 100% 0% 0%)" });
  else { const ef = EFEITOS[tipo]; gsap.set(ef.pedacos(dividir(el, tipo)), ef.de()); }
}

function revelar(el, tipo, atraso = ATRASO) {
  if (tipo === "ctn") return gsap.to(el, { opacity: 1, y: 0, duration: DUR_L, delay: atraso, ease: "Out", clearProps: "opacity,transform" });
  if (tipo === "linha") return gsap.to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: DUR_L, delay: atraso, ease: "Out" });
  const ef = EFEITOS[tipo];
  const d = dividir(el, tipo);
  return gsap.to(ef.pedacos(d), {
    ...ef.para,
    duration: DUR_L,
    delay: atraso,
    stagger: ef.passo,
    ease: "Out",
    // depois de entrar, o texto volta a ser texto inteiro (quebra de linha certa, leitura certa)
    onComplete: () => { d.revert(); el._div = null; },
  });
}

/* ---------- o que entra ao rolar: [seletor, jeito, atraso extra, quando] ---------- */
const AO_ROLAR = [
  [".diferenciais__cabeca .manuscrito", "a", 0, "top 60%"],
  [".diferenciais__cabeca .titulo__resto", "h", 0.25, "top 60%"],
  [".diferenciais__cabeca p", "p", 0.35, "top 60%"],
  [".cartao__linha", "linha", 0],
  [".cartao h3", "h", 0.1],
  [".cartao p", "p", 0.2],
  [".diferenciais__fim .botao", "ctn", 0],
  [".tracado__titulo", "p", 0],
  [".galeria__dica", "p", 0],
  [".contato__selo", "ctn", 0],
  [".contato__titulo .manuscrito", "a", 0.1],
  [".contato__titulo .titulo__resto", "h", 0.3],
  [".contato__apoio", "p", 0.2],
  [".formulario", "ctn", 0],
  [".contato__plantao", "ctn", 0],
  [".rodape", "ctn", 0],
];
let alvosAoRolar = [];

function prepararAoRolar() {
  for (const [sel, tipo, extra = 0, inicio = "top 90%"] of AO_ROLAR) {
    document.querySelectorAll(sel).forEach((el) => {
      esconder(el, tipo);
      alvosAoRolar.push({ el, tipo, extra, inicio });
    });
  }
}

// os gatilhos só nascem depois do portal, para nada entrar escondido atrás dele
function ligarAoRolar() {
  for (const a of alvosAoRolar) {
    ScrollTrigger.create({
      trigger: a.el,
      start: a.inicio,
      once: true,
      onEnter: () => revelar(a.el, a.tipo, 0.1 + a.extra),
    });
  }
  alvosAoRolar = [];
}

/* ---------- imagens: abrem em diagonal e andam dentro da moldura ---------- */
function prepararImagens() {
  document.querySelectorAll(".cartao__foto, .mosaico button").forEach((moldura) => {
    const img = moldura.querySelector("img");
    const item = moldura.closest("li");
    const colunas = moldura.matches("button") ? 4 : 3;
    const ordem = Math.max(0, [...item.parentElement.children].indexOf(item)) % colunas;
    gsap.set(moldura, { clipPath: "polygon(100% 0%, 100% 0%, 101% 100%, 125% 100%)" });
    gsap.set(img, { scale: 1.5, xPercent: 25 });
    ScrollTrigger.create({
      trigger: moldura,
      start: "top 92%",
      once: true,
      onEnter: () => {
        gsap.to(moldura, { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: DUR_L * 1.25, delay: ordem * PASSO, ease: "InOut", clearProps: "clipPath" });
        gsap.to(img, { scale: 1, xPercent: 0, duration: DUR_L * 1.25, delay: ordem * PASSO, ease: "InOut" });
      },
    });
    gsap.fromTo(img, { yPercent: -6.5 }, {
      yPercent: 6.5,
      ease: "none",
      scrollTrigger: { trigger: moldura, start: "top bottom", end: "bottom top", scrub: 0.5 },
    });
  });
}

/* ---------- links que trocam as letras no passar do mouse ---------- */
function prepararRolar(a) {
  const texto = a.textContent.trim();
  a.textContent = "";
  const um = document.createElement("span");
  um.textContent = texto;
  const par = document.createElement("span");
  par.textContent = texto;
  par.className = "rolar__par";
  par.setAttribute("aria-hidden", "true");
  a.append(um, par);
  const d1 = new SplitText(um, { type: "chars", charsClass: "letra-div" });
  const d2 = new SplitText(par, { type: "chars", charsClass: "letra-div" });
  gsap.set(d2.chars, { yPercent: 100, opacity: 0 });
  const ir = (sobe) => {
    gsap.to(d1.chars, { yPercent: sobe ? -100 : 0, opacity: sobe ? 0 : 1, duration: DUR_M, ease: "Ease", stagger: 0.02, overwrite: true });
    gsap.to(d2.chars, { yPercent: sobe ? 0 : 100, opacity: sobe ? 1 : 0, duration: DUR_M, ease: "Ease", stagger: 0.02, overwrite: true });
  };
  a.addEventListener("mouseenter", () => ir(true));
  a.addEventListener("mouseleave", () => ir(false));
}

/* ---------- botões magnéticos: seguem o mouse e voltam com mola ---------- */
function prepararMagnetico(el) {
  const forca = 25 / 16;
  el.addEventListener("mousemove", (e) => {
    const r = el.getBoundingClientRect();
    gsap.to(el, {
      x: `${((e.clientX - r.left) / r.width - 0.5) * forca}em`,
      y: `${((e.clientY - r.top) / r.height - 0.5) * forca}em`,
      duration: 1.6,
      ease: "power4.out",
    });
  });
  el.addEventListener("mouseleave", () => gsap.to(el, { x: 0, y: 0, duration: 1.6, ease: "elastic.out(1, 0.3)" }));
}

/* =========================================================
   O portal: a cor da madrugada cobre tudo; um sol em arco sobe
   da base, para no alto e cresce até engolir a tela. Pela abertura
   dele aparece a foto da torre, que se assenta enquanto ele cresce.
   ========================================================= */
const portal = document.getElementById("portal");
const conteudoAbertura = [
  [".abertura__lugar", "ctn", 0],
  [".abertura__manuscrito", "a", 0.15],
  [".abertura__frase", "h", 0.4],
  [".abertura__apoio", "p", 0.65],
  [".abertura__conteudo .botao", "ctn", 0.85],
].map(([sel, tipo, atraso]) => ({ el: document.querySelector(sel), tipo, atraso }));

function desenharMoldura() {
  const svg = document.getElementById("portal-moldura");
  if (!svg) return;
  const w = window.innerWidth, h = window.innerHeight;
  const m = w >= 992 ? 24 : 14, c = w >= 992 ? 28 : 16, k = 8;
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  // um retângulo de cantos cortados e, em cada canto, um pequeno traço de acabamento
  const d = `M${m + c} ${m}H${w - m - c}L${w - m} ${m + c}V${h - m - c}L${w - m - c} ${h - m}H${m + c}L${m} ${h - m - c}V${m + c}Z`
    + `M${m + c + k} ${m + k}H${m + c + k * 6}M${w - m - c - k} ${m + k}H${w - m - c - k * 6}`
    + `M${m + c + k} ${h - m - k}H${m + c + k * 6}M${w - m - c - k} ${h - m - k}H${w - m - c - k * 6}`;
  svg.querySelector("path").setAttribute("d", d);
}

function abrirPortal() {
  return new Promise((pronto) => {
    if (!portal) return pronto();
    if (!anima || !raiz.classList.contains("com-portal")) {
      portal.remove();
      raiz.classList.remove("com-portal");
      raiz.classList.add("pagina-entrou");
      return pronto();
    }
    clearTimeout(window.__portalSeguranca);

    let curto = false;
    try { curto = !!sessionStorage.getItem("albor-visitou"); } catch (e) {}

    const W = window.innerWidth, H = window.innerHeight;
    const largo = W >= 992;
    // nasce abaixo da tela, com folga para os anéis de luz (e para a barra do celular)
    const arco = { w: (largo ? 0.24 : 0.4) * W, y: 1.04 * H };
    arco.y += arco.w * 0.2;
    const aplicar = () => {
      portal.style.setProperty("--arch-w", `${arco.w.toFixed(1)}px`);
      portal.style.setProperty("--arch-y", `${arco.y.toFixed(1)}px`);
    };
    aplicar();
    desenharMoldura();
    travarRolagem();
    window.scrollTo(0, 0);

    const letras = document.getElementById("portal-letras");
    const moldura = document.getElementById("portal-moldura");
    const aurora = document.getElementById("portal-aurora");
    const trilha = document.getElementById("portal-trilha");
    const conteudo = document.getElementById("portal-conteudo");
    const partes = [...portal.querySelectorAll("[data-parte]")];
    const fotoAbertura = document.querySelector(".abertura__foto picture");
    gsap.set(fotoAbertura, { scale: 1.3, transformOrigin: "50% 45%" });

    let acabou = false;
    function fim() {
      if (acabou) return;
      acabou = true;
      clearTimeout(seguranca);
      raiz.classList.remove("com-portal");
      raiz.classList.add("pagina-entrou");
      portal.remove();
      soltarRolagem();
      try { sessionStorage.setItem("albor-visitou", "1"); } catch (e) {}
      pronto();
    }
    const seguranca = setTimeout(() => { tl.progress(1); fim(); }, 20000);

    function entrarPagina() {
      raiz.classList.add("pagina-entrou");
      for (const c of conteudoAbertura) if (c.el) revelar(c.el, c.tipo, c.atraso);
    }

    const tl = gsap.timeline({ onComplete: fim });
    if (!curto) {
      partes.forEach((p) => esconder(p, p.dataset.parte));
      conteudo.style.visibility = "visible";
      tl.add(() => {
        let h = 0;
        partes.forEach((p) => {
          const tipo = p.dataset.parte;
          revelar(p, tipo, ATRASO + (tipo === "h" ? h++ * PASSO : tipo === "a" ? 0.5 : 0));
        });
      });
      tl.to({}, { duration: DUR_L });
      tl.fromTo(letras, { opacity: 0 }, { opacity: 0.05, duration: DUR_L, ease: "Out" });
      tl.fromTo(moldura, { opacity: 0 }, { opacity: 1, duration: DUR_L, ease: "Out" }, "<");
      tl.fromTo(trilha, { yPercent: -100 }, { yPercent: 0, duration: 4, ease: "carrega" });
    } else {
      tl.fromTo(letras, { opacity: 0 }, { opacity: 0.05, duration: DUR_L, ease: "Out" });
      tl.fromTo(moldura, { opacity: 0 }, { opacity: 1, duration: DUR_L, ease: "Out" }, "<");
    }
    // o sol nasce: sobe da base e se alarga
    tl.to(arco, { w: (largo ? 0.36 : 0.5) * W, y: 0.15 * H, duration: 1.25 * DUR_L, ease: "InOut", onUpdate: aplicar }, curto ? "<" : ">");
    tl.to(aurora, { opacity: 1, duration: 1.25 * DUR_L, ease: "InOut" }, "<");
    // e cresce até engolir a tela
    tl.to(arco, { w: 1.15 * Math.max(W, 2 * H), y: -H, duration: 2 * DUR_L, ease: "diveIn", onUpdate: aplicar }, "<90%");
    tl.to(fotoAbertura, { scale: 1, duration: 1.25 * DUR_L, ease: "InOut", clearProps: "transform" }, "<");
    tl.add(entrarPagina, "<25%");
  });
}

/* =========================================================
   Rolagem: um ciclo só por quadro. As posições são medidas uma
   vez (e de novo quando a página muda de tamanho); a cada quadro
   só se escrevem transform e opacity, que não redesenham a página.
   ========================================================= */
const topo = document.getElementById("topo");
const foto = document.getElementById("abertura-foto");
const conteudo = document.getElementById("abertura-conteudo");
const elevacao = document.getElementById("elevacao");
const diferenciais = document.getElementById("diferenciais");
const miolo = diferenciais.querySelector(".diferenciais__miolo");
const arco = document.getElementById("arco");
const arcoTexto = arco.querySelector("text");
const trilho = document.getElementById("trilho-progresso");
const trilhoNumero = document.getElementById("trilho-numero");
const trilhoLinha = document.getElementById("trilho-linha");
const tracado = document.getElementById("tracado");
const ceu = document.getElementById("ceu");
const ceuNuvens = document.getElementById("ceu-nuvens");
const ceuImagem = document.getElementById("ceu-imagem");
const ceuTexto = document.getElementById("ceu-texto");
const ceuPalco = ceu.querySelector(".ceu__palco");
const fotoContato = document.getElementById("contato-foto");
const fotoContatoImg = fotoContato.querySelector("img");
const legendaContato = fotoContato.querySelector(".contato__legenda");

// o domo: um círculo liso que sobe e cresce (só escala, sem recorte)
const domo = document.createElement("div");
domo.className = "diferenciais__domo";
diferenciais.prepend(domo);
if (!menosMovimento) raiz.classList.add("arco-ativo");

/* ---------- o traçado: os 24 andares, de baixo para cima ---------- */
const andares = tracado.querySelector(".torre__andares");
for (let i = 0; i < 24; i++) {
  const y = (418 - (i + 1) * (272 / 24)).toFixed(1);
  const de = 0.6 + i * 0.011;
  const linha = document.createElementNS("http://www.w3.org/2000/svg", "path");
  linha.setAttribute("class", "traco traco--fino");
  linha.setAttribute("pathLength", "1");
  linha.setAttribute("d", `M668 ${y} H772`);
  linha.dataset.de = de.toFixed(3);
  linha.dataset.ate = (de + 0.03).toFixed(3);
  andares.appendChild(linha);
}
const rota = tracado.querySelector(".traco--rota");
const tracosDaTorre = [...tracado.querySelectorAll(".torre .traco")].map((t) => ({ el: t, de: +t.dataset.de, ate: +t.dataset.ate, ultimo: -1 }));
const pontos = [...tracado.querySelectorAll(".ponto")].map((el) => ({ el, em: +el.dataset.em, aceso: false }));
const desenho = tracado.querySelector(".tracado__desenho");

/* ---------- medidas guardadas ---------- */
const M = {};
function medir() {
  const y = window.scrollY;
  const topoDe = (el) => el.getBoundingClientRect().top + y;
  M.vw = window.innerWidth;
  M.vh = window.innerHeight;
  M.total = Math.max(1, document.documentElement.scrollHeight - M.vh);

  desenho.setAttribute("viewBox", M.vw < 700 ? "500 70 440 470" : "0 60 1440 480");

  // domo e frase curva
  M.sobe = raiz.classList.contains("arco-ativo") ? -parseFloat(getComputedStyle(diferenciais).marginTop) || 0 : 0;
  M.r0 = Math.max(M.vw * 0.62, 300);
  M.r1 = Math.hypot(M.vw, M.vh) * 3;
  domo.style.width = domo.style.height = `${2 * M.r0}px`;
  domo.style.marginLeft = `${-M.r0}px`;
  domo.style.top = `${M.sobe}px`;
  // abaixo do centro do círculo a parte é sempre off-white; acima, só o domo pinta
  diferenciais.style.setProperty("--corte", `${M.sobe + M.r0}px`);
  M.arcoLargura = Math.max((M.r0 - 46) * 1000 / 420, 360);
  M.arcoS = M.arcoLargura / 1000;
  arco.style.width = `${M.arcoLargura}px`;
  arco.style.height = `${220 * M.arcoS}px`;
  arcoTexto.style.fontSize = `${(M.vw < 700 ? 15 : 21) / M.arcoS}px`;

  M.tracado = { top: topoDe(tracado), h: tracado.offsetHeight };
  M.ceu = { top: topoDe(ceu), h: ceu.offsetHeight };
  M.contato = { top: topoDe(fotoContato), h: fotoContato.offsetHeight };
  M.contatoLargura = M.vw > 700 ? Math.min(1065, M.vw * 0.74) : M.vw - 32;
  // faixas claras da página: dos diferenciais até o fim do traçado
  M.claroDe = topoDe(miolo);
  M.claroAte = M.tracado.top + M.tracado.h + M.vh * 0.35;
  ultimoY = -1;
}

const curso = (m, y) => limitar((y - m.top) / Math.max(1, m.h - M.vh));
const perto = (m, y) => y > m.top - M.vh * 1.2 && y < m.top + m.h + M.vh * 0.2;

/* ---------- o quadro ---------- */
let ultimoY = -1;
let temaClaro = null;
let trilhoEscuro = null;
let numeroAntes = "";
const trilhoCaixa = document.querySelector(".trilho");
let abrirNuvensDoCeu = null;

function quadro() {
  pedido = false;
  const y = window.scrollY;
  if (y === ultimoY) return;
  ultimoY = y;
  const { vw, vh } = M;

  // o topo troca de cor conforme o que passa por baixo dele (claro ou escuro)
  const linhaDoTopo = y + 38;
  const inicioClaro = raiz.classList.contains("arco-ativo") ? vh * 0.8 : M.claroDe;
  let claro = y > inicioClaro && linhaDoTopo < M.tracado.top + M.tracado.h;
  if (!claro && linhaDoTopo >= M.ceu.top && linhaDoTopo < M.ceu.top + M.ceu.h) {
    claro = !menosMovimento && curso(M.ceu, y) < 0.42; // enquanto as nuvens ainda cobrem
  }
  if (claro !== temaClaro) { topo.classList.toggle("tema-claro", claro); temaClaro = claro; }

  // o trilho: a linha enche e o número conta de 00 a 100
  const fracao = y / M.total;
  trilho.style.transform = `scaleY(${fracao.toFixed(4)})`;
  const numero = String(Math.round(fracao * 100)).padStart(2, "0");
  if (numero !== numeroAntes) { trilhoNumero.textContent = numero; numeroAntes = numero; }
  const pontoDoTrilho = y + M.vh - 100; // altura do trilho na tela
  const escuro = pontoDoTrilho > M.claroDe && pontoDoTrilho < M.claroAte;
  if (escuro !== trilhoEscuro) { trilhoCaixa.classList.toggle("trilho--escuro", escuro); trilhoEscuro = escuro; }

  if (menosMovimento) return;

  // abertura: a foto anda mais devagar que a página e mergulha; o texto sobe e se apaga
  if (y < vh * 1.3) {
    const saida = Math.min(y / (vh * 0.6), 1);
    foto.style.transform = `translate3d(0, ${(y * 0.35).toFixed(1)}px, 0) scale(${(1 + Math.min(y / vh, 1) * 0.18).toFixed(4)})`;
    conteudo.style.transform = `translate3d(0, ${(-y * 0.18).toFixed(1)}px, 0)`;
    conteudo.style.opacity = (1 - saida).toFixed(3);
    elevacao.style.opacity = (1 - saida).toFixed(3);

    // o domo nasce escondido na base da foto, sobe e cresce até cobrir tudo
    const p = Math.min(Math.max(y / (vh * 0.85), 0), 1);
    const e = p * p * (3 - 2 * p);
    const raio = M.r0 + (M.r1 - M.r0) * Math.pow(e, 2.2);
    const alto = (1 - e) * M.sobe;
    domo.style.transform = `translate3d(0, ${(alto - M.sobe).toFixed(1)}px, 0) scale(${(raio / M.r0).toFixed(4)})`;
    arco.style.transform = `translate3d(-50%, ${(alto + 64 - 50 * M.arcoS).toFixed(1)}px, 0)`;
    arco.style.opacity = Math.max(0, 1 - e * 1.5).toFixed(3);
    // as palavras da frase curva se afastam enquanto o domo sobe
    arcoTexto.style.wordSpacing = `${(e * 0.35).toFixed(3)}em`;
    miolo.style.opacity = suave(0.45, 0.8, p).toFixed(3);
  } else if (miolo.style.opacity !== "1") {
    miolo.style.opacity = "1";
  }

  // o traçado: a linha corre e a torre sobe andar por andar
  if (perto(M.tracado, y)) {
    const p = curso(M.tracado, y);
    rota.style.strokeDashoffset = (1 - suave(0, 0.8, p)).toFixed(4);
    for (const t of tracosDaTorre) {
      const f = (1 - limitar((p - t.de) / (t.ate - t.de))).toFixed(4);
      if (f !== t.ultimo) { t.el.style.strokeDashoffset = f; t.ultimo = f; }
    }
    for (const pt of pontos) {
      const aceso = p >= pt.em;
      if (aceso !== pt.aceso) { pt.el.classList.toggle("is-aceso", aceso); pt.aceso = aceso; }
    }
  }

  // o céu: as nuvens se abrem sobre a foto
  if (perto(M.ceu, y)) {
    if (!abrirNuvensDoCeu) abrirNuvensDoCeu = criarNuvens(ceuNuvens);
    const p = curso(M.ceu, y);
    abrirNuvensDoCeu(p);
    ceuImagem.style.transform = `scale(${(1.3 - 0.3 * suave(0.08, 0.95, p)).toFixed(4)})`;
    const t = suave(0.6, 0.82, p);
    ceuTexto.style.opacity = t.toFixed(3);
    ceuTexto.style.transform = `translate3d(0, ${((1 - t) * 30).toFixed(1)}px, 0)`;
    ceuPalco.style.setProperty("--fundo", suave(0.78, 1, p).toFixed(3));
  }

  // contato: a foto entra larga e se recolhe numa moldura (escala, sem recorte)
  const topoContato = M.contato.top - y;
  if (topoContato < vh && topoContato + M.contato.h > 0) {
    const p = suave(0, 1, (vh - topoContato) / (vh * 0.95));
    const k = 1 - (1 - M.contatoLargura / vw) * p;
    fotoContato.style.transform = `scaleX(${k.toFixed(4)})`;
    fotoContatoImg.style.transform = `scaleX(${(1 / k).toFixed(4)}) scale(${(1.18 - 0.18 * p).toFixed(4)})`;
    legendaContato.style.transform = `scaleX(${(1 / k).toFixed(4)})`;
  }
}

let pedido = false;
function pedirQuadro() { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }

medir();
quadro();
window.addEventListener("scroll", pedirQuadro, { passive: true });
window.addEventListener("resize", () => { medir(); pedirQuadro(); if (temGsap) ScrollTrigger.refresh(); });
window.addEventListener("load", () => { medir(); pedirQuadro(); });
// se a altura da página mudar (fontes, imagens), mede de novo
if ("ResizeObserver" in window) {
  let alturaAntes = 0;
  new ResizeObserver(() => {
    const a = document.documentElement.scrollHeight;
    if (a !== alturaAntes) { alturaAntes = a; medir(); pedirQuadro(); }
  }).observe(document.body);
}

/* ---------- o trilho também arrasta a página ---------- */
(function arrastarTrilho() {
  let arrastando = false;
  const levar = (e) => {
    const r = trilhoLinha.getBoundingClientRect();
    const f = limitar((e.clientY - r.top) / r.height);
    if (lenis) lenis.scrollTo(f * M.total, { duration: 1.2 });
    else window.scrollTo(0, f * M.total);
  };
  trilhoLinha.addEventListener("pointerdown", (e) => {
    arrastando = true;
    trilhoLinha.setPointerCapture(e.pointerId);
    trilhoLinha.style.cursor = "grabbing";
    levar(e);
  });
  trilhoLinha.addEventListener("pointermove", (e) => { if (arrastando) levar(e); });
  const soltar = () => { arrastando = false; trilhoLinha.style.cursor = ""; };
  trilhoLinha.addEventListener("pointerup", soltar);
  trilhoLinha.addEventListener("pointercancel", soltar);
})();

/* ---------- links internos: a rolagem suave leva até lá ---------- */
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    const alvo = id.length > 1 && document.querySelector(id);
    if (!alvo) return;
    e.preventDefault();
    fecharMenu();
    // com o domo, os diferenciais começam dentro da foto: vai até onde ele já cobriu a tela
    if (id === "#abertura") irPara(0);
    else if (id === "#diferenciais" && raiz.classList.contains("arco-ativo")) irPara(M.vh * 0.95);
    else irPara(alvo);
  });
});

/* ---------- menu do celular: cortina em tela cheia ---------- */
const menu = document.getElementById("menu");
const botaoMenu = document.getElementById("menu-abrir");
const linksDoMenu = [...menu.querySelectorAll("a")];
function abrirMenu() {
  menu.classList.add("is-aberto");
  topo.classList.add("menu-aberto");
  botaoMenu.setAttribute("aria-expanded", "true");
  travarRolagem();
  if (anima) {
    gsap.fromTo(linksDoMenu, { yPercent: 110, opacity: 0, rotate: 3 }, { yPercent: 0, opacity: 1, rotate: 0, duration: DUR_L, delay: 0.25, stagger: PASSO, ease: "Out", overwrite: true });
  }
}
function fecharMenu() {
  if (!menu.classList.contains("is-aberto")) return;
  menu.classList.remove("is-aberto");
  topo.classList.remove("menu-aberto");
  botaoMenu.setAttribute("aria-expanded", "false");
  soltarRolagem();
}
botaoMenu.addEventListener("click", () => (menu.classList.contains("is-aberto") ? fecharMenu() : abrirMenu()));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharMenu(); });
window.matchMedia("(min-width: 901px)").addEventListener("change", (e) => { if (e.matches) fecharMenu(); });

/* ---------- WhatsApp com mensagem pronta ---------- */
document.getElementById("whatsapp").href =
  `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(MENSAGEM_WHATSAPP)}`;

/* ---------- galeria em tela cheia ---------- */
const imagens = [...document.querySelectorAll(".mosaico img")];
const tela = document.getElementById("tela-cheia");
const telaImg = document.getElementById("tela-cheia-imagem");
const telaLegenda = document.getElementById("tela-cheia-legenda");
const telaAtual = document.getElementById("tela-cheia-atual");
const telaTotal = document.getElementById("tela-cheia-total");
const telaBarra = document.getElementById("tela-cheia-barra");
const dois = (n) => String(n).padStart(2, "0");
let atual = 0;
let trocando = false;
telaTotal.textContent = dois(imagens.length);

function mostrar(indice) {
  atual = (indice + imagens.length) % imagens.length;
  const img = imagens[atual];
  telaImg.src = img.currentSrc || img.src;
  telaImg.alt = img.alt;
  telaLegenda.textContent = img.alt;
  telaAtual.textContent = dois(atual + 1);
  const largura = `${((atual + 1) / imagens.length) * 100}%`;
  if (anima) gsap.to(telaBarra, { width: largura, duration: DUR_S, ease: "Out" });
  else telaBarra.style.width = largura;
}

function abrirTela(i) {
  mostrar(i);
  tela.showModal();
  travarRolagem();
  if (anima) {
    gsap.fromTo(tela, { opacity: 0 }, { opacity: 1, duration: DUR_M, ease: "Out" });
    gsap.fromTo(telaImg, { opacity: 0, scale: 0.5, xPercent: 0 }, { opacity: 1, scale: 1, duration: DUR_M, ease: "Out" });
  }
}

function fecharTela() {
  if (!tela.open) return;
  const fechar = () => { tela.close(); soltarRolagem(); };
  if (anima) gsap.to(tela, { opacity: 0, duration: DUR_S, ease: "In", onComplete: fechar });
  else fechar();
}

// a foto sai para um lado e a próxima entra pelo outro
function passar(direcao) {
  if (!anima) return mostrar(atual + direcao);
  if (trocando) return;
  trocando = true;
  gsap.to(telaImg, {
    xPercent: direcao === 1 ? -125 : 125,
    duration: DUR_S,
    ease: "In",
    onComplete: () => {
      mostrar(atual + direcao);
      gsap.fromTo(telaImg, { xPercent: direcao === 1 ? 125 : -125 }, { xPercent: 0, duration: DUR_M, ease: "Out", onComplete: () => { trocando = false; } });
    },
  });
}

imagens.forEach((img, i) => img.closest("button").addEventListener("click", () => abrirTela(i)));
document.getElementById("tela-cheia-fechar").addEventListener("click", fecharTela);
document.getElementById("tela-cheia-anterior").addEventListener("click", () => passar(-1));
document.getElementById("tela-cheia-proxima").addEventListener("click", () => passar(1));

// Esc fecha com a animação de saída; setas passam
tela.addEventListener("cancel", (e) => { e.preventDefault(); fecharTela(); });
tela.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") passar(-1);
  if (e.key === "ArrowRight") passar(1);
});
tela.addEventListener("click", (e) => { if (e.target === tela) fecharTela(); });
tela.addEventListener("close", () => imagens[atual].closest("button").focus({ preventScroll: true }));

// arrastar para o lado, no toque
let toqueX = null;
tela.addEventListener("touchstart", (e) => { toqueX = e.touches[0].clientX; }, { passive: true });
tela.addEventListener("touchend", (e) => {
  if (toqueX === null) return;
  const dx = e.changedTouches[0].clientX - toqueX;
  if (Math.abs(dx) > 50) passar(dx < 0 ? 1 : -1);
  toqueX = null;
});

/* ---------- formulário ---------- */
const form = document.getElementById("formulario");
const ok = document.getElementById("formulario-ok");
const telefone = document.getElementById("telefone");

// máscara: (12) 90000-0000
telefone.addEventListener("input", () => {
  const d = telefone.value.replace(/\D/g, "").slice(0, 11);
  let v = d;
  if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length > 6) v = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
  telefone.value = v;
});

const regras = {
  nome: (el) => el.value.trim().length >= 2 || "Escreva o seu nome.",
  telefone: (el) => {
    const n = el.value.replace(/\D/g, "").length;
    return (n === 10 || n === 11) || "Escreva o telefone com DDD, por exemplo (12) 90000-0000.";
  },
  email: (el) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()) || "Escreva um e-mail válido, como nome@exemplo.com.",
  aceite: (el) => el.checked || "Marque o aceite para a equipe poder falar com você.",
};

function validar(id) {
  const el = document.getElementById(id);
  const resultado = regras[id](el);
  const erro = document.getElementById(`${id}-erro`);
  const valido = resultado === true;
  erro.textContent = valido ? "" : resultado;
  el.setAttribute("aria-invalid", valido ? "false" : "true");
  if (!valido) el.setAttribute("aria-describedby", erro.id);
  return valido;
}

Object.keys(regras).forEach((id) => {
  const el = document.getElementById(id);
  el.addEventListener(el.type === "checkbox" ? "change" : "blur", () => {
    if (el.getAttribute("aria-invalid") !== null) validar(id);
  });
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const ids = Object.keys(regras);
  const resultados = ids.map(validar);
  const primeiroErro = ids.find((id, i) => !resultados[i]);
  if (primeiroErro) {
    document.getElementById(primeiroErro).focus();
    return;
  }
  // no treino, não envia de verdade
  form.hidden = true;
  ok.hidden = false;
  ok.focus();
  if (anima) {
    gsap.fromTo(ok, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: DUR_L, ease: "Out" });
    if (lenis) lenis.resize();
  }
});

/* =========================================================
   Começo: espera as fontes (o corte em letras depende delas),
   prepara as revelações e abre o portal.
   ========================================================= */
(async function comecar() {
  if (!anima) {
    if (portal) portal.remove();
    raiz.classList.remove("com-portal");
    raiz.classList.add("pagina-entrou");
    return;
  }
  await Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), esperar(1500)]);

  // a abertura fica guardada até o portal abrir
  for (const c of conteudoAbertura) if (c.el) esconder(c.el, c.tipo);
  prepararAoRolar();
  prepararImagens();
  if (comMouse) {
    document.querySelectorAll("[data-rolar]").forEach(prepararRolar);
    document.querySelectorAll("[data-magnetico]").forEach(prepararMagnetico);
  }

  await abrirPortal();
  // depois do portal, a rolagem e as animações andam juntas, sem amortecer travadas
  if (lenis) gsap.ticker.lagSmoothing(0);
  medir();
  ScrollTrigger.refresh();
  ligarAoRolar();
  pedirQuadro();
})();
