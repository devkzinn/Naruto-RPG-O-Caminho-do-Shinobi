/* Direção narrativa e tática. O estado é serializado junto à jornada. */
const DIRETOR_CENARIOS = {
  ajuda: { title: 'Pedido de apoio', days: 3, priority: 3, accept: 'Ajudar', decline: 'Deixar passar' },
  treino: { title: 'Convite para treinar', days: 2, priority: 2, accept: 'Aceitar treino', decline: 'Recusar' },
  desafio: { title: 'Desafio do rival', days: 3, priority: 3, accept: 'Aceitar desafio', decline: 'Recusar' },
  crise: { title: 'Tensão na fronteira', days: 4, priority: 5, accept: 'Investigar a situação', decline: 'Deixar a patrulha agir' },
  resgate: { title: 'Patrulha desaparecida', days: 3, priority: 5, accept: 'Procurar a patrulha', decline: 'Informar que não pode ajudar' },
  reencontro: { title: 'Reencontro na vila', days: 3, priority: 2, accept: 'Conversar', decline: 'Seguir caminho' },
  festival: { title: 'Lanternas na praça', days: 2, priority: 1, accept: 'Participar', decline: 'Continuar a rotina' },
  descoberta: { title: 'Rumor sobre uma ruína', days: 4, priority: 4, accept: 'Examinar os registros', decline: 'Ignorar o rumor' },
  noticias: { title: 'Notícias de outra vila', days: 4, priority: 2, accept: 'Ler o relatório', decline: 'Deixar para depois' },
  conciliacao: { title: 'Uma tentativa de reconciliação', days: 3, priority: 3, accept: 'Ouvir a proposta', decline: 'Manter distância' },
  discussao: { title: 'Uma divergência na equipe', days: 2, priority: 3, accept: 'Medir a situação', decline: 'Deixar que resolvam' },
  traicao: { title: 'Informação comprometida', days: 3, priority: 5, accept: 'Investigar os registros', decline: 'Alertar a vila' },
  lendario: { title: 'Um mestre na estrada', days: 2, priority: 2, accept: 'Aceitar a orientação', decline: 'Seguir viagem' },
};

function ensureDirector() {
  if (!S) return null;
  const object = (x) => x && typeof x == 'object' && !Array.isArray(x) ? x : {};
  const d = S.director = object(S.director);
  d.queue = (Array.isArray(d.queue) ? d.queue : []).filter(e => e && DIRETOR_CENARIOS[e.kind] && typeof e.id == 'string' && /^\d+:[a-z]+$/.test(e.id) && Number.isFinite(e.expires)).slice(-5);
  d.history = (Array.isArray(d.history) ? d.history : []).filter(e => e && typeof e.kind == 'string').slice(-40);
  d.npcs = object(d.npcs);
  d.rivals = object(d.rivals);
  d.places = object(d.places);
  d.socialPairs = object(d.socialPairs);
  d.honors = (Array.isArray(d.honors) ? d.honors : []).filter(h => h && typeof h.title == 'string').slice(-20);
  if (d.places.ruinas && (typeof d.places.ruinas != 'object' || Array.isArray(d.places.ruinas))) delete d.places.ruinas;
  d.operations = (Array.isArray(d.operations) ? d.operations : []).filter(e => e && typeof e.kind == 'string').slice(-20);
  d.lastDay = Math.max(0, Number(d.lastDay) || 0);
  return d;
}

const directorClamp = (n, min, max) => Math.max(min, Math.min(max, n));
function directorNpc(id) {
  const d = ensureDirector();
  if (!d.npcs[id] || typeof d.npcs[id] != 'object' || Array.isArray(d.npcs[id])) {
    const profiles = {
      naruto: [8, 3, 'impulsivo'], sasuke: [3, 8, 'competitivo'], shikamaru: [2, 10, 'estrategico'],
      sakura: [4, 8, 'cuidadoso'], kakashi: [3, 10, 'estrategico'], hinata: [3, 7, 'cuidadoso'],
      lee: [9, 3, 'competitivo'], neji: [4, 9, 'competitivo'], kiba: [9, 3, 'impulsivo'],
    };
    const p = profiles[id] || [4, 6, 'metodico'];
    d.npcs[id] = { initiative: p[0], planning: p[1], style: p[2], mood: 'calmo', xp: 0, level: 1, lastDay: S.day, memories: [] };
  }
  const n = d.npcs[id];
  n.memories = Array.isArray(n.memories) ? n.memories.filter(m => m && typeof m.action == 'string' && Number.isFinite(m.day)).slice(-8) : [];
  n.initiative = directorClamp(Number(n.initiative) || 4, 1, 10);
  n.planning = directorClamp(Number(n.planning) || 6, 1, 10);
  n.level = directorClamp(Number(n.level) || 1, 1, 20);
  n.xp = directorClamp(Number(n.xp) || 0, 0, 456);
  return n;
}

function directorRemember(id, action, mood) {
  const n = directorNpc(id);
  n.mood = mood;
  n.memories.push({ day: S.day, action });
  n.memories = n.memories.slice(-8);
}

