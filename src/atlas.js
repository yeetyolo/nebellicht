/* ============ ATLAS: procedurally painted textures (signs, posters, graffiti, windows, icons, dice) ============ */
const FONT_H = '"Anton", "Arial Narrow", Impact, sans-serif';      // headlines (condensed poster)
const FONT_T = '"Space Grotesk", "Segoe UI", system-ui, sans-serif'; // text
const FONT_G = '"Permanent Marker", "Comic Sans MS", cursive';       // graffiti
const FONT_M = '"JetBrains Mono", Consolas, monospace';             // numbers / HUD
const ATLAS = {
  S: 2048, rects: {}, cv: null, c: null, x: 0, y: 0, rowH: 0,
  alloc(name, w, h) { if (this.x + w > this.S) { this.x = 0; this.y += this.rowH + 2; this.rowH = 0; } const r = { x: this.x, y: this.y, w, h }; this.x += w + 2; this.rowH = Math.max(this.rowH, h); this.rects[name] = r; return r; },
  uv(name, sub) { const r = this.rects[name]; if (!r) return null; const S = this.S; if (sub) { return [(r.x + sub[0] * r.w) / S, (r.y + sub[1] * r.h) / S, (r.x + sub[2] * r.w) / S, (r.y + sub[3] * r.h) / S]; } return [r.x / S, r.y / S, (r.x + r.w) / S, (r.y + r.h) / S]; },
  SIGNS: ['SPÄTI', 'HITMARKT', 'DÖNER MIT ALLES', 'PFANDHAUS', 'KIOSK 24/7', 'BAR ZUM SCHATTEN', 'WAXX WASCHSALON', 'HAARMONIE', 'ZOCKERHÖHLE', 'NAGELSTUDIO KRALLE', 'IMBISS HIT', 'SECOND HAND FIRST CLASS', 'WETTBÜRO GLÜCKSRATTE', 'HANDYDOKTOR', 'BÄCKEREI KRÜMEL', 'TATTOO TAUBE', 'KARAOKE KRÄHE', 'CURRY 36,6°'],
  ADS: [
    ['LUMEN', 'Wir bringen Licht.', 'Gegen Gebühr.'], ['HIT FM', 'Mehr Werbung', 'als Musik.'], ['NEU: WASSER', 'Jetzt auch nass.', ''], ['MIETE', 'Auch Vermieter', 'haben Gefühle.'],
    ['VERMISST', 'Sinn des Lebens.', 'Finderlohn: 5 Kohle'], ['BÜRGERMEISTER HAHN', 'Hit bleibt Hit.', 'Kräht seit 1998.'], ['KRÄHE & SÖHNE', 'Bestattungen.', 'Wir lassen Sie nicht hängen.'], ['HIT THE TOWN', 'Heute Nacht.', 'Überall.'],
    ['TAUBENSCHLAG', 'Coworking ab 9,99', 'Krümel inklusive'], ['RATTENRENNEN', 'Jeden Samstag', 'im Kanal 3'], ['HUSTLE COLA', 'Schmeckt nach', 'Montag.'], ['FITNESS', 'Erst mal', 'ein Döner.'], ['FC KIEZ 04', 'Wir steigen ab.', 'Aber mit Stil.'], ['SV HAFEN 07', 'Seit 1907 Zweiter.', 'Nächstes Jahr. Bestimmt.']
  ],
  TAGS: ['HIT', 'RATZ', 'KEIN PLAN', 'OMG', 'TAUBEN SIND DROHNEN', 'MIAU', 'HUSTLE', 'BRB', 'NO SLEEP', 'BOLZ 4 LIFE', 'KRÜMEL', 'WOW', 'LICHT AUS', 'ZU SPÄT', 'NIX', 'KIEZ 04', 'HAFEN ULTRAS'],
  async build() {
    try { await Promise.race([Promise.all([`400 40px ${FONT_H}`, `700 40px ${FONT_T}`, `400 40px ${FONT_G}`, `700 40px ${FONT_M}`].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]); } catch (e) { }
    this.cv = mkCanvas(this.S, this.S); const c = this.c = this.cv.getContext('2d'); c.clearRect(0, 0, this.S, this.S);
    this.windows(); this.signs(); this.ads(); this.tags(); this.icons(); this.dice(); this.misc();
    return this.cv;
  },
  windows() {
    const c = this.c; const styles = [
      { n: 'win_platte', cols: 8, rows: 8, ww: .55, wh: .5, lit: .35 }, { n: 'win_alt', cols: 6, rows: 6, ww: .4, wh: .62, lit: .45 },
      { n: 'win_glass', cols: 10, rows: 12, ww: .9, wh: .78, lit: .3 }, { n: 'win_hall', cols: 6, rows: 3, ww: .8, wh: .35, lit: .15 }];
    for (const s of styles) {
      const r = this.alloc(s.n, 256, 256); const cw = r.w / s.cols, ch = r.h / s.rows;
      for (let i = 0; i < s.cols; i++) for (let j = 0; j < s.rows; j++) {
        const x = r.x + i * cw + cw * (1 - s.ww) / 2, y = r.y + j * ch + ch * (1 - s.wh) / 2, w = cw * s.ww, h = ch * s.wh; const lit = Math.random() < s.lit;
        c.fillStyle = lit ? `hsl(${rnd(32, 48)},${rnd(50, 90)}%,${rnd(62, 80)}%)` : `rgba(18,18,24,1)`; c.fillRect(x, y, w, h);
        if (lit && Math.random() < .5) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x + w * rnd(.1, .6), y + h * .3, w * .25, h * .7); } // silhouette
        if (s.n === 'win_alt') { c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(x + w / 2 - 1, y, 2, h); c.fillRect(x, y + h * .35, w, 2); }
      }
    }
  },
  signs() {
    const c = this.c;
    this.SIGNS.forEach((s, i) => {
      const r = this.alloc('sign' + i, 384, 72); c.fillStyle = i % 3 === 0 ? '#111' : '#f4f1ea'; c.fillRect(r.x, r.y, r.w, r.h);
      c.strokeStyle = i % 3 === 0 ? '#f4f1ea' : '#111'; c.lineWidth = 4; c.strokeRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8);
      c.fillStyle = i % 3 === 0 ? '#fff6d8' : '#111'; c.textAlign = 'center'; c.textBaseline = 'middle';
      let fs = 46; c.font = `400 ${fs}px ${FONT_H}`; while (c.measureText(s).width > r.w - 30 && fs > 14) { fs -= 2; c.font = `400 ${fs}px ${FONT_H}`; }
      c.fillText(s, r.x + r.w / 2, r.y + r.h / 2 + 2);
    });
  },
  ads() {
    const c = this.c;
    this.ADS.forEach((a, i) => {
      const r = this.alloc('ad' + i, 192, 288); const dark = i % 2 === 0;
      c.fillStyle = dark ? '#121214' : '#f3efe6'; c.fillRect(r.x, r.y, r.w, r.h);
      // graphic: big shape
      c.save(); c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip();
      c.fillStyle = dark ? '#f3efe6' : '#121214';
      const k = i % 4; const cx = r.x + r.w / 2, cy = r.y + 110;
      if (k === 0) { c.beginPath(); c.arc(cx, cy, 58, 0, TAU); c.fill(); c.fillStyle = dark ? '#121214' : '#f3efe6'; c.beginPath(); c.arc(cx + 24, cy - 14, 50, 0, TAU); c.fill(); }
      if (k === 1) { for (let j = 0; j < 7; j++) c.fillRect(r.x + 20 + j * 23, cy - 60 + (j % 3) * 14, 12, 120 - (j % 3) * 28); }
      if (k === 2) { c.beginPath(); c.moveTo(cx, cy - 70); c.lineTo(cx + 66, cy + 50); c.lineTo(cx - 66, cy + 50); c.closePath(); c.fill(); }
      if (k === 3) { c.lineWidth = 12; c.strokeStyle = c.fillStyle; for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(cx, cy, 20 + j * 18, 0, TAU); c.stroke(); } }
      c.restore();
      c.fillStyle = dark ? '#fff' : '#111'; c.textAlign = 'center'; c.textBaseline = 'middle';
      let fs = 40; c.font = `400 ${fs}px ${FONT_H}`; while (c.measureText(a[0]).width > r.w - 20) { fs -= 2; c.font = `400 ${fs}px ${FONT_H}`; } c.fillText(a[0], cx, r.y + 205);
      c.font = `700 17px ${FONT_T}`; c.fillText(a[1], cx, r.y + 238); c.font = `500 13px ${FONT_T}`; c.fillText(a[2], cx, r.y + 262);
    });
  },
  tags() {
    const c = this.c;
    this.TAGS.forEach((t, i) => {
      const r = this.alloc('tag' + i, 256, 112); c.save(); c.translate(r.x + r.w / 2, r.y + r.h / 2); c.rotate(rnd(-.12, .12));
      let fs = 64; c.font = `400 ${fs}px ${FONT_G}`; while (c.measureText(t).width > r.w - 24) { fs -= 3; c.font = `400 ${fs}px ${FONT_G}`; }
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      const colored = i % 4 === 1; const fill = colored ? `hsl(${pick([340, 190, 50, 280])},80%,58%)` : (i % 2 ? '#141414' : '#f2f2f2');
      c.lineWidth = fs * .22; c.strokeStyle = i % 2 ? '#f2f2f2' : '#141414'; c.strokeText(t, 0, 0); c.fillStyle = fill; c.fillText(t, 0, 0);
      // drips
      c.fillStyle = fill; for (let k = 0; k < 4; k++) { const x = rnd(-r.w * .35, r.w * .35); c.fillRect(x, fs * .25, 3, rnd(8, 26)); }
      c.restore();
    });
  },
  // space icons: white glyphs on transparent (alpha drives glow)
  ICONS: ['plus', 'minus', 'card', 'event', 'duel', 'shop', 'whirl', 'storm', 'boost', 'start', 'clout', 'street', 'dose', 'kohle', 'cops', 'item', 'tram'],
  icons() {
    const c = this.c;
    for (const n of this.ICONS) {
      const r = this.alloc('ic_' + n, 128, 128); c.save(); c.translate(r.x + 64, r.y + 64); c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      if (n === 'plus') { c.font = `400 70px ${FONT_H}`; c.fillText('+3', 0, 4); }
      if (n === 'minus') { c.font = `400 70px ${FONT_H}`; c.fillText('−3', 0, 4); }
      if (n === 'card') { c.save(); c.rotate(-.2); c.strokeRect(-26, -36, 52, 72); c.restore(); c.save(); c.rotate(.18); c.fillRect(-20, -32, 46, 66); c.restore(); }
      if (n === 'event') { c.beginPath(); c.arc(0, 8, 30, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); c.beginPath(); c.arc(0, 8, 14, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); c.beginPath(); c.arc(0, 8, 6, 0, TAU); c.fill(); c.fillRect(-3, 8, 6, 36); }
      if (n === 'duel') { c.font = `400 64px ${FONT_H}`; c.fillText('VS', 0, 4); }
      if (n === 'shop') { c.beginPath(); c.moveTo(-40, -28); c.lineTo(-28, -28); c.lineTo(-18, 18); c.lineTo(30, 18); c.lineTo(38, -14); c.lineTo(-22, -14); c.stroke(); c.beginPath(); c.arc(-12, 34, 7, 0, TAU); c.arc(24, 34, 7, 0, TAU); c.fill(); }
      if (n === 'whirl') { c.beginPath(); c.arc(0, 0, 40, 0, TAU); c.stroke(); c.font = `400 54px ${FONT_H}`; c.fillText('U', 0, 4); }
      if (n === 'storm') { c.beginPath(); c.moveTo(8, -44); c.lineTo(-22, 6); c.lineTo(2, 6); c.lineTo(-8, 44); c.lineTo(24, -10); c.lineTo(0, -10); c.closePath(); c.fill(); }
      if (n === 'boost') { c.beginPath(); c.moveTo(-10, -44); c.lineTo(10, -44); c.lineTo(10, -22); c.quadraticCurveTo(22, -14, 20, 0); c.lineTo(20, 40); c.lineTo(-20, 40); c.lineTo(-20, 0); c.quadraticCurveTo(-22, -14, -10, -22); c.closePath(); c.fill(); c.fillStyle = '#000'; c.globalCompositeOperation = 'destination-out'; c.fillRect(-14, 2, 28, 16); }
      if (n === 'start') { c.font = `400 44px ${FONT_H}`; c.fillText('LOS', 0, 4); }
      if (n === 'clout') { AV2D.star(c, 0, 0, 46, 20, 5); c.fill(); }
      if (n === 'street') { c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.fill(); }
      if (n === 'dose') { c.fillRect(-18, -20, 36, 62); c.fillRect(-9, -34, 18, 14); c.fillRect(-4, -42, 8, 8); c.beginPath(); c.arc(28, -38, 4, 0, TAU); c.arc(38, -30, 3, 0, TAU); c.arc(36, -46, 3, 0, TAU); c.fill(); c.globalCompositeOperation = 'destination-out'; c.fillRect(-18, 0, 36, 9); }
      if (n === 'kohle') { c.font = `400 76px ${FONT_H}`; c.fillText('€', 0, 6); }
      if (n === 'cops') { c.beginPath(); c.moveTo(-40, 6); c.lineTo(-30, -26); c.quadraticCurveTo(0, -44, 30, -26); c.lineTo(40, 6); c.closePath(); c.fill(); c.fillRect(-46, 8, 92, 12); c.globalCompositeOperation = 'destination-out'; AV2D.star(c, 0, -14, 12, 5, 5); c.fill(); }
      if (n === 'item') { c.font = `400 80px ${FONT_H}`; c.fillText('?', 0, 6); }
      if (n === 'tram') { c.beginPath(); c.arc(0, 0, 40, 0, TAU); c.stroke(); c.font = `400 54px ${FONT_H}`; c.fillText('T', 0, 4); }
      c.restore();
    }
  },
  dice() {
    const c = this.c;
    for (let v = 1; v <= 10; v++) {
      const r = this.alloc('d' + v, 96, 96); c.fillStyle = '#f5f2ea'; c.fillRect(r.x, r.y, r.w, r.h); c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `700 ${v === 10 ? 44 : 54}px ${FONT_M}`; c.fillText(String(v), r.x + 48, r.y + 50); if (v === 6 || v === 9) c.fillRect(r.x + 32, r.y + 80, 32, 5);
    }
  },
  misc() {
    const c = this.c;
    // LUMEN logo (neon)
    let r = this.alloc('lumen', 512, 128); c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(r.x, r.y, r.w, r.h); c.font = `400 100px ${FONT_H}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('LUMEN', r.x + 256, r.y + 66);
    r = this.alloc('splat', 128, 128); c.save(); c.translate(r.x + 64, r.y + 64); c.fillStyle = '#fff'; c.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * TAU, rr = 34 + (k % 2 ? rnd(4, 12) : rnd(14, 26)); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.fill(); for (let k = 0; k < 9; k++) { const a = rnd(TAU), d = rnd(44, 58); c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, rnd(2, 5), 0, TAU); c.fill(); } c.restore();
    r = this.alloc('hitsign', 512, 160); c.fillStyle = '#fff'; c.font = `400 140px ${FONT_H}`; c.fillText('HIT', r.x + 256, r.y + 86);
    r = this.alloc('neon_bar', 256, 64); c.font = `400 48px ${FONT_G}`; c.fillStyle = '#fff'; c.fillText('open 24/7', r.x + 128, r.y + 34);
    r = this.alloc('neon_hearts', 256, 64); c.font = `400 50px ${FONT_G}`; c.fillText('LIEBE & DÖNER', r.x + 128, r.y + 34);
    r = this.alloc('neon_xxx', 256, 64); c.font = `400 52px ${FONT_H}`; c.fillText('HOTEL', r.x + 128, r.y + 34);
    r = this.alloc('neon_bet', 256, 64); c.font = `400 50px ${FONT_G}`; c.fillText('JACKPOT', r.x + 128, r.y + 34);
    // manhole
    r = this.alloc('manhole', 128, 128); c.fillStyle = '#2a2a2e'; c.beginPath(); c.arc(r.x + 64, r.y + 64, 60, 0, TAU); c.fill(); c.strokeStyle = '#4a4a50'; c.lineWidth = 4; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(r.x + 64, r.y + 64, 12 + k * 9, 0, TAU); c.stroke(); } c.fillStyle = '#5a5a60'; c.font = `700 18px ${FONT_M}`; c.fillText('HIT', r.x + 64, r.y + 66);
    // container stencil
    r = this.alloc('container', 256, 96); c.fillStyle = '#d8d6d0'; c.fillRect(r.x, r.y, r.w, r.h); c.fillStyle = '#9a9890'; for (let k = 0; k < 16; k++) c.fillRect(r.x + k * 16, r.y, 6, r.h); c.fillStyle = '#222'; c.font = `400 34px ${FONT_H}`; c.fillText(pick(['KRUMM LOGISTIK', 'HIT CARGO', 'MAERSK? NEE.']), r.x + 128, r.y + 50);
  }
};
// small 2D helper shared by atlas & overlay (star path)
const AV2D = { star(c, x, y, r1, r2, n) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, r = i % 2 ? r2 : r1; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); } };
