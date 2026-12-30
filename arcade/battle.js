'use strict'
let threeReady
function loadThree() {
  if (window.THREE) return Promise.resolve()
  if (!threeReady)
    threeReady = new Promise((resolve, reject) => {
      let s = document.createElement('script')
      s.src = 'assets/three.js'
      s.onload = resolve
      s.onerror = () => {
        threeReady = null
        reject()
      }
      document.head.append(s)
    })
  return threeReady
}
function battle(round, id) {
  let party = round === 0 ? [2, 1] : [hero, ...[0, 1, 2].filter((i) => i !== hero)],
    lead = party[0],
    actors = heroes
      .slice(0, 3)
      .map((_, i) => ({ x: (i - 1) * 3, z: 7 + i * 0.8, punch: 0, roll: 0, cast: 0, walk: 0, clock: 0 }))
  let gods = ['Documentácio', 'Clean Códex', 'Seniorius', 'Produtivus', 'Produtivus'],
    god = [0, 2, 3, 4][round],
    team = [
      [1, 2],
      [1, 0, 2],
      [1, 0, 2],
      [1, 0, 2],
    ][round],
    names = ['Regras', 'Dilúvio', 'Descompilar']
  let hpMax = [95, 95, 205, 260, 310][god],
    life = hpMax * (round === 2 ? 0.99 : 1),
    combo = 0,
    special = 0,
    cd = 0,
    dodge = 0,
    turn = 0,
    wind = 4,
    damage = 0,
    clock = 0,
    charge = 0,
    finish = false,
    shock = 0,
    flare = 0,
    view,
    ready = false,
    split = false
  const state = () => ({
    actors,
    lead,
    god,
    life,
    hpMax,
    combo,
    team,
    wind,
    clock,
    damage,
    shock,
    charge,
    finish,
    flare,
    turn,
    party,
    round,
  })
  const back = bg(9, 0.52)
  function makePad() {
    controls([
      ...arrows,
      ['a', finish ? 'Segurar' : 'Ataque', 'J'],
      ['b', 'Poder', 'K'],
      ['c', 'Trocar', 'Q'],
      ['x', 'Esquiva', 'X'],
    ])
  }
  makePad()
  hud('Abrindo a arena…')
  custom.innerHTML = '<div class="micro">Carregando São Paulo…</div>'
  loadThree()
    .then(() => {
      if (id !== runId) return
      view = arena3D(state)
      field.hidden = true
    })
    .catch(() => {
      if (id === runId) {
        field.hidden = false
        toast('Sem WebGL • arena em modo 2D')
      }
    })
    .finally(() => {
      if (id === runId) {
        custom.innerHTML =
          '<div class="bossUI"><div id="godName"></div><div class="health"><div></div></div><div id="order"></div></div><div id="callout"></div>'
        custom.classList.add('battle')
        ready = true
      }
    })
  function nextHit() {
    if (dodge > 0.49 || immune > 0) {
      toast('Esquiva perfeita!', 700)
      return
    }
    const p = actors[lead],
      r = Math.hypot(p.x, p.z)
    if (r < (god === 0 ? 4.7 : god === 1 ? 5.4 : god === 2 ? 6.2 : 7.5))
      hit(
        [
          '8.000 páginas de documentação!',
          'Uma responsabilidade por golpe!',
          'Experiência insuficiente!',
          'Reunião às 18h.',
          'Só mais uma task!',
        ][god],
      )
  }
  function strike(n) {
    if (combo === team.length && !finish) {
      life = Math.max(0, life - n)
      damage = 0.14
      fx(110, 0.12, 45)
    }
  }
  function finishFight() {
    if (round === 0 && god === 0) {
      god = 1
      life = hpMax = 95
      combo = 0
      wind = 4
      turn++
      split = false
      toast('Clean Códex assumiu as correntes.')
      return
    }
    if (round !== 3) return win()
    if (!finish) {
      finish = true
      lead = hero
      makePad()
      fx(360, 0.5, 910)
      toast('É PROIBIDO TRABALHAR!', 1500)
    }
  }
  return {
    step(dt) {
      if (!ready) return
      clock += dt
      special -= dt
      cd -= dt
      dodge -= dt
      damage -= dt
      shock -= dt
      flare -= dt
      if (finish) {
        charge = clamp(charge + (down('a') ? dt / 3 : -dt * 0.14), 0, 1)
        if (charge === 1) {
          fx(190, 0.8, 1700)
          win()
          return
        }
      } else {
        if (pressed('c')) {
          lead = party[(party.indexOf(lead) + 1) % party.length]
          fx(450, 0.08)
          cd = 0
        }
        let p = actors[lead],
          len = Math.hypot(p.x, p.z) || 1
        if (pressed('x') && dodge <= 0) {
          dodge = 1.23
          p.roll = 0.64
          fx(200, 0.15, 65)
        }
        let u = dx(),
          v = dy(),
          norm = Math.hypot(u, v) || 1,
          step = (p.roll > 0 ? 8.4 : 4.65) * dt
        if (p.roll > 0 && !u && !v) u = 1
        const aimX = p.x / len,
          aimZ = p.z / len
        p.x += ((aimZ * u + aimX * v) * step) / norm
        p.z += ((aimZ * v - aimX * u) * step) / norm
        let d = Math.hypot(p.x, p.z) || 1,
          rad = clamp(d, 2.5, 10.8)
        p.x *= rad / d
        p.z *= rad / d
        p.walk = u || v ? clock * 11 : 0
        if (pressed('b') && special <= 0) {
          if (team[combo] !== undefined && team[combo] !== lead)
            toast('Troque para ' + heroes[team[combo]].name + ' e use Poder.', 1450)
          else {
            special = combo < team.length ? 0.8 : 5
            p.cast = 0.85
            flare = 0.65
            fx(275 + lead * 130, 0.33, 1090)
            if (lead === 1) hp = Math.min(assist ? 10 : 5, hp + 1)
            if (lead === 0) wind = Math.max(wind, 3.4)
            if (combo < team.length) {
              combo++
              toast(['Spam de regras!', 'Chuva de tokens!', 'Realidade descompilada!'][lead], 900)
            } else strike([14, 10, 23][lead])
          }
        }
        if ((down('a') || pressed('a')) && cd <= 0 && p.roll <= 0) {
          cd = [0.23, 0.42, 0.59][lead]
          p.punch = 0.28
          if (rad < (lead === 1 ? 6.6 : 4.65)) strike([3.3, 5, 9.5][lead])
          else toast('Aproxime-se com ↑', 500)
        }
        for (let k of party) {
          let o = actors[k]
          o.punch = Math.max(0, o.punch - dt)
          o.roll = Math.max(0, o.roll - dt)
          o.cast = Math.max(0, o.cast - dt)
          if (k !== lead) {
            let angle = Math.atan2(p.x, p.z) + ((k - lead + 3) % 3 === 1 ? 1.45 : -1.45),
              tx = Math.sin(angle) * 3.45,
              tz = Math.cos(angle) * 3.45,
              dist = Math.hypot(tx - o.x, tz - o.z)
            o.x += (tx - o.x) * dt * 1.8
            o.z += (tz - o.z) * dt * 1.8
            o.walk = dist > 0.6 ? clock * 9 : 0
            if ((o.clock -= dt) < 0 && dist < 1.3) {
              o.punch = 0.28
              o.clock = 1.27 + k * 0.3
              if (life > 5) strike(1.35)
            }
          }
        }
        wind -= dt
        if (wind <= 0) {
          shock = 0.62
          nextHit()
          wind = (assist ? 5.2 : 3.65) - god * 0.15
          turn++
          fx(95, 0.28, 38)
        }
        if (round === 0 && Math.floor(clock * 2) % 4 === 0 && life > 4 && combo === team.length)
          life -= dt * 1.8
        if (life <= 0 && !paused) {
          finishFight()
          if (mode !== 'play') return
        }
        if (life < hpMax * 0.47 && !split && god >= 2 && !finish) {
          split = true
          combo = 0
          special = 0
          toast('O escudo voltou! Refaça o combo.')
        }
      }
      hud(
        heroes[lead].name +
          ' • ' +
          names[lead] +
          (special > 0 ? ' ' + Math.ceil(special) + 's' : '') +
          ' ' +
          (dodge > 0 ? '' : '✦'),
      )
      $('#godName').textContent = gods[god] + ' • ' + Math.ceil((life / hpMax) * 100) + '%'
      $('.health div').style.width = (finish ? charge : life / hpMax) * 100 + '%'
      $('#order').textContent = finish
        ? 'Segure Ataque • ' + Math.floor(charge * 100) + '%'
        : combo < team.length
          ? 'Selo ' + (combo + 1) + '/' + team.length + ' • ' + heroes[team[combo]].name + ' + Poder'
          : Math.hypot(actors[lead].x, actors[lead].z) > 4.6
            ? 'Avance até o deus'
            : 'Defesa aberta • Ataque!'
      $('#callout').textContent = finish
        ? H().power.toUpperCase()
        : wind < 0.76
          ? 'ESQUIVE!'
          : wind < 1.36
            ? 'PERIGO'
            : ''
    },
    draw() {
      if (!ready) return
      if (view) view.draw()
      else {
        back()
        virus(400, 155, 15, damage > 0 ? white : pink)
        for (let k of party) {
          let o = actors[k]
          dev(400 + o.x * 23, 230 + o.z * 18, k, o.walk, false, k === lead ? 4 : 3)
        }
      }
    },
    dispose() {
      custom.classList.remove('battle')
      view?.dispose()
    },
  }
}

