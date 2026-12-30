'use strict'
const $ = (s) => document.querySelector(s),
  ui = $('#ui'),
  play = $('#play'),
  pop = $('#pop'),
  custom = $('#custom'),
  field = $('#field'),
  ctx = field.getContext('2d'),
  pad = $('#pad')
const ico = {
  play: 'M5 2h3v2h3v2h3v2h3v4h-3v2h-3v2H8v2H5z',
  trophy: 'M4 1h12v2h4v7h-2v2h-4v2h-3v2h4v3H5v-3h4v-2H6v-2H2v-2H0V3h4zm0 4H2v4h2zm12 0v4h2V5z',
  extras: 'M2 2h16v3H2zM0 7h20v11H0zm7 2v3h6V9z',
  full: 'M1 1h7v3H4v4H1zm11 0h7v7h-3V4h-4zM1 12h3v4h4v3H1zm15 0h3v7h-7v-3h4z',
  mute: 'M1 7h4l5-5v16l-5-5H1zm11 0 2-2 2 3 2-3 2 2-2 3 2 3-2 2-2-3-2 3-2-2 2-3z',
  sound: 'M1 7h4l5-5v16l-5-5H1zm11-1h2v2h1v4h-1v2h-2zm3-4h2v2h2v3h1v6h-1v3h-2v2h-2v-3h2V5h-2z',
  clock: 'M5 0h10v2h3v3h2v10h-2v3h-3v2H5v-2H2v-3H0V5h2V2h3zm0 3v2H3v10h2v2h10v-2h2V5h-2V3zm4 2h2v5h4v2H9z',
  pause: 'M4 3h4v14H4zm8 0h4v14h-4z',
  dir: 'M1 8h11V3l7 7-7 7v-5H1z',
  lock: 'M5 2h10v2h2v5h2v10H1V9h2V4h2zm1 3v4h8V5z',
}
const icon = (name, deg = 0) =>
  '<svg aria-hidden="true" viewBox="0 0 20 20" style="transform:rotate(' +
  deg +
  'deg)"><path fill="currentColor" fill-rule="evenodd" d="' +
  ico[name] +
  '"/></svg>'
const key = 'apmon.arcade.v1',
  fresh = () => ({ level: 0, section: 0, losses: 0, done: false, assist: false, started: false })
let save = { runs: heroes.slice(0, 3).map(fresh), recipes: [], mute: false, secret: false }
try {
  const value = JSON.parse(localStorage.getItem(key))
  if (value?.runs?.length === 3) Object.assign(save, value)
} catch {}
let hero = 0,
  phase = 0,
  mode = '',
  game = null,
  paused = false,
  buttons = [],
  focus = 0,
  goNext = null,
  voiceText = '',
  notifyTimer,
  runId = 0
