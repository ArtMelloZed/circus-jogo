// CIRCUS — Criado por Adriano e Arthur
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
  { id: 'trapezista', name: 'Trapezista', ability: 'Salto Ultra Mortal: no picadeiro, um resultado de seis pontos de sabotagem na rolagem dos dados garante também 6 pontos de talento!' },
  { id: 'ajudante-de-picadeiro', name: 'Ajudante de Picadeiro', ability: 'Montar Estrutura: dividindo o picadeiro, pode curar o outro artista com sua saúde.' },
  { id: 'monga', name: 'Monga', ability: 'Transformação: dano recebido no picadeiro é reduzido em 1.' },
  { id: 'mulher-barbada', name: 'Mulher Barbada', ability: 'Dado Emaranhado: uma vez por rodada, obriga um jogador a refazer um dado.' },
  { id: 'cigana', name: 'Cigana', ability: 'Previsão: a primeira vez que chegaria a 0 de saúde, continua viva.' },
  { id: 'equilibrista', name: 'Equilibrista', ability: 'Corda Bamba: se uma jogada fosse reduzir sua saúde a 0 no picadeiro, obriga o jogador a rolar os 6 dados de novo, sem contestação.' },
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
  { id:'ainda-nao', name:'Ainda Não!', text:'Quando outro jogador atingir 10 talentos, revele e roube 2 desses pontos. (Automática)' },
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
const secretView = (room, id) => { const c = secretById(id); if (!c) return null;
  return id === 'ainda-nao' ? { ...c, text: c.text.replace('10 talentos', (room.winTalent || 10) + ' talentos') } : { ...c }; };

