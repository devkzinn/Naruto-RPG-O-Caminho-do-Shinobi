const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

const root = path.resolve(__dirname, "..");
const jsDir = path.join(root, "js");
const htmlPath = path.join(root, "Naruto RPG - O Caminho do Shinobi.html");

for (const file of fs.readdirSync(jsDir).filter((name) => name.endsWith(".js"))) {
  const source = fs.readFileSync(path.join(jsDir, file), "utf8");
  try {
    new vm.Script(source, { filename: file });
  } catch (error) {
    throw new Error(`${file}: ${error.message}`);
  }
}

const html = fs.readFileSync(htmlPath, "utf8");
assert(html.includes("<main>"), "HTML não deve conter texto solto dentro de <main>");
assert(!html.includes("<main>a"), "Texto inválido não pode permanecer no início de <main>");

const scripts = [
  "dados-jogo.js",
  "dados-missoes.js",
  "principal.js",
  "mundo-npcs.js",
  "mundo-vivo.js",
  "relacionamentos.js",
  "combate-treinamento.js",
  "saude.js",
  "missoes.js",
  "progresso-jornada.js",
  "evolucao-mundo.js",
  "interface.js",
];
let previousIndex = -1;
for (const script of scripts) {
  const index = html.indexOf(`js/${script}`);
  assert(index > previousIndex, `Ordem ou inclusão inválida para ${script}`);
  previousIndex = index;
  assert(fs.existsSync(path.join(jsDir, script)), `Arquivo ausente: ${script}`);
}

const principal = fs.readFileSync(path.join(jsDir, "principal.js"), "utf8");
assert(principal.includes("const VERSAO_SAVE = 12"), "Versão atual de save deve ser 12");
assert(principal.includes("function validateSavePayload"), "Validação de save ausente");
assert(principal.includes("migrationsApplied"), "Migração de save não registrada");

const livingWorld = fs.readFileSync(path.join(jsDir, "mundo-vivo.js"), "utf8");
assert(livingWorld.includes("S.centralEvents"), "Camada central de eventos ausente");
assert(livingWorld.includes("recordCentralEvent"), "Registro central de eventos ausente");

const npcWorld = fs.readFileSync(path.join(jsDir, "mundo-npcs.js"), "utf8");
assert(npcWorld.includes("generateDailyRumor"), "Sistema diário de rumores ausente");
assert(npcWorld.includes("updateDailyEconomy"), "Sistema diário de economia ausente");
assert(npcWorld.includes("updatePoliticalSituation"), "Sistema diário de política ausente");

console.log(`Smoke test concluído: ${scripts.length} scripts, HTML e sistemas fundamentais validados.`);
