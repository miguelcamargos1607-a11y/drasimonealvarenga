/* Simone Alvarenga · v8 · a folha que percorre o inventário (referência: Stride / Butterly)
   Uma folha de papel em 3D gira 180° a cada etapa e troca de lado, enquanto o texto aparece do lado oposto.
   Sem WebGL ou com movimento reduzido, a seção continua como lista simples (classe .sem3d). */
import * as THREE from "three";

const sec = document.querySelector(".inventario");
const canvas = document.getElementById("inv-3d");
const lis = [...document.querySelectorAll("#etapas li")];
const pontos = [...document.querySelectorAll(".inv-pontos i")];
const sombra = document.querySelector(".sombra-doc");
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const ETAPAS = 5;

lis.forEach((li, i) => li.classList.add(i % 2 ? "dir" : "esq"));

async function inicia() {
  if (calmo) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { return; }
  try { await Promise.race([Promise.all([
    document.fonts.load('500 60px "Author"'), document.fonts.load('600 60px "Author"'),
    document.fonts.load('500 30px "Synonym"'), document.fonts.load('400 30px "Synonym"')]), new Promise(r => setTimeout(r, 2500))]); } catch {}

  sec.classList.remove("sem3d");
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 10, 6000);
  cena.add(new THREE.HemisphereLight(0xffffff, 0xf1ede6, 2.3));
  const sol = new THREE.DirectionalLight(0xffffff, 1.25); sol.position.set(-400, 600, 900); cena.add(sol);

  /* ---------- as faces da folha, desenhadas num canvas ---------- */
  const CW = 1024, CH = 1422;
  const faceCanvas = () => { const c = document.createElement("canvas"); c.width = CW; c.height = CH; return c; };
  const cFrente = faceCanvas(), cVerso = faceCanvas();
  const texFrente = new THREE.CanvasTexture(cFrente), texVerso = new THREE.CanvasTexture(cVerso);
  [texFrente, texVerso].forEach(t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); });
  texVerso.wrapS = THREE.RepeatWrapping; texVerso.repeat.x = -1; texVerso.offset.x = 1; // o verso lido do jeito certo

  // fibras do papel, sempre iguais
  const fibras = faceCanvas(), fx = fibras.getContext("2d");
  fx.fillStyle = "#FCFAF4"; fx.fillRect(0, 0, CW, CH);
  let semente = 7; const aleat = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) { fx.fillStyle = `rgba(120,100,70,${aleat() * .07})`; fx.fillRect(aleat() * CW, aleat() * CH, 1 + aleat() * 3, 1); }
  const g = fx.createLinearGradient(0, 0, CW, CH); g.addColorStop(0, "rgba(255,255,255,.5)"); g.addColorStop(1, "rgba(200,185,155,.18)");
  fx.fillStyle = g; fx.fillRect(0, 0, CW, CH);

  const TINTA = "#1C2230", GRAFITE = "#5A606C", LACRE = "#7A2431", LINHO = "#E2DACB";
  const serif = (s, it) => `${it ? 400 : 500} ${s}px "Author", system-ui, sans-serif`;
  const sans = (s, w = 400) => `${w} ${s}px "Synonym", system-ui, sans-serif`;
  function linhas(c, y0, n, x0 = 96, x1 = CW - 96, passo = 46) { c.strokeStyle = "rgba(28,34,48,.13)"; c.lineWidth = 2; for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(x0, y0 + i * passo); c.lineTo(x1 - (i % 3 === 2 ? 160 : 0), y0 + i * passo); c.stroke(); } }
  function selo(c, x, y, r, s) {
    if (s <= 0) return;
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-.18);
    c.fillStyle = LACRE; c.beginPath();
    for (let a = 0; a <= Math.PI * 2 + .01; a += Math.PI / 14) { const rr = r * (1 + (Math.sin(a * 5) * .04) + (Math.cos(a * 9) * .03)); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.fill();
    c.strokeStyle = "rgba(255,210,210,.35)"; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, r * .76, 0, Math.PI * 2); c.stroke();
    c.fillStyle = "#4E141E"; c.font = serif(r * 1.15, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("S", 0, r * .06);
    c.restore();
  }
  function carimbo(c, x, y, s) {
    if (s <= 0) return;
    c.save(); c.translate(x, y); c.rotate(-.2); c.scale(s, s); c.globalAlpha = Math.min(1, s);
    c.strokeStyle = LACRE; c.lineWidth = 5; c.strokeRect(-150, -42, 300, 84); c.lineWidth = 2; c.strokeRect(-140, -32, 280, 64);
    c.fillStyle = LACRE; c.font = sans(34, 500); c.textAlign = "center"; c.textBaseline = "middle";
    c.letterSpacing = "8px"; c.fillText("REGISTRADO", 4, 2); c.restore();
  }
  function desenha(cv, k, sel = 0) {
    const c = cv.getContext("2d");
    c.drawImage(fibras, 0, 0);
    c.textAlign = "left"; c.textBaseline = "alphabetic"; c.letterSpacing = "0px";
    c.strokeStyle = "rgba(28,34,48,.28)"; c.lineWidth = 2; c.strokeRect(56, 56, CW - 112, CH - 112);
    c.fillStyle = LACRE; c.font = sans(22, 500); c.letterSpacing = "6px"; c.fillText("SIMONE ALVARENGA · ADVOCACIA", 96, 128);
    c.letterSpacing = "0px"; c.fillStyle = GRAFITE; c.font = serif(28, true); c.textAlign = "right"; c.fillText("inventário e partilha", CW - 96, 128); c.textAlign = "left";
    c.fillStyle = "rgba(28,34,48,.3)"; c.fillRect(96, 156, CW - 192, 2);
    c.fillStyle = LACRE; c.font = sans(30, 600); c.letterSpacing = "6px"; c.fillText("ETAPA " + String(k + 1).padStart(2, "0") + " DE 05", 96, 400); c.letterSpacing = "0px";
    const T = ["Juntar os documentos", "Cartório ou juiz", "O imposto (ITCD)", "A partilha", "Escritura e registro"][k];
    c.fillStyle = TINTA; c.font = serif(70); c.fillText(T, 96, 500);
    let y = 600;
    if (k === 0) {
      ["Certidão de óbito", "RG e CPF dos herdeiros", "Certidão de casamento", "Matrículas dos imóveis", "Extratos, veículos e bens"].forEach((t, i) => {
        c.strokeStyle = TINTA; c.lineWidth = 3; c.strokeRect(96, y - 34, 40, 40);
        if (i < 3) { c.strokeStyle = LACRE; c.lineWidth = 6; c.beginPath(); c.moveTo(102, y - 16); c.lineTo(116, y); c.lineTo(144, y - 44); c.stroke(); }
        c.fillStyle = TINTA; c.font = sans(38); c.fillText(t, 166, y);
        c.fillStyle = "rgba(28,34,48,.12)"; c.fillRect(166, y + 22, CW - 262, 2); y += 108;
      });
    } else if (k === 1) {
      const caixa = (x, t1, t2, destaque) => {
        c.fillStyle = destaque ? "rgba(122,36,49,.07)" : "rgba(28,34,48,.04)"; c.fillRect(x, y, 380, 300);
        c.strokeStyle = destaque ? LACRE : "rgba(28,34,48,.35)"; c.lineWidth = 3; c.strokeRect(x, y, 380, 300);
        c.fillStyle = GRAFITE; c.font = sans(30); c.fillText(t1, x + 30, y + 64);
        c.fillStyle = destaque ? LACRE : TINTA; c.font = serif(54); c.fillText(t2, x + 30, y + 160);
        c.fillStyle = GRAFITE; c.font = serif(30, true); c.fillText(destaque ? "por escritura" : "por processo", x + 30, y + 220);
      };
      caixa(96, "com acordo", "Cartório", true); caixa(CW - 96 - 380, "sem acordo", "Justiça", false);
      y += 390; c.fillStyle = TINTA; c.font = sans(34); c.fillText("Prazo para abrir o inventário:", 96, y);
      c.fillStyle = LACRE; c.font = serif(46, true); c.fillText("até 2 meses", 96, y + 64);
      linhas(c, y + 140, 3);
    } else if (k === 2) {
      c.strokeStyle = TINTA; c.lineWidth = 3; c.strokeRect(96, y - 40, CW - 192, 560);
      c.fillStyle = TINTA; c.font = sans(32, 500); c.fillText("Guia de ITCD · Minas Gerais", 126, y + 14);
      c.fillStyle = "rgba(28,34,48,.3)"; c.fillRect(126, y + 40, CW - 252, 2);
      [["Declarante", 1], ["Herdeiros", 1], ["Bens declarados", 2]].forEach(([r, h], i) => {
        const yy = y + 100 + i * 120; c.fillStyle = GRAFITE; c.font = sans(26); c.fillText(r, 126, yy);
        c.strokeStyle = "rgba(28,34,48,.25)"; c.lineWidth = 2; c.strokeRect(126, yy + 16, CW - 252, 60 * h - 10);
      });
      for (let i = 0, x = 126; x < CW - 140; i++) { const w = [3, 6, 2, 9, 4][i % 5]; c.fillStyle = TINTA; c.fillRect(x, y + 450, w, 50); x += w + [5, 3, 7, 4][i % 4]; }
      y += 610; c.fillStyle = GRAFITE; c.font = serif(34, true); c.fillText("declarar cedo evita multa", 96, y);
    } else if (k === 3) {
      const cx = CW / 2, cy = y + 260, R = 230, partes = [["#ECE6DA", .4], ["#D9C49A", .3], ["#BFCDBB", .3]];
      let a = -Math.PI / 2;
      partes.forEach(([cor, f], i) => {
        c.fillStyle = cor; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R, a, a + f * Math.PI * 2); c.closePath(); c.fill();
        c.strokeStyle = "#FCFAF4"; c.lineWidth = 10; c.stroke();
        const m = a + f * Math.PI; c.fillStyle = TINTA; c.font = serif(36, true); c.textAlign = "center";
        c.fillText(`parte ${i + 1}`, cx + Math.cos(m) * R * .6, cy + Math.sin(m) * R * .6 + 12); c.textAlign = "left";
        a += f * Math.PI * 2;
      });
      c.strokeStyle = TINTA; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke();
      y = cy + R + 100; c.fillStyle = GRAFITE; c.font = serif(36, true); c.textAlign = "center"; c.fillText("cada parte explicada em linguagem simples", CW / 2, y); c.textAlign = "left";
    } else {
      c.fillStyle = GRAFITE; c.font = serif(38, true); c.fillText("Escritura pública de inventário e partilha", 96, y - 10);
      linhas(c, y + 60, 6);
      c.strokeStyle = TINTA; c.lineWidth = 3; c.beginPath();
      const ass = [[0, 40], [30, -10], [50, 30], [70, -20], [100, 24], [130, -6], [160, 30], [200, 0], [260, 14], [330, 4]];
      ass.forEach(([dx, dy], i) => i ? c.lineTo(110 + dx, y + 400 + dy) : c.moveTo(110 + dx, y + 400 + dy)); c.stroke();
      c.fillStyle = "rgba(28,34,48,.4)"; c.fillRect(96, y + 450, 420, 2);
      c.fillStyle = TINTA; c.font = sans(36); c.fillText("herdeiro(a):", 96, y + 540);
      c.fillStyle = LACRE; c.font = serif(64, true); c.fillText("você", 318, y + 544);
      selo(c, CW - 230, y + 420, 110, sel);
      carimbo(c, CW - 300, y + 640, sel > 0 ? clamp(sel * 1.2 - .2, 0, 1) : 0);
    }
    c.fillStyle = GRAFITE; c.font = sans(24); c.textAlign = "center"; c.fillText(`folha ${k + 1} de ${ETAPAS}`, CW / 2, CH - 96); c.textAlign = "left";
  }

  /* ---------- a folha: plano com curvatura ---------- */
  let geo, base, folha, docW, docH, W, H, mobile, yC = 0;
  const matF = new THREE.MeshStandardMaterial({ map: texFrente, roughness: .9, metalness: 0, side: THREE.FrontSide });
  const matV = new THREE.MeshStandardMaterial({ map: texVerso, roughness: .9, metalness: 0, side: THREE.BackSide });
  const grupo = new THREE.Group(); cena.add(grupo);
  function monta() {
    W = canvas.clientWidth; H = canvas.clientHeight; mobile = W <= 820;
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.position.z = (H / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); camera.updateProjectionMatrix();
    // faixa livre: abaixo do título e acima do texto (celular) ou do rodapé da seção (computador)
    const palco = canvas.parentElement, cab = palco.querySelector(".inv-cab"), rod = palco.querySelector(".inv-rodape");
    const lis = [...palco.querySelectorAll(".etapas li")];
    const cima = cab.offsetTop + cab.offsetHeight + (mobile ? 18 : 34);
    const baixo = mobile ? H - H * .10 - Math.max(...lis.map(l => l.offsetHeight)) - 22 : rod.offsetTop - 30;
    const banda = Math.max(110, baixo - cima);
    docH = Math.min(mobile ? 300 : 520, banda * (mobile ? .94 : .9)); docW = docH * (CW / CH);
    yC = H / 2 - (cima + baixo) / 2;
    if (!mobile) {
      const altLi = Math.max(...lis.map(l => l.offsetHeight));
      const y = Math.max((cima + baixo) / 2, cima + altLi / 2 + 8);
      palco.style.setProperty("--inv-y", y + "px");
    }
    if (geo) { grupo.clear(); geo.dispose(); }
    geo = new THREE.PlaneGeometry(docW, docH, 40, 14);
    base = Float32Array.from(geo.attributes.position.array);
    grupo.add(new THREE.Mesh(geo, matF), new THREE.Mesh(geo, matV));
  }
  monta();

  let faceF = -1, faceV = -1, seloAtual = -1;
  const lado = k => mobile ? (k % 2 ? -.08 : .08) * W : (k % 2 ? -.2 : .2) * W;
  function pose(p, tempo) {
    const k = Math.min(ETAPAS - 1, Math.floor(p)), f = p - k;
    const t = k < ETAPAS - 1 ? suave(clamp((f - .45) / .55)) : 0;
    const giro = k + t, arco = Math.sin(Math.PI * t);
    const x = lerp(lado(k), lado(k + 1), t);
    const y = yC;
    grupo.position.set(x, y + arco * 50, arco * 180);
    const incl = s => (s > 0 ? -.22 : .22) * (mobile ? .5 : 1);
    grupo.rotation.set(-.06 + arco * .12 + Math.sin(tempo * .6) * .015, Math.PI * giro + lerp(incl(lado(k)), incl(lado(k + 1)), t), lerp(k % 2 ? .04 : -.04, (k + 1) % 2 ? .04 : -.04, t));
    // curvatura: a folha enverga durante o giro e respira devagar quando parada
    const pos = geo.attributes.position, curva = arco * .55, hw = docW / 2;
    for (let i = 0; i < pos.count; i++) {
      const bx = base[i * 3], by = base[i * 3 + 1], xn = bx / hw, yn = by / (docH / 2);
      pos.array[i * 3 + 2] = curva * docW * .22 * xn * xn + Math.sin(tempo * 1.1 + yn * 1.6) * 4 * (xn + 1) * .5 + Math.max(0, xn + yn - 1.2) ** 2 * 26;
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
    // conteúdo: a face que está escondida é redesenhada antes de aparecer
    const ff = Math.min(4, 2 * Math.round(giro / 2)), fv = Math.min(3, 2 * Math.floor(giro / 2) + 1);
    const sel = k === ETAPAS - 1 ? clamp((f - .15) / .35) : 0, selS = sel > 0 ? (1 + 2.2 * (sel - 1) ** 3 + 1.2 * (sel - 1) ** 2) : 0;
    if (ff !== faceF || (ff === 4 && Math.abs(selS - seloAtual) > .01)) { faceF = ff; seloAtual = selS; desenha(cFrente, ff, ff === 4 ? selS : 0); texFrente.needsUpdate = true; }
    if (fv !== faceV) { faceV = fv; desenha(cVerso, fv); texVerso.needsUpdate = true; }
    // texto, pontos e sombra
    const ativa = Math.min(ETAPAS - 1, Math.floor(p + .3));
    lis.forEach((li, i) => li.classList.toggle("on", i === ativa));
    pontos.forEach((d, i) => d.classList.toggle("on", i <= ativa));
    sombra.style.setProperty("--sx", x + "px"); sombra.style.setProperty("--ss", (1 - arco * .35).toFixed(3));
  }

  let visivel = false;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }, { rootMargin: "200px" }).observe(sec);
  addEventListener("resize", () => { monta(); faceF = faceV = -1; });
  if (document.fonts) document.fonts.ready.then(() => { monta(); faceF = faceV = -1; });
  setTimeout(() => { monta(); faceF = faceV = -1; }, 1200);
  const relogio = new THREE.Clock();
  (function laco() {
    if (visivel) {
      const r = sec.getBoundingClientRect(), curso = r.height - innerHeight;
      const p = clamp(-r.top / curso) * (ETAPAS + .2);
      pose(Math.min(p, ETAPAS - .001), relogio.getElapsedTime());
      renderer.render(cena, camera);
    }
    requestAnimationFrame(laco);
  })();
}
inicia();
