// CIRCUS — jogo criado por Adriano (Drico Canário)
// Servidor Node sem dependências externas: só módulos nativos.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, 'public');

const PROFESSIONS = [
  { id: 'magico', name: 'Mágico', ability: 'Desaparecimento: ao ser sabotado no picadeiro, pode perder talento no lugar da saúde e voltar ao camarim.' },
  { id: 'malabarista', name: 'Malabarista', ability: 'Cuspir Fogo: queima os tesouros da mesa por 1 negociação.' },
  { id: 'domador', name: 'Domador', ability: 'Soltar os Leões: uma vez por turno, troca um dado por 6.' },
  { id: 'rumbeira', name: 'Rumbeira', ability: 'Sensualidade Irresistível: pode comprar tesouros de outros jogadores pelo dobro do preço.' },
  { id: 'contorcionista', name: 'Contorcionista', ability: 'Posição Fetal: no camarim, troca cada 2 negociações por 1 de saúde.' },
  { id: 'palhaco', name: 'Palhaço', ability: 'Saída Triunfal: ganha 1 talento ao deixar o picadeiro.' },
  { id: 'mestre-de-cerimonia', name: 'Mestre de Cerimônia', ability: 'Anúncio Duvidoso: dividindo o picadeiro, escolhe sabotar todos ou dobrar o dano em quem está com ele.' },
  { id: 'trapezista', name: 'Trapezista', ability: 'Salto Ultra Mortal: no picadeiro, um 6 de sabotagem garante também 6 talentos.' },
  { id: 'ajudante-de-picadeiro', name: 'Ajudante de Picadeiro', ability: 'Montar Estrutura: dividindo o picadeiro, pode curar o outro artista com sua saúde.' },
  { id: 'monga', name: 'Monga', ability: 'Transformação: dano recebido no picadeiro é reduzido em 1.' },
  { id: 'mulher-barbada', name: 'Mulher Barbada', ability: 'Dado Emaranhado: uma vez por rodada, obriga um jogador a refazer um dado.' },
  { id: 'cigana', name: 'Cigana', ability: 'Previsão: a primeira vez que chegaria a 0 de saúde, continua viva.' },
  { id: 'equilibrista', name: 'Equilibrista', ability: 'Corda Bamba: concentração extrema no picadeiro.' },
];

// As 20 cartas de segredo oficiais fixas (PDF do Adriano), com arte própria.
const SECRETS = [
  { id:'a-verdadeira-sabotagem', name:'A Verdadeira Sabotagem', text:'Revele ao receber dano: os pontos que seriam subtraídos da sua saúde são subtraídos da saúde de quem tentou sabotar você. Descarte após o uso.' },
  { id:'masoquista', name:'Masoquista', text:'Revele ao receber dano: os pontos que seriam subtraídos da sua saúde são adicionados como cura.' },
  { id:'carta-explosiva', name:'Carta Explosiva', text:'Quando alguém tentar revelar ou destruir esta carta, quem fez isso perde 4 de saúde e este segredo é descartado. (Automática)' },
  { id:'a-fenix', name:'A Fênix', text:'Ao atingir 0 de saúde, revele: recupere TODOS os pontos de saúde e perca 5 talentos. (Automática)' },
  { id:'se-eu-fosse-voce', name:'Se Eu Fosse Você...', text:'Quando alguém tentar revelar ou destruir esta carta, troque todas as suas cartas com as dele. Talento e saúde continuam os mesmos.' },
  { id:'dado-viciado', name:'Dado Viciado', text:'Revele após a rolagem de qualquer jogador: escolha um resultado fixo e incontestável para dois dados e descarte.' },
  { id:'exibido', name:'Exibido(a)!', text:'Se permanecer no picadeiro por 2 turnos, no início do segundo receba 2 talentos e troque esta carta pela próxima da pilha de segredos.' },
  { id:'ainda-nao', name:'Ainda Não!', text:'Quando outro jogador atingir 20 talentos, revele e roube 2 desses pontos. (Automática)' },
  { id:'esta-tudo-bem', name:'Está Tudo Bem', text:'Revele ao receber cura: dobre os pontos recebidos e descarte.' },
  { id:'abordagem-agressiva', name:'Abordagem Agressiva', text:'Estando no picadeiro, ao sabotar os demais, revele e some mais 2 pontos ao valor de sabotagem.' },
  { id:'oops', name:'Oops!', text:'Revele quando outro jogador revelar um segredo: aquela carta é cancelada e descartada junto a esta.' },
  { id:'pura-desonestidade', name:'Pura Desonestidade', text:'Revele quando outro jogador usar o efeito de um tesouro: o efeito é cancelado e você rouba o tesouro.' },
  { id:'cagar-no-chao', name:'Cagar no Chão', text:'Revele quando deixar o picadeiro: o artista que tomar seu lugar recebe 2 de sabotagem imediatamente.' },
  { id:'chega-de-gracinhas', name:'Chega de Gracinhas!', text:'Ao pegar, revele imediatamente: todos devolvem os segredos, a pilha é embaralhada e você pega a primeira carta da nova pilha. (Automática ao comprar)' },
  { id:'cifrao', name:'$_$', text:'Se conseguir no mínimo 4 negociações em um turno, revele e dobre esses pontos.' },
  { id:'obrigado-e-volte-sempre', name:'Obrigado e Volte Sempre!', text:'Quando alguém comprar um tesouro, revele: você rouba o tesouro e o outro perde as negociações normalmente.' },
  { id:'golpe-traicoeiro', name:'Golpe Traiçoeiro', text:'Revele quando um jogador tentar curar exatamente 3 de saúde: vira 3 de dano contra ele; se você estiver no picadeiro, atinge todos os demais.' },
  { id:'a-usurpadora', name:'A Usurpadora', text:'Revele quando outro artista entrar no picadeiro: ele ganha 1 talento, mas volta ao camarim e você toma o lugar, sem ganhar talento.' },
  { id:'queima-de-estoque', name:'Queima de Estoque', text:'Revele quando alguém queimar os tesouros: escolha um deles para comprar pela metade do preço, se tiver as negociações.' },
  { id:'maldade-reversa', name:'Maldade Reversa', text:'Revele quando um artista no picadeiro sabotar os demais: some o dano total, divida pela metade (arredondar para cima) e retire de quem tentou sabotar.' },
];
const secretById = id => SECRETS.find(x => x.id === id) || null;

