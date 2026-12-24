/* Núcleo integrado de vida cotidiana, personalidade, memória e relações independentes dos NPCs. */

const NPC_PERSONALITIES = {
  naruto: { temperamento: "Impulsivo e persistente", personalidade: "Leal, barulhento e otimista", objetivo: "Ser reconhecido sem abandonar ninguém", medo: "Ser deixado sozinho", gostos: "Ramen, treino e desafios", demonstra: "Agindo antes de pensar e cobrindo os amigos", social: "Direto e caloroso", historia: "Cresceu sozinho e transformou a solidão em força" },
  sasuke: { temperamento: "Reservado e intenso", personalidade: "Competitivo, observador e orgulhoso", objetivo: "Descobrir seu próprio caminho", medo: "Perder pessoas novamente", gostos: "Treino silencioso e respostas honestas", demonstra: "Pouco fala, mas assume responsabilidades", social: "Severo antes de aceitar confiança", historia: "Carrega o peso das escolhas de sua família" },
  sakura: { temperamento: "Determinado e franco", personalidade: "Inteligente, cuidadosa e exigente", objetivo: "Ser forte o suficiente para proteger os outros", medo: "Sentir-se inútil", gostos: "Estudo médico e trabalho em equipe", demonstra: "Cobrando cuidado e oferecendo apoio prático", social: "Direta, mas sensível à confiança", historia: "Aprendeu a transformar insegurança em competência" },
  kakashi: { temperamento: "Calmo e irônico", personalidade: "Observador, paciente e reservado", objetivo: "Proteger a próxima geração", medo: "Perder companheiros por sua liderança", gostos: "Livros, paciência e momentos simples", demonstra: "Testando pessoas em vez de revelar o que sente", social: "Brinca para manter distância", historia: "Mantém vivos hábitos e ensinamentos de antigos amigos" },
  hinata: { temperamento: "Gentil e firme", personalidade: "Quieta, empática e determinada", objetivo: "Achar uma voz própria", medo: "Decepcionar quem admira", gostos: "Chá, silêncio e observar os outros", demonstra: "Com ações discretas e presença constante", social: "Timida no início, leal depois", historia: "Buscou força sem abandonar sua sensibilidade" },
  shikamaru: { temperamento: "Descontraído e estratégico", personalidade: "Cínico, inteligente e responsável", objetivo: "Construir um futuro seguro para os amigos", medo: "Perder o controle numa decisão importante", gostos: "Nuvens, xadrez e descanso", demonstra: "Planejando a ajuda antes de falar dela", social: "Direto, pouco exagerado e observador", historia: "Aprendeu que talento exige responsabilidade" },
  lee: { temperamento: "Animado e disciplinado", personalidade: "Incansável, honesto e competitivo", objetivo: "Superar limites pelo esforço", medo: "Ser incapaz de proteger os companheiros", gostos: "Treino, juventude e metas claras", demonstra: "Com incentivo intenso e ações ousadas", social: "Enérgico e sincero", historia: "Construiu confiança mesmo sem técnicas nativas" },
  gaara: { temperamento: "Silencioso e vigilante", personalidade: "Sério, justo e protetor", objetivo: "Tornar a força uma promessa de paz", medo: "Recaindo em isolamento e violência", gostos: "Conversas objetivas e dever", demonstra: "Mantendo presença quando outros se afastam", social: "Poucas palavras, ações consistentes", historia: "Aprendeu que vínculos podem reconstruir uma vida" },
  iruka: { temperamento: "Paciente e firme", personalidade: "Cuidadoso, protector e pragmático", objetivo: "Nenhum estudante deve enfrentar sozinho o peso de crescer", medo: "Não perceber a dor de quem finge estar bem", gostos: "Disciplina prática, explicações simples e confiança", demonstra: "Com cobranças justas e reconhecimento público", social: "Aberto, mas atento às consequências", historia: "Seu passado perdeu pessoas próximas e moldou sua forma de ensinar" },
  neji: { temperamento: "Duro e controlado", personalidade: "Analítico, orgulhoso e observador", objetivo: "Dar sentido ao próprio destino", medo: "Descobrir que seu esforço ainda não lhe deu liberdade", gostos: "Observação, técnica precisa e silêncio", demonstra: "Protegendo sem pedir reconhecimento", social: "Honesto até parecer cruel", historia: "Mudou a visão sobre destino depois de confrontar limites antigos" },
  ino: { temperamento: "Espontâneo e emocional", personalidade: "Confiante, estratégica e sensível", objetivo: "Ser competente sem perder sua identidade", medo: "Ser lembrada apenas pela imagem que os outros criaram", gostos: "Flores, aparência, trabalho em equipe e conversa franca", demonstra: "Cobrando presença e oferecendo apoio em silêncio", social: "Direta, sociável e competitiva", historia: "Aprendeu que força e vulnerabilidade podem existir juntas" },
  choji: { temperamento: "Gentil e lento para irritar", personalidade: "Leal, sensível e determinado", objetivo: "Proteger os amigos sem pedir desculpas por quem é", medo: "Faltar coragem quando alguém conta com ele", gostos: "Comida, amizade e justiça simples", demonstra: "Ficando ao lado até o último momento", social: "Acolhedor, mas reage forte a desrespeito", historia: "Descobriu que sua força cresce quando acredita que importa" },
  kiba: { temperamento: "Explosivo e competitivo", personalidade: "Impulsivo, leal e pragmático", objetivo: "Ser útil onde outros hesitam", medo: "Falhar com Akamaru ou a equipe", gostos: "Corrida, rastros e ações imediatas", demonstra: "Puxando alguém para agir em vez de esperar", social: "Provoca para testar limites", historia: "Aprendeu a confiar no instinto sem ignorar a experiência" },
  shino: { temperamento: "Calmo e metódico", personalidade: "Reservado, preciso e paciente", objetivo: "Ser compreendido pelas ações do que pelas palavras", medo: "Ser ignorado quando percebe o perigo", gostos: "Observação, silêncio e preparação", demonstra: "Avisando cedo e assumindo tarefas difíceis", social: "Frase curta, intenção clara", historia: "Transformou o desapego em método e responsabilidade" },
  tenten: { temperamento: "Concentrado e objetivo", personalidade: "Prática, ambiciosa e cooperativa", objetivo: "Provar que técnica e disciplina criam oportunidades", medo: "Depender apenas do talento dos outros", gostos: "Ferramentas, organização e treino completo", demonstra: "Preparando tudo antes que o problema apareça", social: "Exige comprometimento, mas ajuda quem tenta", historia: "Construiu sua confiança através de preparo constante" },
  tsunade: { temperamento: "Brusco e protetor", personalidade: "Pragmática, autoritária e generosa", objetivo: "Manter a vila viva sem repetir erros do passado", medo: "Escolher errado e ver alguém morrer por isso", gostos: "Resultados, honestidade e cuidado médico", demonstra: "Cobrança severa seguida de apoio real", social: "Desafia antes de confiar", historia: "Carrega perdas que influenciam suas decisões como líder" },
  jiraiya: { temperamento: "Alegre e imprevisível", personalidade: "Espontâneo, sábio e difícil de controlar", objetivo: "Encontrar o caminho que poderá salvar o mundo", medo: "Não chegar a tempo de impedir outra guerra", gostos: "Viagem, espionagem e histórias", demonstra: "Escondendo cuidado atrás de exageros", social: "Aconchegante depois de avaliar quem está à frente", historia: "A liberdade é parte da responsabilidade que assumiu" },
  shizune: { temperamento: "Sereno e disciplinado", personalidade: "Cuidadosa, realista e discreta", objetivo: "Proteger vidas e sustentar as decisões difíceis", medo: "Perder alguém por falta de preparo", gostos: "Organização, medicina e dever", demonstra: "Agindo antes de pedir ajuda", social: "Educada e reservada", historia: "Aprendeu que cuidado também exige limites" },
  itachi: { temperamento: "Silencioso e calculista", personalidade: "Contido, paciente e observador", objetivo: "Carregar decisões impossíveis sem passar a culpa", medo: "Ser mal compreendido por quem ama", gostos: "Paz, distanciamento e escolhas pequenas", demonstra: "Proteção indireta e sacrifício discreto", social: "Poucas palavras com peso absoluto", historia: "Seu passado é perigoso demais para ser contado por versões incompletas" },
  oro: { temperamento: "Frio e manipulador", personalidade: "Curioso, ambicioso e controlador", objetivo: "Transcender limites naturais", medo: "Perder conhecimento e autonomia", gostos: "Experimentação, obediência e poder", demonstra: "Tratando relações como instrumentos", social: "Encantador enquanto avalia seu valor", historia: "Suas perguntas sempre escondem uma intenção" },
  kabuto: { temperamento: "Educado e cauteloso", personalidade: "Observador, adaptável e ressentido", objetivo: "Definir sua própria identidade", medo: "Voltar a servir sem compreender por quê", gostos: "Arquivo, informação e posições ambíguas", demonstra: "Ajudando apenas depois de calcular", social: "Apresenta várias versões de si mesmo", historia: "Seu passado foi moldado por pessoas que disputaram sua lealdade" },
  danzo: { temperamento: "Severo e autoritário", personalidade: "Rígido, desconfiado e estratégico", objetivo: "Garantir que ninguém seja responsável pela vulnerabilidade da vila", medo: "Perder o controle sobre ameaças futuras", gostos: "Segredo, disciplina e prevenção", demonstra: "Exigindo obediência antes de explicar", social: "Repara no uso que pode fazer de cada pessoa", historia: "Construiu poder a partir da crença de que a guerra exige sombras" }
};

