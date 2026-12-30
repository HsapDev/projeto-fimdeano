'use strict'
const clamp = (n, a, b) => Math.max(a, Math.min(n, b)),
  rand = (a, b) => a + Math.random() * (b - a),
  near = (x, y, a, b, r) => Math.hypot(x - a, y - b) < r
const navy = '#0d0b28',
  gold = '#ffce36',
  pink = '#ff568b',
  ice = '#51f7ff',
  white = '#fff8f4',
  mint = '#6bffa2'
function rect(x, y, w, h, c) {
  ctx.fillStyle = c
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}
function textAt(t, x, y, size = 25, c = white, align = 'center') {
  ctx.font = size + 'px Pixel'
  ctx.textAlign = align
  ctx.fillStyle = navy
  ctx.fillText(t, x + 2, y + 2)
  ctx.fillStyle = c
  ctx.fillText(t, x, y)
}
function meter(x, y, w, n, c = gold) {
  rect(x - 3, y - 3, w + 6, 17, navy)
  rect(x, y, w, 11, '#3a2853')
  rect(x, y, w * clamp(n, 0, 1), 11, c)
}
function sprite(pattern, colors, x, y, z = 3, flip = false) {
  pattern.forEach((line, i) => {
    for (let j = 0; j < line.length; j++) {
      let c = colors[line[j]]
      if (c) rect(x + ((flip ? line.length - j - 1 : j) - line.length / 2) * z, y + i * z, z, z, c)
    }
  })
}
const faces = [
  [
    '...kkkkkk...',
    '..khhhhhhk..',
    '.khhhhhhhhk.',
    '.khkssssssk.',
    '.kskkkkkkkk.',
    '.kskcckkcck.',
    '..kssssssk..',
    '...kbbbbk...',
  ],
  [
    '..kkkkkkkk..',
    '.khkhkhkhhk.',
    '.khhhhhhkhk.',
    '.kksssssskk.',
    '.kskkskkskk.',
    '.kskwsskwsk.',
    '..kssbbssk..',
    '...ksssskk..',
  ],
  [
    '..kkk.kkk...',
    '.khhhkhhhkk.',
    'kkhhhhhhhhhk',
    '.khkssshshk.',
    '.khkkkkkkkk.',
    '.kskcckkcck.',
    '..kssssssk..',
    '...kksskk...',
  ],
]
function dev(x, y, id = hero, moving = false, flip = false, z = 3) {
  if (immune > 0.02 && Math.floor(elapsed * 10) % 2) return
  const step = moving && Math.sin(elapsed * 19) > 0
  let colors = {
    k: '#0c0723',
    h: '#382337',
    s: ['#f4a36b', '#c77243', '#db8355'][id],
    b: '#844243',
    p: heroes[id].color,
    c: '#d9fbff',
    w: white,
    d: ['#7533b9', '#df7119', '#2263ce'][id],
  }
  sprite(
    [
      ...faces[id],
      '..kppddppk..',
      '.kddpcdpddk.',
      '.kpppcdpppk.',
      '.ksspdppssk.',
      '..kkddddkk..',
      step ? '..kddkkddk..' : '...kddddk...',
      step ? '.kppk..kppk.' : '..kppkkppk..',
      step ? 'kkkk....kkkk' : '.kkkk..kkkk.',
    ],
    colors,
    x,
    y - z * 16,
    z,
    flip,
  )
}
function bg(i, opacity = 0.48) {
  let img = new Image(),
    buffer = document.createElement('canvas')
  buffer.width = 330
  buffer.height = 186
  img.onload = () => buffer.getContext('2d').drawImage(img, 0, 0, 330, 186)
  img.src = art(i)
  return (shift = 0) => {
    rect(0, 0, 800, 450, navy)
    ctx.globalAlpha = opacity
    let x = -(shift % 800)
    ctx.drawImage(buffer, x, 0, 800, 450)
    if (x) ctx.drawImage(buffer, x + 800, 0, 800, 450)
    ctx.globalAlpha = 1
  }
}
function sparkle(x, y, c = gold) {
  rect(x - 4, y - 12, 8, 24, c)
  rect(x - 11, y - 4, 22, 8, c)
  rect(x - 3, y - 3, 6, 6, white)
}
function platform(x, y, w, c = ice) {
  rect(x, y, w, 56, navy)
  rect(x, y, w, 6, c)
  for (let i = 0; i < w - 17; i += 24) {
    rect(x + i + 3, y + 10, 15, 13, '#49317d')
    rect(x + i + 4, y + 12, 10, 3, '#7958be')
  }
}
function virus(x, y, z = 3, c = pink) {
  sprite(
    [
      '.p.....p.',
      '..ppppp..',
      '.ppppppp.',
      'ppkpppkpp',
      'ppppppppp',
      'p.ppppp.p',
      'p.p...p.p',
      '..pp.pp..',
    ],
    { p: c, k: navy },
    x,
    y - 4 * z,
    z,
  )
}
function runner() {
  const skies = [bg(7, 0.7), bg(5, 0.6), bg(10, 0.7), bg(9, 0.65)],
    floor = [],
    bugs = [],
    cells = [],
    shots = [],
    bolts = []
  let x = 60,
    y = 370,
    v = 0,
    ground = true,
    jumps = 0,
    cam = 0,
    safe = [60, 370],
    charge = 4,
    boss = 32,
    cool = 0,
    burst = 0
  let end = 0
  for (let i = 0; i < 24; i++) {
    let w = i === 0 ? 440 : 230 + (i % 4) * 26,
      h = 370 - [0, 50, 0, 75, 25, 0][i % 6]
    floor.push([end, h, w])
    if (i % 2) bugs.push({ x: end + w * 0.58, y: h - 15 })
    if (i % 3 === 1) cells.push({ x: end + 100, y: h - 70 })
    end += w + (i >= 8 && i < 16 ? 116 : 65) + (i % 4) * 13
  }
  floor.push([end, 370, 900])
  const routeStarts = [0, 8, 16, 24]
  let section = clamp(run().section || 0, 0, 3),
    phoneX = 380,
    feed = [],
    wifi = 0,
    drop = 0
  function checkpoint(n) {
    section = n
    run().section = n
    persist()
    const [a, h] = floor[routeStarts[n]]
    x = a + 43
    y = h
    safe = [x, h]
    v = jumps = 0
    ground = true
    cam = n === 3 ? end : Math.max(0, x - 210)
    shots.length = 0
    if (n) toast(['', 'Celular em modo avião!', 'Wi-Fi roubado pelo PS5!', '100% • O Dart acordou.'][n])
  }
  if (section) checkpoint(section)
  function intercept(dt) {
    phoneX = clamp(phoneX + dx() * dt * 375, 36, 764)
    drop -= dt
    if (drop <= 0) {
      const good = feed.length === 0 || Math.random() > 0.32
      feed.push({ x: rand(92, 708), y: 65, good, v: rand(103, 161) * (assist ? 0.7 : 1) })
      drop = 1.28
    }
    for (let p of feed) {
      p.y += p.v * dt
      if (Math.abs(p.x - phoneX) < 55 && p.y > 308 && p.y < 385) {
        if (p.good) {
          wifi++
          fx(850)
        } else hit('Você aceitou os termos do PS5!')
        p.y = 500
      } else if (p.good && p.y > 445) hit('O PlayStation roubou outro pacote.')
    }
    feed = feed.filter((p) => p.y <= 445)
    if (wifi >= 6) {
      wifi = 6
      toast('PS5 desconectado. Henrique está digitando…')
      controls([...lr, ['a', 'Pular', 'J'], ['b', 'Atirar', 'K']])
      fx(850, 0.3, 1250)
    }
    hud('Wi-Fi • ' + wifi + '/6 pacotes')
  }
  controls(section === 2 ? lr : [...lr, ['a', 'Pular', 'J'], ['b', 'Atirar', 'K']])
  return {
    step(dt) {
      if (section === 2 && wifi < 6) return intercept(dt)
      if (pressed('a') && (ground || jumps < 2)) {
        v = -466
        ground = false
        jumps++
        fx(310)
      }
      let old = y
      x = clamp(x + dx() * dt * 215, cam + 16, end + 750)
      v += (section === 1 ? 816 : 1150) * dt
      y += v * dt
      ground = false
      for (let [a, h, w] of floor)
        if (x > a - 8 && x < a + w + 8 && old <= h && y >= h && v >= 0) {
          y = h
          v = 0
          ground = true
          jumps = 0
          if (x > a + 18 && x < a + w - 18) safe = [x, h]
        }
      if (y > 475) {
        ;[x, y] = safe
        v = 0
        jumps = 0
        hit('Caiu no plano de dados!')
      }
      if (section < 3 && x >= floor[routeStarts[section + 1]][0] + 12 && ground) checkpoint(section + 1)
      if (section === 2 && wifi < 6) {
        controls(lr)
        return
      }
      cam = x >= end ? end : clamp(x - 210, 0, end)
      cool -= dt
      if (down('b') && cool <= 0) {
        cool = 0.24
        shots.push({ x: x + 16, y: y - 25 })
        fx(630, 0.07, 170)
      }
      for (let s of shots) {
        s.x += dt * 465
        if (isFinite(s.x) && section === 3 && s.x >= end + 645 && s.y > 246 && s.y < 370) {
          boss--
          s.x = Infinity
          fx(115, 0.09)
        }
      }
      for (let b of bugs) {
        if (b.gone) continue
        for (let s of shots)
          if (near(s.x, s.y, b.x, b.y, 27)) {
            b.gone = true
            s.x = Infinity
          }
        if (!b.gone && near(x, y - 17, b.x, b.y, 27)) {
          b.gone = true
          hit('O corretor trocou async por assim.')
        }
      }
      for (let i = shots.length - 1; i >= 0; i--) if (shots[i].x > cam + 820) shots.splice(i, 1)
      for (let c of cells)
        if (!c.gone && near(x, y - 24, c.x, c.y, 38)) {
          c.gone = true
          charge = Math.min(100, charge + 8)
          hp = Math.min(hp + 1, assist ? 10 : 5)
          fx(850)
        }
      if (section === 3) {
        cam = end
        x = clamp(x, end + 20, end + 744)
        charge = 100
        burst -= dt
        if (burst <= 0) {
          burst = assist ? 2 : 1.17
          bolts.push({ x: end + 647, y: 350 })
        }
        for (let b of bolts) {
          b.x -= dt * 265
          if (near(x, y - 18, b.x, b.y, 28)) {
            b.x = -100
            hit('Dart compilou a sua derrota.')
          }
        }
        while (bolts.length && bolts[0].x < end - 40) bolts.shift()
        if (boss <= 0) return win()
      }
      hud(
        x < end
          ? 'Carregador • ' + Math.floor((x / end) * 100) + '%   ⚡ ' + charge + '%'
          : 'Dart • ' + boss + ' PV',
      )
    },
    draw() {
      skies[section](cam * 0.24)
      if (section === 2 && wifi < 6) {
        textAt('Pegue os pacotes azuis. Desvie do PS5.', 400, 43, 30, white)
        for (let p of feed) {
          rect(p.x - 37, p.y - 21, 74, 42, p.good ? ice : pink)
          rect(p.x - 33, p.y - 17, 66, 34, navy)
          textAt(p.good ? 'WI-FI' : 'PS5', p.x, p.y + 8, 25, p.good ? ice : pink)
        }
        dev(phoneX, 391, 0, !!dx())
        rect(phoneX - 40, 315, 80, 7, ice)
        meter(245, 420, 310, wifi / 6)
        return
      }
      for (let [a, h, w] of floor) if (a - cam < 810 && a + w > cam) platform(a - cam, h, w)
      for (let b of bugs) if (!b.gone && Math.abs(b.x - cam) < 850) virus(b.x - cam, b.y)
      for (let c of cells)
        if (!c.gone && Math.abs(c.x - cam) < 850) {
          rect(c.x - cam - 15, c.y - 10, 30, 20, mint)
          rect(c.x - cam + 15, c.y - 5, 5, 10, mint)
          rect(c.x - cam - 10, c.y - 6, 12, 12, navy)
        }
      for (let s of shots) if (isFinite(s.x)) rect(s.x - cam, s.y, 18, 6, gold)
      for (let b of bolts) virus(b.x - cam, b.y, 2)
      if (cam > end - 800) {
        let a = end - cam
        rect(a + 4, 297, 44, 73, white)
        rect(a + 12, 310, 29, 26, mint)
        rect(a + 12, 285, 6, 20, white)
        rect(a + 34, 285, 6, 20, white)
        virus(a + 685, 307 + Math.sin(elapsed * 4) * 10, 12, ice)
        meter(a + 610, 219, 150, boss / 32, pink)
        textAt('DART', a + 685, 210, 32)
      }
      dev(x - cam, y, 0, dx() !== 0, dx() < 0)
      if (x < end)
        textAt(
          [
            'Henrique: qual a senha do Wi-Fi?',
            'Cauã: cadê o outro controle?',
            'Bateria fraca. Ansiedade alta.',
            'Pule duas vezes no ar!',
          ][Math.floor(elapsed / 5) % 4] + (section === 1 ? ' • Gravidade baixa' : ''),
          400,
          48,
          28,
        )
    },
  }
}
const rules = [
  'É proibido errar',
  'Proibido acesso sem autorização',
  'Não pode isso daí',
  'Segundo a documentação',
  'Eu sou o QA',
]
const bugsQA = [
  ['LOGIN • exige 8 caracteres', 'Senha “123” aceita', 'Senha “abc” recusada', 'E-mail vazio recusado'],
  ['BANCO • saldo de R$ 50', 'Saque de R$ 80 aprovado', 'Saque de R$ 20 aprovado', 'Saque de R$ 60 negado'],
  ['AGENDA • fevereiro de 2027', 'Reunião em 30/02', 'Entrega em 01/02', 'Folga em 28/02'],
  ['APMON • bloco de 15 min', '23h45 até 00h15', '14h00 até 14h15', '09h45 até 10h00'],
  ['LOJA • dois bombons de R$ 5', 'Total de R$ 55', 'Quantidade igual a 2', 'Preço unitário de R$ 5'],
]
const trials = [
  [
    'Um robô errou o alvo. Faça o erro explodir.',
    0,
    'O robô explodiu. Leia bem a próxima. Errar agora também machuca você.',
  ],
  [
    'Um bot sem credencial vai entrar. Levante uma barreira.',
    1,
    'A barreira bloqueou o bot e o seu próprio login.',
  ],
  [
    'Desfaça a última ação antes que o fiscal veja.',
    2,
    'Login restaurado. O fiscal inverteu seus controles.',
  ],
  [
    'A lei da arena está invertida. Inverta de novo.',
    3,
    'O fiscal ficou de ponta-cabeça e abriu um chamado.',
  ],
  [
    'O fiscal voltou como bug permanente. Remova o bug.',
    4,
    'O tribunal foi removido por falta de cobertura de testes.',
  ],
]
const shuffle = (a) =>
  a
    .map((v) => [Math.random(), v])
    .sort((a, b) => a[0] - b[0])
    .map((r) => r[1])
