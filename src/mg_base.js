/* ============ Minigame registry + shared bits ============ */
const LW = 1920, LH = 1080;
const MG = {
  list: [], reg(d) { this.list.push(d); return d; }, get(id) { return this.list.find(m => m.id === id); },
  // top HUD: chips with avatar + value
  hud(c, players, valFn, t, opts = {}) {
    const n = players.length, w = Math.min(230, (LW - 120) / n - 14), y = opts.y ?? 20, x0 = LW / 2 - (n * (w + 14) - 14) / 2;
    players.forEach((p, i) => {
      const x = x0 + i * (w + 14); const out = opts.out && opts.out(p);
      c.globalAlpha = out ? .45 : 1;
      G.panel(c, x, y, w, 64, 32, 'rgba(14,22,52,.8)', pc(p.col, 65, 90, .9));
      AV.draw(c, p.av, x + 34, y + 60, .58, { t, seed: i });
      G.text(c, p.name, x + 66, y + 22, 19, '#fff', 'left', null, 800, FONT_B);
      G.text(c, String(valFn(p)), x + 66, y + 45, 24, pc(p.col, 72, 95), 'left', null, 900);
      if (p.bot) G.text(c, 'BOT', x + w - 12, y + 18, 13, 'rgba(255,255,255,.6)', 'right', null, 800, FONT_B);
      c.globalAlpha = 1;
    });
  },
  timer(c, left, total, x = LW - 90, y = 130) {
    c.save(); c.translate(x, y); c.fillStyle = 'rgba(14,22,52,.8)'; c.beginPath(); c.arc(0, 0, 46, 0, TAU); c.fill();
    c.strokeStyle = left < 5 ? '#ff5a6a' : '#ffe14a'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 38, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(left / total, 0, 1)); c.stroke();
    G.text(c, Math.ceil(Math.max(0, left)), 0, 2, 36, '#fff', 'center', null, 900); c.restore();
  },
  rankBy(players, key, desc = true) { // -> groups
    const s = players.slice().sort((a, b) => desc ? key(b) - key(a) : key(a) - key(b)); const g = [];
    for (const p of s) { const last = g[g.length - 1]; if (last && key(last[0]) === key(p)) last.push(p); else g.push([p]); }
    return g.map(x => x.map(p => p.id));
  }
};