function ensureLivingWorld() {
  if (!S) return null;
  S.livingWorld = S.livingWorld && typeof S.livingWorld == "object"
    ? S.livingWorld
    : { events: [], npcActions: 0, lastIndependentDay: 0 };
  S.livingWorld.events = Array.isArray(S.livingWorld.events) ? S.livingWorld.events.slice(-30) : [];
  S.livingWorld.npcActions = Number(S.livingWorld.npcActions) || 0;
  S.livingWorld.lastIndependentDay = Number(S.livingWorld.lastIndependentDay) || 0;
  S.npcPairRelations = S.npcPairRelations && typeof S.npcPairRelations == "object" && !Array.isArray(S.npcPairRelations)
    ? S.npcPairRelations
    : {};
  S.livingEventHistory = Array.isArray(S.livingEventHistory) ? S.livingEventHistory.slice(-20) : [];
  RELS.forEach(([first, second, kind]) => {
    const key = [first, second].sort().join(":");
    const relation = S.npcPairRelations[key] || { kind, first, second, affinity: kind == "rival" || kind == "conflito" ? -10 : 8, trust: 1, dynamics: "estável", day: S.day };
    relation.affinity = Math.max(-20, Math.min(20, Number(relation.affinity) || 0));
    relation.trust = Math.max(-10, Math.min(10, Number(relation.trust) || 0));
    relation.dynamics = typeof relation.dynamics == "string" ? relation.dynamics : "estável";
    S.npcPairRelations[key] = relation;
  });
  return S.livingWorld;
}