function directorNpcDecision(id, available) {
  const n = directorNpc(id);
  const peers = available.filter(other => other != id && homeOf(other) == homeOf(id));
  const injured = Object.keys(ew().hurt).filter(other => N[other] && !ew().dead[other]);
  const options = [
    { action: 'treino', score: n.initiative + (n.style == 'competitivo' ? 4 : 0) },
    { action: 'planejamento', score: n.planning + (n.style == 'estrategico' ? 4 : 0) },
  ];
  if (injured.length) options.push({ action: 'apoio', score: n.style == 'cuidadoso' ? 16 : 2 });
  if (peers.length) options.push({ action: 'convivio', score: n.style == 'impulsivo' ? 9 : 5 });
  const choice = options.map(o => ({ ...o, score: o.score + Math.random() * 3 })).sort((a,b) => b.score - a.score)[0].action;
  if (choice == 'treino') {
    n.xp = (Number(n.xp) || 0) + 3;
    n.level = Math.min(20, 1 + Math.floor(n.xp / 24));
  } else if (choice == 'apoio') {
    n.supported = injured[0];
    n.xp = (Number(n.xp) || 0) + 1;
  } else if (choice == 'convivio') {
    const other = P(peers), key = [id, other].sort().join(':');
    const d = ensureDirector();
    const relation = d.socialPairs ||= {};
    const pair = relation[key] ||= { affinity: 0, day: 0 };
    const shift = n.style == 'competitivo' && directorNpc(other).style == 'competitivo' ? -1 : 1;
    pair.affinity = directorClamp((Number(pair.affinity) || 0) + shift, -10, 10);
    pair.day = S.day;
    const keys = Object.keys(relation);
    if (keys.length > 80) delete relation[keys[0]];
    n.met = other;
  }
  n.lastDay = S.day;
  directorRemember(id, { treino: 'treinou por conta própria', planejamento: 'revisou os planos de patrulha', apoio: 'prestou apoio a um ferido', convivio: 'conversou com um colega' }[choice], choice == 'treino' ? 'determinado' : 'ocupado');
}

function directorHistory(event, outcome) {
  const d = ensureDirector();
  d.history.push({ kind: event.kind, day: S.day, outcome, npc: event.npc || '' });
  d.history = d.history.slice(-40);
}

function directorDay() {
  const d = ensureDirector();
  if (!d || d.lastDay >= S.day) return;
  d.lastDay = S.day;
  d.queue = d.queue.filter(e => {
    if (e.expires >= S.day) return true;
    directorHistory(e, 'expirou');
    if (e.kind == 'crise' || e.kind == 'resgate') {
      S.politics.k = 'cautelosa';
      S.economy.supplies = Math.max(0, (S.economy.supplies || 100) - 3);
    }
    return false;
  });
  if (S.rk < 1) return;
  const available = Object.keys(N).filter(id => !ew().dead[id] && !ew().hurt[id] && !ew().away[id] && !factionContactBlockedForEvents(id));
  // NPCs train and form plans on their own. Limit the sample per day.
  const sample = available.length ? P(available) : null;
  if (sample) {
    directorNpcDecision(sample, available);
  }
  for (const [id, rival] of Object.entries(d.rivals)) {
    if (!N[id] || ew().dead[id] || !rival) continue;
    // Growth follows elapsed training and has a fixed ceiling independent of the player.
    if (!ew().hurt[id] && !ew().away[id] && S.day % 3 == 0) {
      rival.training = Math.min(240, (Number(rival.training) || 0) + 1);
      rival.level = Math.min(20, 1 + Math.floor(rival.training / 8));
      if (rival.level >= 8) rival.rank = 'Chunin';
    }
  }
  if (d.queue.length || S.activeContract || S.assignment?.status == 'active' || S.urgent || B || M || X || S.livingEvent || S.sideEvent) return;
  const nearby = pres(S.loc).filter(id => available.includes(id));
  const candidates = [];
  const add = (kind, npc, weight) => {
    if (d.history.some(e => e.kind == kind && S.day - e.day < 7)) return;
    candidates.push({ kind, npc: npc || '', weight: weight * (0.75 + Math.random() * 0.5) });
  };
  if (nearby.length) {
    const id = P(nearby), bond = bondOf(id);
    if (bond.trust >= 1) add('ajuda', id, 3);
    if (directorNpc(id).initiative >= 5 || bond.trust >= 2) add('treino', id, 2);
    if (d.rivals[id] || bond.rivalry >= 2 || (S.rk >= 1 && ['sasuke','lee','neji','kiba'].includes(id))) add('desafio', id, 4);
    if (bond.trust >= 3) add('reencontro', id, 2);
    if (bond.resentment >= 2 || bond.trust < 0) add('conciliacao', id, 3);
    if (S.rk >= 2 && S.lv >= 8 && ['kakashi','jiraiya','tsunade'].includes(id) && S.day % 11 == 0) add('lendario', id, 2);
  }
  if ((S.team || []).length >= 2 && (S.livingWorld?.teamDynamics && Object.values(S.livingWorld.teamDynamics).some(t => t.harmony < 0))) add('discussao', '', 4);
  if (S.politics.f == 'fronteiras tensas') add('noticias', '', 3);
  if (S.rk >= 2 && S.worldConsequences?.factions?.akatsuki >= 65) add('traicao', '', 5);
  if (S.rk >= 2 && (S.rep < 40 || S.politics.f == 'fronteiras tensas' || S.worldConsequences?.warPressure)) add('crise', '', 5);
  if (S.missionHistory?.slice(-3).some(m => m && /resgate|patrulha/i.test(m.title)) || Object.keys(ew().hurt).length) add('resgate', '', 5);
  if (S.day % 6 == 0 && ['academia', 'mercado', 'ichiraku', 'torre'].includes(S.loc)) add('festival', '', 1);
  if (S.rk >= 1 && S.day >= 5 && !d.places.ruinas) add('descoberta', '', 2);
  if (!candidates.length || Math.random() > 0.48) return;
  candidates.sort((a, b) => b.weight - a.weight);
  const c = candidates[0], spec = DIRETOR_CENARIOS[c.kind];
  d.queue.push({ id: `${S.day}:${c.kind}`, kind: c.kind, npc: c.npc, location: S.loc, day: S.day, expires: S.day + spec.days, priority: spec.priority });
}