// As 51 cartas de tesouro oficiais (baralho completo do Adriano), com custo impresso na carta.
const TREASURES = [
  { id:"voluntario-combinado", name:"Voluntário Combinado", price:2, kind:"descartar", text:"NÚMERO CONJUNTO: Use para se juntar a um artista em sua apresentação." },
  { id:"familia-chinesa-surreal", name:"Família Chinesa Surreal", price:2, kind:"descartar", text:"NÚMERO CONJUNTO: Use para fazer uma apresentação combinada com outro artista que esteja no picadeiro." },
  { id:"reviravolta-inesperada", name:"Reviravolta Inesperada", price:2, kind:"descartar", text:"NÚMERO CONJUNTO: Use para fazer uma aparição surpresa na apresentação de outro personagem." },
  { id:"bola-de-cristal", name:"Bola de Cristal", price:4, kind:"descartar", text:"Revele a carta de segredo de um jogador." },
  { id:"mudanca-de-planos", name:"Mudança de Planos", price:4, kind:"descartar", text:"Obriga um jogador a descartar sua carta de segredo." },
  { id:"complo", name:"Complô", price:3, kind:"manter", text:"MANTER ATÉ SER CONCLUÍDA: Marque um personagem para morrer. Se ele chegar a 0 pontos de saúde, todos ganham 1 ponto de talento." },
  { id:"banda-de-um-homem-so", name:"Banda de Um Homem Só", price:1, kind:"manter", text:"Sempre que tirar uma trinca de 1 você tem a opção de trocá-la por 3 pontos de negociação." },
  { id:"a-muler-golira", name:"A Mulér Golira", price:5, kind:"descartar", text:"Um erro de português diminui a confiança do público. Todos perdem 2 pontos de talento. Se tiver um Mestre de Cerimônia no jogo, ele perde 3 pontos de talento. Se houver uma Monga no jogo, ela perde 2 pontos de talento e 2 de saúde." },
  { id:"globo-da-morte", name:"Globo da Morte", price:3, kind:"descartar", text:"Jogue um dado. Se o resultado for 1, 2 ou 3 todos perdem 3 pontos de saúde, se for 4 ou 5 todos perdem 3 pontos de talento, se for 6 todos ganham 3 pontos de talento." },
  { id:"arcos-flamejantes", name:"Arcos Flamejantes", price:2, kind:"descartar", text:"Ganhe 1 ponto de talento." },
  { id:"usar-gatinhos-como-cobaias", name:"Usar Gatinhos como Cobaias", price:3, kind:"descartar", text:"Ganhe 2 pontos de talento." },
  { id:"erro-proposital", name:"Erro Proposital", price:3, kind:"descartar", text:"Ganhe 3 pontos de talento e perca 2 pontos de saúde." },
  { id:"a-carta-na-manga", name:"A Carta na Manga", price:4, kind:"descartar", text:"Ganhe 2 pontos de talento e cure 2 pontos de saúde." },
  { id:"boicote", name:"Boicote", price:6, kind:"descartar", text:"Roube 2 pontos de talento e 2 pontos de saúde do jogador à sua esquerda. Escolha se vai ficar com os pontos de talento ou saúde roubados. Os que não forem ficar com você vão para o jogador à sua direita." },
  { id:"treinado-em-soleil", name:"Treinado em Soleil", price:5, kind:"manter", text:"Adiciona 1 dado extra às suas jogadas." },
  { id:"dado-na-manga", name:"Dado na Manga", price:5, kind:"manter", text:"Adiciona 1 dado extra às suas jogadas." },
  { id:"justo-e-justo", name:"Justo é Justo", price:6, kind:"descartar", text:"Retira todos os dados extras do jogo. As cartas que concedem dados extras devem ser descartadas." },
  { id:"caiu-na-quina", name:"Caiu na Quina!", price:4, kind:"manter", text:"Permite que o jogador escolha um dado para ser rolado novamente por outro jogador. Caso o resultado seja 5, esta carta deve ser descartada. Pode ser usada uma vez por turno." },
  { id:"furo-na-lona", name:"Furo na Lona", price:3, kind:"manter", text:"O público está irritado com as goteiras do circo. Todos os ganhos de ponto de talento recebidos no picadeiro são reduzidos pela metade (arredondar para baixo) enquanto esta carta estiver na mesa. Se um artista no picadeiro conseguir 3 pontos de saúde, ele pode utilizá-los para consertar a lona, descartando esta carta imediatamente." },
  { id:"o-circo-pegou-fogo", name:"O Circo Pegou Fogo!", price:6, kind:"descartar", text:"Parece que o espetáculo vai ter que esperar. Os pontos de talento e saúde de todos os jogadores devem ser reduzidos pela metade (arredondar para baixo. Mínimo de 1 ponto)." },
  { id:"leia-sua-sorte", name:"Leia Sua Sorte!", price:6, kind:"manter", text:"Consiga o seguinte resultado em sua jogada de dados e receba 7 pontos de talento: 1, 2, 3, 4, 5 e 6." },
  { id:"trailer-em-falso", name:"Trailer em Falso", price:5, kind:"descartar", text:"Ganhe 3 pontos de talento e cause 3 pontos de dano à saúde de todos os jogadores, incluindo você mesmo." },
  { id:"sentidos-agucados", name:"Sentidos Aguçados", price:4, kind:"manter", text:"Ignora sabotagens de apenas 1 ponto." },
  { id:"tem-algum-palhaco-aqui", name:"Tem Algum Palhaço Aqui?", price:6, kind:"manter", text:"Apenas para palhaços. Sempre que você estiver no picadeiro e algum jogador rir por qualquer motivo, receba 1 ponto de talento.", only:"palhaco" },
  { id:"o-coelho-na-cartola", name:"O Coelho na Cartola", price:3, kind:"manter", text:"Apenas para mágicos. Jamais revele seu segredo. Sua carta de segredo não pode ser revelada por outros jogadores enquanto esta carta estiver em sua posse, independente da carta que usem.", only:"magico" },
  { id:"dados-para-o-ar", name:"Dados para o Ar", price:3, kind:"manter", text:"Apenas para malabaristas. Enquanto tiver esta carta, um malabarista terá não três, mas quatro oportunidades de lançar os dados!", only:"malabarista" },
  { id:"rede-de-seguranca", name:"Rede de Segurança", price:3, kind:"manter", text:"Apenas para trapezistas. Se conseguir cinco pontos de sabotagem no final da sua rolagem de dados para tentar um Salto Ultra Mortal, esta carta garante uma rolada extra no dado que falta. Afinal, é isso que todos esperam de você.", only:"trapezista" },
  { id:"lap-dance", name:"Lap Dance", price:3, kind:"manter", text:"Apenas para rumbeiras. Pegue aquela camiseta suada e esfregue com vontade contra sua virilha. Uma rumbeira que possui esta carta é realmente sedutora. Pode comprar cartas de outros jogadores pelo valor normal da carta.", only:"rumbeira" },
  { id:"inveja-mata", name:"Inveja Mata", price:3, kind:"manter", text:"Apenas para ajudantes de picadeiro. Um ajudante que possuir esta carta e estiver dividindo o picadeiro com outro artista, pode usar pontos de saúde obtidos no dado como pontos de sabotagem contra quem estiver se apresentando.", only:"ajudante-de-picadeiro" },
  { id:"queen-kong", name:"Queen Kong", price:3, kind:"manter", text:"Apenas para mongas. Cada turno sem deixar o picadeiro aumenta em 1 ponto a resistência a dano da monga.", only:"monga" },
  { id:"amigo-da-onca", name:"Amigo da Onça", price:3, kind:"manter", text:"Apenas para domadores. Um domador que possuir esta carta e estiver dividindo o picadeiro com outro artista, causa dano ao outro personagem como se ele estivesse no camarim.", only:"domador" },
  { id:"clarividencia-conveniente", name:"Clarividência Conveniente", price:3, kind:"manter", text:"Apenas para ciganas. Enquanto tiver essa carta uma cigana pode ver e comprar a primeira carta da pilha de tesouros como se ela já estivesse para negociação.", only:"cigana" },
  { id:"camera-escondida", name:"Câmera Escondida", price:3, kind:"descartar", text:"Revele a carta de segredo de um jogador." },
  { id:"beto-carrero", name:"Beto Carrero", price:4, kind:"manter", text:"O mestre veio assistir o espetáculo! O jogador que estiver no picadeiro enquanto esta carta estiver na mesa lançará um dado a menos devido ao nervosismo. Ou seja, se ele lançava seis dados, lançará cinco!" },
  { id:"estrela-do-circo", name:"Estrela do Circo", price:5, kind:"manter", text:"Permite ao artista ter duas profissões. Pegue a primeira carta na pilha de profissões e coloque ao lado da sua profissão atual. Se a profissão for a mesma que você já possui, coloque-a no final da pilha e pegue a próxima. Só é possível ter duas profissões por jogador e apenas com o uso dessa carta. Caso perca a profissão, perde também esta carta." },
  { id:"multifuncional", name:"Multifuncional", price:5, kind:"manter", text:"Permite ao artista ter duas profissões. Pegue a primeira carta na pilha de profissões e coloque ao lado da sua profissão atual. Se a profissão for a mesma que você já possui, coloque-a no final da pilha e pegue a próxima. Só é possível ter duas profissões por jogador e apenas com o uso dessa carta. Caso perca a profissão, perde também esta carta." },
  { id:"tudo-eu", name:"Tudo Eu!", price:5, kind:"manter", text:"Permite ao artista ter duas profissões. Pegue a primeira carta na pilha de profissões e coloque ao lado da sua profissão atual. Se a profissão for a mesma que você já possui, coloque-a no final da pilha e pegue a próxima. Só é possível ter duas profissões por jogador e apenas com o uso dessa carta. Caso perca a profissão, perde também esta carta." },
  { id:"farra-no-dia-anterior", name:"Farra no Dia Anterior", price:2, kind:"descartar", text:"Estão todos de ressaca. Todos os jogadores perdem 3 pontos de saúde, incluindo você." },
  { id:"sugador-de-energia", name:"Sugador de Energia", price:5, kind:"descartar", text:"Escolha um jogador para roubar 3 pontos de saúde dele e se curar na mesma quantidade." },
  { id:"tapa-buraco", name:"Tapa-Buraco", price:3, kind:"manter", text:"Permite usar uma carta de tesouro exclusiva de outra profissão, pagando seu valor normal." },
  { id:"demitido", name:"Demitido!", price:4, kind:"descartar", text:"Escolha um jogador. Ele perde sua carta de profissão e volta a ser um mero aspirante a artista." },
  { id:"remanejando-a-trupe", name:"Remanejando a Trupe", price:4, kind:"descartar", text:"Use em outro jogador para obrigá-lo a trocar de profissão. O artista que perdeu o emprego perde também qualquer carta de tesouro exclusiva para aquela profissão que tenha na mesa. O jogador remanejado deve, então, pegar a primeira carta de profissão da pilha." },
  { id:"humanamente-impossivel", name:"Humanamente Impossível", price:3, kind:"manter", text:"Apenas para contorcionistas. Com esta carta, um contorcionista no camarim poderá trocar 1 ponto de negociação por 1 ponto de saúde, ao invés dos habituais 2 pontos gastos. Poderá, também, trocar cada 2 pontos de saúde por 1 ponto de energia (não é permitido chegar a 0 pontos de saúde dessa forma).", only:"contorcionista" },
  { id:"conduzindo-o-espetaculo", name:"Conduzindo o Espetáculo", price:3, kind:"manter", text:"Apenas para mestres de cerimônia. O mestre de cerimônia que tiver esta carta poderá sempre, em seu turno, entrar no picadeiro com outro artista sem precisar de uma carta cooperativa, desde que o jogador no picadeiro o permita. Ao entrar no picadeiro desta forma, o mestre de cerimônia cura o outro jogador numa quantidade igual ao resultado de uma rolagem de dado.", only:"mestre-de-cerimonia" },
  { id:"disfarce-apropriado", name:"Disfarce Apropriado", price:3, kind:"manter", text:"Apenas para mulheres barbadas. Uma mulher barbada consegue se disfarçar em diversas situações, tornando muito mais fáceis as suas sabotagens. Adicione metade dos pontos de sabotagem rolados (arredondar para baixo) como dano extra sempre que sabotar outros artistas.", only:"mulher-barbada" },
  { id:"de-olhos-vendados", name:"De Olhos Vendados", price:3, kind:"manter", text:"Apenas para equilibristas. O treinamento tornou sua percepção sobrehumana! Com esta carta um equilibrista não precisa estar no picadeiro para se livrar da morte. Se seus pontos de saúde forem reduzidos a 0 por uma jogada de dado, mesmo estando no picadeiro, o outro jogador deverá refazer o lance de seus 6 dados pela última vez, conforme descreve a habilidade única de equilibrista.", only:"equilibrista" },
  { id:"medo-de-palhaco", name:"Medo de Palhaço", price:4, kind:"manter", text:"Escolha outro jogador para desenvolver uma fobia a palhaços. Enquanto houver um palhaço no jogo, este personagem poderá lançar apenas um máximo de 5 dados por tentativa, independente de possuir dados extras ou não." },
  { id:"ultra-secreto", name:"Ultra Secreto", price:5, kind:"manter", text:"Permite que você tenha uma carta de segredo extra." },
  { id:"nao-me-escondam-nada", name:"Não Me Escondam Nada!", price:4, kind:"manter", text:"Enquanto esta carta estiver na mesa, todas as cartas de segredo devem ficar viradas pra cima, exceto as de um mágico que possua O Coelho na Cartola." },
  { id:"troca-troca", name:"Troca-Troca", price:6, kind:"descartar", text:"Todos devem trocar sua carta de profissão, começando por você, em sentido horário." },
  { id:"o-preco-do-segredo", name:"O Preço do Segredo", price:5, kind:"descartar", text:"Compre 1 carta de segredo." },
];
const treasureById = id => TREASURES.find(x => x.id === id) || null;
const treasureImg = t => 'tesouros/tesouro-' + t.id + '.jpg';
function hasProf(p, id) { return !!p && (p.profession === id || p.profession2 === id); }
function hasTreasure(p, id) { return !!p && (p.treasures || []).some(t => t.id === id && t.active); }
// Tapa-Buraco: deixa usar carta exclusiva de outra profissão. Vale para as cartas
// que funcionam sozinhas (não para as que só turbinam a habilidade da profissão).
function podeExclusiva(p, profId) { return hasProf(p, profId) || hasTreasure(p, 'tapa-buraco'); }
const TWO_PROF_CARDS = ['estrela-do-circo','multifuncional','tudo-eu'];
function syncProfessions(room) {
  // Cartas de duas profissões valem sempre que estiverem ativas na mão,
  // não importa como chegaram (compra, roubo, Rumbeira, troca de cartas).
  room.players.forEach(p => {
    const hasCard = (p.treasures || []).some(t => TWO_PROF_CARDS.includes(t.id) && t.active);
    if (hasCard && p.profession && !p.profession2) {
      const used = room.players.flatMap(q => [q.profession, q.profession2]).filter(Boolean);
      const free = PROFESSIONS.map(x => x.id).filter(id => !used.includes(id));
      if (free.length) { p.profession2 = free[Math.floor(Math.random() * free.length)];
        log(room, `🌟 ${p.name} agora tem duas profissões: ${profName(p.profession)} e ${profName(p.profession2)}.`); }
    }
    if (!hasCard && p.profession2) p.profession2 = null;
    if (!hasTreasure(p, 'queen-kong')) p.queenResist = 0;
    // Aspirante (sem profissão) com carta de duas profissões recupera uma.
    if (hasCard && !p.profession) {
      const used0 = room.players.flatMap(q => [q.profession, q.profession2]).filter(Boolean);
      const free0 = PROFESSIONS.map(x => x.id).filter(id => !used0.includes(id));
      if (free0.length) { p.profession = free0[Math.floor(Math.random() * free0.length)];
        log(room, `🌟 ${p.name} voltou a ter profissão: ${profName(p.profession)}.`); }
    }
    // Sem Ultra Secreto ativo, o segredo extra não pode ficar guardado.
    if (p.extraSecret && !hasTreasure(p, 'ultra-secreto')) { room.secretDiscard.push(p.extraSecret); p.extraSecret = null; }
    // Tesouro exclusivo de profissão que o artista não tem mais: desativa.
    (p.treasures || []).forEach(t => { const def = treasureById(t.id);
      if (t.active && def && def.only && !hasProf(p, def.only) && !hasTreasure(p, 'tapa-buraco')) t.active = false; });
  });
}
function segredoVirado(room, p) {
  // Nao Me Escondam Nada! ativa na mesa: segredos virados para cima,
  // exceto os de um magico com O Coelho na Cartola.
  if (!room.players.some(q => hasTreasure(q, 'nao-me-escondam-nada'))) return false;
  return !(podeExclusiva(p, 'magico') && hasTreasure(p, 'o-coelho-na-cartola'));
}
function inStage(room, p) { return !!p && (room.stageIds || []).includes(p.id); }
function freshStats() { return { sabotageDamage:0, sabotageHits:0, tomatoesTaken:0, damageTaken:0, treasuresBought:0, treasureSpent:0, stageEntries:0, stageTurns:0, bestTripleCount:0, bestTripleValue:0, secretsUsed:0, reactions:0, healed:0 }; }
function st(p) { if (!p.stats) p.stats = freshStats(); return p.stats; }
function gainTalent(room, p, amount, ring) {
  if (amount <= 0) return 0;
  let gain = amount;
  if (ring && room.players.some(q => hasTreasure(q, 'furo-na-lona'))) gain = Math.floor(gain / 2);
  p.talent += gain; return gain;
}
function loseTalent(room, p, amount) {
  if (amount <= 0) return 0;
  let loss = amount;
  loss = Math.min(p.talent, loss); p.talent -= loss; return loss;
}
function extraDice(p) { return (hasTreasure(p, 'treinado-em-soleil') ? 1 : 0) + (hasTreasure(p, 'dado-na-manga') ? 1 : 0); }
// Beto Carrero: quem estiver no picadeiro rola um dado a menos enquanto a
// carta estiver ativa na mesa, não importa de quem ela seja.
function diceCountFor(room, p) {
  let n = 6 + extraDice(p);
  if (inStage(room, p) && room.players.some(q => hasTreasure(q, 'beto-carrero'))) n -= 1;
  // Medo de Palhaço: alvo da carta lanca no maximo 5 dados enquanto
  // houver um palhaco no jogo, independente de dados extras.
  const comFobia = room.players.some(q => (q.treasures || []).some(x => x.id === 'medo-de-palhaco' && x.active && x.targetId === p.id));
  if (comFobia && room.players.some(q => !q.out && hasProf(q, 'palhaco'))) n = Math.min(n, 5);
  return Math.max(1, n);
}
function maxRolls(p) { return podeExclusiva(p, 'malabarista') && hasTreasure(p, 'dados-para-o-ar') ? 4 : 3; }
function revealSecretOf(room, p, target, bypassCoelho) {
  if (!target || !target.secret || target.secretRevealed) { log(room, `🔮 ${p.name} procurou um segredo, mas não havia nenhum escondido ali.`); return; }
  if (hasTreasure(target, 'o-coelho-na-cartola') && podeExclusiva(target, 'magico') && !bypassCoelho) {
    log(room, `🐰 O Coelho na Cartola protegeu o segredo de ${target.name}!`); narrateCard(room, 'o-coelho-na-cartola', 'tesouro', 'protegeu'); return;
  }
  if (target.secret === 'carta-explosiva') { discardSecret(room, target); log(room, `💣 ${p.name} tentou revelar o segredo de ${target.name} e a Carta Explosiva estourou: -4 de saúde!`); narrateCard(room, 'carta-explosiva', 'segredo', 'automatico'); damage(room, p, 4, 'secret'); return; }
  if (target.secret === 'se-eu-fosse-voce') {
    const prof = p.profession, prof2 = p.profession2, tre = p.treasures;
    p.profession = target.profession; p.profession2 = target.profession2; p.treasures = target.treasures;
    target.profession = prof; target.profession2 = prof2; target.treasures = tre;
    const sec = p.secret; p.secret = target.secret; target.secret = sec; p.secretRevealed = false; target.secretRevealed = false;
    const ex = p.extraSecret; p.extraSecret = target.extraSecret; target.extraSecret = ex;
    log(room, `🎭 Se Eu Fosse Você! ${target.name} trocou todas as cartas com ${p.name}.`); narrateCard(room, 'se-eu-fosse-voce', 'segredo', 'automatico'); syncProfessions(room); return;
  }
  target.secretRevealed = true;
  log(room, `🔮 ${p.name} revelou o segredo de ${target.name}: ${secretById(target.secret).name}`); narrateCard(room, target.secret, 'segredo', 'revelado');
}
function drawExtraSecret(room, p) {
  if (!p.secret) { drawSecret(room, p); return; }
  if (hasTreasure(p, 'ultra-secreto') && !p.extraSecret) {
    if (!room.secretDeck.length) { room.secretDeck = shuffle(room.secretDiscard); room.secretDiscard = []; }
    if (room.secretDeck.length) {
      const id = room.secretDeck.pop();
      if (id === 'chega-de-gracinhas') {
        // Chega de Gracinhas dispara ao pegar, mesmo como segredo extra.
        log(room, `🙅 Chega de Gracinhas! ${p.name} revelou o segredo ao pegar: todos devolvem os segredos e a pilha é embaralhada!`); narrateCard(room, 'chega-de-gracinhas', 'segredo', 'automatico');
        room.players.forEach(q => { if (q.secret) { room.secretDeck.push(q.secret); q.secret = null; q.secretRevealed = false; }
          if (q.extraSecret) { room.secretDeck.push(q.extraSecret); q.extraSecret = null; } });
        room.secretDeck = shuffle(room.secretDeck.concat(room.secretDiscard)); room.secretDiscard = [id];
        drawSecret(room, p, true);
        return;
      }
      p.extraSecret = id; log(room, `🗄️ ${p.name} guardou uma carta de segredo extra (Ultra Secreto).`); return;
    }
  }
  drawSecret(room, p); // sem espaço: troca, como nas regras de 1 segredo
}
const TARGET_TREASURES = ['bola-de-cristal','camera-escondida','mudanca-de-planos','complo','sugador-de-energia','demitido','medo-de-palhaco','remanejando-a-trupe'];
function validateTreasurePlay(room, p, t, body) {
  if (['voluntario-combinado','familia-chinesa-surreal','reviravolta-inesperada'].includes(t.id) && (inStage(room, p) || !room.stageIds.length))
    throw new Error('Número conjunto: precisa haver outro artista no picadeiro e você no camarim.');
  if (TARGET_TREASURES.includes(t.id)) {
    if (!room.players.some(q => q.id !== p.id && !q.out)) throw new Error('Não há outro artista para usar esta carta.');
    if (body && body.targetId) {
      const tgt = byId(room, body.targetId);
      if (!tgt || tgt.id === p.id || tgt.out) throw new Error('Escolha outro artista válido como alvo.');
    }
  }
}
function applyTreasure(room, p, t, body) {
  narrateCard(room, t.id, 'tesouro', 'ativada');
  const target = body && body.targetId ? byId(room, body.targetId) : null;
  const others = room.players.filter(q => q.id !== p.id && !q.out);
  const pick = target && target.id !== p.id ? target : (others.find(q => q.secret && !q.secretRevealed) || others[0] || null);
  switch (t.id) {
    case 'voluntario-combinado': case 'familia-chinesa-surreal': case 'reviravolta-inesperada':
      if (inStage(room, p)) log(room, `👯 ${p.name} já estava no picadeiro para o número conjunto.`);
      else { enterStage(room, p); log(room, `👯 Número conjunto! ${p.name} se juntou à apresentação no picadeiro.`); }
      break;
    case 'bola-de-cristal': case 'camera-escondida': revealSecretOf(room, p, pick, false); break;
    case 'mudanca-de-planos':
      if (pick && pick.secret === 'carta-explosiva') { discardSecret(room, pick); log(room, `💣 ${p.name} tentou descartar o segredo de ${pick.name} e a Carta Explosiva estourou: -4 de saúde!`); narrateCard(room, 'carta-explosiva', 'segredo', 'automatico'); damage(room, p, 4, 'secret'); }
      else if (pick && pick.secret === 'se-eu-fosse-voce') { revealSecretOf(room, p, pick, false); }
      else if (pick && pick.secret) { discardSecret(room, pick); log(room, `🗂️ Mudança de Planos: ${pick.name} descartou a carta de segredo.`); }
      else log(room, `🗂️ Mudança de Planos: ninguém tinha segredo para descartar.`);
      break;
    case 'complo': (room.complos = room.complos || []).push({ ownerId: p.id, targetId: pick ? pick.id : null });
      log(room, `🗡️ Complô! ${pick ? pick.name : 'Alguém'} foi marcado para morrer: se chegar a 0 de saúde, todos ganham 1 talento.`); break;
    case 'a-muler-golira': room.players.forEach(q => { if (q.out) return;
        loseTalent(room, q, hasProf(q, 'mestre-de-cerimonia') ? 3 : 2);
        if (hasProf(q, 'monga')) damage(room, q, 2, 'tesouro'); });
      log(room, `🪧 A Mulér Golira! A confiança do público caiu: todos perderam talento.`); break;
    case 'globo-da-morte': { const d = 1 + Math.floor(Math.random() * 6);
      log(room, `🏍️ Globo da Morte: o dado caiu ${d}!`);
      room.players.forEach(q => { if (q.out) return;
        if (d <= 3) damage(room, q, 3, 'tesouro'); else if (d <= 5) loseTalent(room, q, 3); else gainTalent(room, q, 3, inStage(room, q)); });
      break; }
    case 'arcos-flamejantes': gainTalent(room, p, 1, inStage(room, p)); break;
    case 'usar-gatinhos-como-cobaias': gainTalent(room, p, 2, inStage(room, p)); break;
    case 'erro-proposital': gainTalent(room, p, 3, inStage(room, p)); damage(room, p, 2, 'tesouro'); break;
    case 'a-carta-na-manga': gainTalent(room, p, 2, inStage(room, p)); heal(room, p, 2, 'tesouro'); break;
    case 'boicote': { const alive = room.players.filter(q => !q.out);
      const idx = alive.indexOf(p);
      const left = alive[(idx + 1) % alive.length];
      const right = alive[(idx - 1 + alive.length) % alive.length];
      const keepTalent = !body || body.keep !== 'hp';
      const stolenT = loseTalent(room, left, 2);
      const stolenH = Math.min(2, left.hp); const dealtH = damage(room, left, stolenH, 'tesouro');
      if (keepTalent) { gainTalent(room, p, stolenT, inStage(room, p)); heal(room, right, Math.min(stolenH, dealtH), 'tesouro', p.id); }
      else { heal(room, p, Math.min(stolenH, dealtH), 'tesouro', p.id); gainTalent(room, right, stolenT, inStage(room, right)); }
      log(room, `🚫 Boicote! ${p.name} roubou de ${left.name} e ficou com ${keepTalent ? 'o talento' : 'a saúde'}; o resto foi para ${right.name}.`);
      break; }
    case 'justo-e-justo': room.players.forEach(q => (q.treasures || []).forEach(x => {
        if (x.id === 'treinado-em-soleil' || x.id === 'dado-na-manga') x.active = false; }));
      log(room, `⚖️ Justo é Justo! Todos os dados extras foram retirados do jogo.`); break;
    case 'o-circo-pegou-fogo': room.players.forEach(q => { if (!q.out) {
        const lossHp = q.hp - Math.floor(q.hp / 2);
        const lossT = q.talent - Math.floor(q.talent / 2);
        q.hp = Math.max(1, q.hp - lossHp); q.talent = q.talent ? Math.max(1, q.talent - lossT) : 0; } });
      log(room, `🔥 O Circo Pegou Fogo! Talento e saúde de todos pela metade.`); break;
    case 'trailer-em-falso': gainTalent(room, p, 3, inStage(room, p));
      room.players.forEach(q => { if (!q.out) damage(room, q, 3, 'tesouro'); });
      log(room, `🎬 Trailer em Falso! ${p.name} ganhou 3 talentos e todos levaram 3 de dano.`); break;
    case 'farra-no-dia-anterior': room.players.forEach(q => { if (!q.out) damage(room, q, 3, 'tesouro'); });
      log(room, `🥴 Farra no Dia Anterior! Todos de ressaca: -3 de saúde.`); break;
    case 'sugador-de-energia': if (pick) {
        const dealt = damage(room, pick, 3, 'tesouro', p.id);
        heal(room, p, dealt, 'tesouro', p.id);
        log(room, `🧛 Sugador de Energia! ${p.name} roubou ${dealt} de saúde de ${pick.name} e se curou na mesma quantidade.`); }
      break;
    case 'demitido': if (pick) { pick.profession = null; pick.profession2 = null;
        (pick.treasures || []).forEach(x => { if (['estrela-do-circo','multifuncional','tudo-eu'].includes(x.id)) x.active = false; });
        if (inStage(room, pick)) { leaveStage(room, pick); ensureStageOccupied(room, p); }
        log(room, `📋 Demitido! ${pick.name} perdeu a profissão e virou mero aspirante a artista.`); } break;
    case 'remanejando-a-trupe': if (pick) {
        const antiga = pick.profession;
        (pick.treasures || []).forEach(x => { const def = treasureById(x.id);
          if (x.active && def && def.only && def.only === antiga) x.active = false; });
        const used = room.players.flatMap(q => [q.profession, q.profession2]).filter(Boolean);
        const free = PROFESSIONS.map(x => x.id).filter(id => !used.includes(id));
        pick.profession = free.length ? free[Math.floor(Math.random() * free.length)] : null;
        pick.profession2 = null;
        log(room, `🔀 Remanejando a Trupe! ${pick.name} foi obrigado a trocar de profissão${antiga ? ' (era ' + profName(antiga) + ')' : ''} e agora é ${pick.profession ? profName(pick.profession) : 'aspirante a artista'}.`); }
      break;
    case 'troca-troca': { const alive = room.players.filter(q => !q.out);
        const profs = alive.map(q => q.profession);
        alive.forEach((q, i) => { q.profession = profs[(i + 1) % profs.length]; q.profession2 = null; });
        log(room, `🔄 Troca-Troca! Todos trocaram de profissão em sentido horário.`); break; }
    case 'estrela-do-circo': case 'multifuncional': case 'tudo-eu':
      if (p.profession2) log(room, `🌟 ${p.name} já tem duas profissões: ${profName(p.profession)} e ${profName(p.profession2)}.`);
      break; // a segunda profissão entra no syncProfessions abaixo
    case 'ultra-secreto': log(room, `🗄️ ${p.name} agora pode manter duas cartas de segredo ao mesmo tempo (Ultra Secreto).`); break;
    case 'o-preco-do-segredo': drawExtraSecret(room, p);
      log(room, `🤫 ${p.name} comprou uma carta de segredo.`); break;
    case 'nao-me-escondam-nada': log(room, `👀 Não Me Escondam Nada! Enquanto estiver na mesa, todos os segredos ficam virados para cima (exceto o do Mágico com O Coelho na Cartola).`); break;
    case 'medo-de-palhaco': {
      const minha = (p.treasures || []).filter(x => x.id === 'medo-de-palhaco' && x.active).pop();
      if (minha && pick) minha.targetId = pick.id;
      log(room, `🤡 Medo de Palhaço! ${pick ? pick.name : 'Alguém'} desenvolveu fobia a palhaços: enquanto houver um palhaço no jogo, lança no máximo 5 dados.`);
      break; }
    case 'tem-algum-palhaco-aqui':
      log(room, `🤡 Tem Algum Palhaço Aqui? Atenção, plateia: se alguém rir na vida real enquanto ${p.name} estiver no picadeiro, essa pessoa deve mandar a reação de risada 😂 no jogo — e o palhaço ganha 1 talento!`);
      break;
    case 'beto-carrero': log(room, `🤠 Beto Carrero na mesa! Quem estiver no picadeiro rolará um dado a menos a partir da próxima rolagem.`); break;
    case 'furo-na-lona': log(room, `🪡 Furo na Lona na mesa! Ganhos de talento no picadeiro valem metade até consertarem a lona.`); break;
    default: break; // cartas MANTER passivas: efeito vale enquanto estiverem ativas na mão
  }
  syncProfessions(room);
}

