/* Carta de Navidad de la familia Navarro.
   El sobre, el lacre y la mesa son renders; aquí se colocan en una misma escena y se animan. */
(() => {
  const $ = id => document.getElementById(id);
  const escena = $('escena'), raiz = document.documentElement;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Posición de cada pieza dentro del encuadre del render: [x, y, ancho, alto] en %  (sale de 4_empaquetar.py)
  const PIEZAS = /*PIEZAS*/{"base": [12.5, 38.914, 75.493, 49.107], "bolsillo": [12.993, 39.435, 74.013, 47.842], "sello": [39.803, 58.78, 21.793, 19.717], "selloA": [39.967, 58.78, 15.543, 19.345], "selloB": [45.559, 59.747, 16.036, 18.75], "solapa-cerrada": [11.513, 38.318, 78.454, 41.369], "solapa-abierta": [11.349, 7.44, 79.605, 72.247], "cuadros": [5.263, 7.664, 93.503, 90.402], "atlas": [637, 680, 4, 24]}/*FIN*/;
  document.querySelectorAll('[data-pieza]').forEach(e => {
    const [x, y, w, h] = PIEZAS[e.dataset.pieza];
    Object.assign(e.style, { left: x + '%', top: y + '%', width: w + '%', height: h + '%' });
  });

  // ?para=Nombre personaliza el saludo
  const para = (new URLSearchParams(location.search).get('para') || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (para) { $('titulo').textContent = 'Una carta para ' + para; document.title = 'Una carta para ' + para; }

  /* ---------- medidas ---------- */
  let V = {};
  const lejos = document.createElement('div'); lejos.className = 'lejos'; lejos.style.opacity = 0;
  $('atril').before(lejos);
  function medir() {
    const w = escena.clientWidth, h = escena.clientHeight, land = w / h >= .9;
    const fw = land ? 4.3 : 2.12, fh = land ? 2.75 : 4.7;
    const u = Math.max(w / fw, h / fh), cy = h / 2 + u * (land ? .14 : .10);
    const pie = 48, aire = h > 560 ? 12 : 8;
    let lw = Math.min(w * .94, (h - pie - aire) / 1.75, 560), alta = false;
    if (lw < Math.min(w * .84, 300)) { lw = Math.min(w * .84, 430); alta = true; }
    const lh = lw * 1.75, ct = alta ? 14 : Math.max(aire, (h - pie - lh) / 2);
    V = { w, h, u, cy, lw, lh, ct, alta, land };
    for (const [k, v] of Object.entries({ '--u': u + 'px', '--cy': cy + 'px', '--lw': lw + 'px', '--ct': ct + 'px', '--fw': fw, '--fh': fh })) raiz.style.setProperty(k, v);
    $('atril').classList.toggle('alta', alta);
    $('atril').style.perspectiveOrigin = `50% ${ct + lh / 2}px`;
    lejos.style.backgroundImage = `linear-gradient(rgba(16,7,3,.30),rgba(16,7,3,.30)),url(img/fondo-${land ? 'h' : 'v'}-lejos.webp)`;
  }

  /* ---------- solapa: secuencia renderizada ---------- */
  const [CW, CH, COLS, NF] = PIEZAS.atlas, lienzo = $('cuadros'), cx = lienzo.getContext('2d');
  lienzo.width = CW; lienzo.height = CH;
  const atlas = new Image(); atlas.decoding = 'async';
  let listo = false, pintado = -1;
  const cargaAtlas = () => { atlas.src = 'img/cuadros.webp'; return (atlas.decode ? atlas.decode() : new Promise((s, n) => { atlas.onload = s; atlas.onerror = n; })).then(() => { listo = true; }, () => {}); };
  const solapa = { f: 0 };
  function pintarSolapa() {
    let i = Math.round(solapa.f);
    if (!listo && i > 0 && i < NF - 1) i = i < NF / 2 ? 0 : NF - 1;
    if (i === pintado) return; pintado = i;
    $('cerrada').style.visibility = i === 0 ? 'visible' : 'hidden';
    $('abierta').style.visibility = i === NF - 1 ? 'visible' : 'hidden';
    lienzo.style.visibility = i > 0 && i < NF - 1 ? 'visible' : 'hidden';
    if (i > 0 && i < NF - 1) { const k = i - 1; cx.clearRect(0, 0, CW, CH); cx.drawImage(atlas, k % COLS * CW, (k / COLS | 0) * CH, CW, CH, 0, 0, CW, CH); }
  }

  /* ---------- aire: nieve, polvo de oro y migas de lacre ---------- */
  const aire = $('aire'), g = aire.getContext('2d'); let motas = [], chispas = [], esc = 1;
  const punto = (r, a, b, c) => { const k = document.createElement('canvas'); k.width = k.height = 64; const q = k.getContext('2d'), d = q.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, `rgba(${c},${a})`); d.addColorStop(r, `rgba(${c},${b})`); d.addColorStop(1, `rgba(${c},0)`); q.fillStyle = d; q.fillRect(0, 0, 64, 64); return k; };
  const NIEVE = punto(.45, .95, .55, '255,248,236'), ORO = punto(.16, 1, .34, '255,196,104');
  const az = (a, b) => a + Math.random() * (b - a);
  function lienzoAire() {
    esc = Math.min(devicePixelRatio || 1, 1.75); aire.width = V.w * esc; aire.height = V.h * esc;
    const n = Math.round(Math.min(64, 26 + V.w * V.h / 24000));
    motas = Array.from({ length: n }, () => { const z = Math.random(), oro = Math.random() < .38; return { x: az(0, V.w), y: az(0, V.h), z, oro, r: oro ? az(1.6, 3.6) : 1 + z * 2.4, v: 8 + z * 24, f: az(0, 6.3), t: az(.5, 1.6), s: oro ? ORO : NIEVE }; });
  }
  const viento = { luz: 1, soplo: 0 };
  function reventar(x, y, n, tipo) {
    for (let i = 0; i < n; i++) { const a = az(0, 6.283), v = tipo === 'lacre' ? az(40, 230) : az(20, 190); chispas.push({ tipo, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (tipo === 'lacre' ? 30 : 40), r: tipo === 'lacre' ? az(.9, 2.6) : az(1.5, 4.4), g: az(0, 6), t: 0, d: tipo === 'lacre' ? az(.45, .95) : az(1.1, 2.8) }); }
  }
  let antes = 0;
  function tic(t) {
    if (document.hidden) return;
    const dt = Math.min(.05, t - antes); antes = t;
    g.setTransform(esc, 0, 0, esc, 0, 0); g.clearRect(0, 0, V.w, V.h);
    for (const m of motas) {
      m.y += (m.oro ? -m.v * .32 : m.v) * dt; m.x += (Math.sin(t * m.t * .6 + m.f) * 7 + viento.soplo * (20 + m.z * 40)) * dt;
      if (m.y > V.h + 18) m.y = -18; if (m.y < -18) m.y = V.h + 18; if (m.x > V.w + 18) m.x = -18; if (m.x < -18) m.x = V.w + 18;
      g.globalAlpha = Math.min(1, (m.oro ? .28 + .5 * (.5 + .5 * Math.sin(t * m.t * 1.7 + m.f)) : .22 + m.z * .42) * viento.luz);
      const r = m.r * (m.oro ? 2 : 1.35); g.drawImage(m.s, m.x - r, m.y - r, r * 2, r * 2);
    }
    chispas = chispas.filter(p => (p.t += dt) < p.d);
    for (const p of chispas) {
      const k = 1 - p.t / p.d, fr = Math.exp(-dt * (p.tipo === 'lacre' ? 4.5 : 2.1)); p.vx *= fr; p.vy = p.vy * fr + (p.tipo === 'lacre' ? 0 : 10) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.tipo === 'lacre') { g.globalAlpha = Math.min(1, k * 3); g.save(); g.translate(p.x, p.y); g.rotate(p.g + p.t * 5); g.fillStyle = p.g > 3 ? '#8d1620' : '#6a0d16'; g.fillRect(-p.r, -p.r * .7, p.r * 2, p.r * 1.4); g.restore(); }
      else { g.globalAlpha = k * (.65 + .35 * Math.sin(p.g + p.t * 14)); const r = p.r * 2; g.drawImage(ORO, p.x - r, p.y - r, r * 2, r * 2); }
    }
    g.globalAlpha = 1;
  }

  /* ---------- texto: cada palabra se seca como tinta ---------- */
  const palabras = [];
  document.querySelectorAll('#texto p:not(.feliz):not(.firma)').forEach(p => {
    const t = p.textContent.split(' '); p.textContent = '';
    t.forEach((w, i) => { const s = document.createElement('span'); s.textContent = w; p.append(s, i < t.length - 1 ? ' ' : ''); palabras.push(s); });
  });

  /* ---------- coreografía ---------- */
  let tl, tinta, ocio, estado = 'cerrada';        // cerrada | abriendo | abierta | guardando
  const sobres = ['#atras', '#delante', '#lacre'];

  function plegada() {      // dónde está la carta doblada dentro del sobre
    const k = 1.30 * V.u / V.lw, centro = V.ct + V.lh / 2;
    return { k, dentro: V.cy - .07 * V.u - centro, fuera: V.cy - .92 * V.u - centro };
  }

  function construir() {
    const { u } = V, D = plegada();
    if (tl) { tl.progress(0).kill(); }
    pintado = -1; solapa.f = 0; pintarSolapa();
    gsap.set('#carta', { y: D.dentro, scale: D.k, rotation: 0, rotationX: 0 });
    gsap.set('#alto', { z: 5, rotationX: -180 }); gsap.set('#bajo', { z: 1.5, rotationX: 180 });
    gsap.set('#alto .reverso i', { opacity: .07 }); gsap.set('#hoja', { visibility: 'hidden' }); gsap.set('#atril', { visibility: 'visible', zIndex: 'auto' });
    gsap.set(['#selloA', '#selloB'], { x: 0, y: 0, rotation: 0, scale: 1, visibility: 'hidden' }); gsap.set('#sello', { visibility: 'visible', rotation: 0, scale: 1 });

    tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' }, onComplete: leer, onReverseComplete: cerrada });
    // 1. la presión del dedo y el lacre que cede
    tl.to(sobres, { scale: .972, duration: .16, ease: 'power2.out' }, 0)
      .to(['#saludo', '#pista'], { autoAlpha: 0, duration: .5, ease: 'power1.out' }, 0)
      .to('#destello', { autoAlpha: 0, duration: .1 }, 0)
      .to('#sello', { keyframes: { rotation: [0, -2.4, 2.2, -2.8, 1.6, 0], scale: [1, .965, .96, .965, .97, .98] }, duration: .40, ease: 'none' }, .08)
      .set('#sello', { visibility: 'hidden' }, .5).set(['#selloA', '#selloB'], { visibility: 'visible' }, .5)
      .call(() => { if (tl.reversed()) return; reventar(V.w / 2, V.cy + .1 * u, 26, 'lacre'); reventar(V.w / 2, V.cy + .1 * u, 22, 'oro'); navigator.vibrate && navigator.vibrate(18); }, null, .51)
      .to(sobres, { scale: 1, duration: .7, ease: 'elastic.out(1,.55)' }, .5)
      .to('#selloA', { x: -.022 * u, rotation: -5, duration: .16, ease: 'power3.out' }, .5)
      .to('#selloB', { x: .022 * u, rotation: 6, duration: .16, ease: 'power3.out' }, .5);
    // las mitades saltan y caen sobre la mesa
    const salto = (q, x, y, r, t, d) => {
      tl.to(q, { x, rotation: r, duration: d, ease: 'power1.out' }, t)
        .to(q, { y: -.10 * u, scale: 1.34, duration: d * .42, ease: 'power2.out' }, t).to(q, { y, scale: 1, duration: d * .58, ease: 'power2.in' }, t + d * .42)
        .to(q, { scale: 1.05, y: y - .018 * u, duration: .09, ease: 'power1.out' }, t + d).to(q, { scale: 1, y, duration: .10, ease: 'power1.in' }, t + d + .09);
    };
    salto('#selloA', -.47 * u, .66 * u, -64, .68, .78); salto('#selloB', .43 * u, .72 * u, 52, .74, .84);
    // 2. la solapa se levanta; la luz sale con ella
    tl.to(solapa, { f: NF - 1, duration: 1.55, ease: 'sine.inOut', onUpdate: pintarSolapa }, .95)
      .to('#fulgor', { opacity: .85, duration: 1.1, ease: 'sine.in' }, 1.35).to('#fulgor', { opacity: 0, duration: 1.3, ease: 'sine.out' }, 2.7)
      .to('#luces', { opacity: 1, duration: 1.6 }, .9)
      .to(viento, { luz: 1.75, soplo: .5, duration: 1.6 }, .9)
      .call(() => { if (!tl.reversed()) reventar(V.w / 2, V.cy - .25 * u, 46, 'oro'); }, null, 1.95);
    // 3. la carta sale del bolsillo
    const s = 2.35;
    tl.to('#carta', { y: D.fuera, duration: 1.25, ease: 'power2.inOut' }, s)
      .to('#carta', { keyframes: { rotation: [0, -.9, .7, 0] }, duration: 1.25, ease: 'none' }, s)
      .set('#atril', { zIndex: 5 }, s + 1.22).set(lejos, { zIndex: 4 }, s + 1.22);
    // 4. se acerca a quien la lee mientras el sobre se aleja
    const a = s + 1.18;
    tl.to('#carta', { y: 0, scale: 1, duration: 1.35, ease: 'power3.inOut' }, a)
      .to(sobres, { y: .34 * u, scale: .93, duration: 1.5, ease: 'power2.inOut' }, a)
      .to('#mundo', { scale: 1.07, duration: 2.2, ease: 'sine.inOut' }, a)
      .to(lejos, { opacity: .93, duration: 1.3, ease: 'sine.inOut' }, a + .1)
      .to(viento, { luz: 1, soplo: .12, duration: 1.6 }, a + .5);
    // 5. se despliega
    const p = a + .72;
    tl.to('#alto', { rotationX: 0, z: 0, duration: 1.05, ease: 'power2.inOut' }, p)
      .to('#alto .reverso i', { opacity: 0, duration: 1 }, a - .2).fromTo('#alto .reverso i', { opacity: 0 }, { opacity: .5, duration: .5, ease: 'sine.in', immediateRender: false }, p + .12).fromTo('#alto .cara i', { opacity: .55 }, { opacity: 0, duration: .55, ease: 'sine.out' }, p + .5)
      .fromTo('#bajo .reverso i', { opacity: .28 }, { opacity: .1, duration: .5, ease: 'sine.in' }, p + .3)
      .to('#bajo', { rotationX: 0, z: 0, duration: 1.05, ease: 'power2.inOut' }, p + .42).fromTo('#bajo .cara i', { opacity: .4 }, { opacity: 0, duration: .55, ease: 'sine.out' }, p + .92)
      .fromTo('#sombra', { top: '33.8%', bottom: '33.8%' }, { top: '1%', duration: .6, ease: 'sine.out' }, p + .45).to('#sombra', { bottom: '1%', duration: .6, ease: 'sine.out' }, p + .87)
      .set('#hoja', { visibility: 'visible' }, p + 1.5).set('.pliego', { visibility: 'hidden' }, p + 1.52)
      .to({}, { duration: .02 }, p + 1.52);
  }

  function construirTinta() {
    if (tinta) tinta.kill();
    gsap.set('#texto', { opacity: 1 });
    tinta = gsap.timeline({ paused: true })
      .fromTo('#brillo', { xPercent: -60 }, { xPercent: 60, duration: 2.6, ease: 'sine.inOut' }, 0)
      .fromTo(palabras, { opacity: 0, color: '#b9812f' }, { opacity: 1, duration: .7, ease: 'sine.out', stagger: .052 }, .1)
      .to(palabras, { color: '#33241a', duration: 1.1, ease: 'sine.inOut', stagger: .052 }, .45)
      .fromTo('#feliz', { '--m': '0%' }, { '--m': '130%', duration: 1.5, ease: 'sine.inOut' }, 2.35)
      .fromTo('#firma span', { opacity: 0 }, { opacity: 1, duration: .9 }, 3.5).fromTo('#firma strong', { opacity: 0 }, { opacity: 1, duration: .9 }, 3.8)
      .fromTo('#guardar', { autoAlpha: 0 }, { autoAlpha: 1, duration: .8 }, 4.3);
  }

  /* ---------- estados ---------- */
  function abrir() {
    if (estado !== 'cerrada') return;
    estado = 'abriendo'; $('abrir').style.visibility = 'hidden'; inclinar(0, 0, .2); pararOcio(); if (alza) alza.kill();
    if (quieto) { gsap.to(escena, { opacity: 0, duration: .25, onComplete() { tl.progress(1, true); pintarSolapa(); leer(); gsap.to(escena, { opacity: 1, duration: .4 }); } }); return; }
    // si la red va lenta, la solapa espera un instante a sus cuadros
    const va = () => tl.timeScale(1).play(0);
    listo ? va() : Promise.race([carga, new Promise(r => setTimeout(r, 2500))]).then(va);
  }
  function leer() {
    if (estado !== 'abriendo') return;
    estado = 'abierta'; escena.classList.add('leyendo'); $('hoja').focus({ preventScroll: true });
    quieto ? tinta.progress(1) : tinta.play(0);
  }
  function guardar() {
    if (estado !== 'abierta') return;
    estado = 'guardando'; escena.classList.remove('leyendo'); $('atril').scrollTop = 0; tinta.pause();
    if (quieto) { gsap.to(escena, { opacity: 0, duration: .25, onComplete() { tl.progress(0, true); pintarSolapa(); cerrada(); gsap.to(escena, { opacity: 1, duration: .4 }); } }); return; }
    gsap.to('#guardar', { autoAlpha: 0, duration: .3 });
    gsap.to('#texto', { opacity: 0, duration: .45, ease: 'sine.in', onComplete() { tl.timeScale(1.75).reverse(); } });
  }
  function cerrada() {
    if (estado !== 'guardando') return;
    estado = 'cerrada'; construirTinta(); tinta.progress(0); gsap.set('#guardar', { autoAlpha: 0 });
    $('abrir').style.visibility = ''; $('abrir').focus({ preventScroll: true }); iniciarOcio();
  }

  /* ---------- vida en reposo: luces que respiran, brillo del lacre, inclinación ---------- */
  function iniciarOcio() {
    if (quieto) return; pararOcio();
    ocio = gsap.timeline({ repeat: -1 })
      .to('#luces', { keyframes: { opacity: [.6, .86, .66, .92, .6] }, duration: 7, ease: 'sine.inOut' }, 0)
      .set('#destello', { autoAlpha: 1 }, 0).fromTo('#destello i', { xPercent: -70 }, { xPercent: 70, duration: 1.5, ease: 'sine.inOut' }, 1.6)
      .to('#pista', { keyframes: { opacity: [1, .55, 1] }, duration: 3.5, ease: 'sine.inOut' }, 1.6);
  }
  function pararOcio() { if (ocio) { ocio.kill(); ocio = null; gsap.set('#pista', { opacity: 1 }); } }
  function inclinar(x, y, d = .8) {
    if (quieto) return;
    gsap.to(sobres, { rotationY: x * 7, rotationX: -y * 6, x: x * 5, transformPerspective: 900, duration: d, ease: 'power2.out', overwrite: 'auto' });
    gsap.to('.fondo', { x: -x * 7, y: -y * 6, duration: d * 1.5, ease: 'power2.out', overwrite: 'auto' });
  }
  let alza; const alzar = s => { if (estado === 'cerrada' && !quieto) alza = gsap.to(sobres, { scale: s, duration: .5, ease: 'power3.out', overwrite: 'auto' }); };

  $('abrir').addEventListener('click', abrir);
  $('guardar').addEventListener('click', guardar);
  addEventListener('keydown', e => { if (e.key === 'Escape') guardar(); });
  if (matchMedia('(hover: hover)').matches) {
    $('abrir').addEventListener('pointerenter', () => alzar(1.03)); $('abrir').addEventListener('pointerleave', () => alzar(1));
    addEventListener('pointermove', e => { if (estado === 'cerrada') inclinar(e.clientX / V.w * 2 - 1, e.clientY / V.h * 2 - 1); }, { passive: true });
  } else {
    $('abrir').addEventListener('pointerdown', () => alzar(1.03)); ['pointerup', 'pointercancel'].forEach(k => $('abrir').addEventListener(k, () => alzar(1)));
    // Android entrega el giroscopio sin permiso; en iOS habría que pedirlo y rompería la escena
    if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) {
      let b0 = null, ult = 0; addEventListener('deviceorientation', e => {
        if (e.beta == null || estado !== 'cerrada' || performance.now() - ult < 60) return; ult = performance.now();
        b0 = b0 == null ? e.beta : b0 + (e.beta - b0) * .02; const c = v => Math.max(-1, Math.min(1, v)); inclinar(c(e.gamma / 28), c((e.beta - b0) / 24), .5);
      }, { passive: true });
    }
  }

  let espera;
  function redimensionar() {
    if (escena.clientWidth === V.w && escena.clientHeight === V.h) return;
    if (estado === 'abriendo' || estado === 'guardando') { clearTimeout(espera); espera = setTimeout(redimensionar, 400); return; }
    medir(); construir(); if (!quieto) lienzoAire();
    if (estado === 'abierta') { tl.progress(1, true); pintarSolapa(); }
  }
  addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(redimensionar, 120); });

  /* ---------- arranque ---------- */
  escena.classList.add('espera', 'entrando');
  medir(); construir(); construirTinta(); tinta.progress(0);
  if (!quieto) { lienzoAire(); gsap.ticker.add(tic); }
  const criticas = [...document.images].filter(i => !i.closest('.hoja')).map(i => i.decode ? i.decode().catch(() => {}) : 0);
  const fuentes = document.fonts ? Promise.all([document.fonts.load('40px Grabador'), document.fonts.load('20px Goudy')]).catch(() => {}) : 0;
  const carga = Promise.all(criticas).then(cargaAtlas);
  carga.then(() => ['carta', 'dorso', 'oro'].forEach(n => { const i = new Image(); i.src = `img/${n}.webp`; i.decode && i.decode().catch(() => {}); }));
  Promise.race([Promise.all([...criticas, fuentes]), new Promise(r => setTimeout(r, 5000))]).then(() => { escena.classList.remove('espera'); setTimeout(() => escena.classList.remove('entrando'), 1500); iniciarOcio(); });
})();
