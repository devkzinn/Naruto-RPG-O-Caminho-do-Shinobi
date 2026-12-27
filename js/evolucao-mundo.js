/* Evolução integrada: continuidade narrativa, legado e sistema pessoal da nova geração. */

function ensureEvolutionWorld() {
  if (!S) return null;
  S.narrativeContext = S.narrativeContext && typeof S.narrativeContext == "object"
    ? S.narrativeContext
    : {};
  S.narrativeContext.importance = S.narrativeContext.importance || {};
  S.narrativeContext.importantEvents = Array.isArray(S.narrativeContext.importantEvents)
    ? S.narrativeContext.importantEvents.slice(-40)
    : [];
  S.narrativeContext.deaths = Array.isArray(S.narrativeContext.deaths)
    ? S.narrativeContext.deaths
    : [];
  S.narrativeContext.promises = S.narrativeContext.promises && typeof S.narrativeContext.promises == "object"
    ? S.narrativeContext.promises
    : {};
  S.legacy = S.legacy && typeof S.legacy == "object" ? S.legacy : {};
  S.legacy.home = typeof S.legacy.home == "string" ? S.legacy.home : "Nenhum lar próprio";
  S.legacy.career = typeof S.legacy.career == "string" ? S.legacy.career : "Jornada shinobi";
  S.legacy.marriage = typeof S.legacy.marriage == "string" ? S.legacy.marriage : "";
  S.legacy.children = Array.isArray(S.legacy.children) ? S.legacy.children.slice(-12) : [];
  S.legacy.apprentices = Array.isArray(S.legacy.apprentices) ? S.legacy.apprentices.slice(-12) : [];
  S.legacy.honors = Array.isArray(S.legacy.honors) ? S.legacy.honors.slice(-20) : [];
  S.origin = typeof S.origin == "string" ? S.origin : "academia";
  S.philosophy = typeof S.philosophy == "string" ? S.philosophy : "protecao";
  S.ambition = typeof S.ambition == "string" ? S.ambition : "honrar";
  return S.narrativeContext;
}

function recordNarrativeFact(key, detail, characters = [], importance = 3) {
  ensureEvolutionWorld();
  if (!key || !detail) return;
  const fact = {
    day: S.day,
    key,
    detail,
    characters: [...new Set(characters.filter((id) => typeof id == "string"))],
    importance: Math.max(1, Math.min(5, Number(importance) || 3)),
  };
  S.narrativeContext.importantEvents = [
    ...S.narrativeContext.importantEvents.filter((entry) => entry.key != key),
    fact,
  ].slice(-40);
  S.narrativeContext.importance[key] = fact.importance;
  return fact;
}

function narrativeContextFor(id = "") {
  ensureEvolutionWorld();
  const characterFacts = S.narrativeContext.importantEvents.filter((entry) =>
    !id || entry.characters.includes(id) || entry.characters.length == 0,
  );
  return characterFacts
    .sort((a, b) => b.importance - a.importance || b.day - a.day)
    .slice(0, 5);
}

function personalityIdentitySummary() {
  const origins = {
    academia: "criado perto da Academia",
    vila: "morador antigo de Konoha",
    orfao: "órfão acolhido pela comunidade",
    exterior: "originário de uma região externa",
    nobre: "pertencente a uma família influente",
  };
  const philosophies = {
    protecao: "proteger todos",
    liberdade: "preservar a liberdade",
    dever: "honrar o dever",
    verdade: "buscar a verdade",
    evolucao: "superar limites",
  };
  const ambitions = {
    honrar: "honrar quem acredita nele",
    liderar: "liderar e transformar a vila",
    "família": "construir uma família",
    conhecimento: "dominar conhecimentos shinobi",
    reconhecimento: "conquistar reconhecimento",
  };
  return `${origins[S.origin] || "com uma origem pessoal"} · filosofia: ${philosophies[S.philosophy] || "proteger seus valores"} · ambição: ${ambitions[S.ambition] || "encontrar seu próprio caminho"}`;
}