function relationshipStageOf(id) {
  const bond = bondOf(id);
  const affinity = S.rel?.[id] || 0;
  if (affinity >= 80 || bond.trust >= 12) return { name: "Vínculo profundo", level: 4, next: "Este vínculo já abriu todas as formas atuais de interação." };
  if (affinity >= 55 || bond.trust >= 6) return { name: "Amizade próxima", level: 3, next: "Confissões, apoio intenso e momentos exclusivos podem acontecer." };
  if (affinity >= 30 || bond.trust >= 2) return { name: "Amizade", level: 2, next: "Convites espontâneos e treinamentos conjuntos ficam disponíveis." };
  if (affinity >= 10 || bond.trust >= 1) return { name: "Conhecido", level: 1, next: "Conversas pessoais tornam o vínculo mais consistente." };
  return { name: "Desconhecido", level: 0, next: "Treinar, conversar ou ajudar esta pessoa para construir confiança." };
}

function personalityOf(id) {
  return NPC_PERSONALITIES[id] || {
    temperamento: "Reservado e adaptável",
    personalidade: "Observador, marcado pelas próprias experiências",
    objetivo: "Encontrar segurança em seu caminho",
    medo: "Faltar a quem depende dele",
    gostos: "Rotina, disciplina e conversas honestas",
    demonstra: "Por ações coerentes e pequenos gestos",
    social: "Cauteloso até conhecer a intenção",
    historia: "Uma vida anterior ainda não está totalmente revelada"
  };
}