const rooms = new Map();
const uid = () => crypto.randomBytes(8).toString('hex');
const shuffle = a => a.sort(() => Math.random() - 0.5);
function newCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let c;
  do { c = Array.from({ length: 4 }, () => letters[Math.floor(Math.random() * letters.length)]).join(''); } while (rooms.has(c));
  return c;
}
function log(room, msg) { room.log.unshift(msg); room.log = room.log.slice(0, 60); room.logSeq = (room.logSeq || 0) + 1; }
/* Narração de ativação de carta pública: evento estruturado pro cliente
   tocar a fala do mestre de cerimônia daquela carta. Só carta pública
   (tesouro comprado/usado, segredo revelado/usado/automático) — segredo
   escondido NUNCA entra aqui. Fora do snapshot de reação: desfazer o
   efeito não apaga que a carta foi anunciada. */
function narrateCard(room, cardId, kind, action) {
  if (!cardId) return;
  room.cardNarrationSeq = (room.cardNarrationSeq || 0) + 1;
  (room.cardNarrations = room.cardNarrations || []).push({ seq: room.cardNarrationSeq, cardId, kind, action: action || 'ativada' });
  room.cardNarrations = room.cardNarrations.slice(-30);
}

/* Janela de reação (Oops! / Pura Desonestidade): antes de um segredo ou
   tesouro aplicar o efeito, guardamos uma foto do estado da partida.
   Se alguém reagir antes da próxima ação que muda o jogo, restauramos a
   foto — o efeito é desfeito de verdade — e só então a carta de reação
   resolve (descarta o segredo cancelado / rouba o tesouro). */
function snapshotRoom(room) {
  return JSON.parse(JSON.stringify({
    players: room.players, turn: room.turn, turnCount: room.turnCount, stageId: room.stageId, stageIds: room.stageIds,
    complos: room.complos, dice: room.dice, rolls: room.rolls, phase: room.phase, pending: room.pending,
    pendingStageExit: room.pendingStageExit, pendingMagico: room.pendingMagico || null, domadorUsed: room.domadorUsed,
    shop: room.shop, deck: room.deck, secretDeck: room.secretDeck, secretDiscard: room.secretDiscard,
    ctx: room.ctx, cagarTrap: room.cagarTrap, finished: room.finished, winnerId: room.winnerId, introIndex: room.introIndex,
  }));
}
function restoreRoom(room, snap) { Object.assign(room, JSON.parse(JSON.stringify(snap))); }
function closeReaction(room) { if (room.ctx) room.ctx.reaction = null; }
function discardSecretById(room, p, id) {
  if (!p) return;
  if (p.secret === id) discardSecret(room, p);
  else if (p.extraSecret === id) { room.secretDiscard.push(p.extraSecret); p.extraSecret = null; }
}
function consumeReactionSecret(room, meId, secretId, msg) {
  const me = byId(room, meId);
  if (me) { st(me).secretsUsed += 1; discardSecretById(room, me, secretId); }
  room.ctx.reaction = null;
  room.ctx.lastSecretUsed = { playerId: meId, secretId, turnCount: room.turnCount || 0 };
  log(room, msg); narrateCard(room, secretId, 'segredo', 'usado');
}

function createRoom(mode, presentation) {
  const roomMode = mode === 'online' ? 'online' : (mode === 'solo' ? 'solo' : 'stage');
  // Meta de vitoria fixa: 10 estrelas ou ultimo artista saudavel (sem escolha de meta).
  const meta = 10;
  const room = {
    code: newCode(), hostToken: uid(), mode: roomMode, winTalent: meta, presentation: presentation !== false, introIndex: null, hostPlayerId: null, players: [], started: false, finished: false, winnerId: null,
    turn: 0, turnCount: 0, stageId: null, stageIds: [], complos: [], dice: [], rolls: 0, phase: 'lobby', pending: null, pendingStageExit: null,
    shop: [], deck: shuffle([...TREASURES]), domadorUsed: false, log: [], secretDeck: shuffle(SECRETS.map(x => x.id)), secretDiscard: [], ctx: {}, cagarTrap: null,
    reactions: [], reactionSeq: 0, cardNarrations: [], cardNarrationSeq: 0,
  };
  rooms.set(room.code, room);
  log(room, room.mode === 'online' ? '🌐 Sala online criada. Compartilhe o código com a galera, cada um em sua casa!' : room.mode === 'solo' ? '🤖 Partida solo criada: você contra os robôs. Boa sorte!' : '🎪 Sala criada. Aguardando artistas entrarem com o código.');
  return room;
}

function refillShop(room) {
  while (room.shop.length < 4) {
    if (!room.deck.length) {
      const busy = new Set(room.shop.map(t => t.id));
      room.players.forEach(q => (q.treasures || []).forEach(x => { if (x.active) busy.add(x.id); }));
      room.deck = shuffle(TREASURES.filter(t => !busy.has(t.id)));
      if (!room.deck.length) break;
    }
    room.shop.push(room.deck.pop());
  }
}
function current(room) { return room.players[room.turn]; }
function byId(room, id) { return room.players.find(p => p.id === id); }

function discardSecret(room, p) {
  if (p.secret) room.secretDiscard.push(p.secret);
  p.secret = null; p.secretRevealed = false;
  if (p.extraSecret) { p.secret = p.extraSecret; p.extraSecret = null; log(room, `🗄️ ${p.name} revelou que tinha um segredo extra guardado!`); }
}
function drawSecret(room, p, guard) {
  if (p.secret) { // trocar o segredo principal sem perder o extra do Ultra Secreto
    const extra = hasTreasure(p, 'ultra-secreto') ? p.extraSecret : null;
    if (p.extraSecret && !extra) room.secretDiscard.push(p.extraSecret);
    p.extraSecret = null; discardSecret(room, p); p.extraSecret = extra;
  }
  if (!room.secretDeck.length) { room.secretDeck = shuffle(room.secretDiscard); room.secretDiscard = []; }
  if (!room.secretDeck.length) { log(room, `🤫 Pilha de segredos vazia para ${p.name}.`); return; }
  const id = room.secretDeck.pop();
  if (id === 'chega-de-gracinhas' && !guard) {
    log(room, `🙅 Chega de Gracinhas! ${p.name} revelou o segredo ao pegar: todos devolvem os segredos e a pilha é embaralhada!`); narrateCard(room, 'chega-de-gracinhas', 'segredo', 'automatico');
    room.players.forEach(q => { if (q.secret) { room.secretDeck.push(q.secret); q.secret = null; q.secretRevealed = false; }
      if (q.extraSecret) { room.secretDeck.push(q.extraSecret); q.extraSecret = null; } });
    room.secretDeck = shuffle(room.secretDeck.concat(room.secretDiscard)); room.secretDiscard = [id];
    drawSecret(room, p, true);
    return;
  }
  p.secret = id; p.secretRevealed = false;
}
function heal(room, p, amount, source, byId) {
  if (p.out || amount <= 0) return;
  const before = p.hp; p.hp = Math.min(10, p.hp + amount); if (p.hp > 0) p.ciganaPending = false; st(p).healed += Math.max(0, p.hp - before);
  const rec = { playerId: p.id, amount, healed: Math.max(0, p.hp - before), source, byId: byId || p.id, turnCount: room.turnCount || 0 };
  room.ctx.lastHeal = rec;
  (room.ctx.healByPlayer = room.ctx.healByPlayer || {})[p.id] = rec;
  (room.ctx.healEvents = room.ctx.healEvents || []).push(rec); room.ctx.healEvents = room.ctx.healEvents.slice(-20);
}

function ensureStageOccupied(room, preferred, excludeId) {
  if (!room.started || room.finished || room.stageIds.length) return;
  const alive = room.players.filter(q => !q.out && q.id !== excludeId);
  if (alive.length < 2) return;
  const next = (preferred && !preferred.out && !inStage(room, preferred)) ? preferred : alive[0];
  if (next) enterStage(room, next);
}
function comploReward(room, dead) {
  const done = (room.complos || []).filter(c => c.targetId === dead.id);
  if (!done.length) return;
  room.complos = room.complos.filter(c => c.targetId !== dead.id);
  done.forEach(c => { const owner = byId(room, c.ownerId);
    if (owner) (owner.treasures || []).forEach(x => { if (x.id === 'complo' && x.active) x.active = false; }); });
  room.players.forEach(q => { if (!q.out) gainTalent(room, q, done.length, inStage(room, q)); });
  log(room, `🗡️ O Complô se cumpriu: todos ganharam ${done.length} talento(s).`);
}
function damage(room, p, amount, source, attackerId) {
  if (p.out || amount <= 0) return 0;
  const attacker = attackerId ? byId(room, attackerId) : null;
  if (source === 'sabotage') {
    if (hasTreasure(p, 'sentidos-agucados') && amount === 1) { log(room, `👁️ Sentidos Aguçados: ${p.name} ignorou a sabotagem de 1 ponto.`); return 0; }
  }
  // Transformação da Monga: QUALQUER dano recebido no picadeiro é reduzido
  // em 1 (Queen Kong soma a resistência acumulada), não só sabotagem.
  if (inStage(room, p) && hasProf(p, 'monga')) amount = Math.max(0, amount - 1 - (hasTreasure(p, 'queen-kong') ? (p.queenResist || 0) : 0));
  if (amount <= 0) return 0;
  if (source === 'sabotage' && attacker && room.ctx.resolvingDice && (inStage(room, p) || hasTreasure(p, 'de-olhos-vendados')) && hasProf(p, 'equilibrista') && p.hp - amount <= 0 && !room.ctx.equilibristaUsed) {
    room.ctx.equilibristaUsed = true;
    room.dice = Array.from({ length: 6 }, () => ({ v: 1 + Math.floor(Math.random() * 6), keep: false }));
    const sab = room.dice.filter(d => d.v === 6).length;
    room.ctx.equilibristaSab = sab; // resultado incontestável vale para a retirada forçada também
    log(room, `🪢 Corda Bamba! ${p.name} obrigou ${attacker.name} a rolar os 6 dados de novo: ${room.dice.map(d => d.v).join(' · ')} (${sab} de sabotagem).`);
    if (sab > 0) return damage(room, p, sab, 'sabotage', attackerId);
    return 0;
  }
  // Mágico sabotado no picadeiro com dano letal desaparece na hora (a escolha
  // de pagar em talento não pode esperar: morto ele não escolhe nada).
  if (source === 'sabotage' && inStage(room, p) && hasProf(p, 'magico') && p.hp - amount <= 0) {
    const payTalent = p.talent >= amount;
    const half = Math.ceil(amount / 2);
    if (payTalent || p.hp - half > 0) {
      if (payTalent) { p.talent -= amount; log(room, `🎩 ${p.name} desapareceu no ar: perdeu ${amount} talentos em vez de saúde e voltou ao camarim.`); }
      else { p.hp -= half; log(room, `🎩 ${p.name} desapareceu: sem talento suficiente, perdeu ${half} de saúde e voltou ao camarim.`); }
      st(p).damageTaken += payTalent ? 0 : half;
      room.ctx.lastDamage = { victimId: p.id, attackerId: attackerId || null, amount: payTalent ? 0 : half, source, turnCount: room.turnCount || 0 };
      (room.ctx.damageByVictim = room.ctx.damageByVictim || {})[p.id] = room.ctx.lastDamage;
      leaveStage(room, p);
      if (attacker && !attacker.out && !inStage(room, attacker)) enterStage(room, attacker);
      else ensureStageOccupied(room, attacker, p.id);
      return amount;
    }
  }
  const hpBefore = p.hp; p.hp -= amount;
  st(p).damageTaken += amount;
  if (source === 'sabotage') { st(p).tomatoesTaken += amount; if (attacker) { st(attacker).sabotageDamage += amount; st(attacker).sabotageHits += 1; } }
  room.ctx.lastDamage = { victimId: p.id, attackerId: attackerId || null, amount: Math.min(amount, hpBefore), source, turnCount: room.turnCount || 0 };
  (room.ctx.damageByVictim = room.ctx.damageByVictim || {})[p.id] = room.ctx.lastDamage;
  if (p.hp <= 0) {
    if (p.secret === 'a-fenix' || p.extraSecret === 'a-fenix') {
      if (p.secret === 'a-fenix') discardSecret(room, p); else { room.secretDiscard.push(p.extraSecret); p.extraSecret = null; }
      p.hp = 10; loseTalent(room, p, 5);
      log(room, `🔥 A Fênix! ${p.name} renasceu com a saúde cheia e perdeu 5 talentos.`); narrateCard(room, 'a-fenix', 'segredo', 'automatico');
      return amount;
    }
    if (hasProf(p, 'cigana') && !p.ciganaUsed) {
      p.ciganaUsed = true; p.hp = 0; p.ciganaPending = true;
      log(room, `🔮 A Cigana ${p.name} previu a morte: espera o turno dela e joga como se estivesse viva. Se não se curar, sai do jogo!`);
      return amount;
    }
    p.hp = 0; p.out = true;
    log(room, `💀 ${p.name} chegou a 0 de saúde e saiu do espetáculo.`);
    comploReward(room, p);
    if (inStage(room, p)) {
      leaveStage(room, p, true); // eliminado não sai sob aplausos
      // Sempre tem alguém no picadeiro: quem eliminou o artista entra no lugar.
      ensureStageOccupied(room, attacker);
    }
  }
  return amount;
}

function checkEnd(room) {
  const rich = room.players.find(p => p.talent >= (room.winTalent || 10));
  if (rich) {
    const holder = room.players.find(p => p.id !== rich.id && !p.out && (p.secret === 'ainda-nao' || p.extraSecret === 'ainda-nao'));
    if (holder) {
      if (holder.secret === 'ainda-nao') discardSecret(room, holder); else { room.secretDiscard.push(holder.extraSecret); holder.extraSecret = null; }
      const stolen = loseTalent(room, rich, 2); gainTalent(room, holder, stolen, inStage(room, holder));
      log(room, `✋ Ainda Não! ${holder.name} roubou 2 talentos de ${rich.name} na hora da vitória!`); narrateCard(room, 'ainda-nao', 'segredo', 'automatico');
    }
  }
  const alive = room.players.filter(p => !p.out);
  const w = room.players.find(p => p.talent >= (room.winTalent || 10)) || (room.started && alive.length === 1 ? alive[0] : null);
  if (w && !room.finished) {
    room.finished = true; room.winnerId = w.id; room.phase = 'finished';
    log(room, `🏆 ${w.name} venceu o espetáculo!`);
  }
}