function directorResolve(id, accept) {
  const d = ensureDirector(), event = d?.queue.find(e => e.id == id);
  if (!event || S.day > event.expires || S.activeContract || S.assignment?.status == 'active' || B || M || X) return;
  d.queue = d.queue.filter(e => e.id != id);
  directorHistory(event, accept ? 'aceito' : 'recusado');
  const npc = N[event.npc]?.[0] || 'a patrulha';
  if (accept) {
    if (event.npc) {
      remember(event.npc, 'decisão social', `Você aceitou: ${DIRETOR_CENARIOS[event.kind].title}.`, { affinity: 2, trust: 1 });
      directorRemember(event.npc, DIRETOR_CENARIOS[event.kind].title, 'satisfeito');
    }
    if (event.kind == 'desafio') {
      const r = d.rivals[event.npc] ||= { training: 0, level: 1, rank: 'Genin', wins: 0, losses: 0, stage: 'competição' };
      r.stage = r.wins >= 3 ? 'respeito mútuo' : 'competição';
      startDirectorDuel(event.npc);
      return;
    } else if (event.kind == 'crise' || event.kind == 'resgate') {
      // Follow-up is a playable operation using the existing contract engine.
      startDirectorOperation(event.kind == 'crise' ? 'diplomacia' : 'resgate');
      return;
    } else if (event.kind == 'descoberta') {
      d.places.ruinas = { found: S.day, visits: 0 };
      recordJournalEvent('exploração', 'Ruínas identificadas', 'Os registros revelaram um caminho até ruínas antigas.', [], 'Ponto de interesse disponível na exploração.');
    } else if (event.kind == 'ajuda') {
      startDirectorOperation('resgate'); return;
    } else if (event.kind == 'traicao') {
      startDirectorOperation('inteligencia'); return;
    } else if (event.kind == 'conciliacao' && event.npc) {
      const bond = bondOf(event.npc); bond.resentment = Math.max(0, bond.resentment - 2);
    } else if (event.kind == 'discussao') {
      (S.team || []).forEach(id => remember(id, 'equipe', 'Você mediou uma divergência da equipe.', { trust: 1 }));
      Object.values(S.livingWorld?.teamDynamics || {}).forEach(t => { t.harmony = Math.max(0, t.harmony || 0); });
    } else if (event.kind == 'lendario') { gain(12); S.ck = Math.min(S.mc, S.ck + 5); }
    else if (event.kind == 'noticias') { recordJournalEvent('política', 'Relatório da fronteira', 'As rotas comerciais estão sob tensão. A diplomacia pode reduzir o risco.'); }
    else if (event.kind == 'treino') { gain(8); S.fatigue = Math.min(100, (S.fatigue || 0) + 6); }
    else if (event.kind == 'festival') { S.estresse = Math.max(0, (S.estresse || 0) - 8); }
  }
  recordJournalEvent('direção', DIRETOR_CENARIOS[event.kind].title, `${accept ? 'Você aceitou' : 'Você recusou'} a oportunidade relacionada a ${npc}.`, event.npc ? [event.npc] : []);
  tick(1); render();
}

function directorPanel() {
  const d = ensureDirector();
  const events = d.queue.filter(e => e.expires >= S.day);
  if (!events.length) return '';
  return `<section class="director-feed"><h4>Ocorrências da jornada</h4>${events.map(e => {
    const spec = DIRETOR_CENARIOS[e.kind], name = N[e.npc]?.[0];
    return `<article class="world director-card"><small>${esc(L[e.location]?.[1] || 'Mundo')} · até dia ${e.expires}</small><b>${esc(spec.title)}</b><p>${esc(name ? `${name} está envolvido nesta ocorrência. ${personalityOf(e.npc).objetivo}.` : 'A situação exige uma decisão da jornada.')}</p><div class="row">${btn(spec.accept, `directorResolve('${e.id}',true)`, 'p')}${btn(spec.decline, `directorResolve('${e.id}',false)`)}</div></article>`;
  }).join('')}</section>`;
}

