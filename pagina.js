/* Simone Alvarenga Advocacia · v13 */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fino = matchMedia("(pointer: fine)").matches;
const largo = () => innerWidth > 820;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const WPP = "https://wa.me/5531987828551?text=";
const wpp = t => WPP + encodeURIComponent(t);
const SETA = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 10 10 2M4 2h6v6"/></svg>';
const CURVA = "cubic-bezier(.65,0,.35,1)", SAIDA = "cubic-bezier(.16,1,.3,1)";

/* ---------- surgimento: o conteúdo é visível por padrão ---------- */
const frase = $("[data-desfoque]");
if (frase && !calmo) {
  frase.innerHTML = frase.textContent.trim().split(/\s+/).map((w, i) => `<span class="w" style="--i:${i}">${w}</span>`).join(" ");
}
if (!calmo && "IntersectionObserver" in window) {
  document.documentElement.classList.add("anim");
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visivel"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -15% 0px" });
  $$("[data-desfoque],[data-pousa]").forEach(el => io.observe(el));
  setTimeout(() => $$("[data-desfoque],[data-pousa]").forEach(el => el.classList.add("visivel")), 6000); // rede de segurança
}

/* ================= 1 · ABERTURA EM SLIDES (cortina medida) ================= */
const hero = $("#abertura");
const fundos = $$(".fundo", hero), palavrasH = $$(".palavra", hero), grupos = $$(".grupo", hero);
const falas = $$(".fala", hero), abasH = $$(".aba-h", hero), sub = $(".sublinhado", hero), figura = $(".figura", hero);
const N = fundos.length;
let atual = 0, ocupado = false;

function marcaAba(i) {
  abasH.forEach((b, k) => { const on = k === i; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; b.style.setProperty("--prog", 0); });
  const b = abasH[i];
  sub.style.setProperty("--l", b.offsetLeft + "px"); sub.style.setProperty("--w", b.offsetWidth + "px");
}

const ESCURO = 3;
function escurece(n) { hero.classList.toggle("escura", n === ESCURO); document.body.classList.toggle("hero-escuro", n === ESCURO); }