function beginTurn(room) {
  if (room.finished) return;
  room.turnCount = (room.turnCount || 0) + 1;
  let guard = 0;
  while (current(room) && current(room).out && guard++ < 10) room.turn = (room.turn + 1) % room.players.length;
  room.dice = []; room.rolls = 0; room.domadorUsed = false; room.ctx.turnNegGain = 0; room.ctx.negGainBy = {};
  const p = current(room);
  room.ctx.caiUsedTurn = false; room.ctx.equilibristaUsed = false; room.ctx.equilibristaSab = null; room.ctx.banda = null; if (p) p.barbadaUsed = false;
  if (inStage(room, p)) {
    p.stageTurns = (p.stageTurns || 0) + 1; st(p).stageTurns += 1;
    if (hasTreasure(p, 'queen-kong')) p.queenResist = (p.queenResist || 0) + 1;
    if ((room.turnCount || 0) <= 1) {
      // Primeiro turno da partida: quem abre no picadeiro NÃO escolhe
      // +2 talentos/+1+segredo. Só rola os dados e ganha pelos dados/cartas.
      // A recompensa de início de turno vale só nos turnos seguintes.
      room.phase = 'roll'; room.pending = null;
      log(room, `🎲 ${p.name} abre o espetáculo no picadeiro e já rola os dados, sem recompensa de início de turno no primeiro turno.`);
    } else {
      room.phase = 'stageChoice';
      room.pending = { type: 'stageChoice', playerId: p.id };
      log(room, `⭐ ${p.name} começou o turno no picadeiro: +1 talento ou carta de segredo?`);
    }
  } else {
    room.phase = 'roll'; room.pending = null;
    log(room, `🎲 Vez de ${p.name} (${profName(p.profession)}).`);
  }
}
function profName(id) { const p = PROFESSIONS.find(x => x.id === id); return p ? p.name : id; }

function enterStage(room, p) {
  if (inStage(room, p) || p.out) return;
  if (!p.profession) { // aspirante demitido pega outra profissão ao entrar no picadeiro
    const used = room.players.flatMap(q => [q.profession, q.profession2]).filter(Boolean);
    const free = PROFESSIONS.map(x => x.id).filter(id => !used.includes(id));
    if (free.length) { p.profession = free[Math.floor(Math.random() * free.length)];
      log(room, `🎭 ${p.name} voltou a ter profissão ao entrar no picadeiro: ${profName(p.profession)}.`); }
  }
  room.stageIds.push(p.id);
  room.stageId = room.stageIds[0]; gainTalent(room, p, 1, true); p.stageTurns = 0; p.queenResist = 0; st(p).stageEntries += 1;
  room.ctx.lastEnter = { playerId: p.id, turnCount: room.turnCount || 0 };
  log(room, `🎪 ${p.name} entrou no picadeiro: +1 talento.`);
  if (hasProf(p, 'palhaco') && hasTreasure(p, 'tem-algum-palhaco-aqui'))
    log(room, `🤡 Tem Algum Palhaço Aqui? Se alguém rir na vida real, mande a reação de risada 😂 no jogo: ${p.name} ganha 1 talento!`);
  if (room.cagarTrap === p.id) room.cagarTrap = null;
  if (room.cagarTrap && room.cagarTrap !== p.id && !inStage(room, byId(room, room.cagarTrap))) {
    const owner = byId(room, room.cagarTrap); room.cagarTrap = null;
    log(room, `💩 Cagar no Chão! ${p.name} tomou o lugar e recebeu 2 de sabotagem.`);
    damage(room, p, 2, 'sabotage', owner ? owner.id : null);
  }
}
function leaveStage(room, p, noBonus) {
  if (inStage(room, p)) {
    room.stageIds = room.stageIds.filter(id => id !== p.id);
    room.stageId = room.stageIds[0] || null;
    room.ctx.lastLeave = { playerId: p.id }; p.stageTurns = 0; p.queenResist = 0;
    if (!noBonus && hasProf(p, 'palhaco')) { gainTalent(room, p, 1, true); log(room, `🤡 ${p.name} saiu sob aplausos: +1 talento.`); }
  }
}

/* Janela de reacao de dado (pedido Adriano 2026-12-21): ao confirmar a
   jogada, quem pode alterar um dado (Mulher Barbada, Caiu na Quina!,
   Dado Viciado) tem 5 segundos pra decidir; depois resolve. */
function dieReactionEligible(room) {
  const cur = current(room);
  return room.players.filter(q => q.id !== (cur && cur.id) && !q.out && (
    (hasProf(q, 'mulher-barbada') && !q.barbadaUsed) ||
    (hasTreasure(q, 'caiu-na-quina') && !room.ctx.caiUsedTurn) ||
    q.secret === 'dado-viciado' || q.extraSecret === 'dado-viciado'
  )).map(q => q.id);
}
function finishDieReaction(room) {
  if (!room.pending || room.pending.type !== 'dieReaction') return;
  if (room._dieTimer) { clearTimeout(room._dieTimer); room._dieTimer = null; }
  room.pending = null; room.phase = 'roll';
  resolveDice(room);
  passarSeAtualSaiu(room);
  scheduleBots(room);
}
function markDieDecided(room, playerId) {
  const pend = room.pending;
  if (!pend || pend.type !== 'dieReaction' || !pend.eligible.includes(playerId)) return;
  pend.decided[playerId] = true;
  if (pend.eligible.every(id => pend.decided[id])) finishDieReaction(room);
}
function openDieReaction(room) {
  const eligible = dieReactionEligible(room);
  if (!eligible.length) { resolveDice(room); return; }
  room.phase = 'dieReaction';
  room.pending = { type: 'dieReaction', eligible, decided: {}, deadline: Date.now() + 5000 };
  log(room, '⏳ Janela de reação: quem pode alterar um dado tem 5 segundos pra decidir!');
  room._dieTimer = setTimeout(() => { try { finishDieReaction(room); } catch (e) {} }, 5000);
  scheduleBots(room);
}
function resolveDice(room) {
  const p = current(room);
  room.ctx.resolvingDice = true;
  const count = v => room.dice.filter(d => !d.cancelled && d.v === v).length;
  // Rede de Segurança antes de resolver: o dado extra conta para tudo
  // (trinca, negociação, cura, Leia Sua Sorte e sabotagem).
  if (count(6) === 5 && inStage(room, p) && hasProf(p, 'trapezista') && hasTreasure(p, 'rede-de-seguranca')) {
    const extra = 1 + Math.floor(Math.random() * 6);
    room.dice.push({ v: extra, keep: true });
    log(room, `🕸️ Rede de Segurança! ${p.name} rolou o dado que faltava: ${extra}.`);
  }
  [1,2,3,4,5,6].forEach(v => { const c = count(v); if (c >= 3 && (c > st(p).bestTripleCount || (c === st(p).bestTripleCount && v > st(p).bestTripleValue))) { st(p).bestTripleCount = c; st(p).bestTripleValue = v; } });
  const msgs = [];
  [1, 2, 3].forEach(v => {
    const c = count(v);
    if (c >= 3) { const gain = gainTalent(room, p, v + (c - 3), inStage(room, p)); msgs.push(`trinca de ${v}: +${gain} talento`); if (v === 1 && hasTreasure(p, 'banda-de-um-homem-so')) room.ctx.banda = { playerId: p.id, gain }; }
  });
  const c4 = count(4);
  if (c4) { const gain = c4 >= 3 ? 5 + (c4 - 3) : c4; p.negotiation += gain;
    room.ctx.negGainBy = room.ctx.negGainBy || {}; room.ctx.negGainBy[p.id] = (room.ctx.negGainBy[p.id] || 0) + gain;
    room.ctx.turnNegGain = room.ctx.negGainBy[p.id]; msgs.push(`+${gain} negociação`); }
  const c5 = count(5);
  if (c5) {
    const healAmt = c5 >= 3 ? 5 + (c5 - 3) : c5;
    if (inStage(room, p)) {
      const coStage = room.stageIds.filter(id => id !== p.id).map(id => byId(room, id)).filter(Boolean);
      if (hasProf(p, 'ajudante-de-picadeiro') && coStage.length && hasTreasure(p, 'inveja-mata') && room.ctx.ajudanteChoice !== 'curar') {
        coStage.forEach(q => damage(room, q, healAmt, 'sabotage', p.id));
        msgs.push(`Inveja Mata: ${healAmt} de sabotagem em ${coStage.map(q => q.name).join(' e ')}`);
      } else if (hasProf(p, 'ajudante-de-picadeiro') && coStage.length) {
        coStage.forEach(q => heal(room, q, healAmt, 'profession', p.id));
        msgs.push(`Montar Estrutura: curou ${healAmt} de quem divide o picadeiro`);
      } else msgs.push('no picadeiro não descansa');
    } else { heal(room, p, healAmt, 'dice'); msgs.push(`descansou e curou ${healAmt}`); }
  }
  log(room, `🎲 ${p.name}: ${room.dice.map(d => d.v).join(' · ')}${msgs.length ? ' — ' + msgs.join('; ') : ''}.`);

  let sab = count(6);
  if (sab > 0 && inStage(room, p) && hasTreasure(p, 'disfarce-apropriado')) {
    const extra = Math.floor(sab / 2);
    if (extra > 0) { sab += extra; log(room, `🥸 Disfarce Apropriado! ${p.name} somou ${extra} de dano extra à sabotagem.`); }
  }
  if (hasTreasure(p, 'leia-sua-sorte') && [1,2,3,4,5,6].every(v => count(v) >= 1)) {
    gainTalent(room, p, 7, inStage(room, p)); log(room, `🔮 Leia Sua Sorte! ${p.name} tirou 1, 2, 3, 4, 5 e 6: +7 talentos!`);
  }
  room.phase = 'shop';
  if (sab > 0) {
    if (room.stageId === null) {
      enterStage(room, p);
    } else if (inStage(room, p)) {
      let totalSab = 0; const sabTargets = []; const dealtByTarget = {};
      const coStage = room.stageIds.filter(id => id !== p.id).map(id => byId(room, id)).filter(q => q && !q.out);
      if (hasProf(p, 'mestre-de-cerimonia') && coStage.length && room.ctx.mestreChoice === 'dobro') {
        coStage.forEach(q => { sabTargets.push(q.id); const dealt = damage(room, q, sab * 2, 'sabotage', p.id); dealtByTarget[q.id] = dealt; totalSab += dealt; });
        log(room, `🎤 Anúncio Duvidoso! ${p.name} dobrou o dano em ${coStage.map(q => q.name).join(' e ')} no palco: ${sab * 2}!`);
      } else {
        room.players.forEach(q => { if (q.id !== p.id && !q.out && (!inStage(room, q) || (hasTreasure(p, 'amigo-da-onca') && podeExclusiva(p, 'domador')))) { sabTargets.push(q.id); const dealt = damage(room, q, sab, 'sabotage', p.id); dealtByTarget[q.id] = dealt; totalSab += dealt; } });
        log(room, `💥 ${p.name} sabotou do picadeiro todos os outros com ${sab} de dano!`);
      }
      room.ctx.lastStageSabotage = { attackerId: p.id, amount: sab, total: totalSab, targets: sabTargets, turnCount: room.turnCount || 0 };
      room.ctx.lastSabotageBy = { playerId: p.id, turnCount: room.turnCount || 0 };
      const magicoVictim = coStage.find(q => hasProf(q, 'magico') && !q.out && inStage(room, q) && sabTargets.includes(q.id) && dealtByTarget[q.id] > 0);
      if (magicoVictim && !room.pendingStageExit) room.pendingMagico = { playerId: magicoVictim.id, attackerId: p.id, damage: dealtByTarget[magicoVictim.id] };
      if (hasProf(p, 'trapezista') && sab >= 6) { const g = gainTalent(room, p, 6, true); log(room, `🪂 Salto Ultra Mortal: ${p.name} ganhou +${g} talentos!`); }
    } else {
      const victim = byId(room, room.stageId);
      if (sab >= 3) {
        log(room, `💥 ${p.name} sabotou do camarim ${victim.name} com ${sab} de dano!`);
        const dealt = damage(room, victim, sab, 'sabotage', p.id); room.ctx.lastSabotageBy = { playerId: p.id, turnCount: room.turnCount || 0 };
        const effectiveSab = room.ctx.equilibristaSab != null ? room.ctx.equilibristaSab : sab;
        if (victim.out) { if (!p.out) enterStage(room, p); }
        else if (!inStage(room, victim)) { if (!p.out && !inStage(room, p)) enterStage(room, p); } // Mágico desapareceu
        else if (effectiveSab >= 3 && dealt > 0) {
          log(room, `🔥 Trinca de 6! ${victim.name} foi obrigado a se retirar do picadeiro.`);
          leaveStage(room, victim);
          if (!p.out) enterStage(room, p);
        } else if (dealt > 0) {
          room.pendingStageExit = { playerId: victim.id, attackerId: p.id, damage: dealt };
          log(room, `⏳ ${victim.name} perdeu ${dealt} de saúde. Quando ${p.name} terminar o turno, ${victim.name} decide: fica no picadeiro ou volta ao camarim, e aí ${p.name} entra obrigatoriamente no lugar.`);
        } else {
          log(room, `🛡️ ${victim.name} não perdeu saúde com a sabotagem, então continua no picadeiro sem opção de sair.`);
        }
      } else {
        const dealt = damage(room, victim, sab, 'sabotage', p.id); room.ctx.lastSabotageBy = { playerId: p.id, turnCount: room.turnCount || 0 };
        log(room, `💥 ${p.name} sabotou do camarim ${victim.name} com ${sab} de dano!`);
        if (victim.out) { if (!p.out) enterStage(room, p); }
        else if (dealt > 0) {
          // Regra do Adriano: a opção de sair só aparece quando terminar o
          // turno de quem sabotou. Até lá, o artista continua no picadeiro
          // e quem sabotou negocia normalmente.
          room.pendingStageExit = { playerId: victim.id, attackerId: p.id, damage: dealt };
          log(room, `⏳ ${victim.name} perdeu ${dealt} de saúde. Quando ${p.name} terminar o turno, ${victim.name} decide: fica no picadeiro ou volta ao camarim, e aí ${p.name} entra obrigatoriamente no lugar.`);
        } else {
          log(room, `🛡️ ${victim.name} não perdeu saúde com a sabotagem, então continua no picadeiro sem opção de sair.`);
        }
      }
    }
  }
  room.ctx.resolvingDice = false;
  checkEnd(room);
}

function publicState(room, viewer) {
  return {
    code: room.code, mode: room.mode, winTalent: room.winTalent || 10, presentation: !!room.presentation, introIndex: room.introIndex, hostPlayerId: room.hostPlayerId, started: room.started, finished: room.finished, winnerId: room.winnerId,
    turn: room.turn, turnCount: room.turnCount || 0, stageId: room.stageId, dice: room.dice, rolls: room.rolls, phase: room.phase, diceCount: room.players[room.turn] ? diceCountFor(room, room.players[room.turn]) : 6,
    reactions: room.reactions || [], cardNarrations: room.cardNarrations || [], cardNarrationSeq: room.cardNarrationSeq || 0,
    pending: room.pending, pendingStageExit: room.pendingStageExit || null, domadorUsed: room.domadorUsed, secretDeckCount: room.secretDeck.length,
    reaction: room.ctx && room.ctx.reaction ? { kind: room.ctx.reaction.kind, playerId: room.ctx.reaction.playerId, secretId: room.ctx.reaction.secretId || null, treasureName: room.ctx.reaction.treasureName || null } : null,
    shop: room.shop.map(t => ({ id: t.id, name: t.name, price: t.price, text: t.text, kind: t.kind, only: t.only || null, img: treasureImg(t) })), stageIds: room.stageIds,
    deckTop: (viewer && podeExclusiva(viewer, 'cigana') && hasTreasure(viewer, 'clarividencia-conveniente') && room.deck.length)
      ? (() => { const t = room.deck[room.deck.length - 1]; return { id: t.id, name: t.name, price: t.price, text: t.text, kind: t.kind, only: t.only || null, img: treasureImg(t) }; })() : null,
    log: room.log, logSeq: room.logSeq || 0, professions: PROFESSIONS,
    players: room.players.map(p => ({
      id: p.id, name: p.name, isBot: !!p.isBot, profession: p.profession, profession2: p.profession2 || null, hp: p.hp, talent: p.talent,
      negotiation: p.negotiation, out: p.out, hasSecret: !!p.secret, secretRevealed: p.secretRevealed || segredoVirado(room, p),
      secret: ((viewer && viewer.id === p.id) || p.secretRevealed || segredoVirado(room, p)) && p.secret ? { ...secretView(room, p.secret), img: 'segredos/segredo-' + p.secret + '.jpg' } : null,
      extraSecret: ((viewer && viewer.id === p.id) || segredoVirado(room, p)) && p.extraSecret ? { ...secretView(room, p.extraSecret), img: 'segredos/segredo-' + p.extraSecret + '.jpg' } : null,
      maxRolls: maxRolls(p), barbadaUsed: !!p.barbadaUsed,
      treasures: viewer && viewer.id === p.id ? (p.treasures || []) : [],
      activeTreasures: (p.treasures || []).map((t, ti) => ({ index: ti, id: t.id, name: t.name, text: t.text, price: t.price, kind: t.kind, img: t.img, active: !!t.active })).filter(t => t.active && t.kind === 'manter'),
      treasureCount: (p.treasures || []).filter(t => t.active && t.kind === 'manter').length, stats: st(p),
    })),
  };
}