const run = () => save.runs[hero],
  H = () => heroes[hero],
  allWon = () => save.runs.every((r) => r.done)
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(save))
  } catch {
    toast('Armazenamento indisponível. Progresso só nesta sessão.')
  }
}
function toast(msg, time = 2200) {
  clearTimeout(notifyTimer)
  let t = $('#toast')
  t.innerText = msg
  t.hidden = false
  notifyTimer = setTimeout(() => (t.hidden = true), time)
}
const music = new Audio('arcade/tema.mp3')
music.loop = true
music.volume = 0.27
let audioCtx
function soundStart() {
  if (save.mute) return
  music.play().catch(() => {})
  try {
    audioCtx ??= new AudioContext()
    if (audioCtx.state === 'suspended') audioCtx.resume()
  } catch {}
}
function fx(freq = 520, duration = 0.07, end = freq * 1.4) {
  const a = audioCtx
  if (!a || save.mute) return
  let o = a.createOscillator(),
    g = a.createGain()
  o.type = 'square'
  o.frequency.value = freq
  o.frequency.exponentialRampToValueAtTime(end, a.currentTime + duration)
  g.gain.value = 0.042
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + duration)
  o.connect(g)
  g.connect(a.destination)
  o.start()
  o.stop(a.currentTime + duration)
}
function speak(line = '') {
  voiceText = line
  window.speechSynthesis?.cancel()
  music.volume = line ? 0.115 : 0.27
  if (!line || save.mute || !window.speechSynthesis) return
  const u = new SpeechSynthesisUtterance(line)
  u.lang = 'pt-BR'
  u.rate = 1.09
  u.pitch = 0.92
  u.volume = 1
  u.onend = u.onerror = () => {
    if (voiceText === line) music.volume = 0.27
  }
  window.speechSynthesis.speak(u)
}
function muteUI() {
  $('#mute').innerHTML = icon(save.mute ? 'mute' : 'sound')
  $('#mute').ariaLabel = save.mute ? 'Ativar som' : 'Silenciar'
}
$('#mute').onclick = () => {
  save.mute = !save.mute
  persist()
  muteUI()
  if (save.mute) music.pause()
  else soundStart()
  speak(voiceText)
}
$('#full').innerHTML = icon('full')
$('#full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    toast('Tela cheia indisponível neste navegador.')
  }
}
muteUI()
$('#brand').onclick = () => (mode === 'play' ? pauseGame() : home())
$('#pause').innerHTML = icon('pause')
$('#pause').onclick = () => pauseGame()
function button(label, fn, style = 'btn') {
  let b = document.createElement('button')
  b.className = style
  b.innerHTML = label
  b.onclick = () => {
    soundStart()
    fx()
    fn()
  }
  return b
}
function row(el, ...bs) {
  let div = document.createElement('div')
  div.className = 'row'
  div.append(...bs)
  el.append(div)
  return div
}
function modal(html, ...bs) {
  pop.innerHTML = html
  pop.append(...bs)
  if (!pop.open) pop.showModal()
}
function closePop() {
  pop.close()
  if (game) {
    paused = false
    last = performance.now()
  }
}
pop.oncancel = (e) => {
  e.preventDefault()
  if (mode === 'lost') begin()
  else closePop()
}
function reset(next) {
  runId++
  game?.dispose?.()
  game = null
  goNext = null
  paused = false
  pop.close()
  speak()
  release()
  mode = next
  document.body.className = next === 'play' ? 'playing' : next
  play.hidden = next !== 'play'
  $('#pause').hidden = play.hidden
  ui.hidden = !play.hidden
  ui.innerHTML = ''
  ui.scrollTop = 0
  custom.replaceChildren()
  pad.replaceChildren()
  field.hidden = false
  $('#toast').hidden = true
  buttons = []
  focus = 0
}
function logo() {
  const paths = [
    'M0 20V4H2V2H4V0H15V2H17V4H19V20H13V15H6V20ZM6 6V10H13V6Z',
    'M21 20V0H38V2H40V12H38V14H27V20ZM27 5V9H34V5Z',
    'M42 20V0H48V2H50V5H52V8H54V5H56V2H58V0H64V20H58V10H56V13H54V15H52V13H50V10H48V20Z',
    'M68 0H83V2H85V18H83V20H68V18H66V2H68ZM72 5V15H79V5Z',
    'M87 20V0H93V3H95V6H97V9H99V12H101V0H107V20H101V18H99V15H97V12H95V9H93V20Z',
  ].join('')
  return (
    '<svg id="logo" role="img" aria-label="APMON" viewBox="-3 -3 113 29"><defs><linearGradient id="gold" x2="0" y2="1"><stop stop-color="#fffbd3"/><stop offset=".09" stop-color="#fff68a"/><stop offset=".46" stop-color="#ffdf35"/><stop offset=".47" stop-color="#ffb81e"/><stop offset=".88" stop-color="#ff9519"/><stop offset=".89" stop-color="#ff6417"/></linearGradient><path id="word" fill-rule="evenodd" d="' +
    paths +
    '"/></defs><g stroke-linejoin="miter"><use href="#word" y="2" stroke="#100527" stroke-width="6"/><use href="#word" y="2" stroke="#ab2986" stroke-width="3.5"/><use href="#word" y="1" stroke="#300c40" stroke-width="3.5"/><use href="#word" y="2.5" fill="#af2636"/><use href="#word" y="1.4" fill="#ee4827"/><use href="#word" fill="url(#gold)"/></g></svg>'
  )
}
function home() {
  reset('home')
  ui.innerHTML =
    '<div class="landing"><h1>' +
    logo() +
    '</h1><div class="subtitle">O APOCALIPSE AGÊNTICO</div><div class="tagline">A última sprint de 2026</div><div class="menu"></div></div><div class="clock">' +
    icon('clock') +
    '<span>VIRADA 2027</span><b id="count"></b></div>'
  buttons = [
    button(
      icon('play') + 'Iniciar jogo',
      () =>
        save.intro
          ? choose()
          : scenes(prologue, () => {
              save.intro = true
              persist()
              choose()
            }),
      'primary',
    ),
    button(icon('trophy') + 'Galeria', gallery, ''),
    button(icon('extras') + 'Extras', extras, ''),
  ]
  $('.menu').append(...buttons)
  clock()
}
function clock() {
  let el = $('#count')
  if (!el) return
  let s = Math.ceil((Date.parse('2027-01-01T00:00:00-03:00') - Date.now()) / 1000)
  el.textContent =
    s > 0
      ? [
          Math.floor(s / 86400) + 'd',
          ...[Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map((n) =>
            String(n).padStart(2, '0'),
          ),
        ]
          .join(' ')
          .replace(/(\d\d) (\d\d) (\d\d)$/, '$1:$2:$3')
      : 'FELIZ 2027!'
}
setInterval(clock, 1000)
function extras() {
  modal(
    '<h3>Extras</h3><a class="btn" href="retrospectiva.html">Retrospectiva 2026</a><a class="btn" href="filme.html">Assistir ao filme</a><a class="btn" href="rolagem.html">Versão por rolagem</a>',
    button('Rever prólogo', () => scenes(prologue, home)),
    button('Laboratório livre', sandbox),
    button('Livro de receitas', () => book(extras)),
    button('Voltar', closePop, 'soft'),
  )
}
function gallery() {
  modal(
    '<h3>Galeria lendária</h3><p>' +
      save.runs.filter((r) => r.done).length +
      ' / 3 campanhas concluídas</p><div class="prizes"></div>',
    button('Voltar', closePop, 'soft'),
  )
  heroes.forEach((h, i) => {
    let ok = i === 3 ? allWon() : save.runs[i].done,
      b = button((ok ? '' : icon('lock')) + h.name, () => prize(i), '')
    b.disabled = !ok
    if (ok) b.style.backgroundImage = 'url(arcade/art/' + h.id + '.webp)'
    $('.prizes').append(b)
  })
  if (allWon())
    pop.append(
      button('Rever pós-créditos', () =>
        scenes(secret, () => {
          home()
          gallery()
        }),
      ),
    )
}
function prize(i) {
  let h = heroes[i]
  modal(
    '<div class="micro">Wallpaper lendário</div><h3>' +
      h.art +
      '</h3><img class="preview" alt="' +
      h.name +
      '" src="arcade/art/' +
      h.id +
      '.webp">',
    button('Baixar para PC • 4K', () => download(i, false), 'btn primary'),
    button('Baixar para celular', () => download(i, true)),
    button('Galeria', gallery, 'soft'),
  )
}
function download(i, mobile) {
  const a = document.createElement('a')
  a.href = 'arcade/art/' + heroes[i].id + (mobile ? '-mobile' : '-4k') + '.jpg'
  a.download = 'APMON-' + heroes[i].id + (mobile ? '-celular' : '-4K') + '.jpg'
  if (location.protocol === 'file:') {
    a.target = '_blank'
    toast('Abra a arte e use Salvar imagem.')
  }
  document.body.append(a)
  a.click()
  a.remove()
}
function choose() {
  reset('select')
  ui.innerHTML =
    '<section class="center"><div class="micro">Seleção de personagem</div><h2>Escolha seu dev</h2><div class="cards"></div><p class="lost"></p><div class="row" id="startRow"></div></section>'
  heroes.slice(0, 3).forEach((h, i) => {
    let r = save.runs[i],
      b = button(
        '<div class="face"></div><div class="info"><strong>' +
          h.name.toUpperCase() +
          '</strong><small>' +
          h.title +
          '</small><div class="bar">' +
          h.stat +
          '<i style="--n:100%"></i> Força<i style="--n:' +
          [40, 60, 80][i] +
          '%"></i></div><div class="data">' +
          h.kind +
          '</div></div>' +
          (r.done || r.started
            ? '<span class="badge">' + (r.done ? '★ Lendário' : 'Fase ' + (r.level + 1)) + '</span>'
            : ''),
        () => select(i),
        'hero',
      )
    b.style.cssText = '--p:' + h.color + ';--pos:' + h.pos
    $('.cards').append(b)
    buttons.push(b)
  })
  select(hero)
}
function select(i) {
  hero = i
  focus = i
  document.body.style.setProperty('--p', H().color)
  buttons.forEach((b, j) => {
    b.classList.toggle('on', j === i)
    b.setAttribute('aria-pressed', j === i)
  })
  $('.lost').innerHTML = '<b>Títulos confiscados</b> • ' + H().lost
  let r = run(),
    el = $('#startRow')
  el.replaceChildren(
    button('Voltar', home, 'soft'),
    button(
      r.started ? 'Continuar • ' + H().name : 'Jogar com ' + H().name,
      () => startRun(false),
      'btn primary',
    ),
  )
  if (r.started)
    el.append(
      button(
        'Reiniciar',
        () =>
          modal(
            '<h3>Recomeçar a campanha?</h3><p>Você mantém os wallpapers e as receitas.</p>',
            button('Recomeçar', () => startRun(true)),
            button('Cancelar', closePop, 'soft'),
          ),
        'soft',
      ),
    )
}
const art = (id) => (typeof id === 'string' ? 'arcade/art/' + id + '.webp' : 'assets/set' + id + '.webp')
function scenes(lines, done) {
  let i = 0
  function show() {
    if (i >= lines.length) {
      done()
      return
    }
    reset('story')
    let [id, tag, title, body] = lines[i++]
    ui.innerHTML =
      '<section class="scene ' +
      (typeof id === 'string' ? 'trans' : '') +
      '" style="background-image:url(' +
      art(id) +
      ')"><article class="panel"><div class="micro">' +
      tag +
      '</div><h3>' +
      title +
      '</h3><p>' +
      body +
      '</p></article></section>'
    goNext = show
    row(
      $('.panel'),
      button('Pular cena', done, 'soft'),
      button(i === lines.length ? 'Continuar' : 'Próximo', show, 'btn primary'),
    )
    speak(title + '. ' + body)
  }
  show()
}
function startRun(again) {
  let r = run()
  if (again) Object.assign(r, fresh(), { done: r.done })
  r.started = true
  phase = r.level
  persist()
  brief()
}
const route = () => routes[hero],
  fightIndex = () => phase - route().length,
  current = () => route()[phase] || fights[fightIndex()]
function brief() {
  const [name, img, title, body, hint] = current()
  const scene = [
    img,
    fightIndex() >= 0
      ? 'O ÚLTIMO DEPLOY • ' + (fightIndex() + 1) + '/4'
      : H().name + ' • ' + (phase + 1) + '/' + route().length,
    title,
    body,
  ]
  scenes(fightIndex() === 0 ? [...reunite, scene] : [scene], () => {
    reset('brief')
    ui.innerHTML =
      '<section class="scene" style="background-image:url(' +
      art(img) +
      ')"><article class="panel brief">' +
      missionStrip() +
      '<h3>' +
      name +
      '</h3><p>' +
      hint +
      '</p></article></section>'
    goNext = begin
    row($('.panel'), button('Escolher dev', choose, 'soft'), button('Começar', begin, 'btn primary'))
  })
}
function win() {
  if (mode !== 'play') return
  fx(480, 0.3, 1500)
  let r = run()
  r.section = 0
  r.losses = 0
  r.assist = false
  if (++phase < route().length + fights.length) {
    r.level = phase
    persist()
    brief()
    return
  }
  r.done = true
  r.started = false
  r.level = 0
  persist()
  const h = H()
  scenes(
    [
      [
        'trio',
        'ATAQUE SUPREMO • ' + h.power,
        'Contra a produtividade e a favor da vagabundagem',
        'Cauã faz chover tokens. Daniel decreta “É proibido trabalhar”. Henrique recompila o espaço-tempo.\nwhile (amizade) { produtividade = 0; felicidade = Infinity; ferias += 90; break; }',
      ],
      [
        7,
        '00H00 • SÃO PAULO',
        'Feliz 2027!',
        'Os deuses caíram. Os três ganharam noventa dias de folga. Por quê? Porque sim.',
      ],
      [h.id, 'FINAL DE ' + h.name, h.final, h.end],
    ],
    () => {
      let finish = () => {
        home()
        prize(hero)
      }
      if (allWon() && !save.secret) {
        scenes(secret, () => {
          save.secret = true
          persist()
          home()
          prize(3)
        })
      } else finish()
    },
  )
}
function lose(reason) {
  if (mode !== 'play') return
  mode = 'lost'
  paused = true
  fx(220, 0.5, 42)
  run().losses++
  persist()
  release()
  modal(
    '<div class="micro">Checkpoint • ' + current()[0] + '</div><h3>Deu ruim!</h3><p>' + reason + '</p>',
    button('Tentar de novo', begin, 'btn primary'),
    button('Escolher dev', choose, 'soft'),
  )
  if (run().losses >= 3 && !run().assist)
    pop.prepend(
      button('Ativar ajuda e tentar', () => {
        run().assist = true
        persist()
        begin()
      }),
    )
}
function pauseGame() {
  if (!game || mode !== 'play' || pop.open) return
  if (game.free) {
    home()
    return
  }
  paused = true
  release()
  modal(
    '<h3>Pausa</h3><p>' + (game.objective || current()[4]) + '</p>',
    button('Voltar ao jogo', closePop, 'btn primary'),
    button(run().section ? 'Reiniciar trecho' : 'Reiniciar fase', begin),
    button('Escolher dev', choose),
    button('Menu inicial', home, 'soft'),
  )
}

const held = new Set(),
  tap = new Set(),
  codes = {
    ArrowLeft: 'l',
    ArrowRight: 'r',
    ArrowUp: 'u',
    ArrowDown: 'd',
    KeyW: 'u',
    KeyS: 'd',
    KeyA: 'l',
    KeyD: 'r',
    Space: 'a',
    KeyJ: 'a',
    KeyK: 'b',
    KeyE: 'b',
    KeyQ: 'c',
    KeyL: 'c',
    ShiftLeft: 'x',
    Digit0: 'a',
    Digit1: 'b',
    KeyX: 'x',
  }
const stick = { x: 0, y: 0, id: null }
const down = (k) => held.has(k),
  pressed = (k) => tap.has(k),
  dx = () => stick.x || +down('r') - down('l'),
  dy = () => stick.y || +down('d') - down('u')
function centerStick() {
  stick.id = null
  stick.x = stick.y = 0
  let knob = pad.querySelector('.knob')
  if (knob) knob.style.transform = ''
}
function joystick(vertical) {
  const base = document.createElement('div')
  base.className = 'stick' + (vertical ? '' : ' horizontal')
  base.setAttribute('role', 'group')
  base.ariaLabel = 'Joystick virtual'
  base.innerHTML = '<span class="knob"></span>'
  const knob = base.firstChild
  function move(event) {
    if (stick.id !== event.pointerId) return
    const box = base.getBoundingClientRect(),
      radius = box.width * 0.315
    const x = (event.clientX - box.left - box.width / 2) / radius,
      y = vertical ? (event.clientY - box.top - box.height / 2) / radius : 0
    const d = Math.hypot(x, y),
      m = Math.max(1, d)
    knob.style.transform = 'translate(' + (x / m) * radius + 'px,' + (y / m) * radius + 'px)'
    const mag = d < 0.16 ? 0 : Math.min(1, (d - 0.16) / 0.56),
      scale = mag / (d || 1)
    stick.x = Math.abs(x) < d * 0.25 ? 0 : x * scale
    stick.y = Math.abs(y) < d * 0.25 ? 0 : y * scale
  }
  base.onpointerdown = (e) => {
    if (stick.id !== null) return
    e.preventDefault()
    stick.id = e.pointerId
    base.setPointerCapture(e.pointerId)
    move(e)
  }
  base.onpointermove = move
  base.onlostpointercapture =
    base.onpointercancel =
    base.onpointerup =
      (e) => {
        if (e.pointerId === stick.id) centerStick()
      }
  base.oncontextmenu = (e) => e.preventDefault()
  return base
}
function release() {
  centerStick()
  held.clear()
  tap.clear()
  document.querySelectorAll('.pressed').forEach((e) => e.classList.remove('pressed'))
}
function press(k) {
  if (!k) return
  if (!held.has(k)) tap.add(k)
  held.add(k)
  pad.querySelector('[data-key=' + k + ']')?.classList.add('pressed')
}
function unpress(k) {
  if (!k) return
  held.delete(k)
  pad.querySelector('[data-key=' + k + ']')?.classList.remove('pressed')
}
function controls(list) {
  centerStick()
  pad.replaceChildren()
  if (list.some((a) => a[0] === 'l')) pad.append(joystick(list.some((a) => a[0] === 'u')))
  for (let [k, label, key] of list) {
    let b = document.createElement('button')
    b.dataset.key = k
    b.className = 'control ' + (k === 'a' ? 'primary' : label ? 'action' : 'direction')
    b.ariaLabel = label || { l: 'Esquerda', r: 'Direita', u: 'Cima', d: 'Baixo' }[k]
    b.innerHTML =
      (key ? '<i>' + key + '</i>' : '') + (label || icon('dir', { l: 180, r: 0, u: -90, d: 90 }[k]))
    b.onpointerdown = (e) => {
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      press(k)
    }
    b.onlostpointercapture = b.onpointerup = b.onpointercancel = () => unpress(k)
    b.oncontextmenu = (e) => e.preventDefault()
    pad.append(b)
  }
}
const lr = [['l'], ['r']],
  arrows = [['l'], ['u'], ['d'], ['r']]
addEventListener('keydown', (e) => {
  if (pop.open) return
  if (e.key === 'Escape') {
    e.preventDefault()
    if (mode === 'play') pauseGame()
    else if (mode !== 'home') home()
    return
  }
  if (mode === 'play') {
    if (game?.shortcut?.(e)) {
      e.preventDefault()
      return
    }
    if (e.target.closest('.choices button,#pad .btn') && e.key === 'Enter') return
    const k = mapKey(e.code)
    if (k) {
      e.preventDefault()
      if (!e.repeat) press(k)
    }
    return
  }
  if (e.repeat) return
  if (['home', 'select'].includes(mode) && e.key.startsWith('Arrow')) {
    e.preventDefault()
    focus = (focus + (['ArrowUp', 'ArrowLeft'].includes(e.key) ? 2 : 1)) % 3
    buttons[focus].focus()
    if (mode === 'select') select(focus)
    fx()
    return
  }
  if ((e.key === 'Enter' || e.code === 'Space') && !e.target.closest('a, .tools button')) {
    e.preventDefault()
    soundStart()
    if (goNext) goNext()
    else if (mode === 'select' && (!e.target.closest('button') || e.target.closest('.hero')))
      startRun(false)
    else if (e.target.closest('button')) e.target.click()
    else buttons[focus]?.click()
  }
})
function mapKey(code) {
  return game?.keys?.[code] || codes[code]
}
addEventListener('keyup', (e) => unpress(mapKey(e.code)))
addEventListener('blur', () => {
  release()
  if (mode === 'play') pauseGame()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    music.pause()
    speak()
    if (mode === 'play') pauseGame()
  } else if (!save.mute && music.currentTime) music.play().catch(() => {})
})
let hp,
  elapsed,
  immune,
  last = 0,
  assist = false,
  acc = 0