function trocar(n, origem, dir) {
  n = (n + N) % N;
  if (n === atual || ocupado) return;
  const velho = atual; atual = n; marcaAba(n); escurece(n);
  dir = dir || (n > velho ? 1 : -1);
  if (calmo) {
    [fundos, palavrasH, grupos, falas].forEach(l => { l[velho].classList.remove("on"); l[n].classList.add("on"); });
    return;
  }
  ocupado = true;
  const r = hero.getBoundingClientRect();
  // origem da cortina: o botão clicado ou a borda de onde o slide vem
  let ox, oy;
  if (origem) { const b = origem.getBoundingClientRect(); ox = b.left + b.width / 2 - r.left; oy = b.top + b.height / 2 - r.top; }
  else { ox = dir > 0 ? r.width : 0; oy = r.height * .55; }
  // raio medido até o canto mais distante: a cor nova cobre exatamente a tela
  const raio = Math.ceil(Math.max(Math.hypot(ox, oy), Math.hypot(r.width - ox, oy), Math.hypot(ox, r.height - oy), Math.hypot(r.width - ox, r.height - oy)));
  const f = fundos[n]; f.classList.add("entra");
  f.animate([{ clipPath: `circle(0px at ${ox}px ${oy}px)` }, { clipPath: `circle(${raio}px at ${ox}px ${oy}px)` }], { duration: 1150, easing: CURVA })
    .finished.then(() => { fundos[velho].classList.remove("on"); f.classList.add("on"); f.classList.remove("entra"); ocupado = false; });

  // palavra gigante: sai para um lado, a nova entra do outro (fator de profundidade 1)
  const pv = palavrasH[velho], pn = palavrasH[n], d = dir * 34;
  pv.animate([{ transform: "translate(-50%,-50%)", opacity: 1 }, { transform: `translate(calc(-50% - ${d}vw),-50%)`, opacity: 0 }], { duration: 900, easing: CURVA })
    .finished.then(() => pv.classList.remove("on"));
  pn.classList.add("on");
  pn.animate([{ transform: `translate(calc(-50% + ${d}vw),-50%)`, opacity: 0 }, { transform: "translate(-50%,-50%)", opacity: 1 }], { duration: 1150, delay: 120, easing: SAIDA, fill: "backwards" });

  // objetos: cada um com o seu fator de profundidade (os mais perto andam mais)
  $$(".obj", grupos[velho]).forEach((o, k) => {
    const p = +getComputedStyle(o).getPropertyValue("--p") || 1;
    o.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${-dir * 12 * p}vw,${-38 * p}vh) rotate(${-dir * 30 * p}deg)`, opacity: 0 }], { duration: 750 + p * 120, delay: k * 50, easing: "cubic-bezier(.7,0,.84,0)" })
      .finished.then(() => { if (k === 2) grupos[velho].classList.remove("on"); });
  });
  grupos[n].classList.add("on");
  $$(".obj", grupos[n]).forEach((o, k) => {
    const p = +getComputedStyle(o).getPropertyValue("--p") || 1;
    o.animate([{ transform: `translate(${dir * 14 * p}vw,${46 * p}vh) rotate(${dir * 40 * p}deg) scale(.7)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 1100 + p * 160, delay: 380 + k * 90, easing: SAIDA, fill: "backwards" });
  });

  // figura: um leve respiro, para a troca não parecer só de fundo
  figura.animate([{ transform: "translateY(0) scale(1)" }, { transform: "translateY(1.5%) scale(.985)" }, { transform: "translateY(0) scale(1)" }], { duration: 1200, easing: CURVA });

  // texto da situação
  const fv = falas[velho], fn = falas[n];
  fv.animate([{ opacity: 1, filter: "blur(0)" }, { opacity: 0, filter: "blur(8px)", transform: "translateY(-10px)" }], { duration: 380, easing: "ease-in" })
    .finished.then(() => fv.classList.remove("on"));
  fn.classList.add("on");
  fn.animate([{ opacity: 0, filter: "blur(8px)", transform: "translateY(14px)" }, { opacity: 1, filter: "blur(0)", transform: "none" }], { duration: 800, delay: 320, easing: SAIDA, fill: "backwards" });
}

// abas, setas, teclado e deslizar o dedo
abasH.forEach((b, i) => b.addEventListener("click", () => { pausa(); trocar(i, b); }));
$$(".seta", hero).forEach(s => s.addEventListener("click", () => { pausa(); trocar(atual + +s.dataset.dir, s, +s.dataset.dir); }));
$(".abas-hero", hero).addEventListener("keydown", e => {
  const m = { ArrowRight: atual + 1, ArrowLeft: atual - 1, Home: 0, End: N - 1 }[e.key];
  if (m === undefined) return;
  e.preventDefault(); pausa(); const alvo = (m + N) % N; trocar(alvo, abasH[alvo]); abasH[alvo].focus();
});
let x0 = null, y0 = 0;
hero.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") { x0 = e.clientX; y0 = e.clientY; } }, { passive: true });
hero.addEventListener("pointerup", e => {
  if (x0 === null) return;
  const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) { pausa(); trocar(atual + (dx < 0 ? 1 : -1), null, dx < 0 ? 1 : -1); }
}, { passive: true });

