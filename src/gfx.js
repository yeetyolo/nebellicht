/* ============ 2D overlay helpers (HUD, banners, floating text) – urban poster style ============ */
const INK = '#0c0c0e', PAPER = '#f2efe8';
const G = {
  text(c, s, x, y, size = 32, col = '#fff', align = 'center', stroke = 'rgba(0,0,0,.55)', weight = 400, font = FONT_H) {
    col = G.fix(col);
    c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle';
    if (stroke && /^rgba\(0,\s*0,\s*0/.test(stroke)) { if (col === '#fff' || col === '#ffffff' || col === '#f2efe8') col = '#1c1b1a'; stroke = 'rgba(255,253,248,.88)'; }
    if (stroke) { c.lineJoin = 'round'; c.lineWidth = Math.max(3, size * .14); c.strokeStyle = stroke; c.strokeText(s, x, y); }
    c.fillStyle = col; c.fillText(s, x, y);
  },
  onDark: false,
  // legibility on paper: map light/neon colors to readable ink equivalents (unless drawing on a dark surface)
  fix(col) { if (G.onDark || typeof col !== 'string') return col; const k = col.toLowerCase(); const M = G._fixM || (G._fixM = { '#fff': '#1c1b1a', '#ffffff': '#1c1b1a', '#f2efe8': '#1c1b1a', '#eee': '#3a3936', '#ddd': '#4a4844', '#ccc': '#55524d', '#aaa': '#6b6862', '#999': '#6b6862', '#9fffb4': '#1f7a3e', '#bfffc8': '#1f7a3e', '#9f9': '#1f7a3e', '#ffd77a': '#9a6a00', '#ffd08a': '#a0600a', '#ff8a92': '#c0303c', '#ff6a6a': '#c0303c', '#ff5a6a': '#c0303c', '#ff6bd0': '#a8307a', '#7fd4ff': '#1f6fa8' }); if (M[k]) return M[k]; const m = /^rgba\(255,\s*255,\s*255,\s*([\d.]+)\)$/.exec(k); if (m) return `rgba(28,27,26,${Math.max(.55, +m[1])})`; return col; },
  t(c, s, x, y, size, col = '#fff', align = 'left', weight = 600) { G.text(c, s, x, y, size, col, align, null, weight, FONT_T); },
  m(c, s, x, y, size, col = '#fff', align = 'left') { G.text(c, s, x, y, size, col, align, null, 700, FONT_M); },
  rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); },
  panel(c, x, y, w, h, r = 6, fill = 'rgba(247,244,237,.95)', border = 'rgba(0,0,0,.08)') {
    c.save(); c.shadowColor = 'rgba(60,50,40,.18)'; c.shadowBlur = 18; c.shadowOffsetY = 5; G.rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill(); c.restore();
    if (border) { G.rr(c, x + .5, y + .5, w - 1, h - 1, r); c.lineWidth = 1; c.strokeStyle = border; c.stroke(); }
  },
  paper(c, x, y, w, h, rot = 0) { // torn paper card
    c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rot); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 18; c.shadowOffsetY = 8;
    c.beginPath(); const n = Math.ceil(w / 14); c.moveTo(-w / 2, -h / 2); for (let i = 0; i <= n; i++) c.lineTo(-w / 2 + i * w / n, -h / 2 + ((i * 7919) % 5) - 2); c.lineTo(w / 2, h / 2); for (let i = n; i >= 0; i--) c.lineTo(-w / 2 + i * w / n, h / 2 + ((i * 104729) % 5) - 2); c.closePath();
    c.fillStyle = PAPER; c.fill(); c.restore();
  },
  wrap(c, s, x, y, maxW, lh, size, col = '#fff', align = 'center', weight = 500, font = FONT_T) {
    col = G.fix(col);
    c.font = `${weight} ${size}px ${font}`; const words = String(s).split(' '); const lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line);
    lines.forEach((l, i) => G.text(c, l, x, y + i * lh, size, col, align, null, weight, font)); return lines.length;
  },
  lines(c, s, maxW, size, weight = 500, font = FONT_T) { c.font = `${weight} ${size}px ${font}`; let n = 1, line = ''; for (const w of String(s).split(' ')) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { n++; line = w; } else line = t; } return n; },
  big(c, s, t, W, H, col = '#1c1b1a', y = H / 2) {
    const k = ease.back(clamp(t * 3, 0, 1)), fade = 1 - clamp((t - .75) * 4, 0, 1); c.save(); c.globalAlpha = fade; c.translate(W / 2, y); c.scale(k, k);
    c.font = `400 110px ${FONT_H}`; const w = Math.max(190, c.measureText(s).width + 90), h = 170;
    c.shadowColor = 'rgba(60,45,30,.22)'; c.shadowBlur = 30; c.shadowOffsetY = 10; G.rr(c, -w / 2, -h / 2, w, h, h / 2); c.fillStyle = 'rgba(255,253,248,.96)'; c.fill(); c.shadowColor = 'transparent';
    c.lineWidth = 3; c.strokeStyle = 'rgba(28,27,26,.85)'; c.stroke();
    G.text(c, s, 0, 6, 110, col, 'center', null, 400); c.restore();
  },
  coin(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#e8e4da'; c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.stroke(); c.fillStyle = '#111'; c.font = `700 11px ${FONT_M}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('€', 0, 1); c.restore(); },
  clout(c, x, y, s = 1, t = 0) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * 2) * .1); const g = c.createRadialGradient(0, 0, 2, 0, 0, 22); g.addColorStop(0, 'rgba(255,250,220,.6)'); g.addColorStop(1, 'rgba(255,250,220,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.fill(); AV2D.star(c, 0, 0, 12, 5.2, 5); c.fillStyle = '#fffaf0'; c.fill(); c.restore(); },
  stripe(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
};
const FX = {
  parts: [], texts: [],
  burst(x, y, n, col, sp = 200, life = .8, size = 6, grav = 300, kind = 'dot') { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(sp * .3, sp); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .3, life, t: 0, col: typeof col === 'function' ? col() : col, size: rnd(size * .5, size), grav, kind, r: rnd(TAU) }); } },
  confetti(x, y, n = 60) { this.burst(x, y, n, () => pick(['#fff', '#fff', '#222', '#ddd', hsl(pick([330, 190, 50]), 90, 60)]), 520, 2.2, 10, 380, 'conf'); },
  float(x, y, s, col = '#fff', size = 40) { this.texts.push({ x, y, s, col, size, t: 0 }); },
  update(dt) {
    this.parts = this.parts.filter(p => { p.t += dt; p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .99; p.r += dt * 8; return p.t < p.life; });
    this.texts = this.texts.filter(t => (t.t += dt) < 1.7);
  },
  draw(c) {
    for (const p of this.parts) {
      const a = 1 - p.t / p.life; c.globalAlpha = a; c.fillStyle = p.col;
      if (p.kind === 'conf') { c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); c.restore(); }
      else if (p.kind === 'star') { AV2D.star(c, p.x, p.y, p.size, p.size * .45, 5); c.fill(); }
      else { c.beginPath(); c.arc(p.x, p.y, p.size * (0.4 + a * .6), 0, TAU); c.fill(); }
    }
    c.globalAlpha = 1;
    for (const t of this.texts) { const k = ease.out(Math.min(1, t.t * 3)); c.globalAlpha = 1 - Math.max(0, t.t - 1.1) / .6; G.text(c, t.s, t.x, t.y - k * 60, t.size * (0.6 + k * .4), t.col, 'center', 'rgba(0,0,0,.8)'); }
    c.globalAlpha = 1;
  },
  clear() { this.parts = []; this.texts = []; }
};