function hit(reason) {
  if (immune > 0 || mode !== 'play') return
  immune = assist ? 2.7 : 1.55
  fx(155, 0.22, 46)
  if (--hp <= 0) lose(reason)
  else toast(reason, 1200)
}
function hud(s) {
  if ($('#hud').dataset.info === s + hp + assist + current()[0]) return
  $('#hud').dataset.info = s + hp + assist + current()[0]
  const el = $('#hud'),
    html = current()[0] + '<b>' + s + '</b><span>' + (assist ? '✦ ' : '') + '♥ ' + hp + '</span>'
  if (el.innerHTML !== html) el.innerHTML = html
}
function begin() {
  reset('play')
  assist = run().assist
  hp = assist ? 10 : 5
  elapsed = immune = acc = 0
  last = performance.now()
  field.width = 800
  field.height = 450
  ctx.imageSmoothingEnabled = false
  $('#tip').textContent = current()[4].split(' No PC,')[0]
  hud('Preparar…')
  game = fightIndex() >= 0 ? battle(fightIndex(), runId) : journeys[hero][phase][1]()
}
function frame(now) {
  requestAnimationFrame(frame)
  let dt = Math.min(0.09, Math.max(0, (now - last) / 1000))
  last = now
  if (game && !paused && mode === 'play') {
    acc += dt
    const g = game
    while (acc >= 1 / 60 && game === g && !paused) {
      acc -= 1 / 60
      elapsed += 1 / 60
      immune = Math.max(0, immune - 1 / 60)
      g.step?.(1 / 60)
      tap.clear()
    }
    if (g === game) g.draw?.()
  }
}
function sparks() {
  let c = $('#sparks'),
    g = c.getContext('2d'),
    parts = Array.from({ length: 68 }, () => [
      Math.random(),
      Math.random(),
      Math.random() * 3 + 1,
      Math.random() * 7,
    ])
  function tick() {
    if (mode !== 'home') return
    if (c.width !== innerWidth || c.height !== innerHeight) {
      c.width = innerWidth
      c.height = innerHeight
    }
    g.clearRect(0, 0, c.width, c.height)
    for (let p of parts) {
      p[1] = (p[1] + 0.9991) % 1
      g.globalAlpha = 0.55 + 0.45 * Math.sin(performance.now() / 480 + p[3])
      g.fillStyle = ['#ffe58f', '#ff77d1', '#9ffbff'][Math.floor(p[3]) % 3]
      g.fillRect(p[0] * c.width, p[1] * c.height, p[2], p[2])
    }
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(tick, 65)
}
home()
sparks()
requestAnimationFrame(frame)

// Desktop uses a read-only key legend. Touch devices keep simultaneous pointer controls.
function keyboardLegend() {
  const hints = []
  if (pad.querySelector('[data-key=l]'))
    hints.push([pad.querySelector('[data-key=u]') ? 'WASD / setas' : 'A D / ← →', 'Mover'])
  for (const b of pad.querySelectorAll('button:not(.direction)')) {
    const label = b.ariaLabel || b.textContent
    const key = b.dataset.hot || b.querySelector('i')?.textContent
    if (key) hints.push([key === 'Esp' ? 'Espaço' : key, label])
  }
  if (custom.querySelector('.choices') && !pad.children.length)
    hints.push(['1 – ' + custom.querySelectorAll('.choices button').length, 'Selecionar'])
  hints.push(['Esc', game?.free ? 'Sair' : 'Pausar'])
  $('#bindings').replaceChildren(
    ...hints.map(([key, label]) => {
      const entry = document.createElement('span'),
        bold = document.createElement('b')
      bold.textContent = key
      entry.append(bold, ' ' + label)
      return entry
    }),
  )
}
const legendWatcher = new MutationObserver(keyboardLegend)
legendWatcher.observe(pad, { childList: true })
legendWatcher.observe(custom, { childList: true })
