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

  /* ---- Start: Banner zeigen, aufreißen, Teaser läuft (stumm, sonst blockt der Browser) ---- */
  const hero = $('.hero'), film = $('#teaser'), sound = $('[data-sound]'), pause = $('[data-pause]');
  let held = still;                                   // true = der Mensch hat angehalten
  film.controls = false; film.muted = true; sound.hidden = pause.hidden = false;
  const label = () => {
    sound.textContent = film.muted ? 'Teaser mit Ton' : 'Ton aus';
    pause.classList.toggle('is-paused', film.paused);
    pause.setAttribute('aria-label', film.paused ? 'Teaser abspielen' : 'Teaser anhalten');
  };
  const roll = () => film.play().catch(label);
  function quiet() { film.muted = true; }
  const open = () => { if (hero.classList.contains('is-open')) return; hero.classList.add('is-open'); if (!held) { film.currentTime = 0; roll(); } };
  if (still) open();
  else {
    const t0 = performance.now(), soon = () => setTimeout(open, Math.max(0, 1700 - (performance.now() - t0)));
    film.readyState > 2 ? soon() : film.addEventListener('canplay', soon, { once: true });
    setTimeout(open, 4500);
  }
  ['play', 'pause', 'volumechange'].forEach(e => film.addEventListener(e, label)); label();
  sound.onclick = () => {
    if (film.muted) { $$('.clip video').forEach(v => v.pause()); stopTunes(); film.muted = false; film.currentTime = 0; held = false; hero.classList.add('is-open'); roll(); }
    else film.muted = true;
  };
  pause.onclick = () => { held = !film.paused; held ? film.pause() : roll(); };
  new IntersectionObserver(([e]) => { if (!hero.classList.contains('is-open')) return; e.isIntersecting ? held || roll() : film.pause(); }, { threshold: .15 }).observe(hero);

  /* ---- Große Wörter wachsen beim Hereinscrollen ---- */
  const grow = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); grow.unobserve(e.target); } }), { threshold: .2 });
  $$('.warp').forEach(w => grow.observe(w));

  /* ---- Scrollen: Lächeln kippt, Satz wird durchgestrichen, Auge geht auf, Puls läuft aus ---- */
  const bar = $('.bar'), lie = $('.lie'), smile = $('.smile path'), pulse = $('.pulse'), eye = $('.eye'), iris = $('.eye__iris'), lids = $$('.eye__shape'), lash = $('.eye__lash');
  let lastY = scrollY, awake = 1;
  const lid = o => { lids.forEach(l => l.setAttribute('d', `M30 165Q400 ${290 - 390 * o} 770 165Q400 ${405} 30 165Z`)); lash.style.opacity = o < .3 ? 1 : 0; };
  const at = (el, a, b) => clamp((innerHeight * a - el.getBoundingClientRect().top) / (innerHeight * (a - b)));
  lid(1);
  const onScroll = () => {
    if (Math.abs(scrollY - lastY) > 3) bar.classList.toggle('is-off', scrollY > lastY && scrollY > 120);
    lastY = scrollY; if (still) return;
    const p = at(lie, .85, .45); lie.style.setProperty('--p', p.toFixed(3));
    const s = at(smile.ownerSVGElement, .8, .35); smile.setAttribute('d', `M20 ${24 + 120 * s}Q160 ${220 - 270 * s} 300 ${24 + 120 * s}`);
    pulse.style.setProperty('--p', at(pulse, .95, .25).toFixed(3));
    awake = at(eye, .75, .4); lid(awake);
  };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
  eyes.observe(eye);
  addEventListener('pointermove', e => {
    if (!seen.has(eye) || still) return;
    const b = eye.getBoundingClientRect(), dx = (e.clientX - b.left - b.width / 2) / innerWidth, dy = (e.clientY - b.top - b.height / 2) / innerHeight;
    iris.style.transform = `translate(${clamp(dx * 2, -1, 1) * 150}px,${clamp(dy * 2, -1, 1) * 26}px)`;
  }, { passive: true });
  if (!still) setInterval(() => {
    if (!seen.has(eye) || awake < 1) return;
    const t0 = performance.now(), go = t => { const k = clamp((t - t0) / 280); lid(Math.abs(1 - 2 * k)); if (k < 1) requestAnimationFrame(go); };
    requestAnimationFrame(go);
  }, 3800);

  /* ---- Regen im Startbild ---- */
  const rain = $('.rain'), drops = Array.from({ length: 80 }, () => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7 }));
  eyes.observe(rain);
  let prev = 0;
  const frame = now => {
    const dt = Math.min(.05, (now - prev) / 1000); prev = now;
    if (seen.has(rain)) {
      const d = Math.min(devicePixelRatio || 1, 2), w = rain.clientWidth, h = rain.clientHeight, g = rain.getContext('2d');
      if (rain.width !== (w * d | 0) || rain.height !== (h * d | 0)) { rain.width = w * d; rain.height = h * d; }
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
      for (const p of drops) {
        p.y += dt * (.55 + p.z * 1.1); if (p.y > 1.1) { p.y = -.1; p.x = Math.random(); }
        g.strokeStyle = `rgba(255,255,255,${p.z * .5})`; g.beginPath(); g.moveTo(p.x * w, p.y * h); g.lineTo(p.x * w + 1, p.y * h + 26 + p.z * 50); g.stroke();
      }
    }
    requestAnimationFrame(frame);
  };
  if (!still) requestAnimationFrame(frame);

  /* ---- Ausschnitte: großer Startknopf, immer nur einer spielt ---- */
  const vids = $$('.clip video');
  for (const v of vids) {
    const box = v.parentElement, name = v.getAttribute('aria-label').split(',')[0], b = document.createElement('button');
    b.className = 'clip__play'; b.style.backgroundImage = `url(${v.poster})`; b.type = 'button'; b.setAttribute('aria-label', name + ' abspielen');
    b.innerHTML = '<span><svg viewBox="0 0 20 22" aria-hidden="true"><path d="M1 1l18 10L1 21z"/></svg></span>';
    v.controls = false; box.append(b);
    b.onclick = () => { v.controls = true; box.classList.add('is-on'); v.play().catch(() => {}); v.focus(); };
    v.addEventListener('play', () => { vids.forEach(o => o !== v && o.pause()); stopTunes(); quiet(); v.controls = true; box.classList.add('is-on'); });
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

  /* ---- Flügel: jede Feder ist ein Ton ---- */
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; };
  const keys = [], N = 9, scale = [0, 2, 3, 5, 7, 8, 10];
  $$('.wing').forEach((svg, side) => {
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), a = (212 - u * 50) * Math.PI / 180, len = 400 - u * 235 - (i ? 0 : 30), wide = 27 - u * 9;
      const x = 400 + u * 38, y = 170 + u * 145, c = Math.cos(a), s = Math.sin(a), q = (l, o) => `${(x + c * l - s * o).toFixed(1)} ${(y + s * l + c * o - Math.sin(l / len * Math.PI) * 26).toFixed(1)}`;
      const g = el('g', { class: 'feather' }, svg);
      el('path', { d: `M${q(0, -4)}C${q(len * .3, -wide)} ${q(len * .8, -wide)} ${q(len, 0)}C${q(len * .85, wide * .9)} ${q(len * .35, wide * .8)} ${q(0, 6)}Z` }, g);
      el('path', { d: `M${q(len * .22, 0)}L${q(len * .55, 2)}M${q(len * .68, -2)}L${q(len * .84, 1)}` }, g);
      const deg = side ? N + (N - 1 - i) : i; keys.push({ g, midi: 48 + 12 * Math.floor(deg / 7) + scale[deg % 7] });
    }
  });
  const hit = (k, vol) => { k.g.classList.add('hit'); setTimeout(() => k.g.classList.remove('hit'), 170); tone(k.midi, false, vol); };
  keys.forEach(k => {
    k.g.addEventListener('pointerdown', () => hit(k));
    k.g.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && ctx?.state === 'running') hit(k, .09); });
  });
  const byPitch = [...keys].sort((a, b) => a.midi - b.midi);
  $('[data-play-wings]').onclick = () => {
    stopTunes(); vids.forEach(v => v.pause()); quiet(); audio();
    [0, 4, 7, 9, 11, 14, 16, 14, 5, 9, 12, 14, 16, 17, 16, 14, 3, 7, 10, 12, 14, 17, 16, 14].forEach((d, i) => later(() => hit(byPitch[d], .13), i * 230));
  };

  /* ---- Spieluhr ---- */
  box.onclick = () => {
    const was = box.classList.contains('is-on'); stopTunes(); if (was) return;
    vids.forEach(v => v.pause()); quiet(); audio(); box.classList.add('is-on');
    let t = 0;  // wird zum Ende hin langsamer, wie eine echte Spieluhr
    [79, 86, 82, 86, 77, 84, 82, 79, 75, 82, 79, 82, 74, 81, 78, 74, 79, 86, 82, 91].forEach((m, i) => { later(() => tone(m, true, .1), t); t += 250 + i * i * 1.5; });
    later(stopTunes, t + 600);
  };

  /* ---- Countdown bis zum Release ---- */
  const cd = $('[data-count]'), clock = $('.clock'), goal = +new Date(cd.dataset.count), two = n => String(n).padStart(2, '0');
  // Ab dem Release-Tag: jedes Element mit data-after bekommt seinen neuen Text und, falls angegeben, seinen neuen Link
  const out = () => { $$('[data-after]').forEach(e => { e.textContent = e.dataset.after; if (e.dataset.afterHref) e.href = e.dataset.afterHref; e.removeAttribute('data-after'); }); };
  const tick = () => {
    const left = goal - Date.now(), n = $('.count__n'), u = $('.count__u');
    if (left <= 0) { out(); n.textContent = 'Jetzt'; n.classList.add('is-text'); u.textContent = 'überall'; clock.textContent = ''; return; }
    const s = Math.floor(left / 1000), d = Math.floor(s / 86400), txt = String(d);
    if (n.textContent !== txt) { n.textContent = txt; u.textContent = (d === 1 ? 'Tag' : 'Tage') + ' bis zum 26.02.2027'; }
    clock.textContent = `${two(Math.floor(s / 3600) % 24)} : ${two(Math.floor(s / 60) % 60)} : ${two(s % 60)}`;
  };
  tick(); setInterval(tick, 1000);

  /* ---- Doku-Tag: data-bis verschwindet ab diesem Zeitpunkt, data-ab erscheint ---- */
  $$('[data-bis]').forEach(e => { e.hidden = Date.now() >= +new Date(e.dataset.bis); });
  $$('[data-ab]').forEach(e => { e.hidden = Date.now() < +new Date(e.dataset.ab); });

  /* ---- Live-Karte: gerissene Papierkanten ---- */
  const edge = y0 => Array.from({ length: 61 }, (_, i) => [i / 60 * 100, y0 + 10 * Math.abs(Math.sin(i * 1.7) * .5 + Math.sin(i * 4.1) * .3 + Math.sin(i * .4) * .2)]);
  $('.ticket').style.setProperty('--torn', `polygon(${[...edge(0).map(([x, y]) => `${x}% ${y.toFixed(1)}px`), ...edge(0).reverse().map(([x, y]) => `${x}% calc(100% - ${(y * 1.1).toFixed(1)}px)`)].join(',')})`);
}