const DIRECTOR_OPERATIONS = {
  diplomacia: { label: 'Diplomacia', goal: 'deliver', title: 'Acordo na fronteira', scenes: ['Duas delegações discordam sobre a passagem de suprimentos.', 'Uma concessão pode romper a confiança de uma das partes.'], choices: [['Ouvir as duas delegações', 'car', 'dialogue'], ['Conferir os termos do acordo', 'int', 'verify'], ['Garantir uma retirada segura', 'vel', 'withdraw']] },
  resgate: { label: 'Resgate', goal: 'rescue', title: 'Busca pela patrulha', scenes: ['A patrulha deixou sinais perto da fronteira.', 'O rastro se divide e o tempo está acabando.'], choices: [['Reconstruir o rastro', 'int', 'track'], ['Localizar chakra aliado', 'nin', 'sense'], ['Abrir caminho rapidamente', 'tai', 'clear']] },
  rastreamento: { label: 'Rastreamento', goal: 'retrieve', title: 'Rastros na floresta', scenes: ['Marcas recentes atravessam a trilha.', 'O rastro se mistura a pegadas antigas.'], choices: [['Comparar marcas', 'int', 'track'], ['Seguir pela copa', 'vel', 'canopy'], ['Detectar chakra residual', 'nin', 'sense']] },
  sabotagem: { label: 'Sabotagem', goal: 'deliver', title: 'Interromper o posto clandestino', scenes: ['Um posto clandestino sustenta incursões na região.', 'A operação precisa interromper os suprimentos sem ferir moradores.'], choices: [['Mapear o abastecimento', 'int', 'verify'], ['Desativar os selos', 'nin', 'seal'], ['Retirar os trabalhadores', 'car', 'withdraw']] },
  cacada: { label: 'Caçada', goal: 'protect', title: 'Conter a ameaça na estrada', scenes: ['Um adversário ameaça viajantes na estrada.', 'O alvo tenta atrair a equipe para longe dos civis.'], choices: [['Prever a rota do alvo', 'int', 'track'], ['Proteger os viajantes', 'tai', 'guard'], ['Cortar a retirada', 'vel', 'canopy']] },
  guerra: { label: 'Guerra', goal: 'protect', title: 'Defesa de múltiplos postos', scenes: ['Dois postos pedem reforços ao mesmo tempo.', 'A equipe precisa manter uma rota de evacuação.'], choices: [['Distribuir os aliados', 'int', 'verify'], ['Manter a linha defensiva', 'tai', 'guard'], ['Coordenar a evacuação', 'car', 'withdraw']] },
  secreta: { label: 'Operação secreta', goal: 'retrieve', title: 'Arquivo da fronteira', scenes: ['Um arquivo reservado foi levado a um posto vigiado.', 'Uma patrulha muda de rota antes da retirada.'], choices: [['Ler a escala da patrulha', 'int', 'verify'], ['Avançar sem ruído', 'vel', 'canopy'], ['Desfazer a barreira de chakra', 'nin', 'seal']] },
  inteligencia: { label: 'Inteligência', goal: 'deliver', title: 'Relatórios contraditórios', scenes: ['Mensageiros entregam relatos incompatíveis.', 'Uma informação pode comprometer a missão seguinte.'], choices: [['Cruzar os registros', 'int', 'verify'], ['Entrevistar mensageiros', 'car', 'dialogue'], ['Verificar o sinal de chakra', 'nin', 'sense']] },
};

function installDirectorOperations() {
  for (const [id, spec] of Object.entries(DIRECTOR_OPERATIONS)) {
    MISSION_OPERATIONS[id] = { scenes: spec.scenes, choices: spec.choices };
  }
}

function startDirectorOperation(kind) {
  const spec = DIRECTOR_OPERATIONS[kind];
  if (!spec || S.activeContract || B || M || X || S.assignment?.status == 'active') return false;
  const mission = ['C', spec.title, spec.scenes[0], '', 90, 24, spec.goal, kind];
  beginMultiDayMission(mission, -1, null, [spec.scenes[1], spec.choices.map(([label, stat]) => [label, stat])]);
  return true;
}

function directorOperationResult(title, success) {
  const d = ensureDirector();
  const spec = Object.entries(DIRECTOR_OPERATIONS).find(([, v]) => v.title == title);
  if (!spec || d.operations.some(e => e.title == title && e.day == S.day)) return;
  d.operations.push({ kind: spec[0], title, day: S.day, success });
  d.operations = d.operations.slice(-20);
  if (success) {
    changeFactionStanding('konoha', 2, title);
    if (spec[0] == 'diplomacia') S.politics.f = 'trégua frágil';
    if (spec[0] == 'resgate') (S.team || []).forEach(id => remember(id, 'salvamento', title, { trust: 1, affinity: 2 }));
    if (spec[0] == 'guerra') {
      const world = worldConsequences();
      world.villageSafety = clampWorldValue(world.villageSafety + 4);
      world.villageTrust = clampWorldValue(world.villageTrust + 2);
    }
  } else {
    S.politics.k = 'cautelosa';
    S.rep = Math.max(0, (S.rep || 0) - 1);
    if (spec[0] == 'resgate' || spec[0] == 'guerra') {
      (S.team || []).filter(id => N[id] && !ew().dead[id]).forEach(id => {
        remember(id, 'conflito', `A operação ${title} terminou sob pressão.`, { trust: -1 });
      });
    }
    if (spec[0] == 'resgate' || spec[0] == 'guerra') {
      const q = d.queue;
      if (!q.some(e => e.kind == 'crise')) q.push({ id: `${S.day}:crise`, kind: 'crise', npc: '', location: S.loc, day: S.day, expires: S.day + 4, priority: 5 });
    }
  }
  recordJournalEvent('operação', title, success ? 'Operação concluída.' : 'A operação terminou em retirada.', S.team || [], success ? 'A situação regional melhorou.' : 'A vila reavaliará a situação.');
}