// passagem automática, com a barra da aba enchendo
const TEMPO = 7000;
let decorrido = 0, ultimo = performance.now(), pausadoAte = 0, visivelHero = true, mouseNoControle = false;
function pausa() { pausadoAte = performance.now() + 14000; decorrido = 0; }
if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { visivelHero = e.isIntersecting; }, { threshold: .35 }).observe(hero);
$(".controle", hero).addEventListener("pointerenter", () => mouseNoControle = true);
$(".controle", hero).addEventListener("pointerleave", () => { mouseNoControle = false; });
$(".controle", hero).addEventListener("focusin", () => pausa());
function relogio(t) {
  const dt = Math.min(100, t - ultimo); ultimo = t;
  if (!calmo) {
    const parado = !visivelHero || document.hidden || mouseNoControle || t < pausadoAte || ocupado;
    if (!parado) decorrido += dt;
    const prog = clamp(decorrido / TEMPO);
    abasH[atual].style.setProperty("--prog", prog.toFixed(3));
    if (prog >= 1) { decorrido = 0; trocar(atual + 1, null, 1); }
  }
  requestAnimationFrame(relogio);
}
marcaAba(0);
addEventListener("load", () => marcaAba(atual));
if (document.fonts) document.fonts.ready.then(() => marcaAba(atual));
requestAnimationFrame(relogio);

/* ================= 2 · QUEM É: carta que se preenche e é assinada ================= */
const trocaEl = $(".troca");
if (trocaEl && !calmo) {
  const PAL = ["empatia", "técnica", "comprometimento"], CH = "abcdefghijlmnoprstuvçãéí";
  let k = 0;
  setInterval(() => {
    if (document.hidden) return;
    k = (k + 1) % PAL.length; const alvo = PAL[k]; let q = 0; const tot = 16;
    const passo = () => {
      q++;
      let s = ""; for (let i = 0; i < alvo.length; i++) s += i < alvo.length * q / tot ? alvo[i] : `<span class="x">${CH[Math.random() * CH.length | 0]}</span>`;
      trocaEl.innerHTML = q >= tot ? alvo : s;
      if (q < tot) setTimeout(passo, 38);
    };
    passo();
  }, 2800);
}
// data de hoje no timbre: a carta é escrita para quem está lendo
const hoje = $("#hoje");
if (hoje) { const d = new Date(); hoje.textContent = d.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" }); hoje.dateTime = d.toISOString().slice(0, 10); }
// texto que se preenche com a rolagem
const fraseC = $("[data-preenche]");
if (fraseC && !calmo) {
  fraseC.innerHTML = fraseC.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(" ");
  fraseC.classList.add("preenche");
  const ws = $$(".w", fraseC); let pedidoF = false;
  const enche = () => {
    pedidoF = false;
    const r = fraseC.getBoundingClientRect();
    const p = clamp((innerHeight * .85 - r.top) / (innerHeight * .4));
    const k = Math.round(p * ws.length);
    ws.forEach((w, i) => w.classList.toggle("f", i < k));
  };
  addEventListener("scroll", () => { if (!pedidoF) { pedidoF = true; requestAnimationFrame(enche); } }, { passive: true });
  enche();
}
// anexos: os objetos pousam sobre a carta, um a um
const anexosImg = $$(".anexos img");
if (anexosImg.length && !calmo && "IntersectionObserver" in window) {
  const ioX = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; ioX.disconnect();
    anexosImg.forEach((im, k) => im.animate([{ transform: "translate(40px,-70px) rotate(35deg) scale(1.15)", opacity: 0 }, { transform: "translate(0,4px) rotate(-3deg)", opacity: 1, offset: .75 }, { transform: "none", opacity: 1 }],
      { duration: 1100, delay: k * 160, easing: SAIDA, fill: "backwards" }));
  }, { threshold: .4 });
  ioX.observe($(".anexos"));
}
// assinatura: a caneta desliza e escreve; depois o lacre carimba ao lado
const assina = $(".carta-assina");
if (assina && !calmo && "IntersectionObserver" in window) {
  assina.classList.add("espera");
  const assinar = () => {
    if (!assina.classList.contains("espera")) return;
    assina.classList.remove("espera");
    const sig = $(".assinatura", assina), pen = $(".assina-caneta", assina), selo = $(".assina-selo", assina);
    const w = sig.offsetWidth, D = 2300;
    sig.animate([{ clipPath: "inset(-30% 100% -30% 0)" }, { clipPath: "inset(-30% 0% -30% 0)" }], { duration: D, delay: 250, easing: "cubic-bezier(.45,.05,.55,.95)", fill: "backwards" });
    pen.animate([
      { transform: "translate(-30px,-40px) rotate(-10deg)", opacity: 0 },
      { transform: "translate(0,0) rotate(0deg)", opacity: 1, offset: .1 },
      { transform: `translate(${w * .3}px,-5px) rotate(3deg)`, offset: .35 },
      { transform: `translate(${w * .62}px,3px) rotate(-2deg)`, offset: .62 },
      { transform: `translate(${w * .97}px,-2px) rotate(2deg)`, opacity: 1, offset: .9 },
      { transform: `translate(${w + 50}px,-70px) rotate(-16deg)`, opacity: 0 }], { duration: D + 500, easing: "cubic-bezier(.45,.05,.55,.95)", fill: "both" });
    selo.animate([{ transform: "scale(1.9) rotate(-35deg)", opacity: 0 }, { transform: "scale(.9) rotate(-6deg)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }],
      { duration: 750, delay: D + 300, easing: SAIDA, fill: "backwards" });
  };
  const ioA = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ioA.disconnect(); assinar(); } }, { threshold: .7 });
  ioA.observe(assina);
  setTimeout(() => { if (assina.getBoundingClientRect().top > innerHeight) return; assinar(); }, 20000);
}

