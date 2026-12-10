// content.js — os mesmos dados do HTML, em formato que o terminal consome.
// É .js (e não .json) para funcionar abrindo index.html direto via file:// (fetch de JSON falha lá).
// Fonte da verdade continua sendo o conteúdo visível no HTML; mantenha os dois em sincronia.
window.CONTENT = {
  headline: "Estudante de Ensino Médio | Desenvolvedor Web, Backend e iOS | Orquestração de Agentes e IA | NADE Co-Founder | Ex-CFO Piriquituxos (JA Company of the Year 2026 Finalist)",
  neofetch: [
    ["OS", "Pedro 16.0"],
    ["Host", "Colégio Marista Champagnat (2º ano EM, Turma 2A)"],
    ["Uptime", "programando desde os 13"],
    ["Shell", "JavaScript"],
    ["Focus", "Web, Backend, iOS, Agentes de IA"],
    ["Location", "Porto Alegre, RS"],
    ["Goal", "Eng. de Software no exterior (2028)"],
  ],
  // ls projetos/ → cat <arquivo>: abre o <details> correspondente na página
  files: {
    "piriquituxos.md": "piriquituxos",
    "pesquisa-gpu.md": "pesquisa-gpu",
    "ic-jr-pucrs.md": "ic-jr-pucrs",
    "cactus-escobarfun.md": "cactus-escobarfun",
    "TODO.md": "times",
    "headline.txt": "sobre",
  },
  sections: ["sobre", "projetos", "stack", "log", "times", "contato"],
  contact: { email: "pedro@escobar.cool", linkedin: "https://www.linkedin.com/in/escobarpython", web: "https://escobar.fun" },
};
