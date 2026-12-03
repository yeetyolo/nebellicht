/* ============ Shared drawing helpers, particles, floating text ============ */
const FONT_D = '"Baloo 2", "Nunito", system-ui, sans-serif';
const FONT_B = 'Nunito, system-ui, sans-serif';
const G = {
  text(c, s, x, y, size = 32, col = '#fff', align = 'center', stroke = 'rgba(10,20,50,.65)', weight = 800, font = FONT_D) {
    c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle';
    if (stroke) { c.lineJoin = 'round'; c.lineWidth = Math.max(3, size * .16); c.strokeStyle = stroke; c.strokeText(s, x, y); }
    c.fillStyle = col; c.fillText(s, x, y);
  },
  rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); },
  panel(c, x, y, w, h, r = 22, fill = 'rgba(16,24,58,.78)', border = 'rgba(255,255,255,.18)') {
    c.save(); c.shadowColor = 'rgba(0,0,30,.35)'; c.shadowBlur = 24; c.shadowOffsetY = 8; G.rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill(); c.restore();
    G.rr(c, x, y, w, h, r); c.lineWidth = 2; c.strokeStyle = border; c.stroke();
  },
  wrap(c, s, x, y, maxW, lh, size, col = '#fff', align = 'center', weight = 700, font = FONT_B) {
    c.font = `${weight} ${size}px ${font}`; const words = String(s).split(' '); const lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line);
    lines.forEach((l, i) => G.text(c, l, x, y + i * lh, size, col, align, null, weight, font)); return lines.length;
  },
  lines(c, s, maxW, size, weight = 700, font = FONT_B) { c.font = `${weight} ${size}px ${font}`; let n = 1, line = ''; for (const w of String(s).split(' ')) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { n++; line = w; } else line = t; } return n; },
  // countdown / big announce
  big(c, s, t, W, H, col = '#ffe14a') { const k = ease.back(clamp(t * 3, 0, 1)); c.save(); c.translate(W / 2, H / 2); c.scale(k, k); G.text(c, s, 0, 0, 150, col, 'center', 'rgba(20,10,60,.8)', 900); c.restore(); },
  rays(c, x, y, r, t, col = 'rgba(255,240,180,.18)', n = 14) { c.save(); c.translate(x, y); c.rotate(t * .3); c.fillStyle = col; for (let i = 0; i < n; i++) { c.rotate(TAU / n); c.beginPath(); c.moveTo(0, 0); c.lineTo(r, -r * .12); c.lineTo(r, r * .12); c.fill(); } c.restore(); },
  shell(c, x, y, s = 1) { // currency icon: scallop shell
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#ffcf6b'; c.beginPath(); c.moveTo(0, 9); for (let i = 0; i <= 8; i++) { const a = Math.PI + i * Math.PI / 8; c.lineTo(Math.cos(a) * 11, Math.sin(a) * 11 + 2); } c.closePath(); c.fill(); c.strokeStyle = '#d98d2b'; c.lineWidth = 1.4; c.stroke(); for (let i = 1; i < 8; i++) { const a = Math.PI + i * Math.PI / 8; c.beginPath(); c.moveTo(0, 8); c.lineTo(Math.cos(a) * 10, Math.sin(a) * 10 + 2); c.stroke(); } c.fillStyle = '#e8a640'; c.fillRect(-3, 7, 6, 4); c.restore();
  },
  shard(c, x, y, s = 1, t = 0) { // Lichtsplitter crystal
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * 2) * .08);
    const g = c.createRadialGradient(0, 0, 2, 0, 0, 28); g.addColorStop(0, 'rgba(255,255,220,.8)'); g.addColorStop(1, 'rgba(255,230,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 28, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(0, -18); c.lineTo(9, -4); c.lineTo(6, 14); c.lineTo(-6, 14); c.lineTo(-9, -4); c.closePath();
    const g2 = c.createLinearGradient(-9, -18, 9, 14); g2.addColorStop(0, '#fffbe0'); g2.addColorStop(.5, '#ffe66b'); g2.addColorStop(1, '#ffae2b'); c.fillStyle = g2; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.moveTo(0, -18); c.lineTo(0, 14); c.moveTo(-9, -4); c.lineTo(9, -4); c.stroke(); c.restore();
  }
};
const FX = {
  parts: [], texts: [],
  burst(x, y, n, col, sp = 200, life = .8, size = 6, grav = 300, kind = 'dot') { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(sp * .3, sp); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .3, life, t: 0, col: typeof col === 'function' ? col() : col, size: rnd(size * .5, size), grav, kind, r: rnd(TAU) }); } },
  confetti(x, y, n = 60) { this.burst(x, y, n, () => hsl(irnd(0, 359), 90, 60), 500, 2.2, 9, 380, 'conf'); },
  float(x, y, s, col = '#fff', size = 40) { this.texts.push({ x, y, s, col, size, t: 0 }); },
  update(dt) {
    this.parts = this.parts.filter(p => { p.t += dt; p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .99; p.r += dt * 8; return p.t < p.life; });
    this.texts = this.texts.filter(t => (t.t += dt) < 1.6);
  },
  draw(c) {
    for (const p of this.parts) {
      const a = 1 - p.t / p.life; c.globalAlpha = a; c.fillStyle = p.col;
      if (p.kind === 'conf') { c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); c.restore(); }
      else if (p.kind === 'star') { AV.star(c, p.x, p.y, p.size, p.size * .45, 5); c.fill(); }
      else { c.beginPath(); c.arc(p.x, p.y, p.size * (0.4 + a * .6), 0, TAU); c.fill(); }
    }
    c.globalAlpha = 1;
    for (const t of this.texts) { const k = ease.out(Math.min(1, t.t * 3)); c.globalAlpha = 1 - Math.max(0, t.t - 1) / .6; G.text(c, t.s, t.x, t.y - k * 60, t.size * (0.6 + k * .4), t.col); }
    c.globalAlpha = 1;
  },
  clear() { this.parts = []; this.texts = []; }
};
