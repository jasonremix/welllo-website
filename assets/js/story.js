/* WELLLO – „Welche Seite bist du?“: malt das Story-Bild (1080 × 1920) auf dem Gerät, mit den Tagen bis zum Release von heute. */
{
  const pick = document.querySelector('.pick'), $ = s => pick.querySelector(s);
  const out = $('.pick__out'), img = $('.pick__out img'), share = $('[data-share]'), save = $('[data-save]'), say = $('.pick__say');
  const goal = +new Date(document.querySelector('[data-count]').dataset.count);
  const W = 1080, H = 1920;
  let file, url, last;

  /* ---- Bausteine ---- */
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  // Ganze Tage bis zum Release: am Tag davor steht „1 Tag“
  const days = () => Math.max(0, Math.ceil((goal - Date.now()) / 864e5));

  // Großes Wort, an den Rändern höher gezogen, wie die Überschriften der Seite
  const word = (c, text, x, top, width, max) => {
    const L = [...text], n = L.length, a = Math.min(.36, .062 * n), h = Math.max(1, (n - 1) / 2);
    c.font = '600 100px Caslon';
    const wide = L.reduce((s, l) => s + c.measureText(l).width, 0) / 100, size = Math.min(max, width / wide), cap = size * .7;
    c.font = `600 ${size}px Caslon`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    let at = x - wide * size / 2;
    L.forEach((l, i) => {
      const w = c.measureText(l).width, t = (i - (n - 1) / 2) / h, k = 2 * a * t * .72 / (h + .5) / .46;
      c.save(); c.translate(at + w / 2, top); c.transform(1, k, 0, 1 + a * t * t, 0, 0); c.fillText(l, 0, cap); c.restore();
      at += w;
    });
    return top + cap * (1 + a);
  };
  const line = (c, text, x, y, size, weight = 800) => {
    c.font = `${weight} ${size}px Archivo`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillText(text, x, y);
  };
  const logo = (c, x, y, width) => {
    const s = width / 208;
    c.save(); c.translate(x - width / 2, y); c.scale(s, s); c.lineWidth = 5; c.lineCap = c.lineJoin = 'round';
    c.stroke(new Path2D(document.querySelector('#logo path').getAttribute('d')));
    c.beginPath(); c.roundRect(176, 6, 26, 48, 13); c.stroke(); c.restore();
  };

  /* ---- Das Bild: side = schwarz, weiss oder beide ---- */
  const paint = async side => {
    const [dark, light] = await Promise.all([load('assets/img/hero-dunkel-2560.webp'), load('assets/img/hero-hell-2560.webp'),
      document.fonts.load('600 100px Caslon'), document.fonts.load('800 40px Archivo')]);
    const sheet = (w, h) => { const s = document.createElement('canvas'); s.width = w; s.height = h; return s.getContext('2d', { willReadFrequently: true }); };
    const pic = sheet(W, H), c = sheet(W, H);
    const tear = { schwarz: 850, weiss: 230, beide: 540 }[side], w = H * 16 / 9, x = tear - w * .4824;
    pic.fillStyle = '#fbfbfb'; pic.fillRect(0, 0, W, H);
    pic.drawImage(light, x, 0, w, H); pic.drawImage(dark, x, 0, w, H);

    // Schrift auf eigener Ebene, die Farbe kommt danach
    c.fillStyle = c.strokeStyle = '#fff';
    const d = days(), n = String(d), unit = d === 1 ? 'Tag' : 'Tage';
    const mid = { schwarz: 420, weiss: 660, beide: 540 }[side], room = side === 'beide' ? 900 : 700;
    if (side === 'beide') {
      logo(c, mid, 250, 230);
      if (d) { line(c, 'Noch', mid, 435, 60); const y = word(c, n, mid, 505, 820, 440); line(c, unit, mid, y + 62, 60); }
      else word(c, 'JETZT DA', mid, 480, 900, 300);
    } else {
      logo(c, mid, 250, 230);
      line(c, 'Meine Seite', mid, 435, 60);
      word(c, side === 'schwarz' ? 'SCHWARZ' : 'WEISS', mid, 515, room, 340);
      if (d) line(c, `Noch ${n} ${unit}`, 540, 1320, 84); else line(c, 'Jetzt da', 540, 1320, 84);
    }
    word(c, 'SCHWARZWEISSKIND', 540, 1370, 940, 200);
    line(c, d ? 'Die EP. Ab 26.02.2027 überall' : 'Die EP. Jetzt überall', 540, 1545, 42, 700);
    line(c, 'welllo.de', 540, 1615, 42);

    // Jeder Punkt der Schrift: weiß auf Dunkel, schwarz auf Hell. Klein und wieder groß gerechnet = ruhige Kanten
    const small = sheet(W / 4, H / 4), calm = sheet(W, H);
    small.drawImage(pic.canvas, 0, 0, W / 4, H / 4); calm.drawImage(small.canvas, 0, 0, W, H);
    const p = pic.getImageData(0, 0, W, H), t = c.getImageData(0, 0, W, H).data, g = calm.getImageData(0, 0, W, H).data;
    for (let i = 0; i < t.length; i += 4) {
      const a = t[i + 3] / 255; if (!a) continue;
      const ink = g[i] < 135 ? 255 : 0;
      for (let j = i; j < i + 3; j++) p.data[j] += (ink - p.data[j]) * a;
    }
    pic.putImageData(p, 0, 0);
    return new Promise(ok => pic.canvas.toBlob(ok, 'image/jpeg', .92));
  };

  /* ---- Auswahl ---- */
  const words = { schwarz: 'Meine Seite: Schwarz', weiss: 'Meine Seite: Weiß', beide: 'Countdown bis zur EP' };
  const choose = async (side, from) => {
    if (last) return;
    last = from; say.textContent = 'Dein Bild wird gemacht.';
    try {
      const blob = await paint(side), name = `welllo-${side === 'beide' ? 'countdown' : side}.jpg`;
      file = new File([blob], name, { type: 'image/jpeg' });
      URL.revokeObjectURL(url); url = URL.createObjectURL(blob);
      img.src = url; img.alt = `Dein Story-Bild: ${words[side]}, ${days() ? `noch ${days()} ${days() === 1 ? 'Tag' : 'Tage'}` : 'jetzt da'}`;
      save.href = url; save.download = name;
      share.hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
      save.classList.toggle('btn--w', share.hidden); save.classList.toggle('btn--k', !share.hidden);
      await img.decode();
      pick.dataset.side = side; out.hidden = false; say.textContent = 'Dein Bild ist fertig.';
      (share.hidden ? save : share).focus({ preventScroll: true });
      pick.scrollIntoView();
    } catch { last = null; say.textContent = 'Das hat nicht geklappt. Tippe noch mal.'; }
  };
  pick.querySelectorAll('[data-pick]').forEach(b => { b.onclick = () => choose(b.dataset.pick, b); });
  share.onclick = () => navigator.share({ files: [file] }).catch(() => {});       // Abbrechen ist kein Fehler
  $('.pick__again').onclick = () => { delete pick.dataset.side; out.hidden = true; say.textContent = ''; last.focus({ preventScroll: true }); last = null; };
  pick.hidden = false;
}