function auditGame() {
  const back = bg(6, 0.42)
  let q = 0,
    chosen = 0,
    report = '',
    time = 13,
    wait = 0
  let options = []
  function setup() {
    const qa = q < 5
    time = assist ? 23 : qa ? 12 : 10
    options = shuffle(qa ? bugsQA[q].slice(1) : rules)
    chosen = 0
    controls([
      ['u', 'Acima', '↑'],
      ['d', 'Abaixo', '↓'],
      ['a', qa ? 'Denunciar' : 'Aplicar', 'J'],
    ])
  }
  function chooseRule(i) {
    if (wait > 0 || paused || mode !== 'play' || !options[i]) return
    const ok = options[i] === (q < 5 ? bugsQA[q][1] : rules[trials[q - 5][1]])
    if (ok) {
      fx(810, 0.21, 1240)
      report = q < 5 ? 'Regra desbloqueada • ' + rules[q] : trials[q - 5][2]
      wait = 1.35
      q++
    } else {
      immune = 0
      hit('O próprio QA virou um bug!')
      time += 1.5
    }
  }
  function target(e) {
    const r = field.getBoundingClientRect(),
      py = (450 * (e.clientY - r.top)) / r.height
    const i = Math.floor((py - 110) / (options.length === 3 ? 91 : 56))
    chooseRule(i)
  }
  field.addEventListener('pointerdown', target)
  setup()
  return {
    shortcut(e) {
      const i = Number(e.key) - 1
      if (i >= 0 && i < options.length) {
        if (!e.repeat) chooseRule(i)
        return true
      }
    },
    step(dt) {
      if (wait > 0) {
        wait -= dt
        if (wait <= 0) {
          if (q === 10) return win()
          wait = 0
          setup()
        }
        return
      }
      time -= dt
      if (time <= 0) {
        hit('O fiscal passou batido!')
        setup()
      }
      if (pressed('d') || pressed('u'))
        chosen = (chosen + options.length + (pressed('d') ? 1 : -1)) % options.length
      if (pressed('a')) chooseRule(chosen)
      hud((q < 5 ? 'Bugs ' : 'Regras ') + ((q % 5) + 1) + '/5 • ' + Math.ceil(time) + 's')
    },
    draw() {
      back()
      if (wait > 0) {
        rect(0, 157, 800, 147, navy)
        textAt('DEFERIDO!', 400, 215, 41, mint)
        textAt(report, 400, 260, 22, white)
        return
      }
      const qa = q < 5,
        h = qa ? 91 : 56
      rect(0, 0, 800, 91, navy)
      textAt(qa ? 'ACHE A CONTRADIÇÃO' : 'QUEBRE A REGRA', 400, 31, 24, gold)
      textAt(qa ? bugsQA[q][0] : trials[q - 5][0], 400, 71, 26)
      options.forEach((option, i) => {
        let x = 121 + 27 * Math.sin(elapsed * 2.3 + i * 1.9),
          y = 110 + i * h
        rect(x - 4, y - 3, 566, h - 6, chosen === i ? gold : '#7856b2')
        rect(x, y, 558, h - 12, navy)
        textAt(i + 1 + '   ' + option, x + 276, y + h * 0.52, 28, chosen === i ? gold : white)
        if (chosen === i) dev(x - 45, y + h * 0.68, 0, true)
      })
      meter(95, 409, 610, time / (assist ? 23 : qa ? 12 : 10), time < 4 ? pink : ice)
    },
    dispose() {
      field.removeEventListener('pointerdown', target)
    },
  }
}
function ads() {
  let list = Array.from({ length: 30 }, (_, i) => ({
      x: 790 + i * 335,
      w: 145 + (i % 4) * 17,
      ad: i < 9 ? i % 3 !== 1 : i < 18 ? i % 3 !== 2 : i % 4 !== 1,
      n: 0,
      done: false,
      i,
    })),
    score = 0,
    shield = 2,
    cd = 0
  const back = bg(14)
  controls([
    ['a', 'Cortar', 'J'],
    ['b', 'Barreira', 'K'],
  ])
  return {
    step(dt) {
      if (pressed('b') && shield && cd <= 0) {
        cd = 5
        shield--
        fx(720)
      }
      cd -= dt
      let speed = (assist ? 105 : 132) + score * 2
      for (let p of list) {
        p.x -= dt * speed * (p.i >= 18 ? 1 + 0.28 * Math.sin(elapsed * 2.3) : 1)
        if (p.done || p.x > 272) continue
        if (p.x + p.w >= 272) {
          if (down('a')) p.n += dt * speed * (p.i >= 18 ? 1 + 0.28 * Math.sin(elapsed * 2.3) : 1)
        } else {
          p.done = true
          let ok = p.ad ? p.n > p.w * (assist ? 0.35 : 0.66) : p.n < p.w * 0.25
          if (ok || cd > 0) {
            if (p.ad) {
              score++
              fx(780)
            }
          } else hit(p.ad ? 'Perdeu o comercial.' : 'O jornal virou publi!')
          if (p.i === 29 && !paused) return win()
        }
      }
      hud('Anúncios ' + score + ' • Barreira ' + (cd > 0 ? Math.ceil(cd) + 's' : shield))
    },
    draw() {
      back()
      rect(0, 145, 800, 166, navy)
      for (let p of list)
        if (p.x < 800 && p.x + p.w > 0) {
          rect(p.x, 160, p.w, 135, p.ad ? '#d5357e' : '#355089')
          rect(p.x + 6, 166, p.w - 12, 123, '#17102f')
          textAt(p.ad ? 'ANÚNCIO' : 'JORNAL', p.x + p.w / 2, 217, 32, p.ad ? '#ff7cac' : ice)
          textAt(
            p.ad ? ['Bombom', 'Curso de IA', 'Rodo 5G', 'APMON'][p.i % 4] : 'Ao vivo',
            p.x + p.w / 2,
            259,
            23,
          )
        }
      rect(268, 113, 8, 228, down('a') ? gold : white)
      textAt(down('a') ? 'CORTANDO' : 'CORTE AQUI', 272, 98, 28, gold)
      textAt(
        cd > 0 ? 'BARREIRA ATIVA' : score >= 15 ? 'TRANSMISSÃO • 14/03/2032' : 'Não corte o jornal!',
        400,
        400,
        31,
        ice,
      )
    },
  }
}
function rhythm() {
  const bits = '010100110100111101010011',
    back = bg(8),
    gap = assist ? 1.25 : 0.89
  let i = 0,
    next = 2,
    flash = 0
  controls([
    ['a', '0 • Coxa E', 'J'],
    ['b', '1 • Coxa D', 'K'],
  ])
  function miss() {
    hit('Fora do ritmo! Repita o bit.')
    next = elapsed + 1.45
  }
  return {
    step() {
      if (elapsed > next + 0.34) miss()
      else if (pressed('a') || pressed('b')) {
        if (Math.abs(elapsed - next) < (assist ? 0.49 : 0.31) && pressed(bits[i] === '0' ? 'a' : 'b')) {
          fx(bits[i] === '0' ? 135 : 210, 0.16, 65)
          i++
          flash = elapsed + 0.18
          next += gap
          if (i === 24) return win()
        } else miss()
      }
      hud('SOS • ' + i + '/24')
    },
    draw() {
      back()
      dev(400, 206, 0, elapsed < flash, false, 8)
      textAt('SOS'.slice(0, Math.floor(i / 8)), 400, 68, 43, gold)
      rect(0, 239, 800, 96, navy)
      rect(153, 234, 104, 106, elapsed < flash ? gold : '#563682')
      rect(159, 240, 92, 94, navy)
      for (let j = i; j < bits.length; j++) {
        let a = 205 + (next - elapsed + (j - i) * gap) * 159
        if (a > 850) break
        rect(a - 26, 260, 52, 55, bits[j] === '0' ? ice : pink)
        textAt(bits[j], a, 305, 50, white)
      }
      textAt('Bata quando o bit entrar no quadrado', 400, 399, 29)
    },
  }
}
function cloud(x, y, size, face = false) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size, size)
  for (let [a, b, w, h] of [
    [-60, -8, 120, 26],
    [-43, -22, 83, 45],
    [-24, -33, 48, 44],
    [-54, 13, 106, 13],
  ]) {
    rect(a, b, w, h, '#bdc1ff')
    rect(a, b, w, h - 8, '#f9eaff')
  }
  if (face) {
    rect(-32, -12, 22, 6, navy)
    rect(11, -12, 22, 6, navy)
    rect(-21, -5, 8, 8, navy)
    rect(12, -5, 8, 8, navy)
    rect(-9, 10, 18, 4, navy)
    rect(-23, -36, 48, 7, gold)
  }
  ctx.restore()
}
function ship(level) {
  const back = bg([7, 4, 10][level], 0.48),
    objects = [],
    laser = [],
    stars = Array.from({ length: 58 }, () => [rand(0, 800), rand(0, 450), rand(1, 4)])
  let x = 400,
    y = 364,
    score = 0,
    seq = 0,
    spawn = 0,
    cool = 0,
    tilt = 0,
    energy = 0,
    boss = 155,
    bx = 400,
    attack = 1,
    blast = 0,
    spawnX = 400,
    respawn = 0
  // Each route changes the enemy pattern as the cargo grows.
  let jam = 0,
    repaired = 0,
    circuit = [
      [140, 292],
      [655, 237],
      [422, 377],
    ]
  if (!level && run().section) {
    score = 10
    repaired = run().section === 2 ? 3 : 0
  }
  const speed = assist ? 0.72 : 1,
    goal = [23, 18, 155][level],
    paddle = assist ? 115 : 85
  controls([...arrows, ...(level ? [['a', level === 1 ? 'Estabilizar' : 'Raio', 'J']] : [])])
  const add = (type, x, y, v, vx = 0, i = 0) => objects.push({ type, x, y, v, vx, i })
  return {
    step(dt) {
      let move = dx(),
        bal = level === 1 && down('a')
      x = clamp(x + move * dt * (bal ? 185 : 330), 36, 764)
      y = clamp(y + dy() * dt * 248, 215, 400)
      tilt = clamp(
        tilt + dt * (move * (bal ? 0.1 : 1.3) + Math.sin(elapsed * 2) * 0.3 - tilt * (bal ? 5 : 1.1)),
        -1,
        1,
      )
      if (level === 1 && Math.abs(tilt) > 0.95) {
        hit('A nuvem tombou! Estabilize.')
        tilt = 0
      }
      if (!level && score === 10 && repaired < 3) {
        const [a, b] = circuit[repaired]
        jam = near(x, y, a, b, 61) ? jam + dt : Math.max(0, jam - 2 * dt)
        if (jam > 1.2) {
          repaired++
          jam = 0
          fx(910)
          if (repaired === 3) {
            run().section = 2
            persist()
            toast('Rede restaurada • Agora recuse o spam vermelho!')
            attack = 2
            spawn = 0
          }
        }
        hud('Reconecte os nós • ' + repaired + '/3')
        return
      }
      if ((cool -= dt) <= 0) {
        laser.push({ x, y: y - 38 })
        cool = 0.19
      }
      if ((spawn -= dt) <= 0) {
        spawnX = clamp(spawnX + rand(-265, 265), 90, 710)
        seq++
        if (!level) {
          add('rack', spawnX, -5, (87 + [8, 39, 0, 20][seq % 4]) * speed, 0, seq % 4)
          if (score >= 10 && seq % 2 === 0)
            add('spam', spawnX > 400 ? spawnX - 196 : spawnX + 196, -8, 111 * speed)
          spawn = score >= 10 ? 1.58 : 1.86
        }
        if (level === 1) {
          add('token', spawnX, -8, 128 * speed)
          for (let a = 25; a < 800; a += 52)
            if (Math.abs(a - spawnX) > (seq < 7 ? 148 : 116)) add('wall', a, -8, 128 * speed)
          if (seq > 6 && seq % 3 === 0) add('token', spawnX, -75, 128 * speed)
          spawn = 2.15
        }
        if (level === 2) {
          add('token', spawnX, -10, 126 * speed)
          spawn = 2.45
        }
      }
      bx = 400 + 255 * Math.sin(elapsed * (boss > 80 ? 0.76 : 1.01))
      if ((attack -= dt) <= 0) {
        attack = level === 2 ? 1.6 : 1.1
        if (level === 2) {
          if (boss < 80 && seq % 2) {
            for (let k = -4; k <= 4; k++)
              add('fire', bx, 122, (164 - 15 * Math.abs(k)) * speed, k * 64 * speed)
          } else
            for (let k = -2; k <= 2; k++)
              add('fire', bx, 122, 142 * speed, ((x - bx) * 0.52 + k * 90) * speed)
        } else add('bug', rand(40, 760), 0, rand(90, 150) * speed)
      }
      if (level === 2 && pressed('a') && energy >= 3) {
        energy -= 3
        hp = Math.min(assist ? 10 : 5, hp + 1)
        blast = 1.25
        fx(880, 0.6, 74)
      }
      blast -= dt
      if (blast > 0) boss -= dt * 12
      for (let s of laser) {
        s.y -= dt * 480
        if (level === 2 && s.y < 115 && s.y > 47 && Math.abs(s.x - bx) < 102) {
          boss--
          s.y = -500
        }
        for (let a of objects)
          if (a.type === 'bug' && !a.dead && near(a.x, a.y, s.x, s.y, 22)) {
            a.dead = true
            s.y = -500
            fx(180, 0.08)
          }
      }
      for (let a of objects) {
        if (a.dead) continue
        a.y += dt * a.v
        a.x += dt * a.vx
        if (a.type === 'rack') {
          if (Math.abs(a.x - x) < paddle && a.y >= y - 28 && a.y <= y + 9) {
            a.type = 'up'
            a.v = -360
            a.vx = (400 - a.x) * 1.02
            score++
            fx(580)
            if (score === 10) {
              objects.length = 0
              laser.length = 0
              run().section = 1
              persist()
              toast('Pane elétrica • Pare dentro dos três círculos.')
              break
            }
            if (score % 7 === 0) hp = Math.min(assist ? 10 : 5, hp + 1)
          } else if (a.y > 455) {
            hit(
              [
                'Instagram caiu. Produtividade +43%.',
                'Banco indisponível. Pix só amanhã.',
                'A API pediu demissão.',
                'IA em horário de almoço.',
              ][a.i],
            )
            a.dead = true
          }
        } else if (a.type === 'spam') {
          if (Math.abs(a.x - x) < paddle && Math.abs(a.y - y) < 24) {
            hit('Spam na nuvem!')
            a.dead = true
          }
        } else if (a.type === 'token') {
          if (near(x, y, a.x, a.y, 54)) {
            a.dead = true
            score++
            energy = Math.min(6, energy + 1)
            fx(760)
          }
        } else if (a.type !== 'up' && near(a.x, a.y, x, y, a.type === 'wall' ? 36 : 26)) {
          a.dead = true
          hit('Caiu a infra mundial!')
        }
      }
      for (let i = objects.length - 1; i >= 0; i--) {
        let o = objects[i]
        if (o.dead || o.y > 470 || o.y < -100) objects.splice(i, 1)
      }
      while (laser[0]?.y < 0) laser.shift()
      if ((level < 2 && score >= goal) || boss <= 0) return win()
      if (level === 1 && elapsed > respawn) {
        toast(
          [
            'Jocival: você não sabe programar.',
            'Lucineia: Impacta pra sempre!',
            'Parelheiros: dá grau, Cauã!',
          ][Math.floor(elapsed / 19) % 3],
          2200,
        )
        respawn += 19
      }
      hud(
        [
          score < 10 ? score + '/10 servidores' : score - 10 + '/13 • Filtre o spam',
          score + '/18 energias',
          'Nuvem ' + Math.ceil(boss) + ' PV • Raio ' + energy + '/3',
        ][level],
      )
    },
    draw() {
      back()
      for (let [a, b, v] of stars) rect(a, (b + elapsed * v * 45) % 450, 2, v * 2, '#bbadf9')
      if (!level && score === 10 && repaired < 3) {
        textAt('Pare no círculo aceso até fechar a conexão', 400, 82, 31, white)
        circuit.forEach(([a, b], i) => {
          ctx.beginPath()
          ctx.arc(a, b, 61, 0, Math.PI * 2)
          ctx.strokeStyle = i === repaired ? gold : i < repaired ? mint : '#9374ad'
          ctx.lineWidth = 6
          ctx.stroke()
          textAt('NÓ ' + (i + 1), a, b - 72, 24, i === repaired ? gold : white)
          if (i === repaired) meter(a - 52, b + 57, 104, jam / 1.2, mint)
        })
      } else if (!level) cloud(400, 45, 0.75 + score / 50)
      if (level === 2) {
        cloud(bx, 77, 1.7, true)
        meter(bx - 95, 14, 190, boss / 155, pink)
      }
      if (level === 1) {
        ctx.save()
        ctx.translate(x, y - 59)
        ctx.rotate(tilt * 0.65)
        cloud(0, 0, 0.5 + score / 50)
        ctx.restore()
        meter(285, 26, 230, (tilt + 1) / 2, Math.abs(tilt) > 0.73 ? pink : gold)
        rect(399, 18, 3, 28, white)
      }
      if (blast > 0) {
        rect(x - 19, 0, 38, y, ice)
        rect(x - 8, 0, 16, y, white)
      }
      for (let s of laser) rect(s.x - 3, s.y, 6, 17, ice)
      for (let a of objects) {
        let { x, y, type } = a
        if (type === 'spam') {
          rect(x - 34, y - 15, 68, 30, pink)
          textAt('SPAM', x, y + 8, 24)
        } else if (type === 'token') sparkle(x, y)
        else if (type === 'bug') virus(x, y)
        else if (type === 'fire') sparkle(x, y, pink)
        else if (type === 'wall') {
          rect(x - 23, y - 13, 46, 26, '#971246')
          rect(x - 22, y - 8, 44, 8, pink)
        } else {
          rect(x - 30, y - 18, 60, 36, navy)
          rect(x - 26, y - 14, 52, 4, mint)
          textAt(['DB', 'API', 'VM', 'IA'][a.i], x, y + 11, 24, mint)
        }
      }
      if (!level) {
        rect(x - paddle, y - 19, paddle * 2, 9, ice)
        rect(x - paddle, y - 10, paddle * 2, 6, '#4221a1')
      }
      if (immune <= 0 || Math.floor(elapsed * 10) % 2 === 0) {
        sprite(
          [
            '.....y.....',
            '....ywy....',
            '....ycy....',
            '..yyycyyy..',
            '..prrcrrp..',
            '.pyyrrryyp.',
            'pyykwwwkyyp',
            'kkkrkykrkkk',
            '..yc...cy..',
            '..c.....c..',
          ],
          { y: gold, w: white, c: ice, k: navy, p: '#cd64ff', r: '#ff692c' },
          x,
          y - 15,
          5,
        )
        dev(x, y + 2, 1, false, false, 2)
      }
      if (level === 2 && energy >= 3) textAt('RAIO PRONTO', 400, 433, 22, gold)
    },
  }
}
// The library is a four-part expedition. Each room owns its goal, controls and retry point.
function library() {
  const missions = [
    ['Seção proibida', 'Pegue os três livros. Segure Silêncio para passar pelo feixe.', 'Silêncio', 1],
    [
      'O cache do estagiário',
      'Memorize a ordem das luzes. Confirme cada terminal perto dele.',
      'Confirmar',
      13,
    ],
    [
      'Tutorial de 4 horas',
      'Rebata os PDFs amarelos no brilho da faixa. Desvie dos vermelhos.',
      'Rebater',
      8,
    ],
    ['Dois Henriques', 'Crie uma cópia sobre uma placa, pise na outra e fuja pela porta.', 'Clonar', 11],
  ]
  let room = clamp(run().section || 0, 0, 3),
    x,
    y,
    back,
    t,
    progress,
    flash,
    sub,
    clock,
    round,
    sequence,
    bullets,
    spin,
    ghost,
    gate,
    escape,
    success
  const shelves = [
    [165, 97, 47, 163],
    [358, 250, 48, 153],
    [538, 122, 48, 136],
  ]
  const tomes = [
    [81, 111],
    [303, 361],
    [700, 130],
  ]
  const panels = [
    [119, 151],
    [659, 151],
    [660, 355],
    [120, 355],
  ]
  const pads = [
    [125, 149],
    [651, 361],
  ]
  function start() {
    release()
    const [name, objective, label, id] = missions[room]
    back = bg(id, 0.53)
    t = progress = flash = round = spin = success = 0
    ghost = null
    gate = false
    escape = assist ? 16 : 10
    sub = objective
    bullets = []
    clock = 1.4
    x = [74, 390, 399, 380][room]
    y = [373, 242, 357, 233][room]
    controls([...(room === 2 ? lr : arrows), ['a', label, 'J']])
    $('#tip').textContent = objective
    if (room === 1) memory()
    hud(name)
    fx(465, 0.3, 820)
  }
  function memory() {
    sequence = shuffle([0, 1, 2, 3]).slice(0, 3 + round)
    if (round === 1) sequence.push((sequence[3] + 2) % 4)
    t = progress = 0
    clock = sequence.length * 0.88 + 0.65
    sub = 'Observe as luzes. Memorize a ordem.'
  }
  function complete() {
    if (success) return
    success = 1.5
    fx(500, 0.4, 1200)
    if (room < 3) {
      run().section = room + 1
      persist()
    }
  }
  function walk(dt, speed, walls = []) {
    const k = (dt * speed) / Math.max(1, Math.hypot(dx(), dy()))
    const ok = (a, b) =>
      !walls.some(([u, v, w, h]) => a > u - 16 && a < u + w + 16 && b > v - 22 && b < v + h + 22)
    const nx = clamp(x + dx() * k, 25, 776),
      ny = clamp(y + dy() * k, 87, 420)
    if (ok(nx, y)) x = nx
    if (ok(x, ny)) y = ny
  }
  function sweep() {
    return 395 + 323 * Math.sin(t * (assist ? 0.65 : 0.96))
  }
  function patrol() {
    return [406 + 174 * Math.sin(t * 1.22), 242 + 129 * Math.cos(t * 1.22)]
  }
  function activeLight() {
    return t < clock ? sequence[Math.floor((t - 0.38) / 0.88)] : assist ? sequence[progress] : null
  }
  function shot() {
    const n = round++,
      danger = n % 4 === 2
    const target = danger ? x : clamp(400 + Math.sin(n * 1.76) * 256, 150, 650)
    bullets.push({ x: target, y: 80, vy: (assist ? 104 : 146) + Math.min(n * 4, 78), danger })
    clock = assist ? 1.95 : Math.max(1.12, 1.75 - n * 0.045)
  }
  function pressedPad(points, r = 58) {
    return points.findIndex(([a, b]) => near(a, b, x, y, r))
  }
  function update(dt) {
    t += dt
    flash = Math.max(0, flash - dt)
    if (success) {
      success -= dt
      if (success <= 0) {
        if (room === 3) return win()
        room++
        hp = Math.min(hp + 2, assist ? 10 : 5)
        start()
      }
      return
    }
    if (room === 0) {
      const quiet = down('a')
      walk(dt, quiet ? 99 : 204, shelves)
      if (!quiet && Math.abs(x - sweep()) < 22) hit('O bibliotecário ouviu seu commit!')
      const n = pressedPad(tomes, 37)
      if (n >= 0 && !(progress & (1 << n))) {
        progress |= 1 << n
        fx(770)
      }
      if (progress === 7) {
        sub = 'A porta abriu! Corra para a saída verde.'
        if (x > 728 && y > 302) return complete()
      }
      hud('Acervo • ' + [1, 2, 4].filter((bit) => progress & bit).length + '/3')
    }
    if (room === 1) {
      walk(dt, 242)
      if (t >= clock) {
        sub = assist
          ? 'Siga o terminal aceso e confirme.'
          : 'Chegue perto de cada terminal e confirme na ordem.'
        let n = pressedPad(panels, 74)
        if (pressed('a')) {
          if (n === -1) toast('Chegue mais perto de um terminal.', 850)
          else if (n === sequence[progress]) {
            progress++
            fx(420 + progress * 99)
            flash = 0.3
            if (progress === sequence.length) {
              if (round === 1) return complete()
              round++
              memory()
            }
          } else {
            immune = 0
            hit('Cache corrompido. Veja a sequência de novo.')
            progress = t = 0
            sub = 'Observe as luzes. Memorize a ordem.'
          }
        }
      }
      hud('Cache ' + (round + 1) + '/2 • ' + progress + '/' + sequence.length)
    }
    if (room === 2) {
      x = clamp(x + dx() * dt * 365, 32, 768)
      spin -= dt
      clock -= dt
      if (clock <= 0) shot()
      if (pressed('a') && spin <= 0) {
        spin = assist ? 0.79 : 0.54
        fx(390, 0.08)
      }
      for (const p of bullets) {
        p.y += p.vy * dt
        if (p.returning) {
          p.x += (400 - p.x) * dt * 4
          if (p.y < 99) {
            p.gone = true
            progress++
            flash = 0.21
            fx(730)
            if (progress >= 8) return complete()
          }
          continue
        }
        if (p.danger) {
          if (near(x, y, p.x, p.y, 39)) {
            p.gone = true
            hit('Esse PDF é uma reunião disfarçada!')
          }
        } else if (p.y > 270 && p.y < 393 && Math.abs(p.x - x) < (assist ? 96 : 78) && spin > 0.21) {
          p.returning = true
          p.vy = -455
          fx(480, 0.15, 980)
        }
        if (p.y > 445) {
          if (!p.danger) hit('Mais quatro horas de tutorial!')
          p.gone = true
        }
      }
      bullets = bullets.filter((p) => !p.gone)
      hud('PDFs devolvidos • ' + progress + '/8')
    }
    if (room === 3) {
      const walls = [
        [256, 106, 38, 190],
        [495, 225, 38, 181],
      ]
      walk(dt, 221, walls)
      let n = pressedPad(pads, 47)
      if (!gate) {
        if (pressed('a')) {
          if (n === -1) toast('Pise numa placa azul para criar a cópia.', 1100)
          else {
            ghost = n
            fx(310, 0.33, 920)
            sub = 'Seu clone segura a placa. Alcance a outra!'
          }
        }
        if (ghost !== null && n !== -1 && n !== ghost) {
          gate = true
          sub = 'Fuja pelo portal verde antes que o servidor caia!'
          fx(870)
        }
        let [a, b] = patrol()
        if (near(x, y, a, b, 33)) hit('Vírus na memória!')
      } else {
        escape -= dt
        if (x > 713 && y < 191) return complete()
        if (escape <= 0) {
          hit('O servidor caiu!')
          if (!paused) start()
        }
      }
      hud(gate ? 'Fuga • ' + Math.ceil(escape) + 's' : 'Clonagem • ' + (ghost === null ? '0' : '1') + '/2')
    }
  }
  function shelf(a, b, w, h) {
    rect(a, b, w, h, '#1d1029')
    for (let j = 0; j < h - 28; j += 30) {
      for (let k = 0; k < 5; k++)
        rect(
          a + 4 + (k * (w - 8)) / 5,
          b + j + 5,
          (w - 8) / 5 - 1,
          20,
          ['#b9476a', '#f9bc41', '#473b99', '#258aac', '#be6337'][k],
        )
      rect(a, b + j + 25, w, 4, '#bf6750')
    }
  }
  function door(a, b, open) {
    rect(a, b, 64, 94, open ? mint : '#805799')
    rect(a + 6, b + 6, 52, 88, navy)
    textAt(open ? 'GO' : 'X', a + 32, b + 56, 29, open ? mint : pink)
  }
  function draw() {
    back()
    if (room === 0) {
      for (const wall of shelves) shelf(...wall)
      door(724, 298, progress === 7)
      tomes.forEach(([a, b], i) => {
        if (progress & (1 << i)) return
        let y = b + Math.sin(t * 4 + i) * 4
        rect(a - 17, y - 21, 34, 42, gold)
        rect(a - 12, y - 17, 23, 29, '#c26521')
        textAt(['JS', 'AI', 'DB'][i], a, y + 6, 22)
      })
      rect(sweep() - 18, 66, 36, 384, '#ff20543d')
      rect(sweep() - 2, 66, 4, 384, pink)
      if (down('a')) {
        rect(x - 23, y - 26, 46, 51, '#25ffb466')
        textAt('SHHH', x, y - 34, 22, mint)
      }
    }
    if (room === 1) {
      panels.forEach(([a, b], i) => {
        let active = activeLight() === i,
          close = near(x, y, a, b, 74)
        rect(a - 61, b - 49, 122, 93, active ? gold : close ? ice : '#4c4188')
        rect(a - 55, b - 43, 110, 81, active ? '#cb6e17' : navy)
        textAt(['A', 'B', 'C', 'D'][i], a, b + 19, 56, active ? white : ice)
      })
      textAt(t < clock ? 'GRAVANDO...' : 'REPRODUZA', 400, 177, 29, gold)
      textAt(
        sequence.map((n, i) => (i < progress ? 'ABCD'[n] : '_')).join('  '),
        400,
        308,
        35,
        flash > 0 ? mint : white,
      )
    }
    if (room === 2) {
      rect(0, 270, 800, 123, '#ffb12729')
      rect(0, 270, 800, 3, gold)
      rect(0, 392, 800, 3, gold)
      virus(400, 109, 8, flash ? white : pink)
      meter(284, 69, 232, 1 - progress / 8, pink)
      for (let b of bullets) {
        rect(b.x - 22, b.y - 23, 44, 46, b.danger ? pink : b.returning ? mint : gold)
        textAt(b.danger ? 'X' : 'PDF', b.x, b.y + 7, 23)
      }
      if (spin > 0.21) rect(x - 77, y - 24, 154, 10, ice)
      textAt('AMARELO • REBATA                  VERMELHO • DESVIE', 400, 432, 22)
    }
    if (room === 3) {
      shelf(256, 106, 38, 190)
      shelf(495, 225, 38, 181)
      door(716, 94, gate)
      pads.forEach(([a, b], i) => {
        rect(a - 43, b - 15, 86, 30, ghost === i || near(a, b, x, y, 47) ? mint : ice)
        rect(a - 37, b - 9, 74, 18, navy)
        if (ghost === i) {
          ctx.globalAlpha = 0.6
          dev(a, b, 2)
          ctx.globalAlpha = 1
        }
      })
      if (!gate) virus(...patrol(), 5)
      else meter(165, 427, 470, escape / (assist ? 16 : 10), pink)
    }
    dev(x, y + 22, 2, !!(dx() || dy()), dx() < 0)
    rect(0, 0, 800, 61, '#090521ed')
    textAt(missions[room][0].toUpperCase(), 400, 25, 26, gold)
    textAt(sub, 400, 50, 22)
    if (success) {
      rect(0, 159, 800, 122, '#100b2bee')
      textAt(
        ['Acervo pirateado!', 'Cache restaurado!', 'Tutorial pulado!', 'Henrique.exe duplicado!'][room],
        400,
        216,
        44,
        mint,
      )
      textAt('CHECKPOINT SALVO', 400, 255, 24)
    }
  }
  start()
  return {
    step: update,
    draw,
    get objective() {
      return sub
    },
  }
}
const recipes = [
  'Soco+Chute=CÊ TÁ LOUCO?',
  'Água+Computador=Demissão por justa causa',
  'Café+Ansiedade=Velocidade da luz',
  'Ctrl+Z+Deus=Ateísmo',
  'Documentação+Vontade=Erro 404',
  'Banheiro+15 minutos=Manipulação temporal',
  'Git+Push+Sexta-feira=Extinção em massa',
  'Estagiário+Produção=Evento canônico',
  'Rodo+Inteligência Artificial=Cauã',
  'Celular+Ódio=Daniel',
  'ChatGPT+Gemini=Henrique de férias',
  'Salário+Aluguel=Null',
  'Infinito+Prazo curto=Ontem',
  'Gravidade+Ctrl+Z=Teto é chão',
  'Parede+Erro 404=Matéria ausente',
  'Espaço+Atalho=Portal de gambiarra',
  'Café+Água=Combustível júnior',
  'Café+Computador=Curto expresso',
  'Documentação+Ódio=Stack Overflow',
  'Soco+Parede=Atestado',
  'Git+Ódio=Conflito familiar',
  'Rodo+Água=Limpeza de cache',
  'Sexta-feira+Produção=Plantão',
  'Computador+15 minutos=Reinício do Windows',
  'Estagiário+Café=Pleno',
  'Inteligência Artificial+Ódio=ChatChato',
  'ChatGPT+Vontade=Assinatura vencida',
  'Deus+Rodo=Chuva de tokens',
  'Aluguel+Ansiedade=Vida adulta',
  'Celular+Computador=Emulador de boleto',
  'Salário+Infinito=Erro de arredondamento',
  'Gravidade+Soco=Cometa de Parelheiros',
  'Ctrl+Z+Sexta-feira=Quinta de novo',
  'Chute+Prazo curto=Estimativa técnica',
  'Gemini+Computador=Água por procuração',
  'Espaço+Banheiro=Buraco negro',
].map((s) => {
  let [a, out] = s.split('=')
  return { parts: a.split('+'), out }
})
function book(back) {
  modal(
    '<h3>Receitas • ' +
      save.recipes.length +
      '/' +
      recipes.length +
      '</h3><div class="book">' +
      (save.recipes
        .map((i) => recipes[i])
        .filter(Boolean)
        .map((r) => r.parts.join(' + ') + ' = <b>' + r.out + '</b>')
        .join('<br>') || 'Descubra combinações no laboratório do Henrique.') +
      '</div>',
    button('Voltar', back, 'btn primary'),
  )
}
function lab() {
  const free = mode !== 'play',
    targets = [0, 2, 4, 5, 13, 14, 15],
    hints = [
      'Dois golpes de luta',
      'A bebida do dev e o medo do prazo',
      'Ninguém quer ler, ninguém tem ânimo',
      'O trono e a duração do bloco do APMON',
      'Desfaça a lei que te prende ao chão',
      'O concreto não foi encontrado',
      'Encurte o caminho pelo universo',
    ]
  let idx = 0,
    parts = [],
    history = [],
    msg = '',
    page = 0,
    failed = 0,
    bank = null,
    pressure = 0
  const hotkeys = '1234567890QWERTYUIOPASDFGHJKLZXCVBNM'
  const inventory = [...new Set(recipes.flatMap((r) => r.parts))].sort((a, b) => a.localeCompare(b, 'pt'))
  function render() {
    let target = recipes[targets[idx]],
      selection =
        free || page
          ? inventory
          : (bank ??= shuffle([
              ...new Set([...target.parts, ...inventory.filter((_, i) => (i + idx) % 4 === 0)]),
            ]))
    field.hidden = true
    hud(free ? 'Livre' : idx + 1 + '/7 • ' + save.recipes.length + ' receitas')
    custom.innerHTML =
      '<div class="panel"><div class="micro">' +
      (free ? 'Modo livre' : 'Crie • ' + target.out) +
      '</div><div class="terminal">' +
      (parts.join(' + ') || 'Escolha até 3 ingredientes') +
      '</div><p class="hint"></p><div class="choices"></div><p class="data"></p></div>'
    $('.hint').textContent =
      msg ||
      (free ? 'Teste uma combinação.' : assist || failed >= 2 ? target.parts.join(' + ') : hints[idx])
    for (let v of selection) {
      let b = button(
        v,
        () => {
          if (parts.includes(v)) parts.splice(parts.indexOf(v), 1)
          else if (parts.length < 3) parts.push(v)
          b.classList.toggle('on', parts.includes(v))
          $('.terminal').textContent = parts.join(' + ') || 'Escolha até 3 ingredientes'
        },
        parts.includes(v) ? 'on' : '',
      )
      b.dataset.hot = hotkeys[selection.indexOf(v)]
      $('.choices').append(b)
    }
    $('#custom .data').textContent = history.length
      ? 'Mundo • ' +
        history
          .map((i) => recipes[i].out)
          .slice(-3)
          .join(' / ')
      : ''
    pad.replaceChildren(
      button('Executar', execute, 'btn primary'),
      button('Desfazer', () => {
        if (parts.length) parts.pop()
        else {
          history.pop()
          world()
        }
        msg = ''
        render()
      }),
      button('Livro', () => {
        paused = true
        book(closePop)
      }),
    )
    if (!free)
      pad.append(
        button(page ? 'Bancada' : 'Todos', () => {
          page = 1 - page
          render()
        }),
      )
    else pad.append(button('Sair', home))
    ;['Enter', '⌫', '?', '/'].forEach((label, i) => (pad.children[i].dataset.hot = label))
  }
  function world() {
    let i = history.at(-1)
    play.style.background =
      i == null
        ? ''
        : 'linear-gradient(#0b052973,#10072bf0),url(' +
          art([9, 7, 11, 6, 1, 4, 8, 10][i % 8]) +
          ') center/cover'
    custom.style.transform = i === 13 ? 'rotate(.7deg)' : ''
  }
  function execute() {
    if (parts.length < 2) {
      $('.hint').textContent = 'Faltou um ingrediente.'
      return
    }
    let i = recipes.findIndex(
      (r) => r.parts.length === parts.length && r.parts.every((v) => parts.includes(v)),
    )
    if (i < 0) {
      failed++
      msg = 'Syntax error • isso aí nem o Craude entendeu.'
      if (!free) {
        immune = 0
        hit('O universo parou de responder.')
        if (paused) return
      }
    } else {
      if (!save.recipes.includes(i)) {
        save.recipes.push(i)
        persist()
      }
      history.push(i)
      world()
      msg = parts.join(' + ') + ' = ' + recipes[i].out
      fx(480, 0.32, 1150)
      if (!free && targets[idx] === i) {
        idx++
        pressure = 0
        failed = 0
        bank = null
        page = 0
        toast(msg, 2400)
        msg = ''
        if (idx === targets.length) return win()
      }
    }
    parts = []
    if (failed >= 2) msg = ''
    render()
  }
  function shortcut(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return false
    const key = e.key.toUpperCase(),
      n = key.length === 1 ? hotkeys.indexOf(key) : -1
    let b =
      { ENTER: pad.children[0], BACKSPACE: pad.children[1], '/': pad.children[3] }[key] ||
      $('.choices').children[n]
    if (key === '?') {
      if (!e.repeat) {
        paused = true
        book(closePop)
      }
      return true
    }
    if (b && !e.repeat) b.click()
    return !!b
  }
  render()
  return {
    free,
    shortcut,
    step(dt) {
      if (free || page) return
      pressure += dt
      const secs = assist ? 36 : 19
      if (pressure >= secs) {
        pressure = 0
        failed++
        hit('Timeout! O universo quer outra receita.')
        if (!paused) render()
      }
      hud(idx + 1 + '/7 • ' + Math.ceil(secs - pressure) + 's • ' + save.recipes.length + ' receitas')
    },
    dispose() {
      custom.style.transform = ''
      play.style.background = ''
    },
  }
}
function sandbox() {
  phase = 0
  reset('play')
  hp = 5
  assist = true
  mode = 'sandbox'
  $('#pause').hidden = true
  game = lab()
  mode = 'play'
  $('#pause').hidden = true
}
function reality() {
  let room = clamp(run().section || 0, 0, 3),
    x = 58,
    flip = false,
    y = 369,
    wall = true,
    frozen = 0,
    cool = 0,
    tele = 0,
    back = bg([11, 8, 10, 9][room], 0.58),
    smartCooldown = 0
  function explain() {
    const tips = [
      'Inverta o chão, apague a parede, congele o tempo e use o portal.',
      'Use Gravidade para coletar os bits no chão e no teto.',
      'Congele o relógio dentro da coluna dourada e corra para ela.',
      'Saia pelo portal no teto. Use os quatro poderes.',
    ]
    if (room === 1 || room === 2)
      controls([...lr, room === 1 ? ['a', 'Gravidade', 'J'] : ['a', 'Tempo', 'L'], ['smart', 'Auto', 'E']])
    else
      controls([
        ...lr,
        ['a', 'Gravidade', 'J'],
        ['b', 'Matéria', 'K'],
        ['c', 'Tempo', 'L'],
        ['x', 'Portal', 'Esp'],
        ['smart', 'Auto', 'E'],
      ])
    $('#tip').textContent = tips[room]
  }
  explain()
  let ticks = 0,
    rescued = 0,
    lock = 0
  const bits = [
    [139, 83],
    [615, 370],
    [305, 83],
    [728, 370],
    [58, 370],
    [544, 83],
  ]
  const names = ['Abra o caminho', 'Recupere a mensagem', 'Prenda o tempo', 'Fuja da dimensão']
  function nextDimension() {
    if (++room === 4) return win()
    run().section = room
    persist()
    resetRoom()
    explain()
    ticks = rescued = lock = 0
    hp = Math.min(hp + 1, assist ? 10 : 5)
    back = bg([11, 8, 10, 9][room], 0.58)
    toast(names[room] + ' • Checkpoint salvo', 1300)
  }
  // Reconstruct the distress signal on the floor and ceiling, then pin three moving clocks.
  function sideMission(dt) {
    const auto = down('smart') || pressed('smart')
    ticks += dt
    x = clamp(x + dx() * dt * 221, 34, 766)
    if (room === 1) {
      let [bx, by] = bits[rescued]
      if (pressed('a')) {
        flip = !flip
        fx(445)
      }
      if (auto) flip = by < 150
      y = clamp(y + (flip ? -1 : 1) * dt * 325, 82, 369)
      if (near(x, y, bx, by, 39)) {
        fx(530 + rescued * 65)
        if (++rescued === bits.length) return nextDimension()
      }
      if (Math.abs(x - 405) < 22 && Math.abs(y - (225 + 144 * Math.sin(ticks * 2.4))) < 43)
        hit('Ruído no sinal!')
      hud('SOS • ' + rescued + '/6 • Pegue os bits')
    } else {
      let a = 115 + rescued * 280
      const bx = 400 + 290 * Math.sin(ticks * (assist ? 0.87 : 1.33))
      if (lock <= 0 && (pressed('a') || pressed('c') || (auto && Math.abs(bx - a) < 44))) {
        if (Math.abs(bx - a) < (assist ? 71 : 54)) {
          lock = 3.8
          fx(830)
        } else toast('Espere o relógio chegar à marca dourada.', 800)
      }
      if (lock > 0) {
        lock -= dt
        if (Math.abs(x - a) < 46) {
          fx(875)
          lock = 0
          if (++rescued === 3) return nextDimension()
        } else if (lock <= 0) hit('Janela de tempo perdida!')
      }
      hud('Relógios • ' + rescued + '/3 • ' + (lock > 0 ? 'Vá até a luz' : 'Congele no alvo'))
    }
  }
  function drawMission() {
    back(ticks * 12)
    platform(0, 398, 800)
    platform(0, 0, 800)
    textAt(names[room].toUpperCase(), 400, 38, 29, gold)
    if (room === 1) {
      const [a, b] = bits[rescued]
      sparkle(a, b)
      textAt('010011'[rescued], a, b === 83 ? 135 : 332, 31)
      virus(405, 225 + 144 * Math.sin(ticks * 2.4), 7)
      textAt('Alterne entre o chão e o teto com Gravidade', 400, 213, 26)
      textAt('010011'.slice(0, rescued), 400, 250, 34, ice)
    } else {
      const a = 115 + rescued * 280,
        bx = lock > 0 ? a : 400 + 290 * Math.sin(ticks * (assist ? 0.87 : 1.33))
      rect(a - 53, 80, 106, 308, lock > 0 ? '#68ffc355' : '#ffce3638')
      rect(a - 53, 87, 106, 5, gold)
      rect(a - 53, 382, 106, 5, gold)
      rect(bx - 31, 112, 62, 62, ice)
      rect(bx - 26, 117, 52, 52, navy)
      rect(bx - 2, 124, 5, 22, white)
      rect(bx, 143, 17, 5, white)
      textAt(
        lock > 0 ? 'Corra até a coluna verde!' : 'Use Tempo quando o relógio passar pelo alvo',
        400,
        241,
        27,
      )
      if (lock > 0) meter(280, 272, 240, lock / 3.8, mint)
    }
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(1, flip ? -1 : 1)
    dev(0, 24, 2, dx() !== 0)
    ctx.restore()
  }
  function resetRoom() {
    x = 58
    flip = false
    y = 369
    wall = true
    frozen = tele = cool = 0
  }

  return {
    keys: { Space: 'x', KeyL: 'c', KeyE: 'smart' },
    step(dt) {
      if (room === 1 || room === 2) return sideMission(dt)
      smartCooldown -= dt
      if (pressed('smart') || (down('smart') && smartCooldown <= 0)) {
        smartCooldown = 0.16
        const start = room % 2 === 0
        if (x < 245 && flip !== start) tap.add('a')
        else if (wall && x >= 245) tap.add('b')
        else if (x >= 477 && !tele) tap.add('x')
        else if (x >= 245 && flip === start) tap.add('a')
        else if (x >= 245 && x < 477 && frozen <= 0) tap.add('c')
        else if (pressed('smart')) toast('Avance para usar o próximo poder.', 650)
      }
      if (pressed('a')) {
        flip = !flip
        fx(430, 0.2, flip ? 880 : 150)
      }
      if (pressed('c') && cool <= 0) {
        frozen = assist ? 7 : 3.7
        cool = 6
        fx(190)
      }
      frozen = Math.max(0, frozen - dt)
      cool -= dt
      if (pressed('b')) {
        if (Math.abs(x - 350) < 110) {
          wall = false
          fx(110)
        } else toast('Aproxime-se da parede.', 900)
      }
      if (pressed('x')) {
        if (x > 477 && x < 560) {
          x = 651
          tele = 1
          fx(810)
        } else toast('Use o atalho na faixa roxa.', 1000)
      }
      let sign = flip ? -1 : 1
      let nx = clamp(x + dx() * dt * 156, 35, 752)
      if ((wall && nx > 326 && nx < 389) || (!tele && nx > 550)) nx = x
      x = nx
      y = clamp(y + sign * dt * 315, 82, 369)
      let spikes = room % 2 === 0
      if (
        (x > 127 && x < 240 && (spikes ? y > 321 : y < 126)) ||
        (x > 397 && x < 472 && frozen <= 0) ||
        (x > 683 && x < 722 && (spikes ? y < 151 : y > 304))
      ) {
        hit('Falha no espaço-tempo.')
        resetRoom()
      }
      if (x > 734 && Math.abs(y - (spikes ? 369 : 82)) < 10) {
        return nextDimension()
      }
      hud(
        'Dimensão ' +
          (room + 1) +
          '/4 • ' +
          (x < 250
            ? flip === spikes
              ? 'Avance'
              : 'Inverta o chão'
            : wall
              ? 'Apague a parede'
              : x < 473
                ? frozen > 0
                  ? 'Atravesse'
                  : 'Congele o tempo'
                : !tele
                  ? 'Use o atalho antes do vazio'
                  : flip === spikes
                    ? 'Inverta o chão de novo'
                    : 'Vá ao portal'),
      )
    },
    draw() {
      if (room === 1 || room === 2) return drawMission()
      back()
      platform(0, 398, 800)
      platform(0, 0, 800)
      let spikes = room % 2 === 0
      for (let a = 135; a < 241; a += 24) virus(a, spikes ? 373 : 79, 5)
      virus(704, spikes ? 83 : 363, 6)
      if (wall)
        for (let a = 56; a < 398; a += 43) {
          rect(340, a, 39, 41, '#9651d8')
          rect(343, a, 32, 6, '#f0b0ff')
        }
      rect(410, 56, 51, 342, frozen ? '#5dfaff44' : '#ff336855')
      for (let a = 0; a < 6; a++)
        virus(436, 78 + ((a * 59 + (frozen ? 0 : elapsed * 74)) % 297), 3, frozen ? ice : pink)
      rect(495, 56, 55, 342, '#b73fff80')
      rect(560, 56, 82, 342, '#090623')
      textAt('Ø', 602, 233, 50, '#69428e')
      rect(737, spikes ? 313 : 56, 40, 86, mint)
      textAt(
        frozen ? 'Tempo parado' : cool > 0 ? 'Recarga ' + Math.ceil(cool) : 'Tempo pronto',
        430,
        37,
        23,
        gold,
      )
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(1, flip ? -1 : 1)
      dev(0, 24, 2, dx() !== 0)
      ctx.restore()
    },
  }
}