function joinPlayer(room, nameRaw, isBot) {
  const name = String(nameRaw || '').trim().slice(0, 24);
  if (!name) throw new Error('Escreva seu nome.');
  const existing = room.players.find(p => p.name.toLowerCase() === name.toLowerCase());
  if (existing) return existing;
  if (room.mode === 'solo' && !isBot && room.players.length) throw new Error('Esta é uma partida solo contra robôs: ninguém mais entra.');
  if (room.started) throw new Error('A partida já começou nesta sala.');
  if (room.players.length >= 6) throw new Error('Sala cheia: máximo de 6 artistas.');
  const taken = room.players.map(p => p.profession);
  const free = PROFESSIONS.filter(x => !taken.includes(x.id));
  const profession = free[Math.floor(Math.random() * free.length)].id;
  const player = { id: uid(), token: uid(), name, isBot: !!isBot, profession, hp: 10, talent: 0, negotiation: 0, out: false, secret: null, secretRevealed: false, extraSecret: null, ciganaUsed: false, treasures: [], stageTurns: 0, queenResist: 0, stats: freshStats() };
  room.players.push(player);
  log(room, `${isBot ? '🤖' : '🎭'} ${name} entrou na trupe como ${profName(profession)}.`);
  return player;
}


function enterFirstPlayer(room) {
  // O picadeiro nunca começa vazio: a primeira pessoa da ordem de turno
  // entra obrigatoriamente para iniciar o espetáculo.
  const first = room.players[room.turn] || room.players[0];
  if (first && !room.stageIds.length) {
    enterStage(room, first);
    log(room, `🎪 ${first.name} abre o espetáculo já no picadeiro!`);
  }
}

function startGame(room) {
  room.started = true; room.finished = false; room.winnerId = null; room.turn = 0; room.turnCount = 0;
  room.stageId = null; room.stageIds = []; room.complos = []; room.pendingStageExit = null; room.deck = shuffle([...TREASURES]); room.shop = [];
  room.secretDeck = shuffle(SECRETS.map(x => x.id)); room.secretDiscard = []; room.ctx = {}; room.cagarTrap = null;
  room.reactions = []; room.cardNarrations = []; room.cardNarrationSeq = 0;
  room._botCtxSeen = ''; room._botShopKey = ''; room._botShopActions = 0;
  room.players.forEach(p => { p.secret = null; p.secretRevealed = false; p.extraSecret = null; p.ciganaUsed = false;
    p.treasures = []; p.hp = 10; p.talent = 0; p.negotiation = 0; p.out = false; p.stageTurns = 0; p.queenResist = 0; p.profession2 = null; p.stats = freshStats(); });
  refillShop(room);
  if (room.presentation && room.players.length) {
    room.phase = 'intro'; room.introIndex = 0; room.dice = []; room.rolls = 0; room.pending = null;
    log(room, '🎤 Apresentação dos artistas! Conheçam a trupe antes do espetáculo.');
    return;
  }
  room.introIndex = null;
  log(room, '🎪 O espetáculo começou! O picadeiro nunca fica vazio.');
  enterFirstPlayer(room);
  beginTurn(room);
}

function finishIntro(room) {
  room.introIndex = null;
  log(room, '🎪 O espetáculo começou! O picadeiro nunca fica vazio.');
  enterFirstPlayer(room);
  beginTurn(room);
}

/* ===== Robôs do modo solo: jogam pelas mesmas ações dos humanos, com pausas ===== */
const BOT_NAMES = ['🤖 Pipoca', '🤖 Cambalhota', '🤖 Faísca', '🤖 Lona', '🤖 Apito'];
const BOT_DELAY = Number(process.env.CIRCUS_BOT_DELAY_MS || 1150);
function actAs(room, bot, type, extra) {
  return handleAction({ type, code: room.code, playerId: bot.id, token: bot.token, ...(extra || {}) });
}
function botCtxSig(room) {
  const c = room.ctx || {};
  return JSON.stringify([c.lastDamage, c.lastHeal, c.lastBuy, c.lastBurn, c.lastStageSabotage, c.lastSecretUsed, c.lastEnter, c.reaction && [c.reaction.kind, c.reaction.playerId, c.reaction.turnCount]]);
}
function botNeedsStep(room) {
  if (!room || room.mode !== 'solo' || !room.started || room.finished || room.phase === 'intro') return false;
  if (botCtxSig(room) !== room._botCtxSeen && room.players.some(p => p.isBot && !p.out && p.secret)) return true;
  if (room.pending && room.pending.type === 'dieReaction')
    return room.pending.eligible.some(id => { const q = byId(room, id); return q && q.isBot && !room.pending.decided[id]; });
  if (room.pending) { const p = byId(room, room.pending.playerId); return !!(p && p.isBot); }
  const cur = current(room);
  return !!(cur && cur.isBot && !cur.out);
}
function scheduleBots(room) {
  if (!botNeedsStep(room) || room._botTimer) return;
  const delay = BOT_DELAY + (BOT_DELAY > 100 ? Math.floor(Math.random() * 450) : 0);
  room._botTimer = setTimeout(() => {
    room._botTimer = null;
    if (!rooms.has(room.code)) return;
    try { botStep(room); } catch (e) { log(room, '🤖 Um robô tropeçou no picadeiro e perdeu a vez.'); }
    scheduleBots(room);
  }, delay);
}
function botLeader(room, bot) {
  return room.players.filter(q => q.id !== bot.id && !q.out).sort((a, b) => b.talent - a.talent || b.hp - a.hp)[0] || null;
}
// Segredo de reação simples: dispara quando o gatilho acabou de acontecer.
function botSecretReaction(room) {
  const sig = botCtxSig(room);
  if (sig === room._botCtxSeen) return false;
  room._botCtxSeen = sig;
  const ctx = room.ctx || {};
  for (const bot of room.players.filter(p => p.isBot && !p.out && p.secret)) {
    const id = bot.secret;
    try {
      if (id === 'a-verdadeira-sabotagem' && ctx.lastDamage && ctx.lastDamage.victimId === bot.id && ctx.lastDamage.attackerId) { actAs(room, bot, 'useSecret'); return true; }
      if (id === 'masoquista' && ctx.lastDamage && ctx.lastDamage.victimId === bot.id) { actAs(room, bot, 'useSecret'); return true; }
      if (id === 'esta-tudo-bem' && ctx.lastHeal && ctx.lastHeal.playerId === bot.id && bot.hp < 10) { actAs(room, bot, 'useSecret'); return true; }
      if (id === 'golpe-traicoeiro' && ctx.lastHeal && ctx.lastHeal.amount === 3 && ctx.lastHeal.playerId !== bot.id) { actAs(room, bot, 'useSecret'); return true; }
      if (id === 'maldade-reversa' && ctx.lastStageSabotage && ctx.lastStageSabotage.attackerId !== bot.id) { actAs(room, bot, 'useSecret'); return true; }
      if ((id === 'obrigado-e-volte-sempre' || id === 'pura-desonestidade') && ((ctx.lastBuy && ctx.lastBuy.buyerId !== bot.id) || (id === 'pura-desonestidade' && ctx.reaction && ctx.reaction.kind === 'treasure-use' && ctx.reaction.playerId !== bot.id)) && Math.random() < 0.85) { actAs(room, bot, 'useSecret'); return true; }
      if (id === 'queima-de-estoque' && ctx.lastBurn && ctx.lastBurn.byId !== bot.id) {
        const idx = ctx.lastBurn.shop.findIndex(t => bot.negotiation >= Math.ceil(t.price / 2));
        if (idx >= 0) { actAs(room, bot, 'useSecret', { index: idx }); return true; }
      }
      if (id === 'a-usurpadora' && ctx.lastEnter && ctx.lastEnter.playerId !== bot.id && !inStage(room, bot) && bot.hp >= 4 && room.stageId) { actAs(room, bot, 'useSecret'); return true; }
      if (id === 'oops' && ctx.reaction && ctx.reaction.kind === 'secret' && ctx.reaction.playerId !== bot.id) { actAs(room, bot, 'useSecret'); return true; }
    } catch (e) { /* gatilho já passou: segue o jogo */ }
  }
  return false;
}
function botKeepDice(room, bot) {
  const count = v => room.dice.filter(d => !d.cancelled && d.v === v).length;
  const stageEmpty = room.stageId === null, mine = inStage(room, bot);
  return room.dice.map(d => {
    const c = count(d.v);
    if (d.v === 6) return true;
    if (d.v <= 3 && c >= 3) return true;
    if (d.v === 3 && c === 2) return true;
    if (d.v === 2 && c === 2 && count(6) < 2) return true;
    if (d.v === 1 && c === 2 && !stageEmpty && count(6) === 0) return true;
    if (d.v === 4) return !(count(6) >= 2 && !mine) && (c >= 2 || bot.negotiation < 5);
    if (d.v === 5) return !mine && bot.hp < 10 && (bot.hp <= 7 || c >= 2);
    return false;
  });
}
function botRollStep(room, bot) {
  if (!room.dice.length) { actAs(room, bot, 'roll'); return; }
  const count = v => room.dice.filter(d => !d.cancelled && d.v === v).length;
  const rollsLeft = room.rolls < maxRolls(bot);
  // Dado Viciado: garante a entrada/sabotagem quando as rolagens acabaram
  if (!rollsLeft && bot.secret === 'dado-viciado' && count(6) === 0 && (room.stageId === null || inStage(room, bot))) {
    try { actAs(room, bot, 'useSecret', { value: 6 }); return; } catch (e) {}
  }
  // Domador: vira um dado inútil em 6 quando não tem sabotagem
  if (hasProf(bot, 'domador') && !room.domadorUsed && count(6) === 0 && (!rollsLeft || room.stageId === null)) {
    const idx = room.dice.findIndex(d => d.v === 5 && inStage(room, bot)) >= 0
      ? room.dice.findIndex(d => d.v === 5 && inStage(room, bot))
      : room.dice.findIndex(d => d.v === 1);
    if (idx >= 0) { actAs(room, bot, 'domador', { index: idx }); return; }
  }
  const keep = botKeepDice(room, bot);
  const strong = count(6) >= 3 || (inStage(room, bot) && count(6) >= 2 && [1,2,3].some(v => count(v) >= 3));
  if (rollsLeft && !strong && keep.some(k => !k)) actAs(room, bot, 'roll', { keep });
  else actAs(room, bot, 'confirm');
}
function treasureScore(room, bot, t) {
  if (t.only && !hasProf(bot, t.only)) return -99;
  const leader = botLeader(room, bot);
  const behind = leader ? leader.talent - bot.talent : 0;
  const oppSecret = room.players.some(q => q.id !== bot.id && !q.out && q.secret && !q.secretRevealed);
  const oppExtra = room.players.some(q => q.id !== bot.id && extraDice(q) > 0);
  const base = {
    'treinado-em-soleil': 9, 'dado-na-manga': 9, 'estrela-do-circo': 8, 'multifuncional': 8, 'tudo-eu': 8,
    'ultra-secreto': 7, 'sentidos-agucados': 7, 'tapa-buraco': 7, 'medo-de-palhaco': 7, 'sugador-de-energia': 8,
    'boicote': 8, 'a-carta-na-manga': 7, 'usar-gatinhos-como-cobaias': 6, 'arcos-flamejantes': 5,
    'leia-sua-sorte': 6, 'complo': 5, 'caiu-na-quina': 5, 'banda-de-um-homem-so': 4,
    'voluntario-combinado': 0, 'familia-chinesa-surreal': 0, 'reviravolta-inesperada': 0,
    'bola-de-cristal': oppSecret ? 6 : 1, 'camera-escondida': oppSecret ? 6 : 1, 'mudanca-de-planos': oppSecret ? 6 : 1,
    'nao-me-escondam-nada': oppSecret ? 7 : 2,
    'demitido': leader && leader.talent >= 8 ? 7 : 3,
    'justo-e-justo': oppExtra ? 8 : 0,
    'furo-na-lona': room.stageId && room.stageId !== bot.id ? 6 : 2,
    'beto-carrero': room.stageId && room.stageId !== bot.id ? 6 : 2,
    'o-preco-do-segredo': bot.secret ? 2 : 6,
    'erro-proposital': bot.hp > 6 ? 6 : -2,
    'o-circo-pegou-fogo': behind >= 8 && bot.talent <= 6 ? 6 : -6,
    'farra-no-dia-anterior': behind >= 6 && bot.hp >= 8 ? 3 : -5,
    'trailer-em-falso': bot.hp >= 8 && behind >= 4 ? 5 : -4,
    'a-muler-golira': -3, 'globo-da-morte': behind >= 6 ? 4 : 0,
    'troca-troca': behind >= 6 ? 5 : 0, 'remanejando-a-trupe': behind >= 8 ? 5 : -2,
  }[t.id];
  const value = base !== undefined ? base : (t.kind === 'manter' ? 6 : 4);
  const joint = ['voluntario-combinado','familia-chinesa-surreal','reviravolta-inesperada'].includes(t.id)
    ? (room.stageId && !inStage(room, bot) && bot.hp > 4 ? 8 : 1) : value;
  return joint - t.price * 0.7;
}
function botShopStep(room, bot) {
  const key = room.turnCount + ':' + bot.id;
  if (room._botShopKey !== key) { room._botShopKey = key; room._botShopActions = 0; }
  room._botShopActions += 1;
  const ctx = room.ctx || {};
  // Segredos do próprio turno
  try {
    if (bot.secret === 'abordagem-agressiva' && inStage(room, bot) && ctx.lastSabotageBy && ctx.lastSabotageBy.playerId === bot.id) { actAs(room, bot, 'useSecret'); return; }
    if (bot.secret === 'cifrao' && (ctx.turnNegGain || 0) >= 4) { actAs(room, bot, 'useSecret'); return; }
    if (bot.secret === 'exibido' && inStage(room, bot) && (bot.stageTurns || 0) >= 2) { actAs(room, bot, 'useSecret'); return; }
  } catch (e) {}
  // Ninguém sai do picadeiro por vontade própria: só após ser sabotado por
  // quem está no camarim, quando terminar o turno de quem sabotou.
  // Contorcionista troca negociação por saúde
  if (hasProf(bot, 'contorcionista') && !inStage(room, bot) && bot.hp <= 5 && bot.negotiation >= 4) { actAs(room, bot, 'contorcionista'); return; }
  // Cartas acionáveis básicas
  const cards = bot.treasures || [];
  for (let i = 0; i < cards.length; i++) {
    const c = cards[i]; if (!c.active) continue;
    try {
      if (c.id === 'humanamente-impossivel' && bot.negotiation >= 1 && bot.hp <= 7 && !inStage(room, bot)) { actAs(room, bot, 'useTreasure', { index: i }); return; }
      if (c.id === 'conduzindo-o-espetaculo' && !inStage(room, bot) && room.stageIds.length) { actAs(room, bot, 'useTreasure', { index: i }); return; }
      if (c.id === 'furo-na-lona' && inStage(room, bot) && bot.hp > 6) { actAs(room, bot, 'useTreasure', { index: i }); return; }
    } catch (e) {}
  }
  // Comprar o melhor tesouro que vale a pena
  if (room._botShopActions <= 6) {
    let best = -1, bestScore = bot.negotiation >= 8 ? 1.2 : 2.2;
    room.shop.forEach((t, i) => {
      if (bot.negotiation < t.price) return;
      const sc = treasureScore(room, bot, t);
      if (sc > bestScore) { bestScore = sc; best = i; }
    });
    if (best >= 0) {
      const leader = botLeader(room, bot);
      actAs(room, bot, 'buy', { index: best, targetId: leader ? leader.id : undefined, keep: bot.hp > 4 ? 'talent' : 'hp' });
      return;
    }
    // Rumbeira compra carta ativa de outro artista se estiver sobrando negociação
    if (hasProf(bot, 'rumbeira') && bot.negotiation >= 8) {
      for (const q of room.players.filter(x => x.id !== bot.id && !x.out)) {
        const idx = (q.treasures || []).findIndex(x => x.active && x.price <= 4);
        if (idx >= 0 && bot.negotiation >= q.treasures[idx].price * 2 + 2) {
          try { actAs(room, bot, 'buyFromPlayer', { targetId: q.id, index: idx }); return; } catch (e) {}
        }
      }
    }
    // Queimar a mesa quando nada presta e sobra negociação (uma vez por turno)
    const burnCost = hasProf(bot, 'malabarista') ? 1 : 2;
    if (bot.negotiation >= 7 && bot._burnedTurn !== room.turnCount && Math.random() < 0.6) {
      bot._burnedTurn = room.turnCount;
      actAs(room, bot, 'burn'); return;
    }
  }
  actAs(room, bot, 'endTurn');
}
function botStep(room) {
  if (!room.started || room.finished) return;
  if (botSecretReaction(room)) return;
  if (room.pending && room.pending.type === 'dieReaction') {
    // Robo elegivel decide rapido: usa se ajudar (tirar sabotagem do
    // lider no picadeiro / viciar dado), senao passa.
    const bot = room.pending.eligible.map(id => byId(room, id))
      .find(q => q && q.isBot && !q.out && !room.pending.decided[q.id]);
    if (!bot) return;
    const cur = current(room);
    const sabIdx = room.dice.findIndex(d => d.v === 6 && !d.cancelled && !d.locked);
    try {
      if (cur && inStage(room, cur) && sabIdx >= 0 && hasProf(bot, 'mulher-barbada') && !bot.barbadaUsed)
        actAs(room, bot, 'barbada', { index: sabIdx });
      else if (cur && inStage(room, cur) && sabIdx >= 0 && hasTreasure(bot, 'caiu-na-quina') && !room.ctx.caiUsedTurn) {
        const idx = (bot.treasures || []).findIndex(t => t.id === 'caiu-na-quina' && t.active);
        actAs(room, bot, 'useTreasure', { index: idx, dieIndex: sabIdx });
      } else actAs(room, bot, 'passDieReaction');
    } catch (e) { try { actAs(room, bot, 'passDieReaction'); } catch (e2) {} }
    return;
  }
  if (room.pending) {
    const p = byId(room, room.pending.playerId);
    if (!p || !p.isBot || p.out) return;
    if (room.pending.type === 'stageChoice') {
      const wantSecret = !p.secret && p.talent < (room.winTalent || 10) - 1 && Math.random() < 0.65; // a 1 da meta, pega o +1 que vence
      actAs(room, p, 'stageChoice', { choice: wantSecret ? 'secret' : 'talent' });
    } else if (room.pending.type === 'victimChoice' || room.pending.type === 'magicoChoice') {
      const dmg = room.pending.damage || 1;
      let choice = 'stay';
      if (hasProf(p, 'magico') && p.hp <= 5 && p.talent >= dmg + 2) choice = 'magico';
      else if (room.pending.type !== 'magicoChoice' && (p.hp <= 3 || (dmg >= 3 && p.hp <= 5))) choice = 'leave';
      if (choice !== 'stay' && p.secret === 'cagar-no-chao') {
        try { actAs(room, p, 'useSecret'); return; } catch (e) {}
      }
      actAs(room, p, 'victimChoice', { choice });
    }
    return;
  }
  const bot = current(room);
  if (!bot || !bot.isBot || bot.out) return;
  if (room.phase === 'roll') {
    if (bot.secret === 'exibido' && inStage(room, bot) && (bot.stageTurns || 0) >= 2) {
      try { actAs(room, bot, 'useSecret'); return; } catch (e) {}
    }
    botRollStep(room, bot);
  } else if (room.phase === 'shop') botShopStep(room, bot);
}