function npcPersonalityPanel(id) {
  const p = personalityOf(id);
  const stage = relationshipStageOf(id);
  if (stage.level == 0) {
    return `<details class="chat-more"><summary>Primeira impressão</summary><p><small><b>Temperamento:</b> ${esc(p.temperamento)}<br>Você ainda não conhece seus medos, objetivos ou o passado pessoal desta pessoa.</small></p></details>`;
  }
  if (stage.level == 1) {
    return `<details class="chat-more"><summary>Personalidade conhecida</summary><p><small><b>Temperamento:</b> ${esc(p.temperamento)}<br><b>Personalidade:</b> ${esc(p.personalidade)}<br><b>Preferências:</b> ${esc(p.gostos)}<br><b>Como demonstra sentimentos:</b> ${esc(p.demonstra)}<br>História e inseguranças mais profundas ainda não foram reveladas.</small></p></details>`;
  }
  const bond = typeof bondOf == "function" ? bondOf(id) : {};
  return `<details class="chat-more"><summary>Personalidade e vínculo conhecido</summary><p><small><b>Temperamento:</b> ${esc(p.temperamento)}<br><b>Personalidade:</b> ${esc(p.personalidade)}<br><b>Objetivo:</b> ${esc(p.objetivo)}<br><b>Medo:</b> ${esc(p.medo)}<br><b>Preferências:</b> ${esc(p.gostos)}<br><b>Como demonstra sentimentos:</b> ${esc(p.demonstra)}<br><b>Comportamento social:</b> ${esc(p.social)}<br><b>Histórico conhecido:</b> ${esc(p.historia)}<br><b>Dimensões:</b> amizade ${bond.friendship || 0}/10 · admiração ${bond.admiration || 0}/10 · lealdade ${bond.loyalty || 0}/10 · intimidade ${bond.intimacy || 0}/10 · ressentimento ${bond.resentment || 0}/10 · dependência ${bond.dependency || 0}/10</small></p></details>`;
}

function npcRelationsPanel(id) {
  ensureLivingWorld();
  const entries = Object.values(S.npcPairRelations).filter((r) => r.first == id || r.second == id);
  if (!entries.length) return "";
  return `<details class="chat-more"><summary>Relações com outros personagens</summary><p><small>${entries.map((r) => {
    const other = r.first == id ? r.second : r.first;
    const label = r.affinity >= 8 ? "aliados" : r.affinity <= -8 ? "em conflito" : r.dynamics;
    return `${esc(N[other]?.[0] || other)}: ${esc(label)} (${r.affinity > 0 ? "+" : ""}${r.affinity})`;
  }).join("<br>")}</small></p></details>`;
}

function recordCentralEvent(type, title, detail, characters = [], result = "") {
  if (!S) return;
  ensureLivingWorld();
  const event = { id: `live:${S.day}:${S.t}:${S.livingWorld.events.length}`, day: S.day, time: TM[S.t] || "Manhã", type, title, detail, characters: [...new Set(characters)], result, location: S.loc };
  S.centralEvents = Array.isArray(S.centralEvents) ? S.centralEvents : [];
  const duplicate = S.centralEvents.some((entry) =>
    entry && entry.day == event.day && entry.type == event.type && entry.title == event.title,
  );
  if (!duplicate) {
    S.centralEvents.push(event);
    S.centralEvents = S.centralEvents.slice(-80);
  }
  S.livingWorld.events.push(event);
  S.livingWorld.events = S.livingWorld.events.slice(-30);
  recordWorldEvent(type, title, detail, characters);
  if (typeof recordJournalEvent == "function") recordJournalEvent(type, title, detail, characters, result);
  if (typeof recordNarrativeFact == "function" && [
    "decisão pessoal",
    "decisão social",
    "missao",
    "missão",
    "conflito",
    "promessa",
    "traicao",
    "traição",
    "história de clã",
  ].includes(type)) {
    recordNarrativeFact(`evento:${type}:${S.day}:${S.t}`, detail, characters, /miss|clã|trai|promessa|conflito/i.test(type) ? 5 : 4);
  }
  return event;
}