const TREASURES = [
  { name: 'Arcos Flamejantes', price: 2, text: '+1 talento', fx: p => { p.talent += 1; } },
  { name: 'A Carta na Manga', price: 2, text: '+2 talentos e cure 2', fx: p => { p.talent += 2; p.hp = Math.min(10, p.hp + 2); } },
  { name: 'Usar Gatinhos como Cobaias', price: 2, text: '+2 talentos', fx: p => { p.talent += 2; } },
  { name: 'Erro Proposital', price: 3, text: '+3 talentos, -2 de saúde', fx: (p, room) => { p.talent += 3; damage(room, p, 2, 'tesouro'); } },
  { name: 'Bola de Cristal', price: 3, text: 'Revele o segredo de um artista', fx: (p, room) => { const o = room.players.find(q => q.id !== p.id && q.secret && !q.secretRevealed); if (!o) return;
    if (o.secret === 'carta-explosiva') { discardSecret(room, o); log(room, `💣 ${p.name} tentou revelar o segredo de ${o.name} e a Carta Explosiva estourou: -4 de saúde!`); damage(room, p, 4, 'secret'); return; }
    if (o.secret === 'se-eu-fosse-voce') { const prof = p.profession, tre = p.treasures; p.profession = o.profession; o.profession = prof; p.treasures = o.treasures; o.treasures = tre; const sec = p.secret; p.secret = o.secret; o.secret = sec; p.secretRevealed = false; o.secretRevealed = false; log(room, `🎭 Se Eu Fosse Você! ${o.name} trocou todas as cartas com ${p.name}.`); return; }
    o.secretRevealed = true; log(room, `🔮 ${p.name} revelou o segredo de ${o.name}: ${secretById(o.secret).name}`); } },
  { name: 'Globo da Morte', price: 3, text: 'Todos os outros perdem 2 de saúde', fx: (p, room) => room.players.forEach(q => { if (q.id !== p.id && !q.out) damage(room, q, 2, 'tesouro'); }) },
  { name: 'Sentidos Aguçados', price: 3, text: 'Cure 3 de saúde', fx: p => { p.hp = Math.min(10, p.hp + 3); } },
  { name: 'Treinado em Soleil', price: 4, text: '+4 talentos', fx: p => { p.talent += 4; } },
  { name: 'Estrela do Circo', price: 5, text: '+5 talentos', fx: p => { p.talent += 5; } },
  { name: 'O Circo Pegou Fogo!', price: 5, text: 'Saúde e talento de todos pela metade', fx: (p, room) => room.players.forEach(q => { if (!q.out) { q.hp = Math.max(1, Math.floor(q.hp / 2)); q.talent = Math.floor(q.talent / 2); } }) },
];

const rooms = new Map();
const uid = () => crypto.randomBytes(8).toString('hex');
const shuffle = a => a.sort(() => Math.random() - 0.5);
function newCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let c;
  do { c = Array.from({ length: 4 }, () => letters[Math.floor(Math.random() * letters.length)]).join(''); } while (rooms.has(c));
  return c;
}
function log(room, msg) { room.log.unshift(msg); room.log = room.log.slice(0, 60); }