/* ================= 3 · DÚVIDAS: painéis que expandem ================= */
const TEMAS = [["heranca", "Herança"], ["familia", "Família"], ["imovel", "Imóveis"]];
const DUV = [
  ["familia", "Morar junto é o mesmo que casar, na hora da herança?", "Desde 2017, o STF entende que companheiro e cônjuge têm os mesmos direitos na herança. A diferença é que a união estável precisa ser comprovada, e ter uma escritura facilita muito."],
  ["familia", "Divórcio pode ser feito em cartório?", "Pode, quando o casal está de acordo e cumpre os requisitos da lei, sempre com advogado. Havendo filhos menores, o cartório pode fazer se a guarda, a pensão e as visitas já estiverem resolvidas na Justiça."],
  ["imovel", "O irmão que mora no imóvel dos pais deve pagar aluguel aos outros?", "Pode ter que pagar. Se ele usa o imóvel sozinho e os outros herdeiros pedem, a Justiça pode fixar um valor proporcional às partes de cada um (o arbitramento de aluguel)."],
  ["heranca", "Filho que cuidou dos pais tem mais direito à herança?", "Pela lei, a parte dos filhos é igual. Mas os pais podem beneficiar quem cuidou deles com a parte disponível, que é de até metade do patrimônio, por testamento ou doação."],
  ["familia", "No divórcio, com quem fica o imóvel?", "Depende do regime de bens. Na comunhão parcial, o mais comum, o que foi comprado durante o casamento é dividido; o que cada um já tinha antes, ou recebeu de herança, continua de quem é dono."],
  ["heranca", "Testamento evita inventário?", "Não. Mesmo com testamento, o inventário continua necessário. O testamento organiza a vontade de quem faleceu e ajuda a evitar discussões na partilha."],
  ["heranca", "Posso usar o dinheiro da conta de quem faleceu?", "O ideal é não mexer sem orientação: o saldo faz parte da herança e o uso pode gerar problema com os outros herdeiros. Para despesas urgentes, existem caminhos legais, como o alvará."],
  ["heranca", "Sem filhos, cônjuge ou companheiro: para quem ficam os bens?", "Primeiro para os pais (ou avós). Se não houver, para os irmãos, depois sobrinhos, tios e primos, até o quarto grau. O testamento pode mudar esse destino."],
  ["imovel", "Moro há anos no imóvel sem escritura. A posse pode virar propriedade?", "Pode, pela usucapião, quando o tempo e os requisitos da lei estão cumpridos. Em muitos casos, ela pode ser feita direto em cartório."]
];
const paineis = $("#paineis");
paineis.innerHTML = TEMAS.map(([id, nome], k) => {
  const qs = DUV.filter(d => d[0] === id);
  return `<section class="painel${k ? "" : " on"}" data-tema="${id}">
    <button class="painel-aba" type="button" id="aba-${id}" aria-expanded="${!k}" aria-controls="pn-${id}" data-etiqueta="Abrir ${nome.toLowerCase()}">
      <span class="painel-n">0${k + 1}</span><span class="painel-t">${nome}</span><span class="painel-q">${qs.length} perguntas</span></button>
    <div class="painel-corpo" id="pn-${id}" role="region" aria-labelledby="aba-${id}">
      ${qs.map(([, q, r]) => `<details class="pergunta"><summary>${q}<i aria-hidden="true"></i></summary><p>${r}</p>
        <a href="${wpp(`Olá, Dra. Simone! Vi no site a pergunta "${q}" e queria conversar sobre o meu caso.`)}" target="_blank" rel="noopener">Perguntar sobre o meu caso</a></details>`).join("")}
      <form class="painel-sua" data-nome="${nome.toLowerCase()}" novalidate>
        <label for="sua-${id}">E a sua pergunta?</label>
        <div class="sua-linha"><input id="sua-${id}" name="q" type="text" placeholder="Escreva do seu jeito" autocomplete="off" aria-describedby="erro-${id}">
          <button class="botao" type="submit" data-etiqueta="Abrir WhatsApp">Enviar no WhatsApp ${SETA}</button></div>
        <p class="sua-erro" id="erro-${id}" aria-live="polite"></p>
      </form>
    </div></section>`;
}).join("");
const pns = $$(".painel", paineis);
// a pergunta do visitante vai pronta para o WhatsApp
$$(".painel-sua", paineis).forEach(f => {
  const campo = $("input", f), erro = $(".sua-erro", f);
  campo.addEventListener("input", () => { erro.textContent = ""; });
  f.addEventListener("submit", e => {
    e.preventDefault();
    const q = campo.value.trim();
    if (q.length < 5) { erro.textContent = "Escreva a sua pergunta antes de enviar."; campo.focus(); return; }
    open(wpp(`Olá, Dra. Simone! Vim pelo site e tenho uma pergunta sobre ${f.dataset.nome}: ${q}`), "_blank", "noopener");
  });
});
pns.forEach(p => $(".painel-aba", p).addEventListener("click", () => {
  if (p.classList.contains("on")) return;
  pns.forEach(o => { const on = o === p; o.classList.toggle("on", on); $(".painel-aba", o).setAttribute("aria-expanded", on); });
  if (calmo) return;
  $$(".pergunta,.painel-sua", p).forEach((el, k) => el.animate([{ opacity: 0, transform: "translateX(28px)", filter: "blur(6px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 700, delay: 260 + k * 70, easing: SAIDA, fill: "backwards" }));
}));

/* ================= 5 · ÁREAS: estante de livros em 3D ================= */
const AREAS = [
  ["Inventário e herança", "inventário", "#7A2431", "#F1E7D3", 350, 74, ["Alguém da família faleceu e deixou bens.", "Há imóvel, carro ou conta bancária no nome de quem faleceu.", "Um inventário antigo ficou parado ou nunca foi aberto."], "#D9B970"],
  ["Testamento e planejamento", "testamento", "#1C2230", "#F1E7D3", 330, 70, ["Quer deixar a sua vontade registrada com segurança.", "Tem filhos de relações diferentes e quer evitar conflitos.", "Pensa em doar em vida, com reserva de usufruto."], "#D9B970"],
  ["Divórcio", "divórcio", "#CDB98F", "#1C2230", 292, 62, ["O casal decidiu se separar, com ou sem acordo.", "Há bens para dividir, guarda ou pensão dos filhos.", "Quer saber se pode ser feito em cartório."], "#6E5020"],
  ["União estável", "união estável", "#6B5A45", "#F1E7D3", 322, 66, ["Quer formalizar a união e escolher o regime de bens.", "Precisa reconhecer a união depois do falecimento do companheiro.", "A união terminou e há bens a dividir."], "#D9B970"],
  ["Imóveis e usucapião", "imóveis", "#5E1A25", "#F1E7D3", 362, 78, ["Vai comprar e quer conferir a matrícula antes.", "O imóvel herdado ainda não está no nome da família.", "Mora há anos no imóvel sem escritura."], "#D9B970"],
  ["Saúde", "saúde", "#E8DCC4", "#1C2230", 300, 60, ["O plano de saúde negou exame, cirurgia ou tratamento.", "Precisa de medicamento de alto custo pelo SUS.", "Houve reajuste abusivo ou cancelamento do plano."], "#7A5A22"],
  ["Consumidor", "consumidor", "#9C7B3E", "#1C2230", 318, 64, ["Cobrança indevida ou nome negativado sem motivo.", "Produto ou serviço com defeito e sem solução.", "Contrato com cláusulas que parecem abusivas."], "#2E2410"],
  ["Direito dos passageiros", "passageiros", "#3B4150", "#F1E7D3", 306, 68, ["Voo cancelado, atrasado ou com overbooking.", "Bagagem extraviada ou danificada.", "Problema com passagem ou reembolso."], "#D9B970"]
];
const lomb = $("#lombadas"), vitrine = $("#vitrine");
const faces = '<span class="face f-lado"></span><span class="face f-topo"></span>';
lomb.innerHTML = AREAS.map(([t, , c, ct, h, w, , dour], i) => `
  <button class="livro" role="listitem" type="button" aria-pressed="false" style="--c:${c};--ct:${ct};--dourado:${dour};--h:${h}px;--w:${w}px;--d:110px" data-i="${i}" data-etiqueta="Tirar da estante" aria-label="${t}">
    <span class="livro-3d">${faces}<span class="face f-lomb"><span class="n">${String(i + 1).padStart(2, "0")}</span><span class="t">${t}</span><span class="f-faixa"></span><span class="rot"></span></span></span></button>`).join("") + `
  <a class="livro sua" role="listitem" href="#contato" style="--h:330px;--w:64px;--d:110px" data-etiqueta="O seu livro" aria-label="A sua família: fale com a Dra. Simone">
    <span class="livro-3d"><span class="face f-lomb"><span class="n">09</span><span class="t">A sua família</span><span class="rot"></span></span></span></a>`;
const livros = $$("button.livro", lomb);
function puxar(i, animar) {
  const [t, curto, c, ct, , , itens, dour] = AREAS[i];
  livros.forEach((l, k) => { l.classList.toggle("puxado", k === i); l.setAttribute("aria-pressed", k === i); });
  vitrine.innerHTML = `
    <div class="capa" style="--c:${c};--ct:${ct};--dourado:${dour}"><span class="n">Volume ${String(i + 1).padStart(2, "0")}</span><h3>${t}</h3><span class="etq">Simone Alvarenga</span></div>
    <div class="folha"><p class="quando">Quando procurar</p><ul>${itens.map(x => `<li>${x}</li>`).join("")}</ul>
      <a class="botao" href="${wpp(`Olá, Dra. Simone! Vim pelo site e preciso de orientação sobre ${curto}.`)}" target="_blank" rel="noopener" data-etiqueta="Abrir WhatsApp">Falar sobre ${curto} ${SETA}</a></div>`;
  if (!animar || calmo) return;
  const capa = $(".capa", vitrine), folha = $(".folha", vitrine);
  const de = livros[i].getBoundingClientRect(), para = capa.getBoundingClientRect();
  // o livro sai da estante, gira no ar e pousa na mesa
  capa.animate([
    { transform: `translate(${de.left - para.left}px,${de.bottom - para.bottom}px) scale(${de.width / para.width},${de.height / para.height}) rotateY(-70deg)`, opacity: .4 },
    { transform: `translate(${(de.left - para.left) * .35}px,-80px) rotateY(-25deg) rotateZ(-5deg) scale(.92)`, opacity: 1, offset: .55 },
    { transform: "none", opacity: 1 }], { duration: 1100, easing: SAIDA });
  const fim = getComputedStyle(folha).transform;
  folha.animate([{ transform: largo() ? "translateX(0) rotate(-2deg)" : "translateY(-60px)", opacity: largo() ? 1 : 0 }, { transform: fim === "none" ? "none" : fim, opacity: 1 }], { duration: 950, delay: 600, easing: SAIDA, fill: "backwards" });
}
livros.forEach((l, i) => l.addEventListener("click", () => puxar(i, true)));
puxar(0, false);
// os livros chegam à estante um a um, e se erguem de leve perto do cursor (ou do dedo)
const todosLivros = $$(".livro", lomb);
if (!calmo && "IntersectionObserver" in window) {
  const ioL = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; ioL.disconnect();
    todosLivros.forEach((l, k) => l.animate([{ transform: "translateY(-120px) rotate(-8deg)", opacity: 0 }, { transform: "translateY(4px) rotate(1deg)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }], { duration: 900, delay: k * 85, easing: SAIDA, fill: "backwards" }));
  }, { threshold: .3 });
  ioL.observe(lomb);
  const onda = x => todosLivros.forEach(l => { const r = l.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - x);
    l.style.setProperty("--sobe", (-Math.max(0, 1 - d / 160) * 12).toFixed(1) + "px"); });
  lomb.addEventListener("pointermove", e => onda(e.clientX), { passive: true });
  lomb.addEventListener("pointerdown", e => onda(e.clientX), { passive: true });
  lomb.addEventListener("pointerleave", () => todosLivros.forEach(l => l.style.setProperty("--sobe", "0px")));
}

/* ================= rodapé: o nome ocupa a largura exata, sem cortar ================= */
const nomeR = $(".rodape-nome");
if (nomeR) {
  const ajusta = () => { const pai = nomeR.parentElement, cs = getComputedStyle(pai), alvo = pai.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); nomeR.style.fontSize = "100px"; const w = nomeR.getBoundingClientRect().width; if (w && alvo > 0) nomeR.style.fontSize = (100 * alvo / w * .985).toFixed(2) + "px"; };
  ajusta(); addEventListener("resize", ajusta); if (document.fonts) document.fonts.ready.then(ajusta);
}

/* ================= faixa em curva ================= */
const fTxt = $("#faixa-txt");
if (fTxt) {
  const seq = "Inventário · Testamento · Divórcio · União estável · Imóveis · Usucapião · Saúde · Consumidor · ";
  fTxt.textContent = seq.repeat(4);
  let periodo = 0, fase = 0, ultimoY = scrollY, vel = 0, ativo = false;
  const mede = () => { periodo = fTxt.getComputedTextLength() / 4; };
  if (document.fonts) document.fonts.ready.then(mede); mede();
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { ativo = e.isIntersecting; }, { rootMargin: "100px" }).observe($(".faixa"));
  (function corre() {
    if (ativo && periodo && !calmo) {
      vel += ((scrollY - ultimoY) * .6 - vel) * .1; ultimoY = scrollY;
      fase = (fase + .55 + Math.abs(vel)) % periodo;
      fTxt.setAttribute("startOffset", -fase);
    } else ultimoY = scrollY;
    requestAnimationFrame(corre);
  })();
}

/* ================= 6 · formulário que monta a mensagem ================= */
const form = $("#form-wpp"), previa = $("#previa"), nome = $("#f-nome"), fraseF = $("#f-frase");
function mensagem() {
  const sit = $("input[name=sit]:checked", form).value, n = nome.value.trim(), f = fraseF.value.trim();
  let m = `Olá, Dra. Simone!${n ? ` Aqui é ${n}.` : ""} Vim pelo site e gostaria de conversar sobre ${sit}.`;
  if (f) m += ` ${f.charAt(0).toUpperCase() + f.slice(1)}${/[.!?]$/.test(f) ? "" : "."}`;
  return m;
}
const atualiza = () => previa.textContent = mensagem();
form.addEventListener("input", e => { if (e.target.type !== "radio") atualiza(); });
form.addEventListener("change", e => {
  if (e.target.type !== "radio") return;
  if (document.startViewTransition && !calmo) document.startViewTransition(atualiza); else atualiza();
});
atualiza();
form.addEventListener("submit", e => { e.preventDefault(); window.open(wpp(mensagem()), "_blank", "noopener"); });

/* ================= topo e menu ================= */
const topo = $("#topo"), links = $$(".menu a"), secoes = links.map(a => $(a.getAttribute("href")));
let pedido = false;
function quadro() {
  pedido = false;
  topo.classList.toggle("rolou", scrollY > 30);
  let at = -1; secoes.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .45) at = i; });
  links.forEach((a, i) => a.classList.toggle("ativo", i === at));
}
addEventListener("scroll", () => { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }, { passive: true });
addEventListener("resize", () => marcaAba(atual));
quadro();

