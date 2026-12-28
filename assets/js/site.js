/* WELLLO – Animationen. Ohne JavaScript bleibt die ganze Seite lesbar, die Videos behalten ihre normalen Regler. */
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seen = new WeakSet();
  const eyes = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)), { rootMargin: '10%' });

  /* ---- Menü ---- */
  const menu = $('#menu');
  $('.bar__btn').onclick = () => menu.showModal();
  $('.menu__close').onclick = () => menu.close();
  $$('a', menu).forEach(a => a.addEventListener('click', () => menu.close()));

  /* ---- Scrollen: Das Bild reißt auf, die L fallen, der Drehzahlmesser dreht hoch ---- */
  const rip = $('.rip'), view = $('.rip__view'), drops = $$('[data-drop]'), dial = $('.dial');
  let lastY = scrollY, speed = 0, rev = 0;
  const bar = $('.bar');
  const onScroll = () => {
    if (Math.abs(scrollY - lastY) > 3) bar.classList.toggle('is-off', scrollY > lastY && scrollY > 120);
    speed += Math.abs(scrollY - lastY); lastY = scrollY;
    if (still) return;
    const vh = innerHeight, t = clamp(scrollY / (rip.offsetHeight - vh));
    if (scrollY < rip.offsetHeight + vh) {
      const r = clamp((t - .06) / .62);
      view.style.setProperty('--r', (r * r * (3 - 2 * r)).toFixed(4));
      view.classList.toggle('is-torn', r > .2);
    }
    for (const d of drops) {
      const b = d.getBoundingClientRect();
      if (b.top < vh * 1.2 && b.bottom > -vh) {
        const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
        const p = atEnd ? 1 : clamp((vh * .92 - b.top) / (vh * .62));
        d.style.setProperty('--p', (p * p).toFixed(3));
      }
    }
  };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();

  /* ---- Drehzahlmesser: Striche von -118° bis 118° ---- */
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; };
  for (let i = 0; i <= 24; i++) {
    const a = (-118 + i * 236 / 24) * Math.PI / 180, r = i % 4 ? 112 : 104, s = Math.sin(a), c = -Math.cos(a);
    el('path', { d: `M${160 + s * r} ${150 + c * r}L${160 + s * 121} ${150 + c * 121}`, stroke: i > 17 ? '#ff3a26' : '#fff' }, $('.dial__ticks'));
  }

  /* ---- Regen (Start) und Tempostreifen (Leerlauf) ---- */
  const fit = c => { const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight; if (c.width !== (w * d | 0) || c.height !== (h * d | 0)) { c.width = w * d; c.height = h * d; } const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return [g, w, h]; };
  const rain = $('.rain'), lines = $('.speed');
  const drop = () => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7 });
  const D = Array.from({ length: 90 }, drop), S = Array.from({ length: 46 }, drop);
  [rain, lines, dial].forEach(c => eyes.observe(c));
  let prev = 0;
  const frame = now => {
    const dt = Math.min(.05, (now - prev) / 1000); prev = now;
    if (seen.has(rain)) {
      const [g, w, h] = fit(rain); g.lineWidth = 1;
      for (const p of D) {
        p.y += dt * (.55 + p.z * 1.1); if (p.y > 1.1) { p.y = -.1; p.x = Math.random(); }
        g.strokeStyle = `rgba(255,255,255,${p.z * .5})`; g.beginPath(); g.moveTo(p.x * w, p.y * h); g.lineTo(p.x * w + 1, p.y * h + 26 + p.z * 50); g.stroke();
      }
    }
    speed *= .86; rev += (clamp(speed / 260) - rev) * .12;
    if (seen.has(dial)) dial.style.setProperty('--deg', (-112 + rev * 224 + Math.sin(now / 90) * (1 + rev * 3)).toFixed(1) + 'deg');
    if (seen.has(lines)) {
      const [g, w, h] = fit(lines);
      for (const p of S) {
        p.x += dt * (.12 + rev * 2.6) * p.z; if (p.x > 1.2) { p.x = -.4; p.y = Math.random(); }
        const len = (40 + rev * 420) * p.z, x = p.x * w, a = p.z * (.14 + rev * .6), q = g.createLinearGradient(x, 0, x + len, 0);
        q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(1, x > w * .5 ? `rgba(255,58,38,${a})` : `rgba(255,255,255,${a})`);
        g.strokeStyle = q; g.lineWidth = 1 + p.z * 1.5; g.beginPath(); g.moveTo(x, p.y * h); g.lineTo(x + len, p.y * h); g.stroke();
      }
    }
    requestAnimationFrame(frame);
  };
  if (!still) requestAnimationFrame(frame);

  /* ---- Einsam wach: Das Auge folgt dem Zeiger und blinzelt nur kurz ---- */
  const eye = $('.eye'), iris = $('.eye__iris'), lids = $$('.eye__lid'); eyes.observe(eye);
  addEventListener('pointermove', e => {
    if (!seen.has(eye) || still) return;
    const b = eye.getBoundingClientRect(), dx = (e.clientX - b.left - b.width / 2) / innerWidth, dy = (e.clientY - b.top - b.height / 2) / innerHeight;
    iris.style.transform = `translate(${clamp(dx * 2, -1, 1) * 70}px,${clamp(dy * 2, -1, 1) * 24}px)`;
  }, { passive: true });
  const lid = o => lids.forEach(l => l.setAttribute('d', `M10 110Q200 ${110 - 180 * o} 390 110Q200 ${110 + 180 * o} 10 110Z`));
  if (!still) setInterval(() => {
    if (!seen.has(eye)) return;
    const t0 = performance.now(), go = t => { const k = (t - t0) / 260; lid(k < 1 ? Math.max(.03, Math.abs(1 - 2 * Math.max(0, k))) : 1); if (k < 1) requestAnimationFrame(go); };
    requestAnimationFrame(go);
  }, 3800);

  /* ---- Ausschnitte: großer Startknopf, immer nur einer spielt ---- */
  const vids = $$('.clip video');
  for (const v of vids) {
    const box = v.parentElement, name = v.getAttribute('aria-label').split(',')[0], b = document.createElement('button');
    b.className = 'clip__play'; b.type = 'button'; b.setAttribute('aria-label', name + ' abspielen');
    b.innerHTML = '<span><svg viewBox="0 0 20 22" aria-hidden="true"><path d="M1 1l18 10L1 21z"/></svg></span>';
    v.controls = false; box.append(b);
    b.onclick = () => { v.controls = true; box.classList.add('is-on'); v.play().catch(() => {}); v.focus(); };
    v.addEventListener('play', () => { vids.forEach(o => o !== v && o.pause()); stopTunes(); v.controls = true; box.classList.add('is-on'); });
    v.addEventListener('ended', () => { v.controls = false; box.classList.remove('is-on'); v.load(); });
  }

  /* ---- Kleine Klänge, im Browser erzeugt ---- */
  let ctx, timers = [];
  const audio = () => { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };
  const tone = (midi, bell, vol = .16) => {
    const c = audio(), t = c.currentTime, f = 440 * 2 ** ((midi - 69) / 12);
    (bell ? [[1, 1, 1.3], [4, .3, .5], [6.7, .12, .2]] : [[1, 1, 1.9], [2, .42, 1.2], [3, .16, .7], [4, .07, .4]]).forEach(([m, a, len]) => {
      const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * m;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * a, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + .05);
    });
  };
  const box = $('[data-play-box]');
  function stopTunes() { timers.forEach(clearTimeout); timers = []; box.classList.remove('is-on'); }
  const later = (f, ms) => timers.push(setTimeout(f, ms));

  /* ---- Flügel: Klaviertasten als Schwingen ---- */
  const keys = [], N = 16, scale = [0, 2, 3, 5, 7, 8, 10];
  $$('.wing').forEach((svg, side) => {
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), a = -34 + u * 78, len = 128 + Math.sin(u * Math.PI) * 74;
      const x = 246 - Math.sin(u * Math.PI) * 74 + u * 20, y = 40 + u * 480;
      const g = el('g', { class: 'key' + (side === 0 && i === 6 ? ' gold' : ''), transform: `translate(${x} ${y}) rotate(${-a * .72})` }, svg);
      el('rect', { x: -len, y: -14, width: len, height: 27, rx: 3 }, g);
      if (i % 7 !== 2 && i % 7 !== 6) el('rect', { class: 'bk', x: -len * .58, y: 8, width: len * .58, height: 11, rx: 2 }, g);
      const n = side ? N - 1 - i + 0 : i, deg = (side ? 14 : 0) + n;
      keys.push({ g, midi: 43 + 12 * Math.floor(deg / 7) + scale[deg % 7] });
    }
  });
  const hit = (k, vol) => { k.g.classList.add('hit'); setTimeout(() => k.g.classList.remove('hit'), 160); tone(k.midi, false, vol); };
  keys.forEach(k => {
    k.g.addEventListener('pointerdown', () => { hit(k); });
    k.g.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && ctx?.state === 'running') hit(k, .09); });
  });
  const byPitch = [...keys].sort((a, b) => a.midi - b.midi);
  $('[data-play-wings]').onclick = () => {
    stopTunes(); vids.forEach(v => v.pause()); audio();
    [0, 4, 7, 9, 11, 14, 16, 14, 5, 9, 12, 14, 16, 18, 16, 14, 3, 7, 10, 12, 14, 17, 21, 14].forEach((d, i) => later(() => hit(byPitch[Math.min(d, byPitch.length - 1)], .13), i * 230));
  };

  /* ---- Spieluhr ---- */
  const dots = $('.box__dots');
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const a = Math.PI * (1.12 + i * .095); el('circle', { cx: 170 + Math.cos(a) * (78 - r * 9), cy: 130 + Math.sin(a) * (76 - r * 9), r: (i * 7 + r * 5) % 3 ? 2.4 : 0 }, dots); }
  box.onclick = () => {
    const was = box.classList.contains('is-on'); stopTunes(); if (was) return;
    vids.forEach(v => v.pause()); audio(); box.classList.add('is-on');
    let t = 0;  // wird zum Ende hin langsamer, wie eine echte Spieluhr
    [79, 86, 82, 86, 77, 84, 82, 79, 75, 82, 79, 82, 74, 81, 78, 74, 79, 86, 82, 91].forEach((m, i) => { later(() => tone(m, true, .1), t); t += 250 + i * i * 1.5; });
    later(stopTunes, t + 600);
  };

  /* ---- Countdown bis zum Release ---- */
  const cd = $('[data-count]'), clock = $('.clock'), goal = +new Date(cd.dataset.count), two = n => String(n).padStart(2, '0');
  const tick = () => {
    const left = goal - Date.now(), n = $('.count__n'), u = $('.count__u');
    if (left <= 0) { n.textContent = 'Jetzt'; n.classList.add('is-text'); u.textContent = 'überall'; clock.textContent = ''; return; }
    const s = Math.floor(left / 1000), d = Math.floor(s / 86400), txt = String(d);
    if (n.textContent !== txt) { n.textContent = txt; u.textContent = (d === 1 ? 'Tag' : 'Tage') + ' bis zum 26.02.2027'; }
    clock.textContent = `${two(Math.floor(s / 3600) % 24)} : ${two(Math.floor(s / 60) % 60)} : ${two(s % 60)}`;
  };
  tick(); setInterval(tick, 1000);

  /* ---- Live-Karte: gerissene Papierkanten ---- */
  const edge = y0 => Array.from({ length: 61 }, (_, i) => [i / 60 * 100, y0 + 10 * Math.abs(Math.sin(i * 1.7) * .5 + Math.sin(i * 4.1) * .3 + Math.sin(i * .4) * .2)]);
  $('.ticket').style.setProperty('--torn', `polygon(${[...edge(0).map(([x, y]) => `${x}% ${y.toFixed(1)}px`), ...edge(0).reverse().map(([x, y]) => `${x}% calc(100% - ${(y * 1.1).toFixed(1)}px)`)].join(',')})`);
}