function createRoom(mode) {
  const room = {
    code: newCode(), hostToken: uid(), mode: mode === 'online' ? 'online' : 'stage', hostPlayerId: null, players: [], started: false, finished: false, winnerId: null,
    turn: 0, stageId: null, dice: [], rolls: 0, phase: 'lobby', pending: null,
    shop: [], deck: shuffle([...TREASURES]), domadorUsed: false, log: [], secretDeck: shuffle(SECRETS.map(x => x.id)), secretDiscard: [], ctx: {}, cagarTrap: null,
  };
  rooms.set(room.code, room);
  log(room, room.mode === 'online' ? '🌐 Sala online criada. Compartilhe o código com a galera, cada um em sua casa!' : '🎪 Sala criada. Aguardando artistas entrarem com o código.');
  return room;
}

function refillShop(room) {
  while (room.shop.length < 4) {
    if (!room.deck.length) room.deck = shuffle([...TREASURES]);
    room.shop.push(room.deck.pop());
  }
}
function current(room) { return room.players[room.turn]; }
function byId(room, id) { return room.players.find(p => p.id === id); }

function discardSecret(room, p) { if (p.secret) room.secretDiscard.push(p.secret); p.secret = null; p.secretRevealed = false; }
function drawSecret(room, p, guard) {
  if (p.secret) discardSecret(room, p); // trocar: a antiga vai para o descarte
  if (!room.secretDeck.length) { room.secretDeck = shuffle(room.secretDiscard); room.secretDiscard = []; }
  if (!room.secretDeck.length) { log(room, `🤫 Pilha de segredos vazia para ${p.name}.`); return; }
  const id = room.secretDeck.pop();
  if (id === 'chega-de-gracinhas' && !guard) {
    room.secretDiscard.push(id);
    log(room, `🙅 Chega de Gracinhas! ${p.name} revelou o segredo ao pegar: todos devolvem os segredos e a pilha é embaralhada!`);
    room.players.forEach(q => { if (q.secret) { room.secretDeck.push(q.secret); q.secret = null; q.secretRevealed = false; } });
    room.secretDeck = shuffle(room.secretDeck.concat(room.secretDiscard)); room.secretDiscard = [];
    drawSecret(room, p, true);
    return;
  }
  p.secret = id; p.secretRevealed = false;
}
function heal(room, p, amount, source) {
  if (p.out || amount <= 0) return;
  p.hp = Math.min(10, p.hp + amount);
  room.ctx.lastHeal = { playerId: p.id, amount, source };
}

function damage(room, p, amount, source, attackerId) {
  if (p.out || amount <= 0) return;
  if (source === 'sabotage' && room.stageId === p.id && p.profession === 'monga') amount = Math.max(0, amount - 1);
  p.hp -= amount;
  if (source === 'sabotage') room.ctx.lastDamage = { victimId: p.id, attackerId: attackerId || null, amount };
  if (p.hp <= 0) {
    if (p.secret === 'a-fenix') {
      discardSecret(room, p); p.hp = 10; p.talent = Math.max(0, p.talent - 5);
      log(room, `🔥 A Fênix! ${p.name} renasceu com a saúde cheia e perdeu 5 talentos.`);
      return;
    }
    if (p.profession === 'cigana' && !p.ciganaUsed) {
      p.ciganaUsed = true; p.hp = 1;
      log(room, `🔮 A Cigana ${p.name} previu a morte e continua viva com 1 de saúde!`);
      return;
    }
    p.hp = 0; p.out = true;
    log(room, `💀 ${p.name} chegou a 0 de saúde e saiu do espetáculo.`);
    if (room.stageId === p.id) room.stageId = null;
  }
}

function checkEnd(room) {
  const rich = room.players.find(p => p.talent >= 20);
  if (rich) {
    const holder = room.players.find(p => p.id !== rich.id && !p.out && p.secret === 'ainda-nao');
    if (holder) {
      discardSecret(room, holder); rich.talent -= 2; holder.talent += 2;
      log(room, `✋ Ainda Não! ${holder.name} roubou 2 talentos de ${rich.name} na hora da vitória!`);
    }
  }
  const alive = room.players.filter(p => !p.out);
  const w = room.players.find(p => p.talent >= 20) || (room.started && alive.length === 1 ? alive[0] : null);
  if (w && !room.finished) {
    room.finished = true; room.winnerId = w.id; room.phase = 'finished';
    log(room, `🏆 ${w.name} venceu o espetáculo!`);
  }
}

function beginTurn(room) {
  if (room.finished) return;
  let guard = 0;
  while (current(room) && current(room).out && guard++ < 10) room.turn = (room.turn + 1) % room.players.length;
  room.dice = []; room.rolls = 0; room.domadorUsed = false; room.ctx.turnNegGain = 0;
  const p = current(room);
  if (room.stageId === p.id) {
    p.stageTurns = (p.stageTurns || 0) + 1;
    room.phase = 'stageChoice';
    room.pending = { type: 'stageChoice', playerId: p.id };
    log(room, `⭐ ${p.name} começou o turno no picadeiro: +2 talentos ou +1 e segredo?`);
  } else {
    room.phase = 'roll'; room.pending = null;
    log(room, `🎲 Vez de ${p.name} (${profName(p.profession)}).`);
  }
}
function profName(id) { const p = PROFESSIONS.find(x => x.id === id); return p ? p.name : id; }

