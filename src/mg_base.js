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
    return Object.assign({ cam, lights, sky: [.78, .77, .74], gnd: [.42, .4, .37], sunCol: [.95, .91, .84], sunDir: [-.45, -1, -.3], bg: [.93, .91, .87], paperCol: [.95, .93, .89], exposure: 1.05, shadowCenter: [0, 0, 0], shadowR: 1100, bloom: .25, bloomTh: .92, ink: .25, inkCol: [.45, .44, .42], sat: 1, vig: .3, grain: .018, edgeUnits: 10 }, o);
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
  label(c, p, x, y, sub) { c.font = `700 15px ${FONT_T}`; const w = c.measureText(p.name).width + 18; G.rr(c, x - w / 2, y - 12, w, 24, 4); c.fillStyle = 'rgba(255,253,248,.92)'; c.fill(); c.fillStyle = pRGBs(p.col, 45); c.fillRect(x - w / 2, y + 10, w, 3); G.t(c, p.name, x, y + 1, 15, '#1c1b1a', 'center', 700); if (sub) G.text(c, sub, x, y + 28, 16, '#1c1b1a', 'center', 'rgba(255,253,248,.9)', 600, FONT_T); },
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
  padUI(mode, o = {}) { return Object.assign({ type: 'pad', mode }, o); }
};