function startDirectorDuel(id) {
  if (!N[id] || B || M || X || S.activeContract) return;
  const d = ensureDirector(), rival = d.rivals[id] ||= { training: 0, level: 1, rank: 'Genin', wins: 0, losses: 0, stage: 'competição' };
  const level = Number(rival.level) || 1;
  const profile = directorNpc(id);
  rival.identity = N[id][0];
  rival.specialty = N[id][5]?.[0] || 'tai';
  rival.goals = personalityOf(id).objetivo;
  rival.attributes ||= { vitality: 35 + level * 5, attack: 5 + level * 2, planning: profile.planning, initiative: profile.initiative };
  rival.techniques ||= [rival.specialty];
  rival.team = (S.team || []).includes(id) ? 'Sua equipe' : 'Equipe independente';
  rival.reputation = Math.min(100, (Number(rival.training) || 0) / 3);
  rival.attributes.vitality = 35 + level * 5;
  rival.attributes.attack = 5 + level * 2;
  fight([N[id][0], rival.attributes.vitality, rival.attributes.attack, null, false], {
    sp: true,
    win: () => { rival.wins++; rival.stage = rival.wins >= 3 ? 'respeito mútuo' : 'competição'; remember(id, 'duelo', 'Você venceu o desafio.', { rivalry: 1, respect: 1 }); },
    loss: () => { rival.losses++; rival.stage = 'competição'; },
  });
}

function directorExplore(approach = 'inscricoes') {
  const d = ensureDirector(), ruins = d.places.ruinas;
  if (!ruins || B || M || X || S.activeContract || (ruins.visits || 0) >= 3) return;
  if (!['floresta', 'ruinas'].includes(S.loc)) return log('Viaje até a Floresta de Konoha ou às Ruínas do Redemoinho para explorar.', 'sys');
  if (!['inscricoes', 'deposito', 'trilha'].includes(approach)) return;
  ruins.visits = (ruins.visits || 0) + 1;
  const stat = { inscricoes: 'int', deposito: 'tai', trilha: 'vel' }[approach];
  const success = R(1, 20) + S[stat] >= 13 + (ruins.visits - 1);
  if (success) {
    if (approach == 'deposito') S.ryo += 15;
    else if (approach == 'inscricoes') { gain(8); S.ck = Math.min(S.mc, S.ck + 5); }
    else { S.ryo += 7; gain(5); }
  } else S.fatigue = Math.min(100, (S.fatigue || 0) + 8);
  recordJournalEvent('exploração', 'Expedição às ruínas', success ? `Você concluiu a exploração de ${approach}.` : 'O terreno exigiu um retorno cauteloso.');
  tick(1); render();
}

function directorRegionPanel() {
  const d = ensureDirector(), ruins = d.places.ruinas;
  if (!ruins) return '';
  const nearby = ['floresta', 'ruinas'].includes(S.loc);
  return `<section class="director-feed"><h4>Locais descobertos</h4><div class="world director-card"><small>Expedição independente · descoberta no dia ${Math.max(1, Number(ruins.found) || 1)}</small><b>Ruínas do Redemoinho</b><p>Os registros indicam inscrições e depósitos antigos. Cada expedição exige um período.</p><small>${Number(ruins.visits) || 0}/3 expedições realizadas</small><div class="row">${nearby ? ['inscricoes','deposito','trilha'].map((a,i) => btn(['Estudar inscrições','Examinar depósito','Seguir a trilha'][i], `directorExplore('${a}')`, ruins.visits < 3 ? 'p' : 'lock')).join('') : btn('Viajar à floresta', "travelTo('floresta')", 'p')}</div></div></section>`;
}

function directorGoalsPanel() {
  const d = ensureDirector();
  const goals = [];
  if (d.queue.length) goals.push(['Agora', 'Responder à ocorrência disponível no mapa.']);
  if (S.rk < 3) goals.push(['Progressão', `Avançar para ${RK[S.rk + 1]}.`]);
  const rival = Object.entries(d.rivals).sort((a,b) => (b[1].wins || 0) - (a[1].wins || 0))[0];
  if (rival) goals.push(['Rivalidade', `${N[rival[0]]?.[0] || rival[0]} · ${rival[1].stage} · ${rival[1].wins} vitória(s), ${rival[1].losses} derrota(s) em seus desafios.`]);
  if (d.places.ruinas && d.places.ruinas.visits < 3) goals.push(['Exploração', 'Explorar as ruínas descobertas.']);
  if (!goals.length) goals.push(['Jornada', 'Treinar ou aceitar uma missão para avançar.']);
  return `<section class="director-feed"><h4>Objetivos da jornada</h4>${goals.slice(0, 4).map(([label, text]) => `<div class="world director-card"><small>${esc(label)}</small><b>${esc(text)}</b></div>`).join('')}${d.places.ruinas ? `<div class="row">${btn('Explorar ruínas', 'directorExplore()', d.places.ruinas.visits < 3 ? 'p' : 'lock')}</div>` : ''}</section>`;
}