function simulateNpcRelationships() {
  ensureLivingWorld();
  if (S.livingWorld.lastIndependentDay == S.day) return;
  S.livingWorld.lastIndependentDay = S.day;
  const keys = Object.keys(S.npcPairRelations);
  if (!keys.length) return;
  const key = P(keys);
  const r = S.npcPairRelations[key];
  if (!r || ew().dead[r.first] || ew().dead[r.second]) return;
  const personalities = [personalityOf(r.first), personalityOf(r.second)];
  const positive = personalities[0].temperamento.includes("Gentil") || personalities[1].temperamento.includes("Calmo");
  const shift = positive ? R(1, 2) : R(-1, 1);
  r.affinity = Math.max(-20, Math.min(20, r.affinity + shift));
  r.trust = Math.max(-10, Math.min(10, r.trust + (shift > 0 ? 1 : shift < 0 ? -1 : 0)));
  r.day = S.day;
  r.dynamics = r.affinity >= 8 ? "amizade em crescimento" : r.affinity <= -8 ? "rivalidade ativa" : shift > 0 ? "aproximação gradual" : "distância cautelosa";
  S.livingWorld.npcActions++;
  recordCentralEvent(
    "relações entre NPCs",
    `${N[r.first]?.[0] || r.first} e ${N[r.second]?.[0] || r.second}: ${r.dynamics}`,
    shift > 0
      ? "Eles resolveram uma tarefa juntos e passaram a confiar um pouco mais um no outro."
      : shift < 0
        ? "Uma divergência mudou a forma como se aproximam. O conflito ainda não ficou conhecido por toda a vila."
        : "A convivência continuou sem grandes mudanças.",
    [r.first, r.second],
    `Afinidade independente ${r.affinity > 0 ? "+" : ""}${r.affinity}.`,
  );
}

function offerLivingEvent() {
  ensureLivingWorld();
  if (S.livingEvent || S.day - (S.livingEventHistory.at(-1)?.day || -10) < 2) return false;
  const people = pres(S.loc).filter((id) => N[id] && !ew().dead[id] && !factionContactBlockedForEvents(id));
  if (!people.length || Math.random() >= 0.38) return false;
  const id = P(people);
  const stage = relationshipStageOf(id);
  if (stage.level < 1 && Math.random() < 0.7) return false;
  const p = personalityOf(id);
  const templates = [
    { id: "care", title: "Uma preocupação silenciosa", text: `${N[id][0]} procura você depois de notar sua ausência. ${p.demonstra}.`, npc: id },
    { id: "training", title: "Convite de treino", text: `${N[id][0]} sugere treinar em ${L[S.loc]?.[1] || "um local próximo"}. Pede atenção, não apenas força.`, npc: id },
    { id: "conversation", title: "Uma conversa pessoal", text: `${N[id][0]} parece disposto(a) a falar sobre ${p.objetivo.toLowerCase()}, mas espera que você escute antes de responder.`, npc: id },
  ];
  S.livingEvent = P(templates);
  S.livingEvent.day = S.day;
  S.livingEvent.stage = stage.name;
  remember(id, "acontecimento espontâneo", S.livingEvent.text, { sharedMoments: 1 });
  recordCentralEvent("evento espontâneo", S.livingEvent.title, S.livingEvent.text, [id], "O encontro foi oferecido com base no horário, local e vínculo.");
  return true;
}

function resolveLivingEvent(choice) {
  const event = S.livingEvent;
  if (!event) return;
  const id = event.npc;
  if (choice == 0) {
    remember(id, "presença", `Você ficou com ${N[id][0]} e respondeu à situação com atenção.`, { affinity: 3, trust: 1, respect: 1, sharedMoments: 1 });
    gain(event.id == "training" ? 8 : 5);
    recordCentralEvent("decisão pessoal", `${event.title}: você permaneceu`, "A atenção oferecida mudou a conversa e confirmou que vocês podem contar um com o outro.", [id], "Afinidade e confiança aumentaram.");
  } else {
    remember(id, "ausência", `Você decidiu não responder ao pedido de ${N[id][0]} neste momento.`, { affinity: -1, trust: -1 });
    recordCentralEvent("decisão pessoal", `${event.title}: você se afastou`, "O momento passou sem resposta imediata. A memória pode influenciar futuras aproximações.", [id], "O vínculo perdeu um pequeno nível de confiança.");
  }
  S.livingEventHistory.push({ id: event.id, day: S.day });
  S.livingEventHistory = S.livingEventHistory.slice(-20);
  S.livingEvent = null;
  tick(1);
  render();
}