function handleAction(body) {
  const { type } = body;
  if (type === 'createRoom') {
    const room = createRoom(body.mode, body.presentation);
    if (room.mode === 'solo') {
      const human = joinPlayer(room, body.name);
      room.hostPlayerId = human.id;
      const bots = Math.min(5, Math.max(1, Number(body.bots) || 3));
      BOT_NAMES.slice(0, bots).forEach(n => joinPlayer(room, n, true));
      startGame(room);
      scheduleBots(room);
      return { code: room.code, hostToken: room.hostToken, playerId: human.id, token: human.token, state: publicState(room, human) };
    }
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
    clearTimeout(room._botTimer); room._botTimer = null;
    rooms.delete(room.code);
    return { closed: true };
  }

  if (type === 'setPresentation') {
    if (!isHost && !(me && room.hostPlayerId === me.id)) throw new Error('Só quem criou a sala escolhe a apresentação.');
    if (room.started) throw new Error('A apresentação é escolhida antes de começar.');
    room.presentation = !!body.presentation;
    log(room, room.presentation ? '🎤 Apresentação dos artistas ligada: antes da partida, cada artista será apresentado.' : '🎤 Apresentação dos artistas desligada: o jogo começa direto.');
    return { state: publicState(room, me) };
  }
  if (type === 'introNext' || type === 'introSkip') {
    if (!isHost && !(me && room.hostPlayerId === me.id)) throw new Error('Só quem criou a sala controla a apresentação.');
    if (room.phase !== 'intro') return { state: publicState(room, me) };
    if (type === 'introSkip' || room.introIndex >= room.players.length - 1) finishIntro(room);
    else room.introIndex += 1;
    scheduleBots(room);
    return { state: publicState(room, me) };
  }
  if (type === 'addBot' || type === 'removeBot') {
    // Robos no telao: host completa as vagas p/ testar sozinho.
    if (!isHost) throw new Error('Só o telão adiciona ou remove robôs.');
    if (room.mode !== 'stage') throw new Error('Robôs extras são do modo telão.');
    if (room.started) throw new Error('Robôs só entram antes de começar.');
    if (type === 'addBot') {
      if (room.players.length >= 6) throw new Error('Sala cheia: máximo de 6 artistas.');
      const nome = BOT_NAMES.find(n => !room.players.some(p => p.name === n));
      if (!nome) throw new Error('Sem robôs disponíveis.');
      joinPlayer(room, nome, true);
    } else {
      const i = room.players.map((p, ix) => p.isBot ? ix : -1).filter(ix => ix >= 0).pop();
      if (i == null) throw new Error('Não há robôs na sala.');
      const [bot] = room.players.splice(i, 1);
      log(room, `🤖 ${bot.name} saiu da trupe.`);
    }
    return { state: publicState(room, me) };
  }
  if (type === 'start') {
    if (!isHost && !(me && room.hostPlayerId === me.id)) throw new Error(room.mode === 'online' ? 'Só quem criou a sala inicia a partida.' : 'Só o telão inicia a partida.');
    if (room.players.length < 2) throw new Error('Precisa de pelo menos 2 artistas.');
    if (typeof body.presentation === 'boolean') room.presentation = body.presentation;
    startGame(room);
    scheduleBots(room);
    return { state: publicState(room, me) };
  }
  if (type === 'restart') {
    if (!isHost && !(me && room.hostPlayerId === me.id)) throw new Error(room.mode === 'online' ? 'Só quem criou a sala reinicia.' : 'Só o telão reinicia.');
    room.players.forEach(p => { p.hp = 10; p.talent = 0; p.negotiation = 0; p.out = false; p.secret = null; p.secretRevealed = false; p.extraSecret = null; p.ciganaUsed = false; p.treasures = []; p.profession2 = null; });
    room.started = false; room.finished = false; room.winnerId = null; room.introIndex = null; room.stageId = null; room.stageIds = []; room.complos = []; room.pendingStageExit = null; room.shop = []; room.deck = shuffle([...TREASURES]); room.secretDeck = shuffle(SECRETS.map(x => x.id)); room.secretDiscard = []; room.ctx = {}; room.cagarTrap = null; room.cardNarrations = []; room.cardNarrationSeq = 0; room.phase = 'lobby'; room.pending = null;
    log(room, room.mode === 'online' ? '🔄 Sala reiniciada. Quem criou pode começar de novo.' : room.mode === 'solo' ? '🔄 Nova partida solo contra os robôs!' : '🔄 Sala reiniciada. O telão pode começar de novo.');
    if (room.mode === 'solo') { startGame(room); scheduleBots(room); }
    return { state: publicState(room, me) };
  }
  if (type === 'playAgain') {
    // Jogar de novo na tela de vitória: mesma trupe, partida nova na hora
    // (profissões sorteadas de novo, como sempre; apresentação segue a escolha da sala).
    if (!isHost && !(me && room.hostPlayerId === me.id)) throw new Error(room.mode === 'online' ? 'Só quem criou a sala começa a revanche.' : 'Só o telão começa a revanche.');
    if (!room.finished) throw new Error('A partida ainda não acabou.');
    const profs = shuffle(PROFESSIONS.map(x => x.id));
    room.players.forEach((p, i) => { p.profession = profs[i]; });
    log(room, '🔄 Jogar de novo! Mesma trupe, profissões sorteadas outra vez. Que comece a revanche!');
    startGame(room);
    scheduleBots(room);
    return { state: publicState(room, me) };
  }
  if (type === 'react') {
    // Reação rápida da plateia: aparece pra todos, sem custo e sem mexer nas regras.
    const kinds = { aplauso: '👏', risada: '😂', vaia: '👎', tomate: '🍅' };
    if (!kinds[body.kind]) throw new Error('Reação desconhecida.');
    if (!me && !isHost) throw new Error('Entre na sala primeiro.');
    const who = me || { id: 'telao', name: 'Plateia' };
    const now = Date.now();
    if (who._lastReactAt && now - who._lastReactAt < 700) return { state: publicState(room, me) };
    who._lastReactAt = now; if (me) st(me).reactions += 1;
    room.reactionSeq = (room.reactionSeq || 0) + 1;
    room.reactions = [...(room.reactions || []), { id: room.reactionSeq, kind: body.kind, emoji: kinds[body.kind], name: who.name, at: now }].slice(-12);
    // Tem Algum Palhaço Aqui? é automática: jogador riu (reação 😂) e o
    // Palhaço está no picadeiro com a carta ativa, ele ganha 1 talento.
    // Teto de 1 por turno por Palhaço pra risada não virar fazenda de talento.
    if (body.kind === 'risada' && me && room.started && !room.finished) {
      room.players.forEach(q => {
        if (q.id !== me.id && !q.out && podeExclusiva(q, 'palhaco') && hasTreasure(q, 'tem-algum-palhaco-aqui') && inStage(room, q)
          && room.ctx.palhacoLaughTurn !== (room.turnCount || 0) + ':' + q.id) {
          room.ctx.palhacoLaughTurn = (room.turnCount || 0) + ':' + q.id;
          const g = gainTalent(room, q, 1, true);
          log(room, `🤡 ${me.name} riu! Tem Algum Palhaço Aqui? ${q.name} ganhou +${g} talento no picadeiro.`);
        }
      });
      checkEnd(room);
    }
    return { state: publicState(room, me) };
  }

  if (!me) throw new Error('Entre na sala primeiro.');
  const p = current(room);
  const myTurn = p && p.id === me.id;

  if (type === 'stageChoice') {
    closeReaction(room);
    if (!room.pending || room.pending.type !== 'stageChoice' || room.pending.playerId !== me.id) throw new Error('Não é sua escolha agora.');
    if (body.choice === 'secret') {
      drawExtraSecret(room, me); // com Ultra Secreto, guarda o segundo sem trocar o primeiro
      log(room, `🤫 ${me.name} pegou uma carta de segredo.`);
    } else { const g = gainTalent(room, me, 1, true); log(room, `⭐ ${me.name} brilhou no palco: +${g} talento.`); }
    room.pending = null; room.phase = 'roll';
    checkEnd(room);
  } else if (type === 'roll') {
    closeReaction(room);
    if (!myTurn || room.phase !== 'roll') throw new Error('Não é sua vez de rolar.');
    if (room.rolls >= maxRolls(me)) throw new Error('Você já rolou todas as vezes deste turno.');
    room.rolls += 1;
    if (!room.dice.length) {
      const alvo0 = diceCountFor(room, me);
      room.dice = Array.from({ length: Math.max(6, alvo0) }, (_, i) => ({ v: 1 + Math.floor(Math.random() * 6), keep: false, cancelled: i >= alvo0 }));
    }
    else {
      const keep = Array.isArray(body.keep) ? body.keep : [];
      // A quantidade de dados pode mudar no meio do turno (Beto Carrero
      // ativado, entrada no picadeiro, dado extra ganho/perdido, Justo e
      // Justo): ajusta a rolagem atual para a quantidade correta antes
      // de rerrolar. Ao diminuir, retira primeiro os dados nao guardados.
      const alvo = diceCountFor(room, me);
      const totalVisivel = Math.max(6, alvo);
      while (room.dice.length > totalVisivel) { room.dice.pop(); keep.pop(); }
      while (room.dice.length < totalVisivel) {
        room.dice.push({ v: 1 + Math.floor(Math.random() * 6), keep: false });
      }
      // Dados alem da quantidade permitida ficam visiveis, cancelados
      // (X vermelho na tela) e fora de qualquer efeito.
      room.dice.forEach((d, i) => { d.cancelled = i >= alvo; if (d.cancelled) keep[i] = false; });
      // Dado Viciado é fixo e incontestável: nem rerolagem muda o resultado.
      room.dice = room.dice.map((d, i) => (d.locked || keep[i] || d.cancelled) ? { v: d.v, keep: !!keep[i], locked: !!d.locked, cancelled: !!d.cancelled } : { v: 1 + Math.floor(Math.random() * 6), keep: false, cancelled: false });
    }
    log(room, `🎲 ${me.name} rolou (${room.rolls}/${maxRolls(me)}): ${room.dice.map(d => d.v).join(' · ')}`);
  } else if (type === 'domador') {
    closeReaction(room);
    if (!myTurn || room.phase !== 'roll' || !hasProf(me, 'domador') || room.domadorUsed || !room.dice.length) throw new Error('Habilidade indisponível agora.');
    const i = Number(body.index);
    if (!(i >= 0 && i < room.dice.length)) throw new Error('Dado inválido.');
    if (room.dice[i].locked) throw new Error('Dado Viciado é fixo e incontestável.');
    room.dice[i] = { v: 6, keep: true }; room.domadorUsed = true;
    log(room, `🦁 ${me.name} soltou os leões: um dado virou 6!`);
  } else if (type === 'confirm') {
    closeReaction(room);
    if (!myTurn || room.phase !== 'roll' || !room.dice.length) throw new Error('Role os dados primeiro.');
    room.ctx.mestreChoice = body.mestreChoice === 'dobro' ? 'dobro' : 'todos';
    room.ctx.ajudanteChoice = body.ajudanteChoice === 'curar' ? 'curar' : 'sabotar';
    openDieReaction(room);
  } else if (type === 'passDieReaction') {
    if (!room.pending || room.pending.type !== 'dieReaction') throw new Error('Sem janela de reação aberta.');
    markDieDecided(room, me.id);
  } else if (type === 'barbada') {
    closeReaction(room);
    if (me.out) throw new Error('Você já saiu do espetáculo.');
    if (!hasProf(me, 'mulher-barbada') || me.barbadaUsed) throw new Error('Dado Emaranhado indisponível: uma vez por rodada.');
    if (!['roll','dieReaction'].includes(room.phase) || !room.dice.length) throw new Error('Use durante uma rolagem de dados.');
    const i = Number(body.index);
    if (!(i >= 0 && i < room.dice.length)) throw new Error('Dado inválido.');
    if (room.dice[i].locked) throw new Error('Dado Viciado é fixo e incontestável.');
    me.barbadaUsed = true;
    room.dice[i] = { v: 1 + Math.floor(Math.random() * 6), keep: false };
    log(room, `🧔 Dado Emaranhado! ${me.name} obrigou ${p.name} a refazer um dado: caiu ${room.dice[i].v}.`); markDieDecided(room, me.id);
  } else if (type === 'victimChoice') {
    closeReaction(room);
    if (!room.pending || !['victimChoice','magicoChoice'].includes(room.pending.type) || room.pending.playerId !== me.id) throw new Error('Não é sua decisão agora.');
    if (room.pending.type === 'magicoChoice' && body.choice === 'leave') throw new Error('Dividindo o picadeiro, o Mágico só pode ficar ou desaparecer.');
    const attacker = byId(room, room.pending.attackerId);
    if (body.choice === 'magico' && hasProf(me, 'magico')) {
      // Desfaz o dano já aplicado e cobra em talento (ou metade em saúde)
      const dmg = room.pending.damage;
      me.hp = Math.min(10, me.hp + dmg);
      if (me.talent >= dmg) { me.talent -= dmg; log(room, `🎩 ${me.name} desapareceu no ar: perdeu ${dmg} talentos em vez de saúde e voltou ao camarim.`); }
      else { const half = Math.ceil(dmg / 2); me.hp -= half; log(room, `🎩 ${me.name} desapareceu: sem talento suficiente, perdeu ${half} de saúde e voltou ao camarim.`); }
      leaveStage(room, me);
      if (attacker && !attacker.out && !inStage(room, attacker)) enterStage(room, attacker);
      else if (!room.stageIds.length) { room.stageIds = [me.id]; room.stageId = me.id; }
    } else if (body.choice === 'leave') {
      log(room, `👋 ${me.name} voltou ao camarim.`);
      leaveStage(room, me);
      // Quem sabotou entra obrigatoriamente no lugar: o picadeiro nunca fica vazio.
      if (attacker && !attacker.out) enterStage(room, attacker);
      else if (!room.stageIds.length) { room.stageIds = [me.id]; room.stageId = me.id; log(room, `🎪 ${me.name} continua no picadeiro: o espetáculo não pode ficar sem artista!`); }
    } else {
      log(room, `💪 ${me.name} aguentou a sabotagem e ficou no picadeiro!`);
    }
    room.pending = null; room.pendingStageExit = null;
    checkEnd(room);
    if (!room.finished) {
      // A decisão acontece depois do turno de quem sabotou: agora sim passa a vez.
      const atkIdx = attacker ? room.players.indexOf(attacker) : room.turn;
      room.turn = (atkIdx + 1) % room.players.length;
      beginTurn(room);
    }
  } else if (type === 'buy') {
    if (me.out) throw new Error('Você já saiu do espetáculo.');
    if (!myTurn || room.phase !== 'shop') throw new Error('Compras só na sua fase de negociação.');
    const t = room.shop[Number(body.index)];
    if (!t) throw new Error('Tesouro inválido.');
    if (me.negotiation < t.price) throw new Error('Negociação insuficiente.');
    if (t.only && !hasProf(me, t.only) && !hasTreasure(me, 'tapa-buraco')) throw new Error(`Esta carta é apenas para ${profName(t.only)}.`);
    validateTreasurePlay(room, me, t, body);
    const buySnap = snapshotRoom(room);
    me.negotiation -= t.price; st(me).treasuresBought += 1; st(me).treasureSpent += t.price;
    log(room, `🛒 ${me.name} comprou ${t.name} por ${t.price} negociações.`); room.ctx.lastBuy = { buyerId: me.id, name: t.name, text: t.text, price: t.price, turnCount: room.turnCount || 0 };
    (me.treasures = me.treasures || []).push({ id: t.id, name: t.name, text: t.text, price: t.price, kind: t.kind, img: treasureImg(t), active: t.kind === 'manter' });
    applyTreasure(room, me, t, body);
    room.shop.splice(Number(body.index), 1); refillShop(room);
    room.ctx.reaction = { kind: 'treasure-buy', playerId: me.id, treasureId: t.id, treasureName: t.name, turnCount: room.turnCount || 0, snap: buySnap };
    checkEnd(room);
  } else if (type === 'burn') {
    if (me.out) throw new Error('Você já saiu do espetáculo.');
    closeReaction(room);
    if (!myTurn || room.phase !== 'shop') throw new Error('Só na sua fase de negociação.');
    const cost = hasProf(me, 'malabarista') ? 1 : 2;
    if (me.negotiation < cost) throw new Error('Negociação insuficiente.');
    me.negotiation -= cost; room.ctx.lastBurn = { byId: me.id, turnCount: room.turnCount || 0, shop: room.shop.map(t => ({ id: t.id, name: t.name, price: t.price, text: t.text, kind: t.kind, only: t.only || null, img: treasureImg(t) })) }; room.shop = []; refillShop(room);
    log(room, `🔥 ${me.name} queimou os tesouros da mesa por ${cost} negociação.`);
  } else if (type === 'contorcionista') {
    if (me.out) throw new Error('Você já saiu do espetáculo.');
    closeReaction(room);
    if (!myTurn || room.phase !== 'shop' || !hasProf(me, 'contorcionista') || inStage(room, me)) throw new Error('Habilidade indisponível agora.');
    if (me.negotiation < 2) throw new Error('Precisa de 2 negociações.');
    me.negotiation -= 2; heal(room, me, 1, 'profession');
    log(room, `🤸 ${me.name} trocou 2 negociações por 1 de saúde.`);
  } else if (type === 'leaveStage') {
    throw new Error('Ninguém sai do picadeiro por vontade própria: só após ser sabotado por quem está no camarim, quando terminar o turno de quem sabotou.');
  } else if (type === 'revealSecret') {
    if (me.out) throw new Error('Você já saiu do espetáculo.');
    if (!me.secret) throw new Error('Você não tem segredo.');
    const revealSnap = snapshotRoom(room);
    me.secretRevealed = true; room.ctx.lastSecretUsed = { playerId: me.id, secretId: me.secret, turnCount: room.turnCount || 0 };
    room.ctx.reaction = { kind: 'secret', playerId: me.id, secretId: me.secret, turnCount: room.turnCount || 0, snap: revealSnap };
    log(room, `🤫 ${me.name} revelou o segredo para provocar: ${secretById(me.secret).name}`); narrateCard(room, me.secret, 'segredo', 'revelado');
  } else if (type === 'useSecret') {
    if (me.out) throw new Error('Você já saiu do espetáculo.');
    if (body.which === 'extra' && me.extraSecret) { const tmp = me.secret; me.secret = me.extraSecret; me.extraSecret = tmp; me.secretRevealed = false; }
    if (!me.secret) throw new Error('Você não tem segredo.');
    const id = me.secret, ctx = room.ctx || {};
    const target = body.targetId ? byId(room, body.targetId) : null;
    // Foto antes do efeito: se outro jogador tiver Oops!, ele desfaz tudo.
    // Só vira janela de reação quando o efeito realmente acontece (consume).
    const secretSnap = snapshotRoom(room);
    const consume = msg => { st(me).secretsUsed += 1; discardSecret(room, me); log(room, msg); narrateCard(room, id, 'segredo', 'usado'); room.ctx.lastSecretUsed = { playerId: me.id, secretId: id, turnCount: room.turnCount || 0 };
      if (!['oops','pura-desonestidade','obrigado-e-volte-sempre'].includes(id)) room.ctx.reaction = { kind: 'secret', playerId: me.id, secretId: id, turnCount: room.turnCount || 0, snap: secretSnap }; };
    if (id === 'a-verdadeira-sabotagem') {
      const rec = (ctx.damageByVictim || {})[me.id];
      if (!rec || rec.turnCount !== (room.turnCount || 0) || rec.source !== 'sabotage' || !rec.attackerId) throw new Error('Use ao receber dano de sabotagem.');
      const atk = byId(room, rec.attackerId), amt = rec.amount;
      heal(room, me, amt, 'secret'); consume(`🪞 A Verdadeira Sabotagem! ${me.name} devolveu ${amt} de dano para ${atk.name}.`); damage(room, atk, amt, 'secret', me.id);
    } else if (id === 'masoquista') {
      const rec = (ctx.damageByVictim || {})[me.id];
      if (!rec || rec.turnCount !== (room.turnCount || 0)) throw new Error('Use ao receber dano.');
      const amt = rec.amount; consume(`😈 Masoquista! ${me.name} transformou ${amt} de dano em cura.`); heal(room, me, amt * 2, 'secret');
    } else if (id === 'carta-explosiva' || id === 'a-fenix' || id === 'ainda-nao' || id === 'chega-de-gracinhas') {
      throw new Error('Esta carta é automática: ela dispara sozinha no gatilho.');
    } else if (id === 'se-eu-fosse-voce') {
      throw new Error('Esta carta é automática: dispara quando tentam revelar ou destruir seu segredo.');
    } else if (id === 'dado-viciado') {
      if (!['roll','dieReaction'].includes(room.phase) || room.dice.length < 2) throw new Error('Use após uma rolagem de dados.');
      const v = Math.min(6, Math.max(1, Number(body.value) || 6));
      let idx = Array.isArray(body.indices) ? [...new Set(body.indices.map(Number).filter(i => i >= 0 && i < room.dice.length && !room.dice[i].locked))] : [];
      if (idx.length < 2) idx = room.dice.map((d, i) => i).filter(i => !room.dice[i].locked).slice(0, 2);
      if (idx.length < 2) throw new Error('Não há dois dados livres para viciar.');
      idx.slice(0, 2).forEach(i => { room.dice[i] = { v, keep: true, locked: true }; });
      consume(`🎲 Dado Viciado! ${me.name} fixou dois dados em ${v}.`); markDieDecided(room, me.id);
    } else if (id === 'exibido') {
      if (!inStage(room, me) || (me.stageTurns || 0) < 2) throw new Error('Precisa permanecer 2 turnos no picadeiro.');
      gainTalent(room, me, 2, true);
      const hadExtra = !!me.extraSecret;
      consume(`🌟 Exibido(a)! ${me.name} recebeu +2 talentos e trocou o segredo.`);
      if (hadExtra && me.secret) { me.extraSecret = me.secret; me.secret = null; } // extra promovido volta pro bolso
      drawSecret(room, me);
    } else if (id === 'esta-tudo-bem') {
      const rec = (ctx.healByPlayer || {})[me.id];
      if (!rec || rec.turnCount !== (room.turnCount || 0)) throw new Error('Use ao receber cura.');
      const amt = rec.healed != null ? rec.healed : rec.amount; consume(`😌 Está Tudo Bem! ${me.name} dobrou a cura de ${amt}.`); heal(room, me, amt, 'secret');
    } else if (id === 'abordagem-agressiva') {
      if (!inStage(room, me) || !ctx.lastSabotageBy || ctx.lastSabotageBy.playerId !== me.id || ctx.lastSabotageBy.turnCount !== (room.turnCount || 0) || !ctx.lastStageSabotage) throw new Error('Use no picadeiro, ao sabotar os demais.');
      const alvoNomes = (ctx.lastStageSabotage.targets || []).map(tid => { const q = byId(room, tid); return q && !q.out ? q.name : null; }).filter(Boolean);
      consume(`🥊 Abordagem Agressiva! ${me.name} somou +2 à sabotagem em ${alvoNomes.join(' e ') || 'todos os demais'}.`);
      (ctx.lastStageSabotage.targets || []).forEach(tid => { const q = byId(room, tid); if (q && !q.out) damage(room, q, 2, 'sabotage', me.id); });
    } else if (id === 'oops') {
      const r = ctx.reaction;
      if (!r || r.kind !== 'secret' || r.turnCount !== (room.turnCount || 0) || r.playerId === me.id) throw new Error('Use logo que outro jogador revelar/usar um segredo, antes de o jogo andar.');
      const otherName = (byId(room, r.playerId) || {}).name || 'outro artista';
      const cancelledName = secretById(r.secretId) ? secretById(r.secretId).name : 'segredo';
      restoreRoom(room, r.snap); // desfaz o efeito já aplicado
      discardSecretById(room, byId(room, r.playerId), r.secretId); // segredo cancelado é descartado
      consumeReactionSecret(room, me.id, 'oops', `🙊 Oops! ${me.name} cancelou ${cancelledName} de ${otherName}: o efeito foi desfeito e as duas cartas foram descartadas.`);
    } else if (id === 'pura-desonestidade') {
      const r = ctx.reaction;
      if (!r || !['treasure-buy','treasure-use'].includes(r.kind) || r.turnCount !== (room.turnCount || 0) || r.playerId === me.id) throw new Error('Use logo que outro jogador comprar/usar um tesouro, antes de o jogo andar.');
      const ownerName = (byId(room, r.playerId) || {}).name || 'outro artista';
      restoreRoom(room, r.snap); // desfaz o efeito já aplicado
      const meNow = byId(room, me.id);
      let stolen = null;
      if (r.kind === 'treasure-buy') {
        const idx = room.shop.findIndex(t => t.id === r.treasureId);
        if (idx >= 0) { const t = room.shop.splice(idx, 1)[0];
          stolen = { id: t.id, name: t.name, text: t.text, price: t.price, kind: t.kind, img: treasureImg(t), active: t.kind === 'manter' };
          refillShop(room); }
      } else {
        const owner = byId(room, r.playerId);
        const idx = owner ? (owner.treasures || []).map(t => t.id).lastIndexOf(r.treasureId) : -1;
        if (idx >= 0) stolen = owner.treasures.splice(idx, 1)[0];
      }
      if (stolen && meNow) { (meNow.treasures = meNow.treasures || []).push(stolen);
        syncProfessions(room); }
      consumeReactionSecret(room, me.id, 'pura-desonestidade', `🦹 Pura Desonestidade! ${me.name} cancelou o efeito de ${r.treasureName} de ${ownerName}, desfez o que ele fez e roubou o tesouro.`);
    } else if (id === 'obrigado-e-volte-sempre') {
      if (!ctx.lastBuy || ctx.lastBuy.turnCount !== (room.turnCount || 0) || ctx.lastBuy.buyerId === me.id) throw new Error('Use quando outro jogador comprar um tesouro.');
      const buyer = byId(room, ctx.lastBuy.buyerId);
      const idx = buyer ? (buyer.treasures || []).map(t => t.name).lastIndexOf(ctx.lastBuy.name) : -1;
      if (idx < 0) throw new Error('Tesouro não está mais com o comprador.');
      const stolen = buyer.treasures.splice(idx, 1)[0]; (me.treasures = me.treasures || []).push(stolen); syncProfessions(room);
      room.ctx.reaction = null; // compra já reagida: Pura Desonestidade não desfaz por cima
      consume(`🦹 ${secretById(id).name}! ${me.name} roubou ${stolen.name} de ${buyer.name}.`);
    } else if (id === 'cagar-no-chao') {
      if (!inStage(room, me)) throw new Error('Use ao deixar o picadeiro.');
      room.cagarTrap = me.id; consume(`💩 Cagar no Chão! Quem tomar o lugar de ${me.name} no picadeiro recebe 2 de sabotagem.`);
    } else if (id === 'cifrao') {
      const gain = (ctx.negGainBy || {})[me.id] || 0;
      if (gain < 4) throw new Error('Precisa conseguir no mínimo 4 negociações neste turno.');
      me.negotiation += gain; ctx.negGainBy[me.id] = 0; consume(`💰 $_$! ${me.name} dobrou as ${gain} negociações do turno.`);
    } else if (id === 'golpe-traicoeiro') {
      const rec = [...(ctx.healEvents || [])].reverse().find(h => h.turnCount === (room.turnCount || 0) && h.amount === 3 && h.byId !== me.id && h.source !== 'secret');
      if (!rec) throw new Error('Use quando um jogador tentar curar exatamente 3.');
      const healer = byId(room, rec.byId), healedPlayer = byId(room, rec.playerId);
      if (healedPlayer && rec.healed) healedPlayer.hp = Math.max(0, healedPlayer.hp - rec.healed); // cura desfeita: virou dano
      const curadoNome = healedPlayer ? healedPlayer.name : (healer ? healer.name : 'alguém');
      if (inStage(room, me)) { consume(`🗡️ Golpe Traiçoeiro! A cura de ${curadoNome} virou sabotagem de 3 nos demais, como uma rolagem de ${me.name}.`);
        room.players.forEach(q => { if (q.id !== me.id && !q.out && (!inStage(room, q) || (hasTreasure(me, 'amigo-da-onca') && hasProf(me, 'domador')))) damage(room, q, 3, 'sabotage', me.id); }); }
      else { consume(`🗡️ Golpe Traiçoeiro! ${curadoNome} recebeu 3 de dano em vez de curar.`); damage(room, healer, 3, 'sabotage', me.id); }
    } else if (id === 'a-usurpadora') {
      const occ = ctx.lastEnter ? byId(room, ctx.lastEnter.playerId) : null;
      if (!occ || occ.id === me.id || inStage(room, me) || !inStage(room, occ) || (room.turnCount || 0) - (ctx.lastEnter.turnCount || 0) > 1) throw new Error('Use quando outro artista entrar no picadeiro.');
      consume(`👑 A Usurpadora! ${occ.name} voltou ao camarim e ${me.name} tomou o picadeiro sem ganhar talento.`);
      leaveStage(room, occ); room.stageIds.push(me.id); room.stageId = room.stageIds[0]; me.stageTurns = 0; me.queenResist = 0;
      room.ctx.lastEnter = { playerId: me.id, turnCount: room.turnCount || 0 };
      if (room.cagarTrap && room.cagarTrap !== me.id && !inStage(room, byId(room, room.cagarTrap))) {
        const owner = byId(room, room.cagarTrap); room.cagarTrap = null;
        log(room, `💩 Cagar no Chão! ${me.name} tomou o lugar e recebeu 2 de sabotagem.`);
        damage(room, me, 2, 'sabotage', owner ? owner.id : null);
      }
    } else if (id === 'queima-de-estoque') {
      if (!ctx.lastBurn || ctx.lastBurn.turnCount !== (room.turnCount || 0) || !ctx.lastBurn.shop.length) throw new Error('Use quando alguém queimar os tesouros.');
      const t = ctx.lastBurn.shop[Number(body.index) || 0];
      if (!t) throw new Error('Tesouro inválido.');
      const tDef = treasureById(t.id) || t;
      if (tDef.only && !podeExclusiva(me, tDef.only)) throw new Error(`Esta carta é apenas para ${profName(tDef.only)}.`);
      validateTreasurePlay(room, me, tDef, body);
      const half = Math.ceil(t.price / 2);
      if (me.negotiation < half) throw new Error('Negociação insuficiente para metade do preço.');
      me.negotiation -= half; (me.treasures = me.treasures || []).push({ id: t.id, name: t.name, text: t.text, price: t.price, kind: t.kind, img: treasureImg(t), active: t.kind === 'manter' });
      const real = treasureById(t.id); if (real) applyTreasure(room, me, real, body);
      room.ctx.lastBuy = { buyerId: me.id, name: t.name, text: t.text, price: half, turnCount: room.turnCount || 0 };
      consume(`🔥 Queima de Estoque! ${me.name} comprou ${t.name} pela metade (${half} negociações).`);
    } else if (id === 'maldade-reversa') {
      if (!ctx.lastStageSabotage || ctx.lastStageSabotage.turnCount !== (room.turnCount || 0) || ctx.lastStageSabotage.attackerId === me.id) throw new Error('Use quando o artista no picadeiro sabotar os demais.');
      const atk = byId(room, ctx.lastStageSabotage.attackerId), amt = Math.ceil(ctx.lastStageSabotage.total / 2);
      consume(`🪞 Maldade Reversa! ${atk.name} recebeu ${amt} de dano de volta.`); damage(room, atk, amt, 'secret', me.id);
    } else throw new Error('Segredo desconhecido.');
    checkEnd(room);
  } else if (type === 'useTreasure') {
    if (me.out) throw new Error('Você já saiu do espetáculo.');
    const card = (me.treasures || [])[Number(body.index)];
    if (!card || !card.active) throw new Error('Carta de tesouro não está ativa na sua mão.');
    const cardDef = treasureById(card.id);
    if (cardDef && cardDef.only && !podeExclusiva(me, cardDef.only)) throw new Error(`Esta carta é apenas para ${profName(cardDef.only)}.`);
    const target = body.targetId ? byId(room, body.targetId) : null;
    const treasureSnap = snapshotRoom(room); // Pura Desonestidade pode desfazer
    if (card.id === 'banda-de-um-homem-so') {
      if (!room.ctx.banda || room.ctx.banda.playerId !== me.id) throw new Error('Use ao tirar uma trinca de 1.');
      me.talent = Math.max(0, me.talent - room.ctx.banda.gain); me.negotiation += 3; room.ctx.banda = null;
      room.ctx.negGainBy = room.ctx.negGainBy || {}; room.ctx.negGainBy[me.id] = (room.ctx.negGainBy[me.id] || 0) + 3;
      if (myTurn) room.ctx.turnNegGain = room.ctx.negGainBy[me.id];
      log(room, `🎺 Banda de Um Homem Só: ${me.name} trocou a trinca de 1 por 3 negociações.`);
    } else if (card.id === 'furo-na-lona') {
      if (!inStage(room, me)) throw new Error('Só um artista no picadeiro conserta a lona.');
      if (me.hp <= 3) throw new Error('Precisa de mais de 3 de saúde para consertar a lona.');
      me.hp -= 3; card.active = false;
      log(room, `🪡 ${me.name} gastou 3 de saúde e consertou o Furo na Lona!`);
    } else if (card.id === 'humanamente-impossivel') {
      if (body.modo === 'energia') {
        if (me.hp <= 2) throw new Error('Não pode chegar a 0 de saúde dessa forma.');
        me.hp -= 2; me.negotiation += 1;
        log(room, `🧊 Humanamente Impossível: ${me.name} trocou 2 de saúde por 1 negociação.`);
      } else {
        if (inStage(room, me)) throw new Error('Só no camarim: no picadeiro não descansa.');
        if (me.negotiation < 1) throw new Error('Precisa de 1 negociação.');
        me.negotiation -= 1; heal(room, me, 1, 'tesouro', me.id);
        log(room, `🧊 Humanamente Impossível: ${me.name} trocou 1 negociação por 1 de saúde.`);
      }
    } else if (card.id === 'conduzindo-o-espetaculo') {
      if (!myTurn) throw new Error('Só no seu turno.');
      if (inStage(room, me)) throw new Error('Você já está no picadeiro.');
      const outro = room.players.find(q => inStage(room, q) && !q.out);
      if (!outro) throw new Error('Precisa haver outro artista no picadeiro.');
      enterStage(room, me);
      const cura = 1 + Math.floor(Math.random() * 6);
      heal(room, outro, cura, 'tesouro', me.id);
      log(room, `🎤 Conduzindo o Espetáculo! ${me.name} entrou no picadeiro com ${outro.name} e o curou em ${cura} (rolagem de dado).`);
    } else if (card.id === 'clarividencia-conveniente') {
      if (!myTurn || room.phase !== 'shop') throw new Error('Compre na sua fase de negociação.');
      if (!room.deck.length) refillShop(room);
      const top = room.deck[room.deck.length - 1];
      if (!top) throw new Error('Pilha de tesouros vazia.');
      if (top.only && !podeExclusiva(me, top.only)) throw new Error(`A primeira carta da pilha (${top.name}) é apenas para ${profName(top.only)}.`);
      if (me.negotiation < top.price) throw new Error(`A primeira carta da pilha é ${top.name} (${top.price} negociações). Negociação insuficiente.`);
      validateTreasurePlay(room, me, top, body);
      room.deck.pop(); me.negotiation -= top.price; st(me).treasuresBought += 1; st(me).treasureSpent += top.price;
      (me.treasures = me.treasures || []).push({ id: top.id, name: top.name, text: top.text, price: top.price, kind: top.kind, img: treasureImg(top), active: top.kind === 'manter' });
      log(room, `👁️ Clarividência Conveniente: ${me.name} comprou ${top.name} do topo da pilha por ${top.price}.`);
      room.ctx.lastBuy = { buyerId: me.id, name: top.name, text: top.text, price: top.price, turnCount: room.turnCount || 0 };
      applyTreasure(room, me, top, body);
    } else if (card.id === 'nao-me-escondam-nada' || card.id === 'disfarce-apropriado' || card.id === 'de-olhos-vendados' || card.id === 'tapa-buraco') {
      throw new Error('Carta passiva: o efeito vale enquanto ela estiver ativa na mesa.');
    } else if (card.id === 'caiu-na-quina') {
      if (!['roll','dieReaction'].includes(room.phase) || !room.dice.length || myTurn) throw new Error('Use durante a rolagem de outro jogador.');
      if (room.ctx.caiUsedTurn) throw new Error('Já usada neste turno.');
      const i = Number(body.dieIndex) || 0;
      if (!(i >= 0 && i < room.dice.length)) throw new Error('Dado inválido.');
      if (room.dice[i].locked) throw new Error('Dado Viciado é fixo e incontestável.');
      room.ctx.caiUsedTurn = true;
      room.dice[i] = { v: 1 + Math.floor(Math.random() * 6), keep: false };
      log(room, `🎲 Caiu na Quina! ${me.name} fez rolar de novo um dado: caiu ${room.dice[i].v}.`);
      if (room.dice[i].v === 5) { card.active = false; log(room, `💔 Caiu 5: a carta Caiu na Quina! foi descartada.`); } markDieDecided(room, me.id);
    } else if (card.id === 'lap-dance' || card.id === 'rumbeira-buy') {
      throw new Error('Use o botão de comprar carta de outro jogador.');
    } else if (card.id === 'tem-algum-palhaco-aqui') {
      // Automática quando um jogador usa a reação 😂; este botão fica pra
      // risada de verdade na mesa (telão). Mesmo teto: 1 talento por turno.
      if (!inStage(room, me)) throw new Error('Precisa estar no picadeiro.');
      if (room.ctx.palhacoLaughTurn === (room.turnCount || 0) + ':' + me.id) throw new Error('Já contou a risada deste turno.');
      room.ctx.palhacoLaughTurn = (room.turnCount || 0) + ':' + me.id;
      gainTalent(room, me, 1, true); log(room, `🤡 Alguém riu! ${me.name} ganhou 1 talento no picadeiro.`);
    } else {
      throw new Error('Esta carta vale enquanto estiver na sua mão, sem botão de usar.');
    }
    narrateCard(room, card.id, 'tesouro', 'usada');
    room.ctx.reaction = { kind: 'treasure-use', playerId: me.id, treasureId: card.id, treasureName: card.name, turnCount: room.turnCount || 0, snap: treasureSnap };
    checkEnd(room);
  } else if (type === 'repairFuro') {
    // Furo na Lona: qualquer artista no picadeiro com 3 de saúde sobrando
    // conserta a lona, mesmo se a carta for de outro jogador.
    if (me.out) throw new Error('Você já saiu do espetáculo.');
    if (!inStage(room, me)) throw new Error('Só um artista no picadeiro conserta a lona.');
    if (me.hp <= 3) throw new Error('Precisa de mais de 3 de saúde para consertar a lona.');
    const owner = room.players.find(q => hasTreasure(q, 'furo-na-lona'));
    if (!owner) throw new Error('Não há Furo na Lona ativo na mesa.');
    const furoSnap = snapshotRoom(room);
    me.hp -= 3;
    (owner.treasures || []).forEach(x => { if (x.id === 'furo-na-lona' && x.active) x.active = false; });
    log(room, `🪡 ${me.name} gastou 3 de saúde e consertou o Furo na Lona!`);
    narrateCard(room, 'furo-na-lona', 'tesouro', 'consertada');
    room.ctx.reaction = { kind: 'treasure-use', playerId: me.id, treasureId: 'furo-na-lona', treasureName: 'Furo na Lona', turnCount: room.turnCount || 0, snap: furoSnap };
    checkEnd(room);
  } else if (type === 'buyFromPlayer') {
    if (me.out) throw new Error('Você já saiu do espetáculo.');
    closeReaction(room);
    if (!myTurn || room.phase !== 'shop') throw new Error('Compras só na sua fase de negociação.');
    const seller = body.targetId ? byId(room, body.targetId) : null;
    if (!seller || seller.id === me.id) throw new Error('Escolha de quem comprar.');
    const idx = Number(body.index);
    const card = (seller.treasures || [])[idx];
    if (!card || !card.active) throw new Error('Carta não está ativa com esse jogador.');
    const cardDef = treasureById(card.id);
    if (cardDef && cardDef.only && !podeExclusiva(me, cardDef.only)) throw new Error(`Esta carta é apenas para ${profName(cardDef.only)}.`);
    const lap = hasTreasure(me, 'lap-dance') && hasProf(me, 'rumbeira');
    if (!hasProf(me, 'rumbeira')) throw new Error('Só a Rumbeira compra tesouros de outros jogadores.');
    const price = lap ? card.price : card.price * 2;
    if (me.negotiation < price) throw new Error('Negociação insuficiente.');
    me.negotiation -= price; seller.negotiation += price;
    seller.treasures.splice(idx, 1);
    (me.treasures = me.treasures || []).push(card);
    syncProfessions(room);
    log(room, `💃 ${me.name} comprou ${card.name} de ${seller.name} por ${price} negociações${lap ? ' (Lap Dance: valor normal)' : ' (dobro do preço)'}.`);
    room.ctx.lastBuy = { buyerId: me.id, name: card.name, text: card.text, price, turnCount: room.turnCount || 0 };
    checkEnd(room);
  } else if (type === 'endTurn') {
    closeReaction(room);
    if (!myTurn || room.phase !== 'shop') throw new Error('Confirme sua jogada antes de encerrar.');
    if (me.ciganaPending && me.hp <= 0) { me.ciganaPending = false; me.out = true;
      log(room, `🔮 A Cigana ${me.name} não se curou e saiu do jogo.`);
      comploReward(room, me);
      if (inStage(room, me)) { leaveStage(room, me, true); ensureStageOccupied(room, null, me.id); }
      checkEnd(room); }
    const exit = room.pendingStageExit;
    const victim = exit ? byId(room, exit.playerId) : null;
    if (exit && exit.attackerId === me.id && victim && !victim.out && inStage(room, victim) && !room.finished) {
      room.phase = 'victimChoice';
      room.pending = { type: 'victimChoice', playerId: victim.id, attackerId: me.id, damage: exit.damage };
      log(room, `🎤 ${me.name} terminou o turno. ${victim.name}, você foi sabotado: fica no picadeiro ou volta ao camarim? Se sair, ${me.name} entra obrigatoriamente no seu lugar!`);
    } else if (room.pendingMagico && room.pendingMagico.attackerId === me.id && !room.finished) {
      const mv = byId(room, room.pendingMagico.playerId);
      if (mv && !mv.out && inStage(room, mv)) {
        room.phase = 'victimChoice';
        room.pending = { type: 'magicoChoice', playerId: mv.id, attackerId: me.id, damage: room.pendingMagico.damage };
        room.pendingMagico = null;
        log(room, `🎩 ${mv.name} foi sabotado dividindo o picadeiro: fica ou desaparece pagando em talento?`);
      } else { room.pendingMagico = null; room.pendingStageExit = null; room.turn = (room.turn + 1) % room.players.length; beginTurn(room); }
    } else {
      room.pendingStageExit = null;
      room.turn = (room.turn + 1) % room.players.length;
      beginTurn(room);
    }
  } else {
    throw new Error('Ação desconhecida.');
  }
  passarSeAtualSaiu(room);
  scheduleBots(room);
  return { state: publicState(room, me) };
}