function directorHonorPanel() {
  const d = ensureDirector();
  if (!d.honors.length) return '';
  return `<section class="director-feed"><h4>Conquistas e títulos</h4>${d.honors.map(h => `<div class="world director-card"><small>Dia ${Number(h.day) || 1}</small><b>${esc(h.title)}</b><p>${esc(h.detail || '')}</p></div>`).join('')}</section>`;
}

function directorDashboard() {
  const recent = (S.journal || []).filter(e => e && typeof e.title == 'string').slice(-3).reverse();
  const team = (S.team || []).filter(id => N[id]).map(id => N[id][0]).join(' · ');
  return `<section class="director-dashboard" aria-label="Resumo da jornada"><div class="director-location"><small>Localização</small><b>${esc(L[S.loc]?.[1] || 'Konoha')}</b><span>Dia ${S.day} · ${esc(TM[S.t] || '')}</span></div><div class="director-location"><small>Equipe</small><b>${esc(team || 'Sem aliados')}</b><span>${(S.team || []).length}/2 integrantes</span></div>${recent.length ? `<details class="director-recent"><summary>Últimos acontecimentos</summary>${recent.map(e => `<p><small>Dia ${Number(e.day) || 1}</small> ${esc(e.title)}</p>`).join('')}</details>` : ''}</section>`;
}

function directorOperationsPanel() {
  if (S.rk < 1) return '';
  const d = ensureDirector();
  const available = Object.entries(DIRECTOR_OPERATIONS).filter(([id]) =>
    !d.operations.some(e => e.kind == id && S.day - e.day < 4));
  return `<section class="director-feed"><h4>Operações especiais</h4><p>Escolha uma operação de campo. Cada uma oferece decisões próprias e pode alterar a situação regional.</p><div class="g">${available.map(([id, spec]) => btn(`${esc(spec.label)}<small>${esc(spec.title)}</small>`, `startDirectorOperation('${id}')`, S.activeContract || B || M || X || S.assignment?.status == 'active' ? 'lock' : '')).join('')}</div></section>`;
}

function directorNpcPanel(id) {
  const d = ensureDirector(), n = d.npcs[id], r = d.rivals[id];
  const eligible = S.rk >= 1 && ['naruto','sasuke','lee','neji','kiba','shikamaru'].includes(id);
  const peers = Object.entries(d.socialPairs).filter(([key, pair]) => key.split(':').includes(id) && pair && Number.isFinite(pair.affinity));
  if (!n && !r && !eligible && !peers.length) return '';
  return `<details class="chat-more"><summary>Atividade recente</summary><p><small>${n && Array.isArray(n.memories) ? `Humor: ${esc(n.mood)} · nível de treino ${Number(n.level) || 1}<br>${n.memories.filter(Boolean).map(m => `Dia ${Number(m.day) || 1}: ${esc(m.action)}`).join('<br>')}` : ''}${r ? `<br>Rivalidade: ${esc(r.stage)} · ${Number(r.wins) || 0} vitória(s) suas e ${Number(r.losses) || 0} derrota(s) · ${esc(r.rank)} nível ${Number(r.level) || 1}.` : ''}${peers.map(([key, pair]) => { const other = key.split(':').find(x => x != id); return `<br>${esc(N[other]?.[0] || other)} · convivência ${pair.affinity}`; }).join('')}</small></p>${eligible ? btn('Propor duelo amistoso', `startDirectorDuel('${id}')`, 'p') : ''}</details>`;
}

const TACTICAL_STANCES = {
  equilibrada: { label: 'Equilibrada', attack: 1, defense: 1, cost: 1 },
  ofensiva: { label: 'Ofensiva', attack: 1.18, defense: 1.18, cost: 1 },
  defensiva: { label: 'Defensiva', attack: 0.88, defense: 0.76, cost: 1 },
  concentracao: { label: 'Concentração', attack: 0.95, defense: 1.08, cost: 0.8 },
};
function battleStance() { return TACTICAL_STANCES[B?.stance] || TACTICAL_STANCES.equilibrada; }
function setBattleStance(id) {
  if (!B || !TACTICAL_STANCES[id] || B.stance == id) return;
  B.stance = id;
  render();
}
function battleTacticsPanel() {
  if (!B) return '';
  return `<section class="battle-tactics"><h4>Postura de combate</h4><small>A mudança é livre antes da ação. ${esc(battleStance().label)} ativa.</small><div class="row">${Object.entries(TACTICAL_STANCES).map(([id, s]) => btn(s.label, `setBattleStance('${id}')`, (B.stance || 'equilibrada') == id ? 'p' : '')).join('')}</div><h4>Terreno</h4><small>${esc(battleTerrain().label)} · ações de terreno consomem o turno.</small><div class="row">${btn('Usar cobertura', "act('cover')")}${btn('Preparar terreno', "act('terrain')")}</div>${B.team?.length ? `<div class="row">${btn('Ordenar proteção', "act('order','protect')")}${btn('Ordenar distração', "act('order','distract')")}</div>` : ''}</section>`;
}
function battleTerrain() {
  if (['floresta', 'treino', 'bosque'].includes(S.loc)) return { label: 'Floresta', bonus: 0.18 };
  if (['ponte', 'onda', 'rio'].includes(S.loc)) return { label: 'Margem de água', bonus: 0.12 };
  return { label: 'Terreno aberto', bonus: 0.08 };
}

