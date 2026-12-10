// face.js — retrato ASCII: decodificação, lanterna do mouse, pulso no toque, óculos (Konami).
// Dados vêm de js/face-data.js (gerado por tools/make-ascii.py).
(() => {
  const pre = document.getElementById("face");
  const F = window.FACE;
  if (!pre || !F) return;

  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NOISE = "!<>-_\\/[]{}—=+*^?#%&@$";
  const RAMP = F.ramp;
  let lines = [];          // versão atual (desktop/mobile)
  let glasses = false;

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const pick = () => (innerWidth >= 768 ? F.desktop : F.mobile);

  // Desenha linhas como texto puro (rápido); "hot" = {r,c,rad} da lanterna
  function render(src, hot) {
    if (!hot) { pre.textContent = src.join("\n"); return; }
    pre.innerHTML = src.map((ln, r) => {
      if (Math.abs(r - hot.r) > hot.rad) return esc(ln);
      let out = "";
      for (let c = 0; c < Math.max(ln.length, hot.c + hot.rad * 2); c++) {
        const ch = ln[c] || " ";
        const d = Math.hypot((c - hot.c) / 2, r - hot.r); // /2 compensa célula 1:2
        if (d < hot.rad && ch !== " ") {
          const i = Math.min(RAMP.length - 1, RAMP.indexOf(ch) + 2); // um nível mais denso
          out += `<span class="hot">${esc(i > 0 ? RAMP[i] : ch)}</span>`;
        } else out += esc(ch);
      }
      return out;
    }).join("\n");
  }

  // Óculos (Konami): sobrepõe uma faixa na linha dos olhos por 3s
  function withGlasses(src) {
    const r = Math.round(src.length * 0.33);
    const w = src[r].length, mid = Math.round(w / 2), half = Math.round(w * 0.16);
    const lens = "▄█████▄";
    const g = lens + "▄▄▄" + lens;
    const start = Math.max(0, mid - Math.round(g.length / 2));
    return src.map((ln, i) => (i === r || i === r + 1)
      ? ln.padEnd(start + g.length).slice(0, start) + (i === r ? g : " ▀███▀    ▀███▀ ".padEnd(g.length)) + ln.slice(start + g.length)
      : ln);
  }
  const current = () => (glasses ? withGlasses(lines) : lines);

  // Decodificação: cada caractere resolve num instante aleatório (~1,5s)
  let raf = 0;
  function decode(ms = 1500) {
    cancelAnimationFrame(raf);
    const target = current();
    if (reduz) { render(target); return; }
    const t0 = performance.now();
    const when = target.map((ln) => Array.from(ln, () => Math.random() * ms));
    const tick = (now) => {
      const t = now - t0;
      render(target.map((ln, r) => Array.from(ln, (ch, c) =>
        ch === " " || t >= when[r][c] ? ch : NOISE[(Math.random() * NOISE.length) | 0]).join("")));
      if (t < ms) raf = requestAnimationFrame(tick); else { raf = 0; render(target); }
    };
    raf = requestAnimationFrame(tick);
  }

  // Lanterna do mouse (só ponteiro fino). Re-render limitado a 1x por frame.
  let pending = null, mraf = 0;
  if (matchMedia("(pointer: fine)").matches && !reduz) {
    pre.addEventListener("mousemove", (e) => {
      const b = pre.getBoundingClientRect();
      const cw = b.width / Math.max(...lines.map((l) => l.length));
      const lh = b.height / lines.length;
      pending = { c: Math.floor((e.clientX - b.left) / cw), r: Math.floor((e.clientY - b.top) / lh), rad: 5 };
      if (!raf && !mraf) mraf = requestAnimationFrame(() => { mraf = 0; pending && render(current(), pending); });
    });
    pre.addEventListener("mouseleave", () => { pending = null; render(current()); });
  }
  // Toque: pulso que redecodifica
  pre.addEventListener("click", () => decode(900));

  // Troca de versão por largura (desktop/mobile)
  let last;
  function fit() { const v = pick(); if (v !== last) { last = lines = v; render(current()); } }
  addEventListener("resize", fit);

  // API p/ terminal/Konami
  window.Face = {
    decode,
    glasses() { glasses = true; render(current()); setTimeout(() => { glasses = false; render(current()); }, 3000); },
  };

  fit();
  // Começa depois do boot (se houver)
  addEventListener("boot:done", () => decode(), { once: true });
  setTimeout(() => { const b = document.getElementById("boot"); if (!b || b.hidden) decode(); }, 0);
})();