/* ================= onda no toque (chips, filtros, botões) ================= */
if (!calmo) addEventListener("pointerdown", e => {
  const alvo = e.target.closest(".chips label,.filtro,.botao,.seta,.aba-h");
  if (!alvo) return;
  const r = alvo.getBoundingClientRect(), d = Math.hypot(r.width, r.height) * 2, o = document.createElement("span");
  o.className = "onda"; o.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;width:${d}px;height:${d}px`;
  getComputedStyle(alvo).position === "static" && (alvo.style.position = "relative"); alvo.style.overflow = "hidden";
  alvo.appendChild(o); setTimeout(() => o.remove(), 650);
}, { passive: true });

/* ================= mouse: etiqueta, ímã e profundidade dos objetos ================= */
if (fino && !calmo) {
  const etq = $("#cursor-etiqueta"), objs = $$(".obj", hero);
  let ax = 0, ay = 0, sx = 0, sy = 0;
  addEventListener("pointermove", e => {
    ax = e.clientX / innerWidth - .5; ay = e.clientY / innerHeight - .5;
    etq.style.setProperty("--cx", e.clientX + 16 + "px"); etq.style.setProperty("--cy", e.clientY + 18 + "px");
    const alvo = e.target.closest("[data-etiqueta]");
    etq.classList.toggle("on", !!alvo); if (alvo) etq.textContent = alvo.dataset.etiqueta;
  }, { passive: true });
  (function laco() {
    sx += (ax - sx) * .06; sy += (ay - sy) * .06;
    if (scrollY < innerHeight && (Math.abs(ax - sx) > .0005 || Math.abs(ay - sy) > .0005)) $$(".grupo.on .obj", hero).forEach(o => {
      const p = o._p || (o._p = +getComputedStyle(o).getPropertyValue("--p") || 1);
      o.style.translate = `${(-sx * 26 * p).toFixed(1)}px ${(-sy * 18 * p).toFixed(1)}px`; });
    requestAnimationFrame(laco);
  })();
  $$(".botao,.seta").forEach(b => {
    b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect();
      b.style.transition = "transform .15s linear"; b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .16}px,${(e.clientY - r.top - r.height / 2) * .28}px)`; });
    b.addEventListener("pointerleave", () => { b.style.transition = "transform .5s cubic-bezier(.16,1,.3,1)"; b.style.transform = ""; });
  });
}
/* toque no celular: anel discreto onde o dedo encosta */
if (!fino && !calmo) {
  addEventListener("pointerdown", e => {
    if (!e.target.closest("a,button,label")) return;
    const t = document.createElement("span"); t.className = "toque";
    t.style.left = e.clientX + "px"; t.style.top = e.clientY + "px";
    document.body.appendChild(t); setTimeout(() => t.remove(), 650);
  }, { passive: true });
}
})();