function directorFieldChoice(contract, choice, success) {
  if (!DIRECTOR_OPERATIONS[contract.style]) return;
  const field = contract.field || (contract.field = { pressure: 25, safeguards: 0, routes: 0 });
  const effect = {
    dialogue: [-8, 1, 0], verify: [-5, 0, 1], withdraw: [-6, 2, 0],
    track: [-7, 0, 2], sense: [-4, 0, 2], clear: [-2, 1, 0],
    canopy: [-8, 0, 1], seal: [-10, 0, 1], guard: [-4, 2, 0],
  }[choice.id] || [0, 0, 0];
  field.pressure = directorClamp(field.pressure + (success ? effect[0] : 15), 0, 100);
  if (success) {
    field.safeguards += effect[1];
    field.routes += effect[2];
    if (contract.assignments?.length && choice.id == 'guard') {
      for (const a of contract.assignments.filter(a => a.role == 'medicina'))
        S.hp = Math.min(S.mh, S.hp + 3);
    }
  }
  if (field.pressure >= 70) contract.operationAmbush = true;
}

function directorFieldBonus(contract, choice) {
  if (!DIRECTOR_OPERATIONS[contract.style] || !contract.assignments) return 0;
  const defensive = ['guard','withdraw','clear'].includes(choice.id);
  const scouting = ['track','canopy','sense','verify'].includes(choice.id);
  return Math.min(2, contract.assignments.filter(a =>
    defensive ? ['guarda','medicina','apoio'].includes(a.role) : scouting && ['guia','batedor','comunicacao'].includes(a.role)
  ).length);
}

function directorTeamReaction() {
  if (!B?.team?.length || B.autoReaction || S.hp > S.mh * 0.28 || B.tn < 2) return;
  const medic = B.team.find(id => S.teamRoles?.[id] == 'medic');
  const guard = B.team.find(id => ['support','leader'].includes(S.teamRoles?.[id]));
  if (!medic && !guard) return;
  B.autoReaction = true;
  if (medic) {
    const healed = Math.min(S.mh - S.hp, 8 + Math.floor(S.int / 2));
    S.hp += healed;
    log(`🩺 ${esc(N[medic][0])} intervém para tratar seus ferimentos (+${healed} HP).`, 'ok');
  } else {
    B.wallTurns = Math.max(1, B.wallTurns);
    log(`🛡️ ${esc(N[guard][0])} percebe o perigo e cobre sua posição.`, 'ok');
  }
}

function directorOperationPlan(plan) {
  const c = S.activeContract;
  if (!c || c.style != 'guerra' || c.phase != 0 || c.plan || !['defesa','evacuacao','reconhecimento'].includes(plan)) return;
  c.plan = plan;
  c.field = { pressure: 25, safeguards: 0, routes: 0 };
  const team = (S.team || []).filter(id => N[id]);
  c.assignments = team.map((id, i) => ({ id, role: plan == 'defesa' ? (i ? 'apoio' : 'guarda') : plan == 'evacuacao' ? (i ? 'medicina' : 'guia') : (i ? 'comunicacao' : 'batedor') }));
  if (plan == 'defesa') c.field.safeguards += team.length;
  if (plan == 'evacuacao') c.field.pressure = Math.max(0, c.field.pressure - 8);
  if (plan == 'reconhecimento') c.field.routes += team.length;
  save(); render();
}

function directorAssignRole(id, role) {
  const c = S.activeContract;
  if (!c || c.style != 'guerra' || c.phase != 0 || !c.plan || !(S.team || []).includes(id) ||
      !['guarda','guia','batedor','medicina','comunicacao','apoio'].includes(role)) return;
  const assignment = (c.assignments || []).find(a => a.id == id);
  if (!assignment) return;
  assignment.role = role;
  c.field = { pressure: c.plan == 'evacuacao' ? 17 : 25, safeguards: 0, routes: 0 };
  for (const a of c.assignments) {
    if (['guarda','medicina','apoio'].includes(a.role)) c.field.safeguards++;
    if (['guia','batedor','comunicacao'].includes(a.role)) c.field.routes++;
  }
  save(); render();
}

function directorPlanPanel(c) {
  if (c.style != 'guerra') return '';
  if (c.plan) return `<div class="world"><b>Plano da operação · ${esc(c.plan)}</b>${(c.assignments || []).map(a => `<p>${esc(N[a.id]?.[0] || a.id)} · ${esc(a.role)}</p>${c.phase == 0 ? `<div class="row">${['guarda','guia','batedor','medicina','comunicacao','apoio'].map(role => btn(role, `directorAssignRole('${a.id}','${role}')`, role == a.role ? 'p' : '')).join('')}</div>` : ''}`).join('')}</div>`;
  return `<div class="world"><b>Distribuir equipes</b><p>Defina a prioridade antes da primeira etapa.</p><div class="row">${['defesa','evacuacao','reconhecimento'].map(p => btn(p, `directorOperationPlan('${p}')`)).join('')}</div></div>`;
}