function enterStage(room, p) {
  room.stageId = p.id; p.talent += 1; p.stageTurns = 0;
  room.ctx.lastEnter = { playerId: p.id };
  log(room, `🎪 ${p.name} entrou no picadeiro: +1 talento.`);
  if (room.cagarTrap && room.cagarTrap !== p.id) {
    const owner = byId(room, room.cagarTrap); room.cagarTrap = null;
    log(room, `💩 Cagar no Chão! ${p.name} tomou o lugar e recebeu 2 de sabotagem.`);
    damage(room, p, 2, 'secret', owner ? owner.id : null);
  }
}
function leaveStage(room, p) {
  if (room.stageId === p.id) { room.stageId = null; room.ctx.lastLeave = { playerId: p.id }; p.stageTurns = 0; }
  if (p.profession === 'palhaco') { p.talent += 1; log(room, `🤡 ${p.name} saiu sob aplausos: +1 talento.`); }
}

function resolveDice(room) {
  const p = current(room);
  const count = v => room.dice.filter(d => d.v === v).length;
  const msgs = [];
  [1, 2, 3].forEach(v => {
    const c = count(v);
    if (c >= 3) { const gain = v + (c - 3); p.talent += gain; msgs.push(`trinca de ${v}: +${gain} talento`); }
  });
  const c4 = count(4);
  if (c4) { const gain = c4 >= 3 ? 5 + (c4 - 3) : c4; p.negotiation += gain; room.ctx.turnNegGain = (room.ctx.turnNegGain || 0) + gain; msgs.push(`+${gain} negociação`); }
  const c5 = count(5);
  if (c5) {
    if (room.stageId === p.id) msgs.push('no picadeiro não descansa');
    else { const healAmt = c5 >= 3 ? 5 + (c5 - 3) : c5; heal(room, p, healAmt, 'dice'); msgs.push(`descansou e curou ${healAmt}`); }
  }
  log(room, `🎲 ${p.name}: ${room.dice.map(d => d.v).join(' · ')}${msgs.length ? ' — ' + msgs.join('; ') : ''}.`);

  const sab = count(6);
  room.phase = 'shop';
  if (sab > 0) {
    if (room.stageId === null) {
      enterStage(room, p);
    } else if (room.stageId === p.id) {
      let totalSab = 0; room.players.forEach(q => { if (q.id !== p.id && !q.out) { totalSab += sab; damage(room, q, sab, 'sabotage', p.id); } }); room.ctx.lastStageSabotage = { attackerId: p.id, amount: sab, total: totalSab }; room.ctx.lastSabotageBy = p.id;
      log(room, `💥 ${p.name} sabotou todos os outros com ${sab} de dano!`);
      if (p.profession === 'trapezista') { p.talent += 6; log(room, `🪂 Salto Ultra Mortal: ${p.name} ganhou +6 talentos!`); }
    } else {
      const victim = byId(room, room.stageId);
      if (sab >= 3) {
        damage(room, victim, sab, 'sabotage', p.id); room.ctx.lastSabotageBy = p.id;
        log(room, `🔥 Trinca de 6! ${victim.name} foi obrigado a se retirar do picadeiro.`);
        leaveStage(room, victim);
        if (!p.out) enterStage(room, p);
      } else {
        damage(room, victim, sab, 'sabotage', p.id); room.ctx.lastSabotageBy = p.id;
        log(room, `💥 ${p.name} sabotou ${victim.name} com ${sab} de dano!`);
        if (victim.out) { if (!p.out) enterStage(room, p); }
        else {
          room.phase = 'victimChoice';
          room.pending = { type: 'victimChoice', playerId: victim.id, attackerId: p.id, damage: sab };
        }
      }
    }
  }
  checkEnd(room);
}

function publicState(room, viewer) {
  return {
    code: room.code, mode: room.mode, hostPlayerId: room.hostPlayerId, started: room.started, finished: room.finished, winnerId: room.winnerId,
    turn: room.turn, stageId: room.stageId, dice: room.dice, rolls: room.rolls, phase: room.phase,
    pending: room.pending, domadorUsed: room.domadorUsed, secretDeckCount: room.secretDeck.length,
    shop: room.shop.map(t => ({ name: t.name, price: t.price, text: t.text })),
    log: room.log, professions: PROFESSIONS,
    players: room.players.map(p => ({
      id: p.id, name: p.name, profession: p.profession, hp: p.hp, talent: p.talent,
      negotiation: p.negotiation, out: p.out, hasSecret: !!p.secret, secretRevealed: p.secretRevealed,
      secret: ((viewer && viewer.id === p.id) || p.secretRevealed) && p.secret ? { ...secretById(p.secret), img: 'segredos/segredo-' + p.secret + '.jpg' } : null,
      treasures: viewer && viewer.id === p.id ? (p.treasures || []) : [], treasureCount: (p.treasures || []).length,
    })),
  };
}