function arena3D(get) {
  const T = THREE,
    stage = $('#stage'),
    renderer = new T.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' })
  let scale = Math.min(devicePixelRatio, 1.45),
    sampleStart = 0,
    frames = 0
  const gl = renderer.getContext(),
    debug = gl.getExtension('WEBGL_debug_renderer_info')
  if (debug && /swiftshader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)))
    scale = 0.72
  renderer.setPixelRatio(scale)
  stage.prepend(renderer.domElement)
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(51, 1, 0.1, 180)
  scene.background = new T.Color(0x161039)
  scene.fog = new T.FogExp2(0x37215b, 0.016)
  const matCache = new Map(),
    geos = new Map()
  function geo(type) {
    if (!geos.has(type))
      geos.set(
        type,
        {
          box: () => new T.BoxGeometry(),
          ball: () => new T.SphereGeometry(0.5, 12, 9),
          cone: () => new T.ConeGeometry(0.5, 1, 6),
          gem: () => new T.OctahedronGeometry(0.6),
          tube: () => new T.CylinderGeometry(0.5, 0.5, 1, 12),
          ring: () => new T.TorusGeometry(1, 0.019, 6, 64),
          slab: () => new T.CylinderGeometry(0.46, 0.5, 1, 8),
        }[type](),
      )
    return geos.get(type)
  }
  function material(color, lit = true) {
    let key = color + ':' + lit
    if (!matCache.has(key))
      matCache.set(
        key,
        lit ? new T.MeshLambertMaterial({ color, flatShading: true }) : new T.MeshBasicMaterial({ color }),
      )
    return matCache.get(key)
  }
  function group(parent, x = 0, y = 0, z = 0) {
    let g = new T.Group()
    parent.add(g)
    g.position.set(x, y, z)
    return g
  }
  function mesh(p, t, c, x, y, z, w, h, d, lit = true) {
    let m = new T.Mesh(geo(t), material(c, lit))
    p.add(m)
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    return m
  }
  function ring(p, c, y, r) {
    let a = mesh(p, 'ring', c, 0, y, 0, r, r, r, false)
    a.rotation.x = Math.PI / 2
    return a
  }
  const light = new T.DirectionalLight(0xffdbbb, 2.55)
  light.position.set(4, 9, 8)
  scene.add(light, new T.HemisphereLight(0xe8ceff, 0x8761be, 1.75))
  const rim = new T.DirectionalLight(0x60ecff, 3.7)
  rim.position.set(-6, 4, -7)
  scene.add(rim)
  const hot = new T.PointLight(0xff376e, 90, 18)
  hot.position.set(0, 5, -1)
  scene.add(hot)
  const black = 0x100f2a,
    bronze = 0xc78d34,
    steel = 0x373654,
    red = 0xff366c,
    cyan = 0x4eefff
  // One instanced draw call per material for the skyline, server racks and paving.
  let batches = new Map()
  function inst(m, x, y, z, w, h, d, rot = 0) {
    if (!batches.has(m)) batches.set(m, [])
    let a = new T.Object3D()
    a.position.set(x, y, z)
    a.rotation.y = rot
    a.scale.set(w, h, d)
    a.updateMatrix()
    batches.get(m).push(a.matrix)
  }
  for (let i = 0; i < 135; i++) {
    let a = i * 2.4,
      r = rand(27, 75),
      x = r * Math.sin(a),
      z = r * Math.cos(a),
      y = rand(-8, 13)
    inst(material([0x241943, 0x101735, 0x483168][i % 3]), x, y - 16, z, 4, 32, 4, a)
    for (let j = 0; j < 11; j++)
      for (let k = -1; k <= 1; k++)
        if (Math.random() < 0.48)
          inst(
            material([0xffae5c, 0xa980ff, 0x53e9ff][i % 3], false),
            x - 2.03 * Math.sin(a) + k * Math.cos(a),
            y - 1 - j,
            z - 2.03 * Math.cos(a) - k * Math.sin(a),
            0.53,
            0.32,
            0.07,
            a,
          )
  }
  mesh(scene, 'tube', black, 0, -0.56, 0, 28, 1, 28)
  for (let a = -7; a <= 7; a++)
    for (let b = -7; b <= 7; b++)
      if (Math.hypot(a, b) < 7)
        inst(material((a + b) % 2 ? 0x3d375e : 0x343153), a * 1.93, -0.13, b * 1.93, 1.89, 0.26, 1.89)
  for (let i = 0; i < 32; i++) {
    let a = (i * Math.PI) / 16,
      x = 13 * Math.sin(a),
      z = 13 * Math.cos(a),
      h = i % 3 === 0 ? 2.4 : rand(0.5, 1.8)
    inst(material(black), x, h / 2, z, 1, h, 1, a)
    for (let j = 0.25; j < h; j += 0.4)
      inst(
        material(j > 1 ? cyan : red, false),
        x - 0.51 * Math.sin(a),
        j,
        z - 0.51 * Math.cos(a),
        0.72,
        0.06,
        0.04,
        a,
      )
  }
  for (let [m, matrices] of batches) {
    let obj = new T.InstancedMesh(geo('box'), m, matrices.length)
    matrices.forEach((v, i) => obj.setMatrixAt(i, v))
    scene.add(obj)
  }
  ring(scene, cyan, 0.04, 11.6)
  ring(scene, 0xb880ff, 0.04, 12)
  ring(scene, 0xffac48, 0.05, 2.12)
  const warning = ring(scene, red, 0.09, 5),
    impact = ring(scene, 0xffdf67, 0.14, 1)
  const moon = mesh(scene, 'ball', 0xffd599, 12, 19, -54, 9, 9, 9, false)
  const sparks3 = new T.BufferGeometry(),
    coords = new Float32Array(270 * 3),
    colors = new Float32Array(coords.length)
  for (let i = 0; i < 270; i++) {
    let c = new T.Color([0xffbe3f, 0x66edff, 0xff55ab][i % 3])
    colors.set([c.r, c.g, c.b], 3 * i)
  }
  sparks3.setAttribute('position', new T.BufferAttribute(coords, 3))
  sparks3.setAttribute('color', new T.BufferAttribute(colors, 3))
  let starMat = new T.PointsMaterial({ size: 0.22, vertexColors: true, fog: false }),
    stars = new T.Points(sparks3, starMat)
  stars.frustumCulled = false
  scene.add(stars)
  function figure(i) {
    let boss = i === 3,
      root = group(scene),
      body = group(root),
      head = group(body, 0, 1.83, 0),
      limbs = [],
      suit = [0x7433ae, 0xec8c21, 0x135cb2, 0x40234b][i],
      glow = [0xf078ff, 0xffd02b, cyan, red][i],
      skin = [0xf1ab78, 0xbd734b, 0x784130, 0x211534][i]
    let armor = boss ? bronze : suit
    mesh(body, 'slab', suit, 0, 1.18, 0, 0.89, 0.86, 0.55).rotation.z = Math.PI
    mesh(body, 'tube', black, 0, 0.87, 0, 0.68, 0.18, 0.52)
    mesh(body, 'gem', glow, 0, 1.31, 0.29, 0.25, 0.32, 0.15, false)
    mesh(body, 'box', glow, 0, 1.24, -0.29, 0.09, 0.58, 0.055, false)
    let cape = mesh(body, 'slab', boss ? 0x711438 : suit, 0, 0.98, -0.37, 0.89, 1.15, 0.17)
    cape.rotation.x = 0.2
    mesh(body, 'gem', glow, 0, 1.21, -0.512, 0.36, 0.47, 0.07, false)
    mesh(head, 'ball', skin, 0, 0, 0, 0.58, 0.64, 0.56)
    mesh(head, 'slab', skin, 0, -0.08, 0.04, 0.46, 0.39, 0.46)
    if (i !== 1) {
      mesh(head, 'ball', black, 0, 0.16, -0.045, 0.64, 0.46, 0.62)
      for (let n = -2; n <= 2; n++)
        mesh(head, 'gem', black, n * 0.105, 0.29 - Math.abs(n) * 0.034, 0.04, 0.26, 0.28, 0.29).rotation.z =
          -0.4
    }
    for (let s of [-1, 1]) {
      mesh(
        head,
        'box',
        i === 1 ? black : glow,
        0.12 * s,
        0.025,
        0.275,
        0.174,
        0.059,
        0.032,
        false,
      ).rotation.z = 0.16 * s
      if (i === 0 || boss) {
        let horn = mesh(head, 'cone', armor, s * 0.26, 0.34, 0, 0.21, boss ? 0.65 : 0.32, 0.21)
        horn.rotation.z = -s * 0.42
      }
      let arm = group(body, 0.49 * s, 1.42, 0),
        leg = group(root, 0.21 * s, 0.77, 0)
      mesh(arm, 'ball', armor, 0, 0, 0, 0.43, 0.39, 0.46)
      mesh(arm, 'tube', boss ? black : skin, 0, -0.245, 0, 0.237, 0.42, 0.27)
      mesh(arm, 'slab', armor, 0, -0.48, 0.065, 0.34, 0.34, 0.34).rotation.x = -0.38
      mesh(arm, 'tube', glow, 0, -0.51, 0.088, 0.352, 0.067, 0.36, false)
      mesh(arm, 'ball', black, 0, -0.68, 0.15, 0.32, 0.35, 0.34)
      mesh(leg, 'slab', black, 0, -0.24, 0, 0.33, 0.52, 0.36)
      mesh(leg, 'slab', steel, 0, -0.56, 0.01, 0.31, 0.4, 0.34)
      mesh(leg, 'box', armor, 0, -0.7, 0.063, 0.345, 0.2, 0.47)
      limbs.push({ s, arm, leg })
    }
    if (boss) {
      mesh(head, 'tube', bronze, 0, 0.22, 0, 0.73, 0.16, 0.74)
      for (let n = -2; n <= 2; n++)
        mesh(head, 'cone', bronze, n * 0.145, 0.41, 0.16, 0.15, 0.34 - Math.abs(n) * 0.05, 0.2)
      mesh(head, 'gem', red, 0, 0.27, 0.37, 0.13, 0.17, 0.12, false)
      for (let n = 0; n < 10; n++) {
        let a = n * 0.628
        let tile = mesh(
          body,
          'box',
          n % 2 ? 0xffe9aa : 0xc499ff,
          Math.sin(a) * 0.97,
          1.62 + 0.89 * Math.cos(a),
          -0.42,
          0.32,
          0.41,
          0.08,
        )
        tile.rotation.z = -a
        mesh(tile, 'box', 0xb7274b, 0, 0.35, 0.51, 1, 0.22, 0.04)
      }
      root.scale.setScalar(3.18)
    } else if (i === 0) {
      for (let s of [-1, 1])
        for (let n = 0; n < 3; n++)
          mesh(
            body,
            'gem',
            n % 2 ? suit : glow,
            s * (0.72 + n * 0.12),
            1.38 + n * 0.15,
            -0.48,
            0.27,
            0.82,
            0.16,
            n === 1,
          ).rotation.z = -s * 0.87
    } else if (i === 1) {
      mesh(body, 'tube', bronze, -0.66, 1.21, -0.2, 0.061, 2.46, 0.061).rotation.z = 0.28
      mesh(body, 'box', cyan, -0.985, 2.38, -0.2, 0.84, 0.13, 0.15, false).rotation.z = 0.28
    } else {
      for (let s of [-1, 1])
        for (let j = 0; j < 3; j++)
          mesh(body, 'box', cyan, s * 0.51, 1.21 - j * 0.11, -0.153, 0.24, 0.032, 0.15, false)
    }
    let aura = ring(root, glow, 0.065, 0.82)
    return { root, limbs, body, cape, aura, head }
  }
  let models = [0, 1, 2, 3].map(figure),
    big = models[3],
    spell = ring(scene, cyan, 0.25, 1)
  let jail = group(scene, 0, 0, -6)
  for (let i = -3; i <= 3; i++) mesh(jail, 'tube', red, i * 0.48, 1.65, 0, 0.08, 3.3, 0.08, false)
  mesh(jail, 'tube', steel, 0, 3.3, 0, 3.7, 0.18, 3.7)
  let skin = -1
  const palette = [0x8c65ef, 0x17bbc8, 0xdd3d73, 0x8b245d, 0x981a2d]
  const emblems = group(big.body, 0, 1.36, 0.32)
  for (let n = 0; n < 5; n++) {
    const sign = group(emblems)
    if (n === 0) {
      for (let s of [-1, 1])
        mesh(sign, 'box', 0xffdeb5, 0.14 * s, 0, 0.025, 0.25, 0.32, 0.04, false).rotation.y = 0.45 * s
    } else if (n === 1) {
      for (let s of [-1, 1])
        mesh(sign, 'box', cyan, 0.1 * s, 0.015, 0.025, 0.07, 0.42, 0.04, false).rotation.z = 0.62 * s
    } else if (n === 2) {
      let dial = mesh(sign, 'ring', 0xffbd23, 0, 0, 0.04, 0.19, 0.19, 0.19, false)
      mesh(sign, 'box', 0xffbd23, 0.03, 0.04, 0.04, 0.038, 0.2, 0.02, false).rotation.z = -0.58
    } else {
      mesh(sign, 'box', 0xff4a72, 0, 0, 0.04, 0.28, 0.42, 0.02, false)
      mesh(sign, 'box', 0xffffff, 0, 0.04, 0.06, 0.06, 0.19, 0.03, false)
      mesh(sign, 'box', 0xffffff, 0, -0.12, 0.06, 0.06, 0.06, 0.03, false)
    }
  }
  let w = 0,
    h = 0,
    look = new T.Vector3(),
    goal = new T.Vector3(),
    prev = -1
  return {
    draw() {
      let s = get(),
        p = s.actors[s.lead],
        t = s.clock,
        aspect = stage.clientWidth / stage.clientHeight
      const now = performance.now()
      if (!sampleStart) sampleStart = now
      frames++
      if (now - sampleStart > 1550) {
        const fps = (frames * 1000) / (now - sampleStart),
          next = clamp(
            scale * (fps < 25 ? 0.78 : fps > 53 ? 1.08 : 1),
            0.55,
            Math.min(devicePixelRatio, 1.45),
          )
        if (Math.abs(next - scale) > 0.04) {
          scale = next
          renderer.setPixelRatio(scale)
        }
        sampleStart = now
        frames = 0
      }
      if (skin !== s.god) {
        skin = s.god
        big.root.scale.setScalar([2.54, 2.84, 3, 3.18, 3.38][skin])
        big.body.children[0].material = material(palette[skin])
        big.cape.material = material(palette[skin])
        emblems.children.forEach((e, i) => (e.visible = i === skin))
        for (const l of big.limbs)
          l.arm.children[0].material = material([0xc28fff, cyan, bronze, 0xe08540, 0xe5455e][skin])
      }
      if (w !== stage.clientWidth || h !== stage.clientHeight) {
        w = stage.clientWidth
        h = stage.clientHeight
        renderer.setSize(w, h, false)
        cam.aspect = aspect
        cam.fov = aspect < 1 ? 68 : 61
        cam.updateProjectionMatrix()
      }
      let a = Math.atan2(p.x, p.z),
        distance = aspect < 1 ? 6.8 : 6.9
      goal.set(
        p.x + Math.sin(a) * distance + Math.cos(a) * 0.77,
        3.7 + Math.min(1.4, Math.hypot(p.x, p.z) * 0.12),
        p.z + Math.cos(a) * distance - Math.sin(a) * 0.77,
      )
      if (prev === -1) cam.position.copy(goal)
      prev = s.lead
      cam.position.lerp(goal, 0.16)
      if (s.shock > 0.35 || s.damage > 0.07) cam.position.y += rand(-0.095, 0.095)
      look.set(p.x * 0.21, 2.52, p.z * 0.21)
      cam.lookAt(look)
      for (let i = 0; i < 3; i++) {
        let m = models[i],
          o = s.actors[i],
          prison = s.round === 0 && i === 0
        m.root.position.set(
          prison ? 0 : o.x,
          prison ? 0.24 * Math.abs(Math.sin(t * 7)) : o.roll > 0 ? 0.46 * Math.sin(o.roll * 4.9) : 0,
          prison ? -6 : o.z,
        )
        m.root.rotation.y = prison ? 0 : Math.atan2(-o.x, -o.z)
        m.aura.visible = s.lead === i
        m.body.rotation.z = o.roll > 0 ? Math.sin(o.roll * 4.91) * 1.35 : 0
        m.body.rotation.x = o.punch > 0 ? 0.18 : 0
        m.body.position.y = 0.035 * Math.sin(t * 4)
        m.cape.rotation.x = 0.24 + 0.08 * Math.sin(t * 7)
        for (let l of m.limbs) {
          l.leg.rotation.x = l.s * Math.sin(o.walk) * 0.64
          l.arm.rotation.x =
            o.cast > 0 ? -2.5 : o.punch > 0 && l.s > 0 ? -1.8 : -0.37 - l.s * Math.sin(o.walk) * 0.45
          l.arm.rotation.z = l.s * 0.18
        }
      }
      jail.visible = s.round === 0
      big.root.rotation.y = a
      big.root.position.y = Math.sin(t * 2) * 0.08
      big.body.rotation.x = s.damage > 0 ? -0.21 : s.shock > 0.35 ? 0.42 : 0
      big.body.rotation.z = s.finish ? 0.6 * s.charge : 0
      big.aura.visible = s.combo < s.team.length
      big.aura.position.y = 1.24 + Math.sin(t * 4) * 0.32
      for (let l of big.limbs) {
        l.arm.rotation.z = l.s * (0.41 + 0.14 * Math.sin(t))
        l.arm.rotation.x = s.wind < 1.35 ? -2.56 : s.shock > 0.28 ? -1.08 : -0.49
      }
      warning.visible = s.wind < 1.45 && !s.finish
      warning.scale.setScalar([4.7, 5.4, 6.2, 7.5, 7.5][s.god])
      warning.position.y = 0.09 + Math.sin(t * 14) * 0.04
      impact.visible = s.shock > 0
      impact.scale.setScalar((0.7 - s.shock) * 14)
      impact.position.y = 0.23 + s.shock
      spell.visible = s.flare > 0 || s.finish
      spell.scale.setScalar(s.finish ? 1 + s.charge * 7 : 0.5 + (1 - s.flare) * 5)
      spell.position.y = 1 + Math.sin(t * 5)
      hot.color.setHex(s.damage > 0 ? 0xffffff : s.combo === s.team.length ? 0xff2644 : 0x8e32ff)
      hot.intensity = s.finish ? 90 + s.charge * 380 : 70
      for (let i = 0; i < 270; i++) {
        let j = i * 3,
          k = i % 6,
          b = Math.floor(i / 6) * 2.399,
          m = (t * 0.47 + k * 0.17) % 1,
          ang = k * 1.047
        coords[j] = Math.sin(ang) * 36 + Math.cos(b) * m * 7
        coords[j + 1] = 12 + (k % 3) * 3 + Math.sin(b) * m * 7 - m * m * 4
        coords[j + 2] = Math.cos(ang) * 36 + Math.sin(b * 0.3) * m * 3
        if ((s.flare > 0 || s.finish) && i % 2 === 0) {
          coords[j] = Math.sin(i) * 6
          coords[j + 1] = (i * 0.733 + 18 - ((t * 7) % 18)) % 18
          coords[j + 2] = Math.cos(i * 3) * 6
        }
      }
      sparks3.attributes.position.needsUpdate = true
      renderer.render(scene, cam)
    },
    dispose() {
      scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
      })
      for (let g of geos.values()) g.dispose()
      for (let m of matCache.values()) m.dispose()
      sparks3.dispose()
      starMat.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    },
  }
}