function advanceLegacyWorld() {
  ensureEvolutionWorld();
  if ((S.worldYears || 0) < 1) return;
  const partner = S.partner ? N[S.partner]?.[0] : "";
  if (partner && S.legacy.marriage && S.legacy.children.length) {
    S.legacy.children.forEach((child) => {
      child.age = Math.max(0, (Number(child.age) || 0) + 1);
    });
  }
  if (S.academyLessons >= 5) {
    S.legacy.career = "Professor e instrutor da Academia";
  } else if (S.rk >= 3) {
    S.legacy.career = "Líder de equipes";
  } else {
    S.legacy.career = "Jornada shinobi";
  }
  recordNarrativeFact(
    "vida:ano",
    `Outro ano de sua jornada terminou aos ${S.a} anos. Sua carreira atual é ${S.legacy.career.toLowerCase()}.`,
    partner ? [S.partner] : [],
    2,
  );
}

function establishLegacyHome() {
  ensureEvolutionWorld();
  if (S.legacy.home != "Nenhum lar próprio") return log("Você já possui um lar próprio.", "sys");
  if (S.ryo < 150) return log("São necessários 150 ryō para estabelecer um lar.", "sys");
  S.ryo -= 150;
  S.legacy.home = S.partner ? `Lar compartilhado em ${L[S.loc]?.[1] || "Konoha"}` : `Lar pessoal em ${L[S.loc]?.[1] || "Konoha"}`;
  recordNarrativeFact("legado:lar", S.legacy.home, S.partner ? [S.partner] : [], 4);
  recordJournalEvent("legado", "Um lar próprio", S.legacy.home, S.partner ? [S.partner] : [], "O lar passa a integrar a história da jornada.");
  log(`🏠 ${S.legacy.home}.`, "ok");
  save();
  render();
}

function formalizeLegacyUnion() {
  ensureEvolutionWorld();
  if (!S.partner || !N[S.partner]) return log("É necessário estar em um relacionamento para formalizar uma união.", "sys");
  if (S.legacy.marriage) return log("Esta união já está registrada no legado.", "sys");
  if ((S.love[S.partner] || 0) < 65 || (bondOf(S.partner)?.trust || 0) < 7)
    return log("A relação ainda não possui confiança e intimidade suficientes.", "sys");
  S.legacy.marriage = N[S.partner][0];
  S.legacy.honors.push({ day: S.day, title: `União com ${N[S.partner][0]}` });
  recordNarrativeFact("legado:uniao", `Você formalizou sua união com ${N[S.partner][0]}.`, [S.partner], 5);
  recordJournalEvent("legado", "Uma união formalizada", `Você e ${N[S.partner][0]} decidiram construir o futuro juntos.`, [S.partner], "O vínculo se tornou parte da história permanente.");
  remember(S.partner, "união", "Vocês formalizaram a relação e assumiram um compromisso de longo prazo.", {
    affinity: 5,
    trust: 2,
    loyalty: 3,
    intimacy: 2,
  });
  log(`💞 Você formalizou sua união com ${N[S.partner][0]}.`, "ok");
  save();
  render();
}

function planLegacyChild() {
  ensureEvolutionWorld();
  if (!S.legacy.marriage || !S.partner) return log("Formalize uma união antes de planejar uma família.", "sys");
  if (S.legacy.children.length >= 6) return log("Sua família já possui o número máximo de filhos representado nesta jornada.", "sys");
  if ((S.fatigue || 0) >= 85) return log("Descanse antes de organizar uma nova etapa da vida familiar.", "sys");
  const names = ["Haru", "Ren", "Sora", "Aoi", "Kaito", "Mika"];
  const personalities = ["observador", "corajoso", "curioso", "cuidadoso", "competitivo"];
  const talents = ["Ninjutsu", "Taijutsu", "Genjutsu", "Estratégia", "Medicina"];
  const name = P(names);
  const child = {
    name,
    age: 0,
    personality: P(personalities),
    talent: P(talents),
    parent: S.partner,
  };
  S.legacy.children.push(child);
  recordNarrativeFact("legado:familia", `Sua família deu boas-vindas a ${name}, uma criança ${child.personality} com interesse em ${child.talent.toLowerCase()}.`, [S.partner], 5);
  recordJournalEvent("legado", "Uma nova geração", `${name} nasceu com personalidade ${child.personality} e talento voltado a ${child.talent}.`, [S.partner], "A próxima geração passou a fazer parte da jornada.");
  S.fatigue = Math.min(100, (S.fatigue || 0) + 10);
  log(`👶 ${name} nasceu. Aos poucos, a criança desenvolverá personalidade, interesses e técnicas próprias.`, "ok");
  tick(1);
  render();
}

