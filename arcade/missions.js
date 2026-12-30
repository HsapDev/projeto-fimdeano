'use strict'
// Each entry pairs a story beat with the mini-game it actually unlocks.
const introductions = {
  power: [
    'Sem energia',
    13,
    'Até pra beber água',
    'Os deuses desligaram o PC. Henrique pede um copo d’água pro chat. O chat pede eletricidade.',
    'Leve energia da fonte ao PC. Gire as peças antes do curto. No celular, toque na peça. No PC, use as setas e J.',
  ],
  code: [
    'Primeiro programa',
    2,
    'Deu boot. E agora?',
    'O PC ligou. O autocomplete morreu. Pra beber água, Henrique vai precisar escrever a primeira função da vida dele.',
    'Mova o coletor. Pegue só o comando pedido e deixe o código ruim cair. Complete a função e abra a biblioteca.',
  ],
  judge: [
    'Julgamento do Compilador',
    8,
    'VOCÊ SABE O QUE TÁ FAZENDO?',
    'O compilador achou um humano mexendo no código-fonte da realidade. Pela primeira vez, o erro de sintaxe está com medo de você.',
    'Mova o cursor e desvie dos erros. Atravesse as brechas e acerte a faixa dourada entre as ondas. Seu argumento final decide como sair do terminal.',
  ],
  signal: [
    'Antena clandestina',
    7,
    'Um celular. Zero barras.',
    'O carregador funciona. O grupo da firma já mandou 87 áudios. Daniel resolve sintonizar a frequência dos deuses.',
    'Mantenha a sintonia na zona verde, mesmo quando o sinal mudar de direção. Capture os três canais para interceptar os bugs.',
  ],
  parser: [
    'Montar o scraper',
    14,
    'O intervalo que ainda não existe',
    'O QA abriu o painel secreto da emissora. Agora Daniel precisa gravar uma sequência de comandos antes que o canal troque.',
    'Pegue as linhas do scraper na ordem indicada. Evite os comandos que fecham o VLC cedo demais.',
  ],
  launch: [
    'Decolar de rodo',
    7,
    'Da cama para a órbita',
    'Debaixo da cama do padre Marcelo Rossi, Cauã acha um rodo, um motor e uma garantia vencida. Decide fundar uma companhia aérea.',
    'Trave o rotor quando o ponteiro passar na zona amarela. Sincronize motor, rodo e propulsores para liberar a nave.',
  ],
  agents: [
    'Comandar as IAs',
    2,
    'O síndico da nuvem',
    'Cauã subiu a infraestrutura. Agora as IAs querem reunião de alinhamento. Ele tem segundos pra provar que sabe delegar.',
    'Distribua os chamados no ritmo da fila. Use o agente indicado pela especialidade. Monte o exército que alimenta o raio de tokens.',
  ],
}
const original = routes.map((r) => r.slice())
const journeys = [
  [
    [0, runner, 'Ligar o celular'],
    ['signal', tune, 'Interceptar o sinal'],
    [1, auditGame, 'Ganhar as regras'],
    ['parser', () => compileRun(true), 'Criar o scraper'],
    [2, ads, 'Capturar o futuro'],
    [3, rhythm, 'Enviar o SOS'],
  ],
  [
    ['launch', launch, 'Montar a Rodo-1'],
    [0, () => ship(0), 'Subir a infraestrutura'],
    [1, () => ship(1), 'Levar a nuvem'],
    ['agents', dispatchAI, 'Treinar os agentes'],
    [2, () => ship(2), 'Virar Super Calvin'],
  ],
  [
    ['power', circuit, 'Ligar o PC'],
    ['code', () => compileRun(false), 'Programar sem IA'],
    [0, library, 'Aprender os comandos'],
    [1, lab, 'Criar as leis da física'],
    ['judge', tribunal, 'Vencer o compilador'],
    [2, reality, 'Reescrever a realidade'],
  ],
]
const aspirations = ['Virar o Deus das Regras', 'Dominar todas as IAs', 'Virar a Ciência da Computação']
for (let i = 0; i < 3; i++) {
  const path = journeys[i],
    r = save.runs[i]
  if (!save.missions && r.started) {
    const at = path.findIndex((m) => m[0] === r.level)
    if (r.level > 0 || r.section) r.level = at >= 0 ? at : r.level + path.length - original[i].length
  }
  routes[i] = path.map(([id]) => (typeof id === 'number' ? original[i][id] : introductions[id]))
}
save.missions = true
function missionStrip() {
  const path = journeys[hero],
    label =
      path[phase]?.[2] ||
      ['Resgatar Daniel', 'Unir os três', 'Derrubar Produtivus', 'Ganhar as férias'][fightIndex()]
  const nodes = Array.from(
    { length: path.length + 4 },
    (_, i) => '<i class="' + (i < phase ? 'done' : i === phase ? 'now' : '') + '"></i>',
  ).join('')
  return (
    '<div class="mission"><div>' +
    aspirations[hero] +
    '</div><div class="steps">' +
    nodes +
    '</div><strong>Meta ' +
    (phase + 1) +
    ' • ' +
    label +
    '</strong></div>'
  )
}
function circuit() {
  const back = bg(13, 0.33)
  // Bit masks: north, east, south, west. Current travels only through matching ports.
  const rotate = (m) => ((m << 1) & 15) | (m >> 3)
  const paths = [
    [4, 5, 1, 2, 6, 7],
    [4, 0, 1, 5, 9, 10, 6, 7],
    [4, 8, 9, 5, 1, 2, 3, 7],
  ]
  let board,
    route,
    selected,
    round = 0,
    live,
    limit,
    delay = 0,
    repeat = 0,
    hot
  function init() {
    route = paths[round]
    selected = 4
    limit = assist ? 52 : 27 - round * 2
    board = Array(12).fill(0)
    const dir = (i, j) => (j === i - 4 ? 1 : j === i + 1 ? 2 : j === i + 4 ? 4 : 8)
    route.forEach((id, i) => {
      let mask = (i ? dir(id, route[i - 1]) : 8) | (i === route.length - 1 ? 2 : dir(id, route[i + 1]))
      for (let n = ((i + round) % 3) + 1; n > 0; n--) mask = rotate(mask)
      board[id] = mask
    })
    trace()
  }
  function trace() {
    live = new Set()
    let i = 4,
      port = 8
    while (board[i] & port && !live.has(i)) {
      live.add(i)
      let out = board[i] ^ port
      if (i === 7 && out === 2) {
        delay = 1
        fx(490, 0.44, 1280)
        break
      }
      let next = i + { 1: -4, 2: 1, 4: 4, 8: -1 }[out]
      if ((out === 8 && i % 4 === 0) || (out === 2 && i % 4 === 3)) break
      i = next
      port = { 1: 4, 2: 8, 4: 1, 8: 2 }[out]
    }
    hot = route.find((i) => !live.has(i))
  }
  function turn() {
    if (delay || !board[selected]) return
    board[selected] = rotate(board[selected])
    trace()
    fx(330, 0.07)
  }
  function tapCell(e) {
    if (paused || mode !== 'play') return
    const r = field.getBoundingClientRect(),
      a = Math.floor((((e.clientX - r.left) * 800) / r.width - 184) / 108),
      b = Math.floor((((e.clientY - r.top) * 450) / r.height - 67) / 108)
    if (a >= 0 && a < 4 && b >= 0 && b < 3) {
      selected = a + b * 4
      turn()
    }
  }
  field.addEventListener('pointerdown', tapCell)
  controls([...arrows, ['a', 'Girar', 'J']])
  init()
  return {
    step(dt) {
      if (delay) {
        delay -= dt
        if (delay <= 0) {
          if (++round === 3) return win()
          delay = 0
          init()
        }
        return
      }
      limit -= dt
      repeat -= dt
      if (limit <= 0) {
        hit('Curto-circuito! A fonte fez um barulho caro.')
        limit = assist ? 50 : 23
      }
      if (
        (dx() || dy() || ['u', 'd', 'l', 'r'].some(pressed)) &&
        (repeat <= 0 || ['u', 'd', 'l', 'r'].some(pressed))
      ) {
        const vx = Math.sign(dx() || Number(pressed('r')) - Number(pressed('l'))),
          vy = Math.sign(dy() || Number(pressed('d')) - Number(pressed('u')))
        selected = clamp((selected % 4) + vx, 0, 3) + clamp(Math.floor(selected / 4) + vy, 0, 2) * 4
        repeat = 0.2
      }
      if (pressed('a')) turn()
      hud(['Fonte', 'Placa-mãe', 'Processador'][round] + ' • ' + Math.ceil(limit) + 's')
    },
    draw() {
      back()
      textAt(
        delay ? 'ENERGIA RESTAURADA' : 'Gire os cabos • Fonte até PC',
        400,
        37,
        30,
        delay ? mint : white,
      )
      meter(188, 414, 424, limit / (assist ? 52 : 27 - round * 2), limit < 7 ? pink : gold)
      for (let i = 0; i < 12; i++) {
        const x = 238 + (i % 4) * 108,
          y = 121 + Math.floor(i / 4) * 108,
          v = board[i]
        rect(x - 53, y - 53, 106, 106, selected === i ? gold : assist && hot === i ? pink : '#46386c')
        rect(x - 48, y - 48, 96, 96, v ? '#161431' : '#0c0c21')
        if (!v) {
          textAt('×', x, y + 9, 32, '#524376')
          continue
        }
        const c = live.has(i) ? mint : '#a19ac9'
        if (v & 1) rect(x - 8, y - 54, 16, 55, c)
        if (v & 2) rect(x, y - 8, 54, 16, c)
        if (v & 4) rect(x - 8, y, 16, 54, c)
        if (v & 8) rect(x - 54, y - 8, 55, 16, c)
        rect(x - 13, y - 13, 26, 26, c)
        rect(x - 6, y - 6, 12, 12, navy)
        if (live.has(i)) rect(x - 2, y - 2, 5, 5, white)
      }
      for (let k = 0; k < 2; k++) {
        let x = k ? 678 : 123
        rect(x - 49, 195, 98, 66, navy)
        textAt(k ? 'PC' : 'FONTE', x, 238, 29, k && !delay ? pink : mint)
        rect(k ? 616 : 170, 220, 14, 16, k && !delay ? pink : mint)
      }
      if (hot !== undefined) {
        const x = 238 + (hot % 4) * 108,
          y = 121 + Math.floor(hot / 4) * 108
        for (let n = 0; n < 5; n++)
          rect(x + Math.cos(elapsed * 7 + n) * 24, y + Math.sin(elapsed * 9 + n) * 24, 4, 4, gold)
      }
    },
    dispose() {
      field.removeEventListener('pointerdown', tapCell)
    },
  }
}
function compileRun(parser) {
  const script = parser
    ? [
        'abrir(canal)',
        'ler(sinal)',
        'achar(publicidade)',
        'cortar(inicio, fim)',
        'salvar(anuncio)',
        'fechar(canal)',
      ]
    : ['agua = 0', 'copo = 250', 'agua += copo', 'beber(agua)', 'abrir(docs)']
  const traps = parser
    ? ['abrir(PS5)', 'apagar(tudo)', 'fechar(VLC)', 'gravar(jornal)']
    : ['copo = null', 'agua -= 500', 'beber(café)', 'chamar(ChatGPT)']
  const back = bg(parser ? 14 : 2, 0.38)
  let x = 400,
    n = 0,
    fall = 0,
    row,
    spawn = 0,
    flash = 0
  function resetRow() {
    row = shuffle([script[n], ...shuffle(traps).slice(0, 2)])
    fall = 90
    spawn = 0.44
  }
  resetRow()
  controls(lr)
  return {
    step(dt) {
      if (n === script.length) {
        if ((flash -= dt) < 0) win()
        return
      }
      x = clamp(x + dx() * dt * 372, 82, 718)
      spawn -= dt
      if (spawn < 0) fall += dt * (assist ? 73 : 103 + n * 12)
      if (fall > 337) {
        const lane = Math.round((x - 144) / 256)
        if (row[lane] === script[n] && Math.abs(x - (144 + 256 * lane)) < 109) {
          fx(460 + n * 58)
          n++
        } else hit('Falha de compilação! Faltou ' + script[n])
        if (n === script.length) {
          flash = 1.6
          fx(400, 0.5, 980)
        } else resetRow()
      }
      hud('Linha ' + Math.min(script.length, n + 1) + '/' + script.length)
    },
    draw() {
      back()
      rect(0, 0, 800, 81, '#080525e8')
      textAt(n === script.length ? 'BUILD OK' : script[n], 400, 55, 40, ice)
      if (n === script.length) {
        textAt(parser ? 'SCRAPER ATIVO' : '250 ml • HIDRATAÇÃO CONCLUÍDA', 400, 249, 38, mint)
        return
      }
      for (let i = 0; i < 3; i++) {
        const a = 144 + 256 * i
        rect(a - 120, 88, 240, 322, '#18113877')
        rect(a - 116, fall - 23, 232, 47, navy)
        textAt(row[i], a, fall + 9, 25, assist && row[i] === script[n] ? mint : white)
      }
      for (let i = 0; i < n; i++) textAt('✓ ' + script[i], 42, 122 + 32 * i, 22, '#83ecbd', 'left')
      dev(x, 408, hero, !!dx())
      rect(x - 77, 350, 154, 9, H().color)
      textAt('Pegue a linha do topo', 400, 441, 23)
    },
  }
}
function tune() {
  const back = bg(7, 0.6)
  let x = 400,
    band = 0,
    progress = 0,
    remaining = 12,
    t = 0
  const target = () => 400 + 210 * Math.sin(t * (0.87 + band * 0.19)) + 46 * Math.sin(t * 2.7)
  controls(lr)
  return {
    step(dt) {
      t += dt * (assist ? 0.65 : 1)
      remaining -= dt
      x = clamp(x + dx() * dt * 442, 70, 730)
      if (Math.abs(x - target()) < (assist ? 93 : 64)) progress += dt
      if (progress >= 4) {
        band++
        if (band === 3) return win()
        progress = 0
        remaining = 12
        fx(740)
      }
      if (remaining <= 0) {
        hit('O chefão trocou a senha do Wi-Fi.')
        remaining = 12
      }
      hud('Canal ' + (band + 1) + '/3 • ' + Math.ceil(remaining) + 's')
    },
    draw() {
      back()
      textAt(['TV APMON', 'RÁDIO DO CHEFE', 'FREQUÊNCIA DIVINA'][band], 400, 68, 39, gold)
      rect(52, 121, 696, 189, '#090523db')
      for (let j = 0; j < 172; j++) {
        const a = 56 + j * 4,
          v = 8 + Math.max(0, 80 - Math.abs(a - target()) * 0.62) * Math.abs(Math.cos(t * 7 + j * 0.63))
        rect(a, 216 - v, 3, 2 * v, Math.abs(a - target()) < (assist ? 93 : 64) ? mint : '#7c62d7')
      }
      rect(x - 4, 107, 8, 216, white)
      dev(x, 373, 0)
      meter(140, 398, 520, progress / 4, mint)
      textAt('Siga a faixa verde', 400, 440, 23)
    },
  }
}
function launch() {
  let t = 0,
    n = 0,
    life = 6,
    center = 3.2
  const background = bg(4, 0.45),
    r = 113,
    angle = () => t * (assist ? 1.7 : 2.45 + n * 0.22)
  const dist = () => Math.abs(Math.atan2(Math.sin(angle() - center), Math.cos(angle() - center)))
  controls([['a', 'Encaixar', 'J']])
  return {
    step(dt) {
      t += dt
      life -= dt
      if (pressed('a') || life < 0) {
        if (dist() < (assist ? 0.72 : 0.5) && life > 0) {
          n++
          fx(420 + n * 95)
          if (n >= 6) return win()
          center = rand(2.6, 5.8)
          t = 0
        } else hit('A peça voou pra Interlagos!')
        life = 6
      }
      hud('Montagem ' + n + '/6 • ' + Math.ceil(life) + 's')
    },
    draw() {
      background()
      textAt(['CABO DO RODO', 'MOTOR', 'ANTENA', 'TURBINA', 'CANHÃO', 'IGNIÇÃO'][n], 400, 54, 36, gold)
      for (let j = 0; j < 100; j++) {
        let a = j * 0.06283
        rect(
          395 + Math.cos(a) * r,
          220 + Math.sin(a) * r,
          10,
          10,
          Math.abs(Math.atan2(Math.sin(a - center), Math.cos(a - center))) < (assist ? 0.72 : 0.5)
            ? gold
            : '#8768bc',
        )
      }
      for (let j = 0; j < r; j += 4)
        rect(397 + Math.cos(angle()) * j, 222 + Math.sin(angle()) * j, 7, 7, ice)
      sparkle(400 + Math.cos(angle()) * r, 225 + Math.sin(angle()) * r, white)
      dev(400, 255, 1, false, false, 4)
      textAt('Trave o ponteiro na faixa amarela', 400, 409, 28)
    },
  }
}
function dispatchAI() {
  const queue = shuffle([
    ['PIX fora do ar', 0],
    ['API em loop', 0],
    ['Erro no servidor', 0],
    ['Disco lotado', 0],
    ['Site caiu', 0],
    ['Bot mandando spam', 1],
    ['Login suspeito', 1],
    ['Alerta de vírus', 1],
    ['Senha vazada', 1],
    ['Acesso indevido', 1],
    ['Venda um rodo', 2],
    ['Escreva um post', 2],
    ['Crie o anúncio', 2],
    ['Faça uma legenda', 2],
    ['Dê nome ao app', 2],
  ])
  let i = 0,
    limit = 3.1
  const back = bg(2, 0.4)
  controls([
    ['a', 'Infra', 'J'],
    ['b', 'Segurança', 'K'],
    ['c', 'Criação', 'L'],
  ])
  return {
    step(dt) {
      limit -= dt
      const k = ['a', 'b', 'c'].findIndex(pressed)
      if (k >= 0 || limit <= 0) {
        if (k !== queue[i][1]) {
          hit('Agente errado. O rodo virou assistente virtual.')
          queue.push(queue[i])
        } else fx(585, 0.12, 800)
        i++
        if (i === queue.length && !paused) return win()
        limit = (assist ? 5 : 3.1) - Math.min(1, i * 0.08)
      }
      hud('Agentes ativos • ' + (15 - queue.length + i) + '/15')
    },
    draw() {
      back()
      if (!queue[i]) return
      textAt('CENTRAL DE IA • PARELHEIROS', 400, 55, 32, gold)
      cloud(400, 165, 2.9)
      textAt(queue[i][0], 400, 173, 34, '#6f3a9b')
      meter(170, 266, 460, limit / 3.1, limit < 1 ? pink : mint)
      ;['Infra', 'Segurança', 'Criação'].forEach((s, j) => {
        virus(158 + 242 * j, 338, 5, [ice, pink, gold][j])
        textAt(s, 158 + 242 * j, 402, 27, assist && queue[i][1] === j ? mint : white)
      })
    },
  }
}