/* Quem está na vez saiu do espetáculo no próprio turno (Carta Explosiva,
   Farra, Trailer em Falso, Maldade Reversa...): o turno passa sozinho,
   senão a partida ficava parada esperando um artista que já saiu. */
function passarSeAtualSaiu(room) {
  if (!room.started || room.finished || room.pending || !['roll', 'shop', 'stageChoice'].includes(room.phase)) return;
  const cur = current(room);
  if (!cur || !cur.out) return;
  log(room, `⏭ ${cur.name} saiu do espetáculo no próprio turno: a vez passa para o próximo.`);
  const exit = room.pendingStageExit, victim = exit ? byId(room, exit.playerId) : null;
  room.pendingMagico = null;
  if (exit && exit.attackerId === cur.id && victim && !victim.out && inStage(room, victim)) {
    room.phase = 'victimChoice';
    room.pending = { type: 'victimChoice', playerId: victim.id, attackerId: cur.id, damage: exit.damage };
    return;
  }
  room.pendingStageExit = null;
  room.turn = (room.turn + 1) % room.players.length;
  beginTurn(room);
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };

const server = http.createServer((req, res) => {
  if (req.url.startsWith('/api/version')) {
    const commit = process.env.RENDER_GIT_COMMIT || process.env.GIT_COMMIT || 'local';
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ ok: true, commit, short: String(commit).slice(0, 7) }));
    return;
  }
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

if (require.main === module) server.listen(PORT, () => console.log(`🎪 CIRCUS no ar na porta ${PORT}`));
module.exports = { handleAction, rooms, createRoom, joinPlayer, startGame, beginTurn, resolveDice, damage, heal, gainTalent, loseTalent,
  enterStage, leaveStage, applyTreasure, drawSecret, drawExtraSecret, syncProfessions, publicState, diceCountFor, hasProf, hasTreasure, inStage,
  PROFESSIONS, SECRETS, TREASURES };