function acceptLegacyApprentice() {
  ensureEvolutionWorld();
  if (S.rk < 3) return log("É necessário ser Jōnin para orientar aprendizes formalmente.", "sys");
  if (S.legacy.apprentices.length >= 4) return log("Você já acompanha o número máximo de aprendizes desta etapa.", "sys");
  if (S.legacy.apprentices.includes("konohamaru"))
    return log("Konohamaru já é seu aprendiz registrado.", "sys");
  S.legacy.apprentices.push("konohamaru");
  recordNarrativeFact("legado:aprendiz", "Konohamaru passou a ser seu aprendiz formal.", ["konohamaru"], 4);
  recordJournalEvent("ensino", "Um novo aprendiz", "Konohamaru passou a acompanhar sua rotina e missão.", ["konohamaru"], "A responsabilidade de formar novos shinobis foi registrada.");
  log("🎓 Konohamaru passou a ser seu aprendiz formal. Treinos e missões poderão fortalecer a relação.", "ok");
  save();
  render();
}

function narrativeContinuityPanel() {
  ensureEvolutionWorld();
  const facts = S.narrativeContext.importantEvents
    .slice()
    .sort((a, b) => b.importance - a.importance || b.day - a.day)
    .slice(0, 8);
  if (!facts.length) return "";
  return `<h4>Contexto narrativo central</h4><div class="g">${facts.map((fact) =>
    `<div class="world"><b>Dia ${fact.day} · importância ${fact.importance}/5</b><br>${esc(fact.detail)}${fact.characters.length ? `<br><small>Personagens: ${fact.characters.map((id) => esc(N[id]?.[0] || id)).join(", ")}</small>` : ""}</div>`
  ).join("")}</div>`;
}

function legacyWorldPanel() {
  ensureEvolutionWorld();
  const partnerName = S.partner ? N[S.partner]?.[0] : "";
  const children = S.legacy.children.length
    ? S.legacy.children.map((child) => `<br>• ${esc(child.name)}, ${child.age} ano(s) · ${esc(child.personality)} · interesse em ${esc(child.talent)}`).join("")
    : "<br>• Nenhum filho registrado";
  const apprentices = S.legacy.apprentices.length
    ? S.legacy.apprentices.map((id) => `<br>• ${esc(N[id]?.[0] || id)} · orientado por você`).join("")
    : "<br>• Nenhum aprendiz formal";
  return `<h3>🏮 Legado e nova geração</h3>
    <p>Seu lar, carreira, família e aprendizes deixam marcas além das missões individuais.</p>
    <div class="world"><b>Identidade</b><br><small>${esc(personalityIdentitySummary())}</small></div>
    <div class="world"><b>Lar e carreira</b><br>🏠 ${esc(S.legacy.home)}<br>🏯 ${esc(S.legacy.career)}${partnerName ? `<br>💞 Parceiro(a): ${esc(partnerName)}${S.legacy.marriage ? ` · união formal com ${esc(S.legacy.marriage)}` : " · união ainda não formalizada"}` : ""}</div>
    <div class="world"><b>Família</b>${children}</div>
    <div class="world"><b>Aprendizes</b>${apprentices}</div>
    <h4>Construir o legado</h4>
    <div class="g">
      ${btn("🏠 Estabelecer um lar<small>150 ryō · cria uma base pessoal ou compartilhada</small>", "establishLegacyHome()", S.legacy.home == "Nenhum lar próprio" && S.ryo >= 150 ? "p" : "lock")}
      ${btn("💍 Formalizar união<small>Requer parceiro, confiança 7+ e sentimento 65+</small>", "formalizeLegacyUnion()", S.partner && !S.legacy.marriage ? "p" : "lock")}
      ${btn("👶 Planejar família<small>Requer união formal · cria uma nova geração com identidade própria</small>", "planLegacyChild()", S.legacy.marriage ? "p" : "lock")}
      ${btn("🎓 Aceitar aprendiz formal<small>Requer rank Jōnin · máximo de 4 aprendizes</small>", "acceptLegacyApprentice()", S.rk >= 3 ? "p" : "lock")}
    </div>
    <div class="row">${btn('<span class="back-icon" aria-hidden="true">←</span><span>Voltar aos serviços</span>', "mapTab='services';mode='map';render()", "back-button")}</div>`;
}