function livingEventPanel() {
  const event = S.livingEvent;
  if (!event) return "";
  return `<div class="world living-event"><b>🌿 ${esc(event.title)}</b><br>${esc(event.text)}<small>· Contexto: ${TM[S.t]} · ${L[S.loc]?.[1] || "local atual"} · vínculo: ${esc(event.stage)}</small><div class="g">${btn("Ficar e ouvir<small>Fortalece o vínculo</small>", "resolveLivingEvent(0)", "p")}${btn("Responder depois<small>Consome um período</small>", "resolveLivingEvent(1)")}</div></div>`;
}

function livingWorldDay() {
  ensureLivingWorld();
  simulateNpcRelationships();
  simulateTeamDynamics();
  if (Math.random() < 0.22) offerLivingEvent();
}

function simulateTeamDynamics() {
  const team = (S.team || []).filter((id) => N[id] && !ew().dead[id]);
  if (team.length < 2) return;
  const pair = team.length == 2
    ? `${team[0]}:${team[1]}`
    : `${team[0]}:${team[1]}:${team[2]}`;
  const key = `team:${pair}`;
  S.livingWorld.teamDynamics = S.livingWorld.teamDynamics && typeof S.livingWorld.teamDynamics == "object"
    ? S.livingWorld.teamDynamics
    : {};
  const previous = S.livingWorld.teamDynamics[key] || { day: 0, harmony: 3, disagreements: 0 };
  if (previous.day == S.day) return;
  const averageTrust = team.reduce((total, id) => total + bondOf(id).trust, 0) / team.length;
  const shift = averageTrust >= 4 ? R(1, 2) : averageTrust >= 1 ? R(0, 1) : R(-1, 0);
  previous.harmony = Math.max(-5, Math.min(10, (previous.harmony || 0) + shift));
  previous.day = S.day;
  if (shift < 0) previous.disagreements = (previous.disagreements || 0) + 1;
  S.livingWorld.teamDynamics[key] = previous;
  const names = team.map((id) => N[id][0]).join(" e ");
  recordCentralEvent(
    "equipe",
    shift >= 1 ? "A equipe encontra um ritmo" : shift < 0 ? "Uma divergência na equipe" : "Rotina da equipe",
    shift >= 1
      ? `${names} passam o dia afinando seus papéis. A cooperação responde melhor às diferenças pessoais.`
      : shift < 0
        ? `${names} discordam sobre a forma de agir. A tensão não impede o trabalho, mas exige conversa.`
        : `${names} mantêm a rotina sem uma mudança profunda na confiança.`,
    team,
    `Coesão da equipe ${previous.harmony >= 0 ? "+" : ""}${previous.harmony}.`,
  );
}

function livingWorldJournalPanel() {
  ensureLivingWorld();
  const events = (S.livingWorld.events || []).slice().reverse().slice(0, 12);
  if (!events.length) return '<div class="world"><b>Vida de Konoha</b><br><small>Nenhuma relação independente ou decisão da vila foi registrada ainda.</small></div>';
  return `<h4>Vida e mundo vivo</h4><div class="g">${events.map((event) => `<div class="world"><b>Dia ${event.day} · ${esc(event.time)} · ${esc(event.title)}</b><br><small>${esc(event.type)}${event.location ? ` · ${esc(L[event.location]?.[1] || event.location)}` : ""}${event.characters?.length ? ` · ${event.characters.map((id) => esc(N[id]?.[0] || id)).join(", ")}` : ""}</small><br>${esc(event.detail)}${event.result ? `<br><small>Consequência: ${esc(event.result)}</small>` : ""}</div>`).join("")}</div>`;
}
