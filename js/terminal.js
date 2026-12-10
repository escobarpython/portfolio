// terminal.js — overlay que acelera a navegação. Nunca é a única forma de ver o conteúdo.
(() => {
  const C = window.CONTENT;
  const term = document.getElementById("term");
  const out = document.getElementById("term-out");
  const form = document.getElementById("term-form");
  const input = document.getElementById("term-input");
  let opener = null;
  const hist = []; let hpos = 0;

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const print = (html) => { out.insertAdjacentHTML("beforeend", html + "\n"); out.scrollTop = out.scrollHeight; };

  function open() {
    opener = document.activeElement;
    term.hidden = false;
    if (!out.childElementCount && !out.textContent) print('bem-vindo. digite <b>help</b> ou toque num chip. <span class="muted">[esc] fecha</span>');
    input.focus();
  }
  function close() { term.hidden = true; opener && opener.focus && opener.focus(); }

  const openFile = (id) => {
    const el = document.getElementById(id);
    if (!el) return false;
    if (el.tagName === "DETAILS") el.open = true;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  };

  // ---- comandos ----
  const cmds = {
    help: () => [
      "comandos:",
      "  neofetch · whoami · ls · cat &lt;arquivo&gt; · open &lt;seção&gt;",
      "  git log · stack · contact · pdf · clear",
      "  theme [dark|light|amber] · crt [on|off]",
      "seções: " + C.sections.join(", "),
      '<span class="muted">dica: Tab autocompleta, ↑/↓ histórico. tem segredo escondido.</span>',
    ].join("\n"),
    neofetch: () => { Tabs.go("sobre"); Face.decode(1000); return C.neofetch.map(([k, v]) => `<span class="acc">${k}</span>: ${esc(v)}`).join("\n"); },
    whoami: () => esc(C.headline),
    ls: (a) => (a[0] === "~/times" ? (Tabs.go("times"), "nade/  gec/  progressus/  representante-de-turma/  pic-destaque/  nexa-rs/  empresario-sombra/")
      : "projetos/\n  " + Object.keys(C.files).filter((f) => f.endsWith(".md") && f !== "TODO.md").join("  ") + "\nTODO.md  headline.txt"),
    cat: (a) => {
      const f = (a[0] || "").replace(/^projetos\//, "");
      if (!f) return "cat: qual arquivo? tenta <b>ls</b>";
      if (f === "headline.txt") return esc(C.headline);
      return C.files[f] && openFile(C.files[f]) ? `abrindo ${esc(f)} no painel ↑` : `cat: ${esc(f)}: arquivo não encontrado`;
    },
    open: (a) => (C.sections.includes(a[0]) ? (Tabs.go(a[0]), `→ ${a[0]}`) : `open: seções: ${C.sections.join(", ")}`),
    git: (a) => (a[0] === "log" ? (Tabs.go("log"), "→ log (veja o grafo no painel [4])") : "git: só sei fazer <b>git log</b> por aqui"),
    stack: () => (Tabs.go("stack"), "→ stack · ● running = todo dia · ◐ built = já construí · ○ compiling = aprendendo"),
    contact: () => (Tabs.go("contato"), `email: ${esc(C.contact.email)}\nlinkedin: ${esc(C.contact.linkedin)}\nweb: <a href="${C.contact.web}">escobar.fun</a>`),
    pdf: () => (setTimeout(printCV, 100), "gerando PDF…"),
    clear: () => { out.innerHTML = ""; return null; },
    theme: (a) => {
      const t = a[0];
      if (!["dark", "light", "amber"].includes(t)) return "uso: theme dark | light | amber";
      document.documentElement.dataset.theme = t;
      try { localStorage.setItem("theme", t); } catch (e) {}
      return t === "amber" ? "fósforo âmbar ligado. 1982 mandou lembranças." : `tema: ${t}`;
    },
    crt: (a) => {
      const off = a[0] === "off";
      if (off) document.documentElement.dataset.crt = "off"; else delete document.documentElement.dataset.crt;
      try { localStorage.setItem("crt", off ? "off" : "on"); } catch (e) {}
      return `crt ${off ? "off" : "on"}`;
    },
    // easter eggs
    sudo: (a) => (a.join(" ") === "hire pedro" ? (Tabs.go("contato"), '<span class="ok">permissão concedida ✓</span> (veja /contato)') : "sudo: tenta <b>sudo hire pedro</b>"),
    rm: (a) => (a.join(" ").includes("-rf") ? "boa tentativa. tenho 16 anos, não 16 segundos." : "rm: melhor não."),
    vim: () => "não dá pra sair. nem eu quero.",
    exit: () => (setTimeout(close, 150), "tchau!"),
    play: () => "♪ ZERBY. — Sterra Records\n[tracklist: placeholder — me passa os nomes das faixas]\n(sem áudio automático, prometo)",
  };

  function run(line) {
    const raw = line.trim();
    print(`<span class="line-cmd">${esc(raw)}</span>`);
    if (!raw) return;
    hist.push(raw); hpos = hist.length;
    const [name, ...args] = raw.split(/\s+/);
    const fn = cmds[name.toLowerCase()];
    const res = fn ? fn(args) : `${esc(name)}: comando não encontrado. digita <b>help</b>`;
    if (res) print(res);
  }

  // autocomplete: comandos, e depois arquivos/seções/temas
  function complete() {
    const v = input.value, parts = v.split(/\s+/);
    const pool = parts.length < 2 ? Object.keys(cmds)
      : { cat: Object.keys(C.files), open: C.sections, theme: ["dark", "light", "amber"], crt: ["on", "off"], git: ["log"] }[parts[0]] || [];
    const last = parts[parts.length - 1];
    const hits = pool.filter((p) => p.startsWith(last));
    if (hits.length === 1) { parts[parts.length - 1] = hits[0]; input.value = parts.join(" ") + " "; }
    else if (hits.length > 1) print('<span class="muted">' + hits.join("  ") + "</span>");
  }

  form.addEventListener("submit", (e) => { e.preventDefault(); run(input.value); input.value = ""; });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Tab" && input.value) { e.preventDefault(); complete(); }   // Tab vazio = navegação normal (não prende foco)
    else if (e.key === "ArrowUp") { e.preventDefault(); if (hpos > 0) input.value = hist[--hpos]; }
    else if (e.key === "ArrowDown") { e.preventDefault(); hpos = Math.min(hist.length, hpos + 1); input.value = hist[hpos] || ""; }
  });
  term.querySelectorAll("[data-cmd]").forEach((b) => b.addEventListener("click", () => run(b.dataset.cmd)));
  document.querySelectorAll("[data-open-term]").forEach((b) => b.addEventListener("click", open));
  term.querySelector("[data-close-term]").addEventListener("click", close);

  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !term.hidden) { close(); return; }
    if (e.target.matches("input, textarea") || e.metaKey || e.ctrlKey) return;
    if ((e.key === "/" || e.key === "`") && term.hidden) { e.preventDefault(); open(); }
  });
})();
