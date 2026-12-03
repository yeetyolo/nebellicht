/* ============ Minigame registry + shared 3D/2D helpers ============ */
const LW = 1920, LH = 1080;
const MG = {
  list: [], reg(d) { this.list.push(d); return d; }, get(id) { return this.list.find(m => m.id === id); },
  m(x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) { return M4.trs(new Float32Array(16), x, y, z, ry, rx, rz, sx, sy, sz); },
  // box with its base at y
  box(x, y, z, w, h, d, o = {}) { const tt = o.t ?? .9; R3.draw(o.cham ? PROPS.M.cubeC : PROPS.M.cube, this.m(x, y + h / 2, z, o.ry || 0, w, h, d), { tint: o.tint || [tt, tt, tt, 1], emis: o.emis, noCast: o.noCast }); },
  cyl(x, y, z, r, h, o = {}) { const tt = o.t ?? .9; R3.draw(PROPS.M.cyl, this.m(x, y, z, o.ry || 0, r, h, r), { tint: o.tint || [tt, tt, tt, 1], emis: o.emis, noCast: o.noCast }); },
  ball(x, y, z, r, o = {}) { const tt = o.t ?? .9; R3.draw(PROPS.M.sphere, this.m(x, y, z, 0, r), { tint: o.tint || [tt, tt, tt, 1], emis: o.emis, noCast: o.noCast }); },
  disc(x, y, z, r, rgba) { R3.glow(PROPS.M.glowDisc, this.m(x, y, z, 0, r), { tint: rgba }); },
  col(p, k = 1) { const c = AV.rgb(p.col); return [c[0] * k, c[1] * k, c[2] * k]; },
  colA(p, a = 1) { const c = AV.rgb(p.col); return [c[0], c[1], c[2], a]; },
  pastel(p, k = .55) { const c = AV.rgb(p.col); return [lerp(.92, c[0], k), lerp(.92, c[1], k), lerp(.92, c[2], k), 1]; },
  // base lighting for arenas: moonlit clay + player lights
  env(cam, lights = [], o = {}) {
    return Object.assign({ cam, lights, sky: [.7, .7, .7], gnd: [.42, .41, .4], sunCol: [.62, .6, .56], sunDir: [-.4, -1, -.35], bg: [.93, .91, .87], paperCol: [.95, .93, .89], exposure: 1.05, shadowCenter: [0, 0, 0], shadowR: 1100, bloom: .2, bloomTh: .92, ink: .6, inkCol: [.3, .28, .27], sat: 1.05, vig: .25, grain: .018, edgeUnits: 10 }, o);
  },
  // city backdrop far below an arena (rooftop feeling)
  skyline(seed = 1, R = 1500, y0 = -600, n = 40) {
    let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) { const a = r() * TAU, d = R * (.7 + r() * .5); const x = Math.cos(a) * d, z = Math.sin(a) * d * .8; const h = 200 + r() * 500; const t = .25 + r() * .3; this.box(x, y0, z, 90 + r() * 120, h, 90 + r() * 120, { t, noCast: true }); }
  },
  // 2D top HUD chips
  chips(c, players, valFn, opts = {}) {
    const n = players.length, w = Math.min(220, (LW - 120) / n - 12), y = opts.y ?? 18, x0 = LW / 2 - (n * (w + 12) - 12) / 2;
    players.forEach((p, i) => {
      const x = x0 + i * (w + 12); const out = opts.out && opts.out(p); c.globalAlpha = out ? .4 : 1;
      G.panel(c, x, y, w, 58, 4, 'rgba(255,253,248,.94)', 'rgba(40,30,20,.14)'); c.fillStyle = pRGBs(p.col); c.fillRect(x, y, 6, 58);
      G.text(c, p.name.toUpperCase(), x + 18, y + 20, 19, '#1c1b1a', 'left', null);
      G.m(c, String(valFn(p)), x + 18, y + 42, 20, pRGBs(p.col, 36));
      if (p.bot) G.m(c, 'BOT', x + w - 10, y + 18, 11, 'rgba(0,0,0,.4)', 'right');
      c.globalAlpha = 1;
    });
  },
  timer(c, left, total, x = LW - 90, y = 140) {
    c.save(); c.translate(x, y); c.fillStyle = 'rgba(255,253,248,.94)'; c.beginPath(); c.arc(0, 0, 46, 0, TAU); c.fill();
    c.strokeStyle = left < 5 ? '#d0333f' : '#1c1b1a'; c.lineWidth = 7; c.lineCap = 'butt'; c.beginPath(); c.arc(0, 0, 38, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(left / total, 0, 1)); c.stroke();
    G.m(c, String(Math.ceil(Math.max(0, left))), 0, 2, 32, '#1c1b1a', 'center'); c.restore();
  },
  // labels turn towards the player's seat at the table, so everyone can read their own name
  label(c, p, x, y, sub) { if (p.seat) { c.save(); c.translate(x, y); c.rotate(SEAT_ANG[p.seat]); this.label0(c, p, 0, 0, sub); c.restore(); } else this.label0(c, p, x, y, sub); },
  label0(c, p, x, y, sub) { c.font = `700 15px ${FONT_T}`; const w = c.measureText(p.name).width + 18; G.rr(c, x - w / 2, y - 12, w, 24, 4); c.fillStyle = 'rgba(255,253,248,.92)'; c.fill(); c.fillStyle = pRGBs(p.col, 45); c.fillRect(x - w / 2, y + 10, w, 3); G.t(c, p.name, x, y + 1, 15, '#1c1b1a', 'center', 700); if (sub) G.text(c, sub, x, y + 28, 16, '#1c1b1a', 'center', 'rgba(255,253,248,.9)', 600, FONT_T); },
  rankBy(players, key, desc = true) {
    const s = players.slice().sort((a, b) => desc ? key(b) - key(a) : key(a) - key(b)); const g = [];
    for (const p of s) { const last = g[g.length - 1]; if (last && key(last[0]) === key(p)) last.push(p); else g.push([p]); }
    return g.map(x => x.map(p => p.id));
  },
  // circle-circle push apart (2D xz), returns impact speed
  collide(a, b, ra, rb, bounce = 1.4) {
    const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), m = ra + rb; if (d >= m || d < .001) return 0;
    const nx = dx / d, nz = dz / d, pen = m - d; a.x -= nx * pen / 2; a.z -= nz * pen / 2; b.x += nx * pen / 2; b.z += nz * pen / 2;
    const rv = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz; if (rv > 0) return 0; const j = -bounce * rv / 2;
    a.vx -= nx * j; a.vz -= nz * j; b.vx += nx * j; b.vz += nz * j; return -rv;
  },
  // simple bot steering toward a point, writes p.ax
  steer(p, tx, tz, x, z, noise = .2) { const dx = tx - x, dz = tz - z, d = Math.hypot(dx, dz) || 1; p.ax = { x: clamp(dx / d + rnd(-noise, noise), -1, 1), y: clamp(dz / d + rnd(-noise, noise), -1, 1), f: 0, b: 0 }; },
  // recurring props from the board world, so things are recognised across games (the 🥫 Dose, Pfandflasche, Döner, Hit-Cola, Karton)
  prop(k, x, y, z, s = 1, o = {}) {
    const ry = o.ry || 0, nc = { noCast: o.noCast };
    if (k === 'can') { this.cyl(x, y, z, 6 * s, 16 * s, { tint: [.86, .2, .18, 1], ...nc }); this.cyl(x, y + 6 * s, z, 6.2 * s, 4 * s, { tint: [.97, .96, .92, 1], ...nc }); this.cyl(x, y + 16 * s, z, 5 * s, 1.2 * s, { t: .75, ...nc }); }
    else if (k === 'gold') { this.cyl(x, y, z, 6 * s, 16 * s, { tint: [1, .8, .2, 1], emis: [.35, .25, 0], ...nc }); }
    else if (k === 'bottle') { this.cyl(x, y, z, 5 * s, 18 * s, { tint: [.35, .62, .4, 1], ...nc }); this.cyl(x, y + 18 * s, z, 2.2 * s, 8 * s, { tint: [.35, .62, .4, 1], ...nc }); this.cyl(x, y + 7 * s, z, 5.2 * s, 5 * s, { tint: [.96, .94, .86, 1], ...nc }); }
    else if (k === 'cola') { this.cyl(x, y, z, 5 * s, 20 * s, { tint: [.22, .14, .12, 1], ...nc }); this.cyl(x, y + 8 * s, z, 5.2 * s, 5 * s, { tint: [.9, .2, .2, 1], ...nc }); this.cyl(x, y + 20 * s, z, 2 * s, 5 * s, { tint: [.9, .2, .2, 1], ...nc }); }
    else if (k === 'doner') { R3.draw(PROPS.M.cyl, this.m(x, y, z, ry, 7 * s, 22 * s, 7 * s), { tint: [.78, .55, .3, 1], ...nc }); this.cyl(x, y + 22 * s, z, 1.2 * s, 6 * s, { t: .6, ...nc }); }
    else if (k === 'box') { this.box(x, y, z, 20 * s, 26 * s, 8 * s, { tint: [.95, .78, .3, 1], ry, ...nc }); this.box(x, y + 10 * s, z + 4.1 * s, 14 * s, 8 * s, .4, { tint: [.85, .25, .2, 1], ry, ...nc }); }
    else if (k === 'milk') { this.box(x, y, z, 10 * s, 20 * s, 10 * s, { tint: [.97, .97, .95, 1], ry, ...nc }); this.box(x, y + 6 * s, z + 5.1 * s, 10 * s, 5 * s, .4, { tint: [.3, .5, .85, 1], ry, ...nc }); R3.draw(PROPS.M.cube, this.m(x, y + 22 * s, z, ry, 10 * s, 4 * s, 7 * s, .0, .7), { tint: [.97, .97, .95, 1], ...nc }); }
  },
  // camera markers (Duck-Hunt style): 4 coloured squares in the tablet corners; the phone camera finds them and knows where it points
  MARK: [{ k: 'tl', x: 76, y: 76, c: '#ff00c8' }, { k: 'tr', x: LW - 76, y: 76, c: '#00e5ff' }, { k: 'br', x: LW - 76, y: LH - 76, c: '#ffe600' }, { k: 'bl', x: 76, y: LH - 76, c: '#5dff00' }],
  markers(c) { for (const m of this.MARK) { c.fillStyle = '#fff'; c.fillRect(m.x - 74, m.y - 74, 148, 148); c.fillStyle = '#000'; c.fillRect(m.x - 70, m.y - 70, 140, 140); c.fillStyle = m.c; c.fillRect(m.x - 34, m.y - 34, 68, 68); } },
  // css px of the 3D canvas <-> LW space (the 2D overlay is letterboxed to LW x LH)
  lbox() { const s = Math.min(R3.cw / LW, R3.ch / LH); return { s, ox: (R3.cw - LW * s) / 2, oy: (R3.ch - LH * s) / 2 }; },
  toPt(cx, cy) { const b = this.lbox(); return { x: (cx - b.ox) / b.s / LW, y: (cy - b.oy) / b.s / LH }; },
  // phone pointer ("Zeiger"): p.pt = {x,y} in 0..1 of the tablet screen
  ptUI(o = {}) { return Object.assign({ type: 'point', k: 'pt' }, o); },
  ptScreen(p) { const q = p.ps || p.pt; return q ? [q.x * LW, q.y * LH] : null; },
  ptGround(p, y = 0) { const q = p.ps || p.pt; if (!q) return null; const b = this.lbox(); return R3.unproject(b.ox + q.x * LW * b.s, b.oy + q.y * LH * b.s, y); },
  // crosshair on the 2D overlay (LW x LH space)
  cursor(c, p, x, y, o = {}) {
    const col = pRGBs(p.col), r = o.r || 26; c.save(); c.translate(x, y); if (p.seat) c.rotate(SEAT_ANG[p.seat]);
    c.lineWidth = 7; c.strokeStyle = 'rgba(28,27,26,.85)'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.lineWidth = 4; c.strokeStyle = col; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    for (let k = 0; k < 4; k++) { c.rotate(Math.PI / 2); c.lineWidth = 6; c.strokeStyle = 'rgba(28,27,26,.85)'; c.beginPath(); c.moveTo(r - 8, 0); c.lineTo(r + 12, 0); c.stroke(); c.lineWidth = 3; c.strokeStyle = col; c.beginPath(); c.moveTo(r - 8, 0); c.lineTo(r + 12, 0); c.stroke(); }
    if (o.fire) { c.fillStyle = col; c.beginPath(); c.arc(0, 0, r * .55, 0, TAU); c.fill(); }
    c.fillStyle = '#1c1b1a'; c.beginPath(); c.arc(0, 0, 3.5, 0, TAU); c.fill();
    if (o.name !== false) { c.font = `700 15px ${FONT_T}`; const w = c.measureText(p.name).width + 14; G.rr(c, r + 6, -r - 16, w, 22, 4); c.fillStyle = col; c.fill(); G.t(c, p.name, r + 13, -r - 4, 15, '#1c1b1a', 'left', 700); }
    if (p.pt && !p.pt.on && !p.bot && o.hint !== false) G.t(c, 'Handy zeigen?', 0, r + 24, 14, '#1c1b1a', 'center', 600);
    c.restore();
  },
  padUI(mode, o = {}) { return Object.assign({ type: 'pad', mode }, o); }
};
