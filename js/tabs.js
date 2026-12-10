// tabs.js — boot, aba ativa, atalhos (1–6, j/k, ?), relógio, PDF, Konami.
(() => {
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ids = window.CONTENT.sections;
  const links = [...document.querySelectorAll(".tabs a")];

  // ---- Boot (1ª visita da sessão, ≤1,5s, qualquer tecla/clique pula) ----
  const boot = document.getElementById("boot");
  let visto = true;
  try { visto = sessionStorage.getItem("booted") === "1"; sessionStorage.setItem("booted", "1"); } catch (e) {}
  if (!visto && !reduz && boot && !/noboot/.test(location.search)) {
    const msgs = ["carregando pedro.sys", "montando /projetos", "iniciando bancada (ps aux)", "conectando ~/times", "make tech fun again"];
    boot.hidden = false;
    let i = 0;
    const end = () => { if (boot.hidden) return; boot.hidden = true; clearInterval(iv); dispatchEvent(new Event("boot:done")); };
    const iv = setInterval(() => {
      if (i >= msgs.length) return end();
      boot.insertAdjacentHTML("beforeend", `<span class="okk">[ OK ]</span> ${msgs[i++]}\n`);
    }, 260);
    addEventListener("keydown", end, { once: true });
    boot.addEventListener("click", end);
    setTimeout(end, 1500);
  }

  // ---- Aba ativa conforme a rolagem ----
  const setActive = (id) => {
    links.forEach((a) => a.setAttribute("aria-current", String(a.hash === "#" + id)));
    document.querySelectorAll(".panel.is-active").forEach((p) => p.classList.remove("is-active"));
  };
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => e.isIntersecting && setActive(e.target.id));
  }, { rootMargin: "-40% 0px -55% 0px" });
  ids.forEach((id) => { const el = document.getElementById(id); el && io.observe(el); });

  const go = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reduz ? "auto" : "smooth" });
    history.replaceState(null, "", "#" + id);
    setActive(id);
  };
  window.Tabs = { go };

  // ---- Atalhos de teclado (ignorados ao digitar em campos) ----
  const help = document.getElementById("help");
  const konami = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  let kpos = 0;
  addEventListener("keydown", (e) => {
    kpos = e.key === konami[kpos] ? kpos + 1 : (e.key === konami[0] ? 1 : 0);
    if (kpos === konami.length) { kpos = 0; window.Face && Face.glasses(); }
    const t = e.target;
    if (t.matches("input, textarea, select") || e.metaKey || e.ctrlKey || e.altKey) return;
    const cur = links.findIndex((a) => a.getAttribute("aria-current") === "true");
    if (/^[1-6]$/.test(e.key)) go(ids[+e.key - 1]);
    else if (e.key === "j") go(ids[Math.min(ids.length - 1, cur + 1)]);
    else if (e.key === "k") go(ids[Math.max(0, cur - 1)]);
    else if (e.key === "?") help.open ? help.close() : help.showModal();
  });
  document.querySelectorAll("[data-help]").forEach((b) => b.addEventListener("click", () => help.showModal()));

  // ---- Relógio de Porto Alegre na statusbar ----
  const clock = document.getElementById("clock");
  const tick = () => { clock.textContent = new Date().toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }); };
  tick(); setInterval(tick, 30000);

  // ---- PDF: abre todos os arquivos antes de imprimir, restaura depois ----
  let fechados = [];
  addEventListener("beforeprint", () => { fechados = [...document.querySelectorAll("details:not([open])")]; fechados.forEach((d) => (d.open = true)); });
  addEventListener("afterprint", () => fechados.forEach((d) => (d.open = false)));
  window.printCV = () => window.print();
  document.querySelectorAll("[data-pdf]").forEach((b) => b.addEventListener("click", printCV));

  setActive(location.hash ? location.hash.slice(1) : "sobre");
})();
