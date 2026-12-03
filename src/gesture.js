/* ============ GES: animated phone-gesture tutorials (used on tablet intro + phone) ============ */
const GES = {
  L: {
    tap: 'Tippen. So schnell du kannst.', shake: 'Handy schütteln. Kräftig. Festhalten!', tilt: 'Handy kippen zum Lenken', stick: 'Daumen-Stick zum Bewegen, Knopf für Action',
    drive: 'Links lenken, rechts Gas. Item-Knopf oben.', brawl: 'Stick bewegen · A schlagen · B springen', aim: 'Ziehen zum Zielen, loslassen zum Feuern', abcd: 'Antwort antippen. Schnell sein lohnt sich.',
    type: 'Tippen auf der Tastatur. Kreativ sein.', vote: 'Favoriten antippen', swipe: 'Wischen!', hold: 'Gedrückt halten … und im richtigen Moment loslassen', number: 'Zahl eintippen und abschicken', deal: 'Teilen oder Abzocken. Geheim.', paint: 'Stick bewegen, Spur sprühen. Knopf = Sprint', touch: 'Finger aufs Handy. Dein Finger ist deine Figur.', sing: 'Ton anhören, dann ins Handy summen. Gleiche Höhe!', blow: 'Ins Mikro pusten! (Ohne Mikro: tippen)', point: 'Handy wie eine Fernbedienung aufs Tablet richten. A = Aktion', shoot: 'Stick = Fadenkreuz · FEUER gedrückt halten', dig: 'Stick laufen · GRABEN hämmern!', fly: 'Handy flach halten und kippen: hoch, runter, links, rechts', ar: 'Kamera aufs Tablet richten, alle vier Farb-Ecken ins Bild. Dann tippen.'
  },
  label(k) { return this.L[k] || 'Schau aufs Handy'; },
  phone(c, w, h) { G.rr(c, -w / 2, -h / 2, w, h, w * .16); c.fillStyle = '#0c0c0e'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#f2efe8'; c.stroke(); G.rr(c, -w / 2 + 8, -h / 2 + 18, w - 16, h - 36, w * .09); c.fillStyle = '#1c1c20'; c.fill(); c.fillStyle = '#f2efe8'; c.fillRect(-12, -h / 2 + 8, 24, 4); },
  finger(c, x, y, press) {
    c.save(); c.translate(x, y); const s = press ? .9 : 1; c.scale(s, s);
    c.fillStyle = '#f2efe8'; c.strokeStyle = '#0c0c0e'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-15, 0); c.lineTo(-15, 80); c.quadraticCurveTo(-15, 110, 0, 115); c.quadraticCurveTo(15, 110, 15, 80); c.lineTo(15, 0); c.arc(0, 0, 15, 0, Math.PI, true); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-8, 4); c.quadraticCurveTo(0, -6, 8, 4); c.stroke();
    if (press) { c.strokeStyle = 'rgba(242,239,232,.8)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * .7; c.beginPath(); c.moveTo(Math.cos(a) * 26, Math.sin(a) * 26 - 4); c.lineTo(Math.cos(a) * 38, Math.sin(a) * 38 - 4); c.stroke(); } }
    c.restore();
  },
  btn(c, x, y, r, label, on) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = on ? '#f2efe8' : '#2a2a30'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#f2efe8'; c.stroke(); if (label) G.text(c, label, x, y + 1, r * .9, on ? '#0c0c0e' : '#f2efe8', 'center', null); },
  draw(c, k, t, x, y, s = 1, ctx = 'tablet') { const od = G.onDark; G.onDark = true; try { this._draw(c, k, t, x, y, s, ctx); } finally { G.onDark = od; } },
  _draw(c, k, t, x, y, s = 1, ctx = 'tablet') {
    c.save(); c.translate(x, y); c.scale(s, s); const W = 150, H = 280;
    const lines = (a, n = 3, r = 120) => { c.strokeStyle = 'rgba(242,239,232,.7)'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const aa = a + (i - (n - 1) / 2) * .35; c.beginPath(); c.arc(0, 0, r + i * 12, aa - .15, aa + .15); c.stroke(); } };
    switch (k) {
      case 'shake': { const sh = Math.sin(t * 22) * 22 * (Math.sin(t * 2) > -.3 ? 1 : 0); c.save(); c.translate(sh, Math.abs(sh) * .2); c.rotate(sh * .012); this.phone(c, W, H); this.die(c, 0, 0, t); c.restore(); if (Math.abs(sh) > 10) { lines(0, 3, 110); lines(Math.PI, 3, 110); } break; }
      case 'tilt': { const a = Math.sin(t * 1.6) * .45; c.save(); c.rotate(a); this.phone(c, H * .9, W * .9); c.fillStyle = '#f2efe8'; c.beginPath(); c.arc(Math.sin(t * 1.6) * 60, 0, 12, 0, TAU); c.fill(); c.restore(); G.t(c, '↺', -150, 0, 40, '#f2efe8', 'center'); G.t(c, '↻', 150, 0, 40, '#f2efe8', 'center'); break; }
      case 'drive': { c.save(); this.phone(c, H * 1.05, W * .95); c.restore(); const st = Math.sin(t * 2) * 30; c.strokeStyle = '#f2efe8'; c.lineWidth = 3; c.beginPath(); c.arc(-70, 10, 34, 0, TAU); c.stroke(); c.beginPath(); c.arc(-70 + st, 10, 14, 0, TAU); c.fillStyle = '#f2efe8'; c.fill(); const g = (t * 1.3) % 1 < .6; this.btn(c, 80, 20, 26, 'GAS', g); this.btn(c, 60, -36, 16, '★', (t * .7) % 1 < .15); this.finger(c, -70 + st, 30, true); this.finger(c, 80, 40, g); break; }
      case 'stick': case 'paint': case 'brawl': case 'shoot': case 'dig': {
        this.phone(c, H * 1.05, W * .95); const a = t * 2.2; const sx = Math.cos(a) * 24, sy = Math.sin(a) * 24;
        c.strokeStyle = '#f2efe8'; c.lineWidth = 3; c.beginPath(); c.arc(-70, 8, 36, 0, TAU); c.stroke(); c.beginPath(); c.arc(-70 + sx, 8 + sy, 15, 0, TAU); c.fillStyle = '#f2efe8'; c.fill();
        const p1 = (t * 1.6) % 1 < .25, p2 = (t * 1.1 + .5) % 1 < .2;
        if (k === 'brawl') { this.btn(c, 92, 26, 22, 'A', p1); this.btn(c, 52, -18, 18, 'B', p2); this.finger(c, 92, 44, p1); }
        else if (k === 'dig') { const pp = (t * 8) % 1 < .5; this.btn(c, 80, 14, 26, '⛏', pp); this.finger(c, 80, 34, pp); }
        else if (k === 'shoot') { this.btn(c, 80, 14, 30, '●', true); this.finger(c, 80, 34, true); }
        else { this.btn(c, 80, 14, 26, k === 'paint' ? '»' : '!', p1); this.finger(c, 80, 34, p1); }
        this.finger(c, -70 + sx, 28 + sy, true); break;
      }
      case 'aim': {
        this.phone(c, W, H); const u = (t * .6) % 1; const pull = u < .7 ? ease.out(u / .7) : 0; const ang = Math.sin(t * .9) * .5;
        const fx = Math.sin(ang) * pull * 80, fy = 40 + Math.cos(ang) * pull * 80;
        c.strokeStyle = 'rgba(242,239,232,.85)'; c.lineWidth = 3; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(0, 40); c.lineTo(-fx * 1.2, 40 - (fy - 40) * 1.2); c.stroke(); c.setLineDash([]);
        c.beginPath(); c.arc(0, 40, 10, 0, TAU); c.fillStyle = '#f2efe8'; c.fill(); this.finger(c, fx, fy, u < .7);
        if (u > .7 && u < .85) { c.fillStyle = '#fff'; c.beginPath(); c.arc(-fx * 0 + 0, 40 - (u - .7) * 900, 8, 0, TAU); c.fill(); }
        break;
      }
      case 'tap': case 'hold': {
        this.phone(c, W, H); const p = k === 'tap' ? (t * 5) % 1 < .45 : (t * .5) % 1 < .75; this.btn(c, 0, 20, 48, k === 'tap' ? 'TAP' : 'HOLD', p);
        if (k === 'hold') { const u = (t * .5) % 1; c.strokeStyle = '#f2efe8'; c.lineWidth = 5; c.beginPath(); c.arc(0, 20, 60, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, u / .75)); c.stroke(); }
        this.finger(c, 0, 46 + (p ? 0 : 14), p); break;
      }
      case 'abcd': case 'vote': case 'deal': {
        this.phone(c, W, H); const sel = Math.floor(t * 1.2) % 4; const labels = k === 'deal' ? ['TEILEN', 'ABZOCKEN'] : ['A', 'B', 'C', 'D'];
        labels.forEach((l, i) => { const y = -70 + i * (k === 'deal' ? 80 : 44) + (k === 'deal' ? 20 : 0); G.rr(c, -55, y - 16, 110, k === 'deal' ? 56 : 34, 6); c.fillStyle = i === sel % labels.length ? '#f2efe8' : '#2a2a30'; c.fill(); G.text(c, l, 0, y + (k === 'deal' ? 12 : 1), k === 'deal' ? 18 : 20, i === sel % labels.length ? '#0c0c0e' : '#f2efe8', 'center', null); });
        const ty = -70 + (sel % labels.length) * (k === 'deal' ? 80 : 44) + (k === 'deal' ? 30 : 0); this.finger(c, 30, ty + 10, (t * 1.2) % 1 < .4); break;
      }
      case 'type': case 'number': {
        this.phone(c, W, H); const txt = k === 'number' ? '1337' : 'KATZE KAUFT SPÄTI'; const n = Math.floor((t * 6) % (txt.length + 8)); G.rr(c, -60, -100, 120, 34, 4); c.fillStyle = '#f2efe8'; c.fill(); G.m(c, txt.slice(0, Math.min(n, 9)) + ((t * 3) % 1 < .5 ? '|' : ''), -54, -82, 14, '#0c0c0e');
        for (let r = 0; r < 3; r++) for (let q = 0; q < (k === 'number' ? 3 : 5); q++) { const kw = k === 'number' ? 32 : 20; const kx = -((k === 'number' ? 3 : 5) * (kw + 4)) / 2 + q * (kw + 4); G.rr(c, kx, -10 + r * 36, kw, 30, 4); c.fillStyle = '#3a3a40'; c.fill(); }
        const ki = n % 7; this.finger(c, -40 + (ki * 23) % 90, 10 + (ki % 3) * 36, (t * 6) % 1 < .5); break;
      }
      case 'touch': { this.phone(c, W, H); const fx = Math.sin(t * 1.3) * 40, fy = Math.cos(t * 1.7) * 60; c.strokeStyle = 'rgba(242,239,232,.5)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 20; i++) { const tt = t - i * .05; c.lineTo(Math.sin(tt * 1.3) * 40, Math.cos(tt * 1.7) * 60); } c.stroke(); this.finger(c, fx, fy, true); break; }
      case 'sing': case 'blow': {
        this.phone(c, W, H); c.fillStyle = '#f2efe8'; G.rr(c, -14, 40, 28, 46, 14); c.fill(); c.fillRect(-2, 86, 4, 16);
        c.strokeStyle = 'rgba(242,239,232,.8)'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { const r = 30 + ((t * 40 + i * 20) % 60); c.globalAlpha = 1 - r / 90; c.beginPath(); c.arc(0, 62, r, -Math.PI * .85, -Math.PI * .15); c.stroke(); } c.globalAlpha = 1;
        if (k === 'sing') { G.text(c, '♪', -40 + Math.sin(t * 3) * 6, -60, 44, '#f2efe8', 'center', null); G.text(c, '♫', 36, -90 + Math.cos(t * 2.5) * 6, 36, '#f2efe8', 'center', null); }
        else { for (let i = 0; i < 4; i++) { const u = (t * .9 + i / 4) % 1; c.globalAlpha = 1 - u; c.beginPath(); c.arc(Math.sin(i * 2 + t) * 10, -10 - u * 110, 6 + u * 10, 0, TAU); c.stroke(); } c.globalAlpha = 1; }
        break;
      }
      case 'ar': { G.rr(c, -120, -150, 240, 130, 8); c.strokeStyle = '#f2efe8'; c.lineWidth = 3; c.stroke(); for (const [x, y, col] of [[-110, -140, '#ff00c8'], [100, -140, '#00e5ff'], [100, -40, '#ffe600'], [-110, -40, '#5dff00']]) { c.fillStyle = col; c.fillRect(x, y, 10, 10); } c.save(); c.translate(0, 90); c.rotate(Math.sin(t) * .15); this.phone(c, W * .75, H * .55); c.font = '34px serif'; c.textAlign = 'center'; c.fillText('🥫', Math.sin(t * 1.3) * 20, 10); c.restore(); break; }
      case 'point': { G.rr(c, -120, -150, 240, 130, 8); c.strokeStyle = '#f2efe8'; c.lineWidth = 3; c.stroke(); const px = Math.sin(t * 1.3) * 80, py = -85 + Math.cos(t * 1.7) * 35; c.fillStyle = '#f2efe8'; c.beginPath(); c.arc(px, py, 9, 0, TAU); c.fill(); c.save(); c.translate(0, 110); c.rotate(Math.atan2(px, 195 + py * 0) * .9); c.scale(.55, .55); this.phone(c, W, H); c.restore(); c.setLineDash([5, 7]); c.strokeStyle = 'rgba(242,239,232,.6)'; c.beginPath(); c.moveTo(0, 40); c.lineTo(px, py); c.stroke(); c.setLineDash([]); break; }
      case 'fly': { const ax = Math.sin(t * 1.4) * .35, ay = Math.cos(t * 1.1) * .3; c.save(); c.transform(1, ay * .3, ax * .3, 1, 0, 0); c.rotate(ax); this.phone(c, H * .9, W * .9); c.restore(); G.t(c, '↑', 0, -120, 40, '#f2efe8', 'center'); G.t(c, '↓', 0, 140, 40, '#f2efe8', 'center'); G.t(c, '↺', -170, 0, 40, '#f2efe8', 'center'); G.t(c, '↻', 170, 0, 40, '#f2efe8', 'center'); break; }
      case 'swipe': { this.phone(c, W, H); const u = (t * 1.5) % 1; this.finger(c, lerp(-40, 40, ease.inOut(u)), 30, true); break; }
      default: this.phone(c, W, H);
    }
    c.restore();
  },
  die(c, x, y, t) { c.save(); c.translate(x, y); c.rotate(t * 5); c.fillStyle = '#f2efe8'; c.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; c.lineTo(Math.cos(a) * 30, Math.sin(a) * 30 * .8); } c.closePath(); c.fill(); G.text(c, String(1 + Math.floor(t * 7) % 10), 0, 2, 22, '#0c0c0e', 'center', null); c.restore(); }
};
