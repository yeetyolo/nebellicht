/* ============ Leuchtlinge: character model + procedural renderer ============ */
const AV = (() => {
  const OPTS = {
    body: ['Tropfen', 'Kugel', 'Bohne', 'Kätzchen', 'Würfel', 'Pilz'],
    hue: [0, 18, 36, 52, 85, 130, 165, 190, 210, 235, 270, 300, 325, 345],
    eyes: ['Punkte', 'Kulleraugen', 'Verschlafen', 'Entschlossen', 'Sterne', 'Zyklop'],
    mouth: ['Lächeln', 'Staunen', 'Grinsen', 'Katzenmund', 'Pfeifen'],
    hat: ['Ohne', 'Kapitänsmütze', 'Krone', 'Blatt', 'Bommelmütze', 'Strohhut', 'Muschel', 'Propeller', 'Laternen-Fühler', 'Piratenhut'],
    acc: ['Ohne', 'Schal', 'Brille', 'Fliege', 'Augenklappe', 'Blüte'],
    pat: ['Ohne', 'Punkte', 'Streifen', 'Bauchfleck', 'Sommersprossen']
  };
  const PRESETS = [
    { name: 'Pip', body: 0, hue: 4, eyes: 1, mouth: 0, hat: 1, acc: 1, pat: 3, bio: 'Kleiner Fischer, großer Mut.' },
    { name: 'Mora', body: 2, hue: 10, eyes: 3, mouth: 2, hat: 9, acc: 4, pat: 0, bio: 'Navigatorin mit dunklem Humor.' },
    { name: 'Kalle Kokos', body: 1, hue: 1, eyes: 2, mouth: 4, hat: 5, acc: 5, pat: 4, bio: 'Hängematten-Philosoph.' },
    { name: 'Brisa', body: 3, hue: 6, eyes: 4, mouth: 3, hat: 7, acc: 3, pat: 1, bio: 'Erfinderin, baut alles aus Treibholz.' },
    { name: 'Tuk', body: 4, hue: 3, eyes: 0, mouth: 1, hat: 4, acc: 2, pat: 2, bio: 'Weiß alles. Wirklich alles.' },
    { name: 'Nox', body: 5, hue: 11, eyes: 5, mouth: 0, hat: 8, acc: 0, pat: 1, bio: 'Leuchtet nachts am hellsten.' },
    { name: 'Fenna', body: 0, hue: 12, eyes: 1, mouth: 3, hat: 3, acc: 5, pat: 4, bio: 'Spricht mit Krabben.' },
    { name: 'Grummel', body: 1, hue: 7, eyes: 3, mouth: 2, hat: 2, acc: 3, pat: 3, bio: 'Hält sich für den König der Insel.' }
  ];
  function random() { const o = {}; for (const k of ['body', 'hue', 'eyes', 'mouth', 'hat', 'acc', 'pat']) o[k] = irnd(0, OPTS[k].length - 1); return o; }
  function sanitize(a) {
    const o = {}; for (const k of ['body', 'hue', 'eyes', 'mouth', 'hat', 'acc', 'pat']) o[k] = clamp((a && a[k] | 0) || 0, 0, OPTS[k].length - 1);
    o.name = String((a && a.name) || 'Leuchtling').replace(/[<>]/g, '').slice(0, 14).trim() || 'Leuchtling'; return o;
  }
  // body path, centered at 0,0 with radius r
  function bodyPath(c, b, r, sq) {
    const w = r * (1 + sq * .18), h = r * (1 - sq * .18);
    c.beginPath();
    switch (b) {
      case 0: // drop
        c.moveTo(0, -h * 1.35);
        c.bezierCurveTo(w * .55, -h * .9, w * 1.05, -h * .2, w, h * .25);
        c.bezierCurveTo(w * .95, h * .95, -w * .95, h * .95, -w, h * .25);
        c.bezierCurveTo(-w * 1.05, -h * .2, -w * .55, -h * .9, 0, -h * 1.35); break;
      case 2: c.ellipse(0, -h * .15, w * .82, h * 1.15, 0, 0, TAU); break;
      case 3: // cat ears
        c.moveTo(-w * .95, -h * .1); c.lineTo(-w * .85, -h * 1.15); c.lineTo(-w * .3, -h * .82);
        c.quadraticCurveTo(0, -h * .92, w * .3, -h * .82); c.lineTo(w * .85, -h * 1.15); c.lineTo(w * .95, -h * .1);
        c.bezierCurveTo(w * 1.05, h * .9, -w * 1.05, h * .9, -w * .95, -h * .1); break;
      case 4: { const rr = r * .35; c.roundRect ? c.roundRect(-w, -h, w * 2, h * 1.9, rr) : c.rect(-w, -h, w * 2, h * 1.9); break; }
      case 5: // mushroom: cap + stem body
        c.moveTo(-w * 1.2, -h * .25); c.bezierCurveTo(-w * 1.25, -h * 1.45, w * 1.25, -h * 1.45, w * 1.2, -h * .25);
        c.quadraticCurveTo(w * .8, -h * .05, w * .7, h * .05); c.bezierCurveTo(w * .75, h * .95, -w * .75, h * .95, -w * .7, h * .05);
        c.quadraticCurveTo(-w * .8, -h * .05, -w * 1.2, -h * .25); break;
      default: c.arc(0, 0, r, 0, TAU);
    }
    c.closePath();
  }
  /** draw avatar; x,y = feet position; s = scale (~ height px/100) */
  function draw(c, a, x, y, s, st = {}) {
    const t = st.t || 0, mood = st.mood || 'idle', face = st.face || 1;
    const hue = OPTS.hue[a.hue] ?? 0; const r = 30;
    let bob = 0, sq = 0, arm = 0, tilt = 0;
    if (mood === 'idle') { bob = Math.sin(t * 2.4 + (st.seed || 0)) * 2; sq = Math.sin(t * 2.4 + (st.seed || 0)) * .12; }
    if (mood === 'walk') { bob = Math.abs(Math.sin(t * 10)) * 8; sq = -Math.cos(t * 20) * .1; tilt = Math.sin(t * 10) * .08; }
    if (mood === 'cheer') { bob = Math.abs(Math.sin(t * 8)) * 16; sq = -Math.sin(t * 16) * .15; arm = 1; }
    if (mood === 'sad') { bob = -2; sq = .18; tilt = Math.sin(t * 1.5) * .05; }
    if (mood === 'jump') { bob = st.jump || 0; sq = -.2; }
    if (st.squash != null) sq = st.squash;
    c.save(); c.translate(x, y); c.scale(s, s);
    // shadow
    c.fillStyle = 'rgba(0,20,40,0.28)'; c.beginPath(); c.ellipse(0, 0, r * (1 - bob / 90), r * .32 * (1 - bob / 90), 0, 0, TAU); c.fill();
    c.translate(0, -r - 6 - bob); c.rotate(tilt); c.scale(face, 1);
    // feet
    const fy = r * .82 + bob * .3; c.fillStyle = hsl(hue, 55, 28);
    const fw = mood === 'walk' ? Math.sin(t * 10) * 5 : 0;
    c.beginPath(); c.ellipse(-r * .45 + fw, fy, r * .3, r * .17, 0, 0, TAU); c.ellipse(r * .45 - fw, fy, r * .3, r * .17, 0, 0, TAU); c.fill();
    // arms
    c.fillStyle = hsl(hue, 70, 45);
    const aw = arm ? Math.sin(t * 16) * .6 - 1.1 : Math.sin(t * 3) * .15;
    for (const sd of [-1, 1]) { c.save(); c.translate(sd * r * .92, r * .1); c.rotate(sd * (.5 + aw * (sd > 0 ? 1 : 1))); c.beginPath(); c.ellipse(0, r * .25, r * .17, r * .32, 0, 0, TAU); c.fill(); c.restore(); }
    // glow aura at night
    if (st.glow) { const g = c.createRadialGradient(0, 0, r * .4, 0, 0, r * 2.4); g.addColorStop(0, hsl(hue, 90, 70, .35 * st.glow)); g.addColorStop(1, hsl(hue, 90, 70, 0)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 2.4, 0, TAU); c.fill(); }
    // body
    bodyPath(c, a.body, r, sq);
    const gb = c.createRadialGradient(-r * .35, -r * .5, r * .1, 0, 0, r * 1.4);
    gb.addColorStop(0, hsl(hue, 85, 72)); gb.addColorStop(.55, hsl(hue, 75, 55)); gb.addColorStop(1, hsl(hue, 70, 36));
    c.fillStyle = gb; c.fill();
    c.save(); c.clip();
    // patterns
    c.fillStyle = hsl(hue, 60, 85, .55);
    if (a.pat === 1) for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(Math.cos(i * 2.3) * r * .7, Math.sin(i * 1.7) * r * .7, r * (.1 + (i % 3) * .04), 0, TAU); c.fill(); }
    if (a.pat === 2) { c.fillStyle = hsl(hue, 70, 38, .45); for (let i = -2; i < 3; i++) c.fillRect(-r * 1.5, i * r * .42 - r * .08, r * 3, r * .16); }
    if (a.pat === 3) { c.fillStyle = hsl(hue, 70, 88, .8); c.beginPath(); c.ellipse(0, r * .45, r * .55, r * .45, 0, 0, TAU); c.fill(); }
    if (a.pat === 4) { c.fillStyle = hsl(hue, 60, 35, .5); for (let i = 0; i < 6; i++) { c.beginPath(); c.arc((i % 3 - 1) * r * .16 + (i > 2 ? r * .5 : -r * .5), r * .08 + (i % 2) * r * .08, r * .045, 0, TAU); c.fill(); } }
    // rim light
    c.strokeStyle = hsl(hue, 100, 90, .5); c.lineWidth = 4; c.beginPath(); c.arc(-r * .2, -r * .2, r * 1.05, Math.PI * 1.05, Math.PI * 1.5); c.stroke();
    c.restore();
    c.lineWidth = 2.5; c.strokeStyle = hsl(hue, 60, 22, .7); bodyPath(c, a.body, r, sq); c.stroke();
    // face
    const ey = a.body === 5 ? r * .15 : -r * .12, lk = (st.look || 0) * r * .12;
    const blink = ((t + (st.seed || 0)) % 4.2) < .12 || mood === 'sad' && a.eyes !== 2;
    c.fillStyle = '#1b1530'; c.strokeStyle = '#1b1530'; c.lineCap = 'round';
    const eye = (ex) => {
      switch (a.eyes) {
        case 1: if (blink) { c.lineWidth = 3; c.beginPath(); c.moveTo(ex - 7, ey); c.lineTo(ex + 7, ey); c.stroke(); break; }
          c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, 9, 11, 0, 0, TAU); c.fill(); c.fillStyle = '#1b1530'; c.beginPath(); c.arc(ex + lk, ey + 1, 6, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + lk + 2, ey - 2, 2.2, 0, TAU); c.fill(); break;
        case 2: c.lineWidth = 3; c.beginPath(); c.arc(ex, ey - 2, 6, .15 * Math.PI, .85 * Math.PI); c.stroke(); break;
        case 3: c.beginPath(); c.arc(ex + lk, ey + 1, 4.5, 0, TAU); c.fill(); c.lineWidth = 3; c.beginPath(); c.moveTo(ex - 8, ey - 10 + (ex < 0 ? -2 : 3)); c.lineTo(ex + 8, ey - 10 + (ex < 0 ? 3 : -2)); c.stroke(); break;
        case 4: c.fillStyle = '#ffd34a'; star(c, ex + lk, ey, 8, 3.5, 5); c.fill(); c.fillStyle = '#1b1530'; break;
        case 5: break;
        default: if (blink) { c.lineWidth = 3; c.beginPath(); c.moveTo(ex - 5, ey); c.lineTo(ex + 5, ey); c.stroke(); } else { c.beginPath(); c.ellipse(ex + lk, ey, 4.5, 6, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + lk + 1.5, ey - 2, 1.5, 0, TAU); c.fill(); c.fillStyle = '#1b1530'; }
      }
    };
    if (a.eyes === 5) {
      if (blink) { c.lineWidth = 3.5; c.beginPath(); c.moveTo(-10, ey); c.lineTo(10, ey); c.stroke(); }
      else { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, ey, 13, 0, TAU); c.fill(); c.fillStyle = hsl((hue + 180) % 360, 70, 40); c.beginPath(); c.arc(lk, ey + 1, 7.5, 0, TAU); c.fill(); c.fillStyle = '#1b1530'; c.beginPath(); c.arc(lk, ey + 1, 4, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(lk + 3, ey - 3, 2.5, 0, TAU); c.fill(); }
    } else { eye(-r * .36); eye(r * .36); }
    // cheeks
    c.fillStyle = 'rgba(255,90,120,0.35)'; c.beginPath(); c.ellipse(-r * .62, ey + 10, 6, 3.5, 0, 0, TAU); c.ellipse(r * .62, ey + 10, 6, 3.5, 0, 0, TAU); c.fill();
    // mouth
    const my = ey + 13; c.lineWidth = 2.6; c.strokeStyle = '#1b1530'; c.fillStyle = '#5a1630';
    const happy = mood === 'cheer' || mood === 'happy';
    if (mood === 'sad') { c.beginPath(); c.arc(0, my + 6, 6, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); }
    else switch (happy ? 1 : a.mouth) {
      case 1: c.beginPath(); c.ellipse(0, my + 1, 6, happy ? 7 : 4.5, 0, 0, TAU); c.fill(); if (happy) { c.fillStyle = '#ff7a95'; c.beginPath(); c.ellipse(0, my + 4, 4, 2.5, 0, 0, TAU); c.fill(); } break;
      case 2: c.beginPath(); c.moveTo(-9, my - 1); c.quadraticCurveTo(0, my + 11, 9, my - 1); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.fillRect(-6, my - 1, 12, 3); break;
      case 3: c.beginPath(); c.arc(-3.5, my, 3.5, 0, Math.PI); c.arc(3.5, my, 3.5, 0, Math.PI); c.stroke(); break;
      case 4: c.beginPath(); c.arc(3, my + 1, 3, 0, TAU); c.stroke(); break;
      default: c.beginPath(); c.arc(0, my - 3, 7, .2 * Math.PI, .8 * Math.PI); c.stroke();
    }
    // accessories
    switch (a.acc) {
      case 1: c.fillStyle = hsl((hue + 150) % 360, 70, 50); c.beginPath(); c.ellipse(0, r * .45, r * .9, r * .2, 0, 0, TAU); c.fill(); c.fillRect(r * .3, r * .45, r * .22, r * .55); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-r * .6, r * .4, r * 1.2, 3); break;
      case 2: c.strokeStyle = '#2a2a3a'; c.lineWidth = 2.5; c.beginPath(); c.arc(-r * .36, ey, 10, 0, TAU); c.moveTo(r * .36 + 10, ey); c.arc(r * .36, ey, 10, 0, TAU); c.moveTo(-r * .36 + 10, ey); c.lineTo(r * .36 - 10, ey); c.stroke(); c.fillStyle = 'rgba(180,230,255,.25)'; c.beginPath(); c.arc(-r * .36, ey, 9, 0, TAU); c.arc(r * .36, ey, 9, 0, TAU); c.fill(); break;
      case 3: c.fillStyle = hsl((hue + 180) % 360, 75, 50); c.beginPath(); c.moveTo(0, r * .5); c.lineTo(-13, r * .38); c.lineTo(-13, r * .64); c.closePath(); c.moveTo(0, r * .5); c.lineTo(13, r * .38); c.lineTo(13, r * .64); c.closePath(); c.fill(); c.beginPath(); c.arc(0, r * .5, 4, 0, TAU); c.fill(); break;
      case 4: c.fillStyle = '#1b1530'; c.beginPath(); c.ellipse(r * .36, ey, 9, 8, 0, 0, TAU); c.fill(); c.lineWidth = 2; c.beginPath(); c.moveTo(-r, ey - 12); c.lineTo(r, ey + 2); c.stroke(); break;
      case 5: for (let i = 0; i < 5; i++) { c.fillStyle = '#ff6fa8'; c.beginPath(); c.ellipse(-r * .7 + Math.cos(i * TAU / 5) * 6, -r * .55 + Math.sin(i * TAU / 5) * 6, 5, 3.5, i * TAU / 5, 0, TAU); c.fill(); } c.fillStyle = '#ffe14a'; c.beginPath(); c.arc(-r * .7, -r * .55, 3.5, 0, TAU); c.fill(); break;
    }
    // hats
    const top = a.body === 0 ? -r * 1.2 : a.body === 2 ? -r * 1.25 : a.body === 5 ? -r * 1.05 : a.body === 3 ? -r * .85 : -r * .92;
    c.save(); c.translate(0, top);
    switch (a.hat) {
      case 1: c.fillStyle = '#f4f1e8'; c.beginPath(); c.ellipse(0, -2, r * .62, r * .3, 0, Math.PI, TAU); c.fill(); c.fillStyle = '#1d2b4a'; c.fillRect(-r * .6, -3, r * 1.2, 7); c.beginPath(); c.ellipse(r * .25, 4, r * .45, 5, .15, 0, TAU); c.fill(); c.fillStyle = '#ffcc33'; c.beginPath(); c.arc(0, -8, 4, 0, TAU); c.fill(); break;
      case 2: c.fillStyle = '#ffcc2e'; c.beginPath(); c.moveTo(-17, 2); c.lineTo(-19, -18); c.lineTo(-9, -8); c.lineTo(0, -22); c.lineTo(9, -8); c.lineTo(19, -18); c.lineTo(17, 2); c.closePath(); c.fill(); c.strokeStyle = '#b8860b'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#e8325a'; c.beginPath(); c.arc(0, -5, 3.5, 0, TAU); c.fill(); break;
      case 3: c.fillStyle = '#58c04a'; c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(-18, -14, 4, -28); c.quadraticCurveTo(14, -10, 0, 2); c.fill(); c.strokeStyle = '#2f7a28'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(0, -12, 4, -26); c.stroke(); break;
      case 4: c.fillStyle = hsl((hue + 200) % 360, 65, 52); c.beginPath(); c.ellipse(0, 0, r * .62, r * .5, 0, Math.PI, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(-r * .64, -4, r * 1.28, 8); c.beginPath(); c.arc(0, -r * .55, 7, 0, TAU); c.fill(); break;
      case 5: c.fillStyle = '#e8c56a'; c.beginPath(); c.ellipse(0, 2, r * 1.05, 7, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, -4, r * .5, r * .38, 0, Math.PI, TAU); c.fill(); c.fillStyle = '#d0453a'; c.fillRect(-r * .5, -5, r, 5); break;
      case 6: c.fillStyle = '#ffd0c4'; c.beginPath(); c.moveTo(0, 2); for (let i = 0; i <= 6; i++) { const an = Math.PI + i * Math.PI / 6; c.lineTo(Math.cos(an) * 18, Math.sin(an) * 18 + 2); } c.closePath(); c.fill(); c.strokeStyle = '#e48f7f'; c.lineWidth = 1.5; for (let i = 1; i < 6; i++) { const an = Math.PI + i * Math.PI / 6; c.beginPath(); c.moveTo(0, 2); c.lineTo(Math.cos(an) * 17, Math.sin(an) * 17 + 2); c.stroke(); } break;
      case 7: c.fillStyle = '#f2b632'; c.beginPath(); c.ellipse(0, 0, 13, 9, 0, Math.PI, TAU); c.fill(); c.fillStyle = '#e04848'; c.fillRect(-1.5, -18, 3, 10); c.save(); c.translate(0, -18); c.scale(Math.cos(t * 18), 1); c.fillStyle = '#3aa0e0'; c.fillRect(-18, -2.5, 36, 5); c.restore(); break;
      case 8: c.strokeStyle = hsl(hue, 50, 30); c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(12, -12, 6, -24); c.stroke(); { const g = c.createRadialGradient(6, -26, 1, 6, -26, 16); g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(.35, 'rgba(255,220,110,.9)'); g.addColorStop(1, 'rgba(255,200,80,0)'); c.fillStyle = g; c.beginPath(); c.arc(6, -26, 16, 0, TAU); c.fill(); } break;
      case 9: c.fillStyle = '#222033'; c.beginPath(); c.moveTo(-r * 1.0, 2); c.quadraticCurveTo(-r * .5, -r * .9, 0, -r * .5); c.quadraticCurveTo(r * .5, -r * .9, r * 1.0, 2); c.quadraticCurveTo(0, -6, -r, 2); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -r * .32, 4.5, 0, TAU); c.fill(); c.fillStyle = '#ffcc33'; c.fillRect(-r * .8, -3, r * 1.6, 2.5); break;
    }
    c.restore();
    c.restore();
  }
  function star(c, x, y, R, r, n) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const rr = i % 2 ? r : R, an = i * Math.PI / n - Math.PI / 2; c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } c.closePath(); }
  return { OPTS, PRESETS, draw, random, sanitize, star, color: a => OPTS.hue[a.hue] ?? 0 };
})();