function directorCombatAction(type, key, damage) {
  const stance = battleStance();
  let result = damage;
  if (['tai', 'jut', 'bloodline'].includes(type)) {
    result = Math.round(result * stance.attack);
    const previous = B.lastTechnique;
    const combination = previous && B.tn - previous.turn <= 1 &&
      ((previous.type == 'tai' && type == 'jut') ||
       (previous.type == 'jut' && type == 'jut' && previous.element &&
        jutsuElements(key).some(el => el != previous.element)));
    if (combination && !B.comboUsed && result > 0) {
      result += Math.min(12, Math.max(2, Math.round(result * 0.15)));
      B.comboUsed = true;
      log('✨ Combinação executada. A sequência ampliou o impacto.', 'ok');
    }
    B.lastTechnique = { type, turn: B.tn, element: type == 'jut' ? jutsuElements(key)[0] : '' };
  }
  B.observedActions ||= {};
  B.observedActions[type] = (B.observedActions[type] || 0) + 1;
  B.lastPlayerAction = type;
  return result;
}

function directorEnemyRead() {
  const counts = B.observedActions || {};
  const repeated = Object.entries(counts).sort((a,b) => b[1] - a[1])[0];
  if (!repeated || repeated[1] < 3 || B.readAction == repeated[0]) return;
  B.readAction = repeated[0];
  if (!B.boss && ['tai', 'jut'].includes(repeated[0])) {
    if (B.tactic == 'chakra') B.tacticCharge = 1;
    else if (B.tactic == 'trap') B.tacticTrap = 1;
    else B.tacticGuard = 1;
    log(`🧠 ${esc(B.n)} percebeu a repetição e prepara sua tática.`, 'bt');
  } else if (B.boss && repeated[0] == 'def') {
    B.ch = 1;
    B.intent = 'Pressão sobre a defesa';
    log(`🧠 ${esc(B.n)} prepara um ataque ao perceber sua defesa repetida.`, 'bt');
  }
}

function directorBossPhase() {
  if (!B?.boss || !B.ph || B.hp > B.mx * 0.22 || B.finalPhase) return;
  B.finalPhase = true;
  B.tacticGuard = 0;
  if (B.pattern == 'genjutsu' || B.pattern == 'water') {
    B.ch = 0; B.intent = ''; B.slowTurns = 2;
    log('🌫️ O chefe recua e procura uma rota de fuga. Sua guarda fica aberta.', 'bt');
    B.open = 1;
  } else {
    B.ch = 1; B.intent = 'Última investida';
    log('⚠️ O chefe reúne suas últimas forças. A próxima investida pode ser defendida.', 'bt');
  }
}

function directorBossOptions() {
  if (!B?.boss || !B.finalPhase || X || M?.story) return '';
  return `<div class="world director-card"><b>Última fase</b><p>O oponente está vulnerável. Você pode tentar encerrar o confronto por acordo.</p>${btn('Negociar rendição · 8 chakra', "act('negotiate')", 'p')}</div>`;
}

function directorNegotiate() {
  if (!B?.boss || !B.finalPhase || X || M?.story || S.ck < 8) return false;
  S.ck -= 8;
  if (R(1, 20) + S.car + Math.floor(S.rep / 25) >= 15) {
    log('🤝 O adversário aceita a rendição. A missão pode prosseguir.', 'ok');
    recordJournalEvent('conquista', 'Confronto encerrado por acordo', `Você negociou a rendição de ${B.n}.`);
    winBattle();
  } else {
    log('A negociação falhou. O adversário retoma a pressão.', 'bad');
    enemyTurn();
    if (S.hp <= 0) loseBattle(); else render();
  }
  return true;
}

function directorMilestone(title, detail) {
  const d = ensureDirector();
  d.honors ||= [];
  if (d.honors.some(h => h.title == title)) return;
  d.honors.push({ title, detail, day: S.day });
  d.honors = d.honors.slice(-20);
  recordJournalEvent('conquista', title, detail, S.team || [], 'Reconhecimento registrado no legado.');
}

function directorProgress() {
  if (S.rk >= 1) directorMilestone('Primeiros passos como Genin', 'A vila reconheceu sua graduação.');
  if (S.rk >= 2) directorMilestone('Liderança Chunin', 'Sua graduação permite assumir responsabilidades de equipe.');
  if (S.rk >= 3) directorMilestone('Experiência Jōnin', 'Sua experiência permite orientar novos shinobi.');
  if ((S.done || 0) >= 10) directorMilestone('Dez operações concluídas', 'Seu histórico de operações passou a ser conhecido na região.');
  if ((S.fame || 0) >= 55) directorMilestone('Reconhecimento internacional', 'Outras vilas acompanham seus feitos.');
}

function directorConversation(id) {
  const d = ensureDirector(), n = d.npcs[id];
  if (!n || !Array.isArray(n.memories) || !n.memories.length) return '';
  const last = n.memories.at(-1);
  if (!last || S.day - last.day > 5) return '';
  return `Hoje eu ${String(last.action).replace(/[<>]/g, '').replace(/^treinou/, 'treinei').replace(/^revisou/, 'revisei').replace(/^prestou/, 'prestei').replace(/^conversou/, 'conversei')}. ${n.style == 'estrategico' ? 'Prefiro pensar nos próximos passos com calma.' : n.style == 'competitivo' ? 'Ainda quero superar meu último resultado.' : n.style == 'cuidadoso' ? 'Quero saber se todos estão bem.' : 'E você, como passou o dia?'}`;
}

installDirectorOperations();