function tribunal() {
  const back = bg(9, 0.24),
    cols = [ice, gold, pink],
    lines = ['Recursão sem saída', 'Chuva de exceções', 'O deploy de sexta']
  let x = 400,
    y = 312,
    turn = 0,
    t = 0,
    shots = [],
    wall = 0,
    fire = 0,
    stage = 'dodge',
    gap = 0,
    answer = '',
    pulse = 0,
    cue = 0,
    prev = -1
  const left = () => 98 + Math.min(80, t * 8) * turn * 0.5,
    right = () => 800 - left()
  const cursor = () => 400 + 200 * Math.sin(t * (assist ? 2.2 : 3.65))
  function dodge() {
    stage = 'dodge'
    t = wall = fire = 0
    shots = []
    controls(arrows)
  }
  function attack() {
    stage = 'strike'
    shots = []
    t = 0
    controls([['a', 'Compilar', 'J']])
  }
  function speech() {
    stage = 'answer'
    t = 0
    controls([
      ['a', 'Funcionou', 'J'],
      ['b', 'Ler o erro', 'K'],
    ])
  }
  function bullet(x, y, u, v, r = 7) {
    shots.push({ x, y, u, v, r })
  }
  dodge()
  return {
    step(dt) {
      t += dt
      pulse -= dt
      if (stage === 'answer') {
        if (pressed('a') || pressed('b')) {
          answer = pressed('a') ? '“EM PRODUÇÃO FUNCIONOU.”' : '“EU LI OS LOGS.”'
          toast(
            pressed('a') ? 'Recurso aceito por falta de provas.' : 'O compilador não esperava por essa.',
            1800,
          )
          if (pressed('b')) hp = Math.min(hp + 2, assist ? 10 : 5)
          dodge()
        }
        hud('Escolha sua defesa')
        return
      }
      if (stage === 'strike') {
        if (pressed('a')) {
          if (Math.abs(cursor() - 400) < (assist ? 99 : 64)) {
            fx(850, 0.32, 90)
            if (++turn === 3) return win()
            hp = Math.min(hp + 1, assist ? 10 : 5)
            if (turn === 2) speech()
            else dodge()
          } else {
            hit('Argumento fora do prazo!')
            t = 0.48
          }
        } else if (t > 4.5) {
          hit('O processo expirou.')
          t = 0.46
        }
        hud('Rebata na faixa dourada!')
        return
      }
      const speed = assist ? 0.72 : 1
      const v = (dt * 245) / Math.max(1, Math.hypot(dx(), dy()))
      x = clamp(x + dx() * v, left() + 12, right() - 12)
      y = clamp(y + dy() * v, 210, 412)
      if ((wall -= dt) <= 0 && t < 10.8) {
        wall = turn === 0 ? 1.9 : turn === 1 ? 1.45 : 2
        const horizontal = turn === 0 || (turn === 2 && cue % 2 === 0)
        const from = cue++ % 2 === 0
        gap = horizontal ? rand(251, 369) : rand(left() + 85, right() - 85)
        const max = horizontal ? 414 : right() - 8,
          start = horizontal ? 210 : left() + 8
        for (let a = start; a <= max; a += 23)
          if (Math.abs(a - gap) > (assist ? 65 : 48)) {
            if (horizontal) bullet(from ? left() : right(), a, (from ? 1 : -1) * 199 * speed, 0)
            else bullet(a, 201, 0, 117 * speed)
          }
      }
      if (turn === 2 && (fire -= dt) <= 0) {
        fire = 1.9
        const a = Math.atan2(y - 196, x - 400)
        bullet(400, 196, Math.cos(a) * 134 * speed, Math.sin(a) * 134 * speed, 11)
      }
      for (let b of shots) {
        b.x += dt * b.u
        b.y += dt * b.v
        if (near(x, y, b.x, b.y, b.r + 6) && immune <= 0) {
          hit('Exceção não tratada!')
          pulse = 0.19
        }
      }
      shots = shots.filter((b) => b.x > 70 && b.x < 730 && b.y < 435)
      if (t > 12.3) {
        attack()
        return
      }
      hud('Onda ' + (turn + 1) + '/3 • ' + Math.ceil(12.3 - t) + 's')
    },
    draw() {
      back(t * 9)
      let c = cols[turn]
      rect(0, 0, 800, 40, navy)
      textAt('COMPILADOR.EXE', 110, 28, 26, c)
      meter(260, 15, 470, 1 - turn / 3, pink)
      const face = 104 + Math.sin(t * 4) * 6
      rect(338, face - 49, 124, 91, '#8062ae')
      rect(346, face - 42, 108, 75, navy)
      for (let s of [-1, 1]) {
        rect(390 + s * 27, face - 24, 20, 9, c)
        rect(397 + s * 28, face - 19, 8, 15, white)
      }
      textAt(turn === 2 ? '>:(' : '</>', 400, face + 22, 27, c)
      if (stage === 'answer') {
        textAt('VOCÊ SABE O QUE ESTÁ FAZENDO?', 400, 209, 36, white)
        textAt('Em produção funcionou.', 400, 284, 32, gold)
        textAt('Ou melhor… deixa eu ler o erro.', 400, 353, 30, ice)
        return
      }
      if (stage === 'strike') {
        textAt('CONTRA-ATAQUE • COMPILE NO CENTRO', 400, 221, 30, gold)
        rect(172, 269, 456, 76, navy)
        let w = assist ? 99 : 64
        rect(400 - w, 274, 2 * w, 66, gold)
        rect(cursor() - 5, 257, 10, 98, white)
        textAt('Crítico • ' + Math.max(0, 4.5 - t).toFixed(1) + 's', 400, 402, 28, white)
        return
      }
      textAt(answer || lines[turn], 400, 178, 26, c)
      rect(left() - 4, 190, right() - left() + 8, 240, pulse > 0 ? pink : c)
      rect(left(), 194, right() - left(), 232, '#07051a')
      for (let b of shots)
        if (b.x >= left() && b.x <= right()) {
          rect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2, pink)
          rect(b.x - 3, b.y - 3, 6, 6, white)
        }
      if (immune <= 0 || Math.floor(t * 14) % 2 === 0) {
        rect(x - 8, y - 12, 16, 24, ice)
        rect(x - 4, y - 8, 8, 16, navy)
        rect(x - 2, y, 4, 8, white)
      }
    },
  }
}