function joinPlayer(room, nameRaw) {
  const name = String(nameRaw || '').trim().slice(0, 24);
  if (!name) throw new Error('Escreva seu nome.');
  const existing = room.players.find(p => p.name.toLowerCase() === name.toLowerCase());
  if (existing) return existing;
  if (room.started) throw new Error('A partida já começou nesta sala.');
  if (room.players.length >= 6) throw new Error('Sala cheia: máximo de 6 artistas.');
  const taken = room.players.map(p => p.profession);
  const free = PROFESSIONS.filter(x => !taken.includes(x.id));
  const profession = free[Math.floor(Math.random() * free.length)].id;
  const player = { id: uid(), token: uid(), name, profession, hp: 10, talent: 0, negotiation: 0, out: false, secret: null, secretRevealed: false, ciganaUsed: false, treasures: [], stageTurns: 0 };
  room.players.push(player);
  log(room, `🎭 ${name} entrou na trupe como ${profName(profession)}.`);
  return player;
}

function handleAction(body) {
  const { type } = body;
  if (type === 'createRoom') {
    const room = createRoom(body.mode);
    if (room.mode === 'online') {
      const host = joinPlayer(room, body.name);
      room.hostPlayerId = host.id;
      log(room, `🌐 ${host.name} criou a sala online e também joga como artista. Compartilhe o código ${room.code}!`);
      return { code: room.code, hostToken: room.hostToken, playerId: host.id, token: host.token, state: publicState(room, host) };
    }
    return { code: room.code, hostToken: room.hostToken, state: publicState(room, null) };
  }
  const room = rooms.get(String(body.code || '').toUpperCase());
  if (!room) throw new Error('Sala não encontrada. Confira o código.');
  const isHost = body.hostToken && body.hostToken === room.hostToken;
  const me = body.playerId ? room.players.find(p => p.id === body.playerId && p.token === body.token) : null;

  if (type === 'join') {
    const player = joinPlayer(room, body.name);
    return { playerId: player.id, token: player.token, state: publicState(room, player) };
  }

  if (type === 'state') return { state: publicState(room, me) };

  if (type === 'closeRoom') {
    if (!isHost && !(me && room.hostPlayerId === me.id)) throw new Error('Só quem criou a sala pode encerrar pra todos.');
    rooms.delete(room.code);
    return { closed: true };
  }

  if (type === 'start') {
    if (!isHost && !(me && room.hostPlayerId === me.id)) throw new Error(room.mode === 'online' ? 'Só quem criou a sala inicia a partida.' : 'Só o telão inicia a partida.');
    if (room.players.length < 2) throw new Error('Precisa de pelo menos 2 artistas.');
    room.started = true; room.finished = false; room.winnerId = null; room.turn = 0; room.stageId = null; room.secretDeck = shuffle(SECRETS.map(x => x.id)); room.secretDiscard = []; room.ctx = {}; room.cagarTrap = null; room.players.forEach(p => { p.secret = null; p.secretRevealed = false; });
    refillShop(room);
    log(room, '🎪 O espetáculo começou! Quem tirar 6 entra no picadeiro.');
    beginTurn(room);
    return { state: publicState(room, me) };
  }
  if (type === 'restart') {
    if (!isHost && !(me && room.hostPlayerId === me.id)) throw new Error(room.mode === 'online' ? 'Só quem criou a sala reinicia.' : 'Só o telão reinicia.');
    room.players.forEach(p => { p.hp = 10; p.talent = 0; p.negotiation = 0; p.out = false; p.secret = null; p.secretRevealed = false; p.ciganaUsed = false; p.treasures = []; });
    room.started = false; room.finished = false; room.winnerId = null; room.stageId = null; room.shop = []; room.secretDeck = shuffle(SECRETS.map(x => x.id)); room.secretDiscard = []; room.ctx = {}; room.cagarTrap = null; room.phase = 'lobby'; room.pending = null;
    log(room, room.mode === 'online' ? '🔄 Sala reiniciada. Quem criou pode começar de novo.' : '🔄 Sala reiniciada. O telão pode começar de novo.');
    return { state: publicState(room, me) };
  }

  if (!me) throw new Error('Entre na sala primeiro.');
  const p = current(room);
  const myTurn = p && p.id === me.id;

  if (type === 'stageChoice') {
    if (!room.pending || room.pending.type !== 'stageChoice' || room.pending.playerId !== me.id) throw new Error('Não é sua escolha agora.');
    if (body.choice === 'secret') {
      me.talent += 1;
      drawSecret(room, me);
      log(room, `🤫 ${me.name} pegou +1 talento e uma carta de segredo.`);
    } else { me.talent += 2; log(room, `⭐ ${me.name} brilhou no palco: +2 talentos.`); }
    room.pending = null; room.phase = 'roll';
    checkEnd(room);
  } else if (type === 'roll') {
    if (!myTurn || room.phase !== 'roll') throw new Error('Não é sua vez de rolar.');
    if (room.rolls >= 3) throw new Error('Você já rolou 3 vezes.');
    room.rolls += 1;
    if (!room.dice.length) room.dice = Array.from({ length: 6 }, () => ({ v: 1 + Math.floor(Math.random() * 6), keep: false }));
    else {
      const keep = Array.isArray(body.keep) ? body.keep : [];
      room.dice = room.dice.map((d, i) => keep[i] ? { v: d.v, keep: true } : { v: 1 + Math.floor(Math.random() * 6), keep: false });
    }
    log(room, `🎲 ${me.name} rolou (${room.rolls}/3): ${room.dice.map(d => d.v).join(' · ')}`);
  } else if (type === 'domador') {
    if (!myTurn || room.phase !== 'roll' || me.profession !== 'domador' || room.domadorUsed || !room.dice.length) throw new Error('Habilidade indisponível agora.');
    const i = Number(body.index);
    if (!(i >= 0 && i < 6)) throw new Error('Dado inválido.');
    room.dice[i] = { v: 6, keep: true }; room.domadorUsed = true;
    log(room, `🦁 ${me.name} soltou os leões: um dado virou 6!`);
  } else if (type === 'confirm') {
    if (!myTurn || room.phase !== 'roll' || !room.dice.length) throw new Error('Role os dados primeiro.');
    resolveDice(room);
  } else if (type === 'victimChoice') {
    if (!room.pending || room.pending.type !== 'victimChoice' || room.pending.playerId !== me.id) throw new Error('Não é sua decisão agora.');
    const attacker = byId(room, room.pending.attackerId);
    if (body.choice === 'magico' && me.profession === 'magico') {
      // Desfaz o dano já aplicado e cobra em talento (ou metade em saúde)
      const dmg = room.pending.damage;
      me.hp = Math.min(10, me.hp + dmg);
      if (me.talent >= dmg) { me.talent -= dmg; log(room, `🎩 ${me.name} desapareceu no ar: perdeu ${dmg} talentos em vez de saúde e voltou ao camarim.`); }
      else { const half = Math.ceil(dmg / 2); me.hp -= half; log(room, `🎩 ${me.name} desapareceu: sem talento suficiente, perdeu ${half} de saúde e voltou ao camarim.`); }
      leaveStage(room, me);
      if (attacker && !attacker.out) enterStage(room, attacker);
    } else if (body.choice === 'leave') {
      log(room, `👋 ${me.name} voltou ao camarim.`);
      leaveStage(room, me);
      if (attacker && !attacker.out) enterStage(room, attacker);
    } else {
      log(room, `💪 ${me.name} aguentou a sabotagem e ficou no picadeiro!`);
    }
    room.pending = null; room.phase = 'shop';
    checkEnd(room);
  } else if (type === 'buy') {
    if (!myTurn || room.phase !== 'shop') throw new Error('Compras só na sua fase de negociação.');
    const t = room.shop[Number(body.index)];
    if (!t) throw new Error('Tesouro inválido.');
    if (me.negotiation < t.price) throw new Error('Negociação insuficiente.');
    me.negotiation -= t.price;
    log(room, `🛒 ${me.name} comprou ${t.name} (${t.text}).`); room.ctx.lastBuy = { buyerId: me.id, name: t.name, text: t.text, price: t.price };
    t.fx(me, room);
    (me.treasures = me.treasures || []).push({ name: t.name, text: t.text, price: t.price });
    room.shop.splice(Number(body.index), 1); refillShop(room);
    checkEnd(room);
  } else if (type === 'burn') {
    if (!myTurn || room.phase !== 'shop') throw new Error('Só na sua fase de negociação.');
    const cost = me.profession === 'malabarista' ? 1 : 2;
    if (me.negotiation < cost) throw new Error('Negociação insuficiente.');
    me.negotiation -= cost; room.ctx.lastBurn = { byId: me.id, shop: room.shop.map(t => ({ name: t.name, price: t.price, text: t.text })) }; room.shop = []; refillShop(room);
    log(room, `🔥 ${me.name} queimou os tesouros da mesa por ${cost} negociação.`);
  } else if (type === 'contorcionista') {
    if (!myTurn || room.phase !== 'shop' || me.profession !== 'contorcionista' || room.stageId === me.id) throw new Error('Habilidade indisponível agora.');
    if (me.negotiation < 2) throw new Error('Precisa de 2 negociações.');
    me.negotiation -= 2; heal(room, me, 1, 'profession');
    log(room, `🤸 ${me.name} trocou 2 negociações por 1 de saúde.`);
  } else if (type === 'leaveStage') {
    if (!myTurn || room.stageId !== me.id) throw new Error('Você não está no picadeiro.');
    log(room, `👋 ${me.name} deixou o picadeiro.`);
    leaveStage(room, me);
  } else if (type === 'revealSecret') {
    if (!me.secret) throw new Error('Você não tem segredo.');
    me.secretRevealed = true;
    log(room, `🤫 ${me.name} revelou o segredo para provocar: ${secretById(me.secret).name}`);
  } else if (type === 'useSecret') {
    if (!me.secret) throw new Error('Você não tem segredo.');
    const id = me.secret, ctx = room.ctx || {};
    const target = body.targetId ? byId(room, body.targetId) : null;
    const consume = msg => { discardSecret(room, me); log(room, msg); room.ctx.lastSecretUsed = { playerId: me.id, secretId: id }; };
    if (id === 'a-verdadeira-sabotagem') {
      if (!ctx.lastDamage || ctx.lastDamage.victimId !== me.id || !ctx.lastDamage.attackerId) throw new Error('Use ao receber dano de sabotagem.');
      const atk = byId(room, ctx.lastDamage.attackerId), amt = ctx.lastDamage.amount;
      heal(room, me, amt, 'secret'); consume(`🪞 A Verdadeira Sabotagem! ${me.name} devolveu ${amt} de dano para ${atk.name}.`); damage(room, atk, amt, 'secret', me.id);
    } else if (id === 'masoquista') {
      if (!ctx.lastDamage || ctx.lastDamage.victimId !== me.id) throw new Error('Use ao receber dano.');
      const amt = ctx.lastDamage.amount; consume(`😈 Masoquista! ${me.name} transformou ${amt} de dano em cura.`); heal(room, me, amt, 'secret');
    } else if (id === 'carta-explosiva' || id === 'a-fenix' || id === 'ainda-nao' || id === 'chega-de-gracinhas') {
      throw new Error('Esta carta é automática: ela dispara sozinha no gatilho.');
    } else if (id === 'se-eu-fosse-voce') {
      if (!target || target.id === me.id) throw new Error('Escolha com quem trocar todas as cartas.');
      const prof = me.profession, tre = me.treasures; me.profession = target.profession; target.profession = prof; me.treasures = target.treasures; target.treasures = tre;
      const sec = target.secret; target.secret = id; target.secretRevealed = false; me.secret = sec; me.secretRevealed = false;
      log(room, `🎭 Se Eu Fosse Você! ${me.name} trocou todas as cartas com ${target.name}.`); room.ctx.lastSecretUsed = { playerId: me.id, secretId: id };
    } else if (id === 'dado-viciado') {
      if (room.phase !== 'roll' || room.dice.length < 2) throw new Error('Use após uma rolagem de dados.');
      const v = Math.min(6, Math.max(1, Number(body.value) || 6));
      room.dice[0] = { v, keep: true }; room.dice[1] = { v, keep: true };
      consume(`🎲 Dado Viciado! ${me.name} fixou dois dados em ${v}.`);
    } else if (id === 'exibido') {
      if (room.stageId !== me.id || (me.stageTurns || 0) < 2) throw new Error('Precisa permanecer 2 turnos no picadeiro.');
      me.talent += 2; consume(`🌟 Exibido(a)! ${me.name} recebeu +2 talentos e trocou o segredo.`); drawSecret(room, me);
    } else if (id === 'esta-tudo-bem') {
      if (!ctx.lastHeal || ctx.lastHeal.playerId !== me.id) throw new Error('Use ao receber cura.');
      const amt = ctx.lastHeal.amount; consume(`😌 Está Tudo Bem! ${me.name} dobrou a cura de ${amt}.`); heal(room, me, amt, 'secret');
    } else if (id === 'abordagem-agressiva') {
      if (room.stageId !== me.id || ctx.lastSabotageBy !== me.id) throw new Error('Use no picadeiro, ao sabotar os demais.');
      consume(`🥊 Abordagem Agressiva! ${me.name} somou +2 à sabotagem.`); room.players.forEach(q => { if (q.id !== me.id && !q.out) damage(room, q, 2, 'sabotage', me.id); });
    } else if (id === 'oops') {
      const last = ctx.lastSecretUsed;
      if (!last || last.playerId === me.id) throw new Error('Use quando outro jogador revelar/usar um segredo.');
      const other = byId(room, last.playerId);
      if (other && other.secret) discardSecret(room, other);
      consume(`🙊 Oops! ${me.name} cancelou o segredo de ${other ? other.name : 'outro artista'} (efeito já aplicado não é desfeito).`);
    } else if (id === 'pura-desonestidade' || id === 'obrigado-e-volte-sempre') {
      if (!ctx.lastBuy || ctx.lastBuy.buyerId === me.id) throw new Error('Use quando outro jogador comprar/usar um tesouro.');
      const buyer = byId(room, ctx.lastBuy.buyerId);
      const idx = buyer ? (buyer.treasures || []).map(t => t.name).lastIndexOf(ctx.lastBuy.name) : -1;
      if (idx < 0) throw new Error('Tesouro não está mais com o comprador.');
      const stolen = buyer.treasures.splice(idx, 1)[0]; (me.treasures = me.treasures || []).push(stolen);
      consume(id === 'oops' ? '' : `🦹 ${secretById(id).name}! ${me.name} roubou ${stolen.name} de ${buyer.name}.`);
    } else if (id === 'cagar-no-chao') {
      room.cagarTrap = me.id; consume(`💩 Cagar no Chão! Quem tomar o lugar de ${me.name} no picadeiro recebe 2 de sabotagem.`);
    } else if (id === 'cifrao') {
      const gain = ctx.turnNegGain || 0;
      if (gain < 4) throw new Error('Precisa conseguir no mínimo 4 negociações neste turno.');
      me.negotiation += gain; consume(`💰 $_$! ${me.name} dobrou as ${gain} negociações do turno.`);
    } else if (id === 'golpe-traicoeiro') {
      if (!ctx.lastHeal || ctx.lastHeal.amount !== 3) throw new Error('Use quando um jogador tentar curar exatamente 3.');
      const healer = byId(room, ctx.lastHeal.playerId);
      if (room.stageId === me.id) { consume(`🗡️ Golpe Traiçoeiro! A cura virou sabotagem de 3 em todos os demais.`); room.players.forEach(q => { if (q.id !== me.id && !q.out) damage(room, q, 3, 'sabotage', me.id); }); }
      else { consume(`🗡️ Golpe Traiçoeiro! ${healer.name} recebeu 3 de dano em vez de curar.`); damage(room, healer, 3, 'secret', me.id); }
    } else if (id === 'a-usurpadora') {
      const occ = room.stageId ? byId(room, room.stageId) : null;
      if (!occ || occ.id === me.id) throw new Error('Use quando outro artista entrar no picadeiro.');
      consume(`👑 A Usurpadora! ${occ.name} voltou ao camarim e ${me.name} tomou o picadeiro sem ganhar talento.`);
      leaveStage(room, occ); room.stageId = me.id; me.stageTurns = 0; room.ctx.lastEnter = { playerId: me.id };
    } else if (id === 'queima-de-estoque') {
      if (!ctx.lastBurn || !ctx.lastBurn.shop.length) throw new Error('Use quando alguém queimar os tesouros.');
      const t = ctx.lastBurn.shop[Number(body.index) || 0];
      if (!t) throw new Error('Tesouro inválido.');
      const half = Math.ceil(t.price / 2);
      if (me.negotiation < half) throw new Error('Negociação insuficiente para metade do preço.');
      me.negotiation -= half; (me.treasures = me.treasures || []).push({ name: t.name, text: t.text, price: t.price });
      const real = TREASURES.find(x => x.name === t.name); if (real) real.fx(me, room);
      consume(`🔥 Queima de Estoque! ${me.name} comprou ${t.name} pela metade (${half} negociações).`);
    } else if (id === 'maldade-reversa') {
      if (!ctx.lastStageSabotage || ctx.lastStageSabotage.attackerId === me.id) throw new Error('Use quando o artista no picadeiro sabotar os demais.');
      const atk = byId(room, ctx.lastStageSabotage.attackerId), amt = Math.ceil(ctx.lastStageSabotage.total / 2);
      consume(`🪞 Maldade Reversa! ${atk.name} recebeu ${amt} de dano de volta.`); damage(room, atk, amt, 'secret', me.id);
    } else throw new Error('Segredo desconhecido.');
    checkEnd(room);
  } else if (type === 'endTurn') {
    if (!myTurn || room.phase !== 'shop') throw new Error('Confirme sua jogada antes de encerrar.');
    room.turn = (room.turn + 1) % room.players.length;
    beginTurn(room);
  } else {
    throw new Error('Ação desconhecida.');
  }
  return { state: publicState(room, me) };
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };

const server = http.createServer((req, res) => {
  if (req.url.startsWith('/api/action') && req.method === 'POST') {
    let data = '';
    req.on('data', c => { data += c; if (data.length > 100000) req.destroy(); });
    req.on('end', () => {
      try {
        const result = handleAction(JSON.parse(data || '{}'));
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: true, ...result }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, error: e.message }));
      }
    });
    return;
  }
  const urlPath = req.url === '/' ? '/index.html' : decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(PUBLIC, urlPath);
  if (!file.startsWith(PUBLIC)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, content) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Não encontrado'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(content);
  });
});

server.listen(PORT, () => console.log(`🎪 CIRCUS no ar na porta ${PORT}`));
