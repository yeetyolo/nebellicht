/* ============ Action minigames ============ */

/* ---------- 1. Flutring (sumo balls) ---------- */
MG.reg({
  id: 'sumo', name: 'Flutring', icon: '🔵', tag: 'Physik · Neigen', minP: 2, dur: 55,
  story: 'Die Flut steigt über der Sandbank vor Korallenbucht. Ommo hat euch in Kugelmuscheln gesteckt. Wer zuletzt noch auf dem Sand rollt, gewinnt!',
  howto: 'Handy neigen, um zu rollen (oder Joystick). DASH-Taste rammt. Die Insel schrumpft!',
  ctrl: 'tilt',
  create(players) {
    const cx = LW / 2, cy = 600, R0 = 470, R1 = 190, BR = 54; const SQ = .62;
    const balls = players.map((p, i) => { const a = i / players.length * TAU - Math.PI / 2; return { p, x: Math.cos(a) * 280, y: Math.sin(a) * 280, vx: 0, vy: 0, cd: 0, roll: 0, alive: true, fall: 0, outT: 0, face: 1, dashT: 0 }; });
    let R = R0, order = [], shakeT = 0;
    const I = {
      t: 0, done: false,
      ui(p) { const b = balls.find(b => b.p === p); return { type: 'tilt', dash: true, out: b && !b.alive, label: b && !b.alive ? 'Ins Wasser geplumpst! Schau zu.' : 'Neigen zum Rollen · DASH rammt' }; },
      input(p, m) { const b = balls.find(b => b.p === p); if (!b || !b.alive) return; if (m.a === 'dash' && b.cd <= 0) { const ax = p.ax || { x: 0, y: 0 }; let dx = ax.x, dy = ax.y; const l = Math.hypot(dx, dy); if (l < .2) { const v = Math.hypot(b.vx, b.vy) || 1; dx = b.vx / v; dy = b.vy / v; } else { dx /= l; dy /= l; } b.vx += dx * 560; b.vy += dy * 560; b.cd = 2.0; b.dashT = .35; Audio.sfx.whoosh(); vib(p, [40]); } },
      botTick(p, dt) {
        const b = balls.find(b => b.p === p); if (!b || !b.alive) return; b.bt = (b.bt || 0) - dt; if (b.bt > 0) return; b.bt = .12;
        const others = balls.filter(o => o.alive && o !== b); let tx = 0, ty = 0;
        if (others.length) { const o = others.sort((u, v) => dist(b.x, b.y, u.x, u.y) - dist(b.x, b.y, v.x, v.y))[0]; tx = o.x - b.x; ty = o.y - b.y; if (dist(b.x, b.y, o.x, o.y) < 170 && Math.random() < .25) I.input(p, { a: 'dash' }); }
        const d = Math.hypot(b.x, b.y); if (d > R * .62) { tx = -b.x * 2; ty = -b.y * 2; }
        const l = Math.hypot(tx, ty) || 1; p.ax = { x: tx / l * .9 + rnd(-.2, .2), y: ty / l * .9 + rnd(-.2, .2) };
      },
      update(dt) {
        I.t += dt; R = lerp(R0, R1, clamp((I.t - 4) / (this.dur || 46), 0, 1)); shakeT = Math.max(0, shakeT - dt);
        for (const b of balls) {
          b.cd -= dt; b.dashT -= dt;
          if (!b.alive) { b.fall += dt; continue; }
          const ax = b.p.ax || { x: 0, y: 0 }; const ix = clamp(ax.x, -1, 1), iy = clamp(ax.y, -1, 1);
          b.vx += ix * 980 * dt; b.vy += iy * 980 * dt; const damp = Math.pow(.32, dt); b.vx *= damp; b.vy *= damp;
          const sp = Math.hypot(b.vx, b.vy), max = b.dashT > 0 ? 900 : 560; if (sp > max) { b.vx *= max / sp; b.vy *= max / sp; }
          b.x += b.vx * dt; b.y += b.vy * dt; b.roll += sp * dt / BR; if (Math.abs(b.vx) > 8) b.face = b.vx > 0 ? 1 : -1;
          if (sp > 200 && Math.random() < dt * 20) FX.burst(cx + b.x, cy + b.y * SQ + 30, 1, 'rgba(240,220,170,.8)', 60, .5, 6, 0);
        }
        // collisions
        for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i], b = balls[j]; if (!a.alive || !b.alive) continue;
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= BR * 2 || d === 0) continue;
          const nx = dx / d, ny = dy / d, ov = BR * 2 - d; a.x -= nx * ov / 2; a.y -= ny * ov / 2; b.x += nx * ov / 2; b.y += ny * ov / 2;
          const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv > 0) continue;
          const ma = a.dashT > 0 ? 1.6 : 1, mb = b.dashT > 0 ? 1.6 : 1; const j2 = -(1 + .95) * rv / (1 / ma + 1 / mb);
          a.vx -= j2 * nx / ma; a.vy -= j2 * ny / ma; b.vx += j2 * nx / mb; b.vy += j2 * ny / mb;
          const hard = Math.min(1, -rv / 700);
          if (hard > .15) { Audio.sfx.pop(); FX.burst(cx + (a.x + b.x) / 2, cy + (a.y + b.y) / 2 * SQ - 30, 10 + hard * 20, () => pick(['#fff', '#ffe14a', pc(a.p.col), pc(b.p.col)]), 300 * hard + 100, .5, 7, 200, 'star'); vib(a.p, [Math.round(30 + hard * 60)]); vib(b.p, [Math.round(30 + hard * 60)]); shakeT = hard * .4; }
        }
        for (const b of balls) if (b.alive && Math.hypot(b.x, b.y) > R + BR * .25) { b.alive = false; b.fall = 0; order.push(b.p.id); Audio.sfx.splash(); vib(b.p, [200, 80, 200]); FX.burst(cx + b.x, cy + b.y * SQ, 30, 'rgba(220,245,255,.9)', 320, .9, 8, 500); FX.float(cx + b.x, cy + b.y * SQ - 80, 'PLATSCH!', '#bff', 46); }
        const alive = balls.filter(b => b.alive);
        if (alive.length <= 1 || I.t > 55) I.done = true;
      },
      result() {
        const alive = balls.filter(b => b.alive).map(b => b.p.id); const groups = []; if (alive.length) groups.push(alive);
        for (let i = order.length - 1; i >= 0; i--) groups.push([order[i]]);
        return { order: groups, scores: Object.fromEntries(balls.map(b => [b.p.id, b.alive ? 'Überlebt' : 'raus'])) };
      },
      draw(c) {
        const T = I.t; const sh = shakeT > 0 ? rnd(-1, 1) * shakeT * 20 : 0;
        // sunset sky-sea
        const g = c.createLinearGradient(0, 0, 0, LH); g.addColorStop(0, '#ff9a6b'); g.addColorStop(.25, '#ff6f91'); g.addColorStop(.26, '#2a7fb8'); g.addColorStop(1, '#0d3d70'); c.fillStyle = g; c.fillRect(0, 0, LW, LH);
        // sun & horizon glitter
        const sg = c.createRadialGradient(LW * .75, 230, 10, LW * .75, 230, 170); sg.addColorStop(0, '#fff6c8'); sg.addColorStop(.3, '#ffd36b'); sg.addColorStop(1, 'rgba(255,160,80,0)'); c.fillStyle = sg; c.beginPath(); c.arc(LW * .75, 230, 170, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,230,160,.6)'; for (let i = 0; i < 40; i++) { const y = 290 + i * 18; const w = (40 - i) * 3 + Math.sin(T * 3 + i) * 10; c.fillRect(LW * .75 - w / 2, y, w, 3); }
        // distant islands silhouettes
        c.fillStyle = '#7a4d78'; c.beginPath(); c.ellipse(320, 284, 220, 40, 0, Math.PI, TAU); c.fill(); c.beginPath(); c.ellipse(1450, 286, 120, 22, 0, Math.PI, TAU); c.fill();
        c.save(); c.translate(sh, sh * .6);
        // waves rings around island
        for (let k = 0; k < 6; k++) { const rr = R + 40 + ((T * 30 + k * 40) % 240); c.strokeStyle = `rgba(255,255,255,${.35 * (1 - (rr - R - 40) / 240)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(cx, cy, rr, rr * SQ, 0, 0, TAU); c.stroke(); }
        // island: wet ring, sand, texture
        c.fillStyle = 'rgba(0,40,70,.35)'; c.beginPath(); c.ellipse(cx, cy + 26, R + 18, (R + 18) * SQ, 0, 0, TAU); c.fill();
        c.fillStyle = '#c9a66b'; c.beginPath(); c.ellipse(cx, cy + 14, R + 8, (R + 8) * SQ, 0, 0, TAU); c.fill();
        const sg2 = c.createRadialGradient(cx - R * .3, cy - R * .3 * SQ, 20, cx, cy, R); sg2.addColorStop(0, '#fff0c4'); sg2.addColorStop(1, '#e8c784'); c.fillStyle = sg2; c.beginPath(); c.ellipse(cx, cy, R, R * SQ, 0, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 5; c.setLineDash([24, 16]); c.lineDashOffset = T * 20; c.beginPath(); c.ellipse(cx, cy, R + 4, (R + 4) * SQ, 0, 0, TAU); c.stroke(); c.setLineDash([]);
        c.fillStyle = 'rgba(180,140,80,.25)'; for (let i = 0; i < 30; i++) { const a = i * 2.39, r = Math.sqrt((i * 37 % 100) / 100) * R * .9; c.beginPath(); c.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r * SQ, 6, 3, 0, 0, TAU); c.fill(); }
        // ring markings
        c.strokeStyle = 'rgba(200,120,60,.35)'; c.lineWidth = 4; c.beginPath(); c.ellipse(cx, cy, R * .5, R * .5 * SQ, 0, 0, TAU); c.stroke();
        // balls sorted by y
        const draws = balls.slice().sort((a, b) => a.y - b.y);
        for (const b of draws) {
          let x = cx + b.x, y = cy + b.y * SQ, s = 1, al = 1;
          if (!b.alive) { const f = Math.min(1, b.fall / 1.2); y += f * 60; s = 1 - f * .5; al = 1 - f; if (al <= 0) continue; }
          c.globalAlpha = al;
          c.fillStyle = 'rgba(60,30,0,.3)'; c.beginPath(); c.ellipse(x + 6, y + 6, BR * s, BR * .45 * s, 0, 0, TAU); c.fill();
          // ball (shell sphere)
          const by = y - BR * s; const gr = c.createRadialGradient(x - 14 * s, by - 16 * s, 4, x, by, BR * s); gr.addColorStop(0, pc(b.p.col, 88, 90)); gr.addColorStop(.55, pc(b.p.col, 58, 85)); gr.addColorStop(1, pc(b.p.col, 32, 80));
          c.fillStyle = gr; c.beginPath(); c.arc(x, by, BR * s, 0, TAU); c.fill();
          c.save(); c.beginPath(); c.arc(x, by, BR * s, 0, TAU); c.clip(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 5 * s;
          for (let k = -2; k <= 2; k++) { const off = ((b.roll * 12 + k * 22) % 110) - 55; c.beginPath(); c.ellipse(x + off * Math.sign(b.vx || 1) * .3, by, BR * s * .2 + Math.abs(off) * .1, BR * s, 0, 0, TAU); c.stroke(); }
          c.restore();
          c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(x - 13 * s, by - 17 * s, 9 * s, 6 * s, -.6, 0, TAU); c.fill();
          if (b.dashT > 0) { c.strokeStyle = 'rgba(255,255,200,.8)'; c.lineWidth = 4; c.beginPath(); c.arc(x, by, BR * s + 6, 0, TAU); c.stroke(); }
          AV.draw(c, b.p.av, x, by - BR * s + 10, .85 * s, { t: T, mood: b.alive ? (Math.hypot(b.vx, b.vy) > 300 ? 'cheer' : 'idle') : 'sad', face: b.face, seed: b.p.id });
          if (b.cd > 0 && b.alive) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4; c.beginPath(); c.arc(x, y + 22, 12, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - b.cd / 2)); c.stroke(); }
          c.globalAlpha = 1;
        }
        c.restore();
        MG.hud(c, balls.map(b => b.p), p => balls.find(b => b.p === p).alive ? 'rollt' : 'PLATSCH', T, { out: p => !balls.find(b => b.p === p).alive });
        MG.timer(c, 55 - I.t, 55);
        if (R < R0 - 5) G.text(c, 'Die Flut steigt!', LW / 2, LH - 50, 34, '#bff', 'center');
      }
    };
    return I;
  }
});

/* ---------- 2. Farbsturm (aim & paint) ---------- */
MG.reg({
  id: 'paint', name: 'Farbsturm im Glimmwald', icon: '🎨', tag: 'Zielen · Gyro', minP: 2, dur: 40,
  story: 'Die Glimmpilze haben ihr Leuchten verloren. Malt den Waldboden mit Leuchtfarbe an! Wer am meisten Fläche färbt, gewinnt.',
  howto: 'Richte dein Handy auf das Tablet und ziele wie mit einer Fernbedienung (oder wische über das Zielfeld). Feuer halten, FARBBOMBE für große Kleckse. Triff die Quallen!',
  ctrl: 'aim',
  create(players) {
    const FX0 = 120, FY0 = 140, FW = 1680, FH = 800, CS = 20, GW = FW / CS, GH = FH / CS;
    const paint = mkCanvas(FW, FH), pctx = paint.getContext('2d'); const grid = new Int8Array(GW * GH).fill(-1);
    const counts = players.map(() => 0); const shots = []; const total = GW * GH;
    const st = players.map((p, i) => ({ p, cx: FW / 2, cy: FH / 2, fireT: 0, bombCd: 3, cannon: { x: FW * (i + .5) / players.length, y: FH + 40 }, trail: [] }));
    const jellies = Array.from({ length: 3 }, () => ({ x: rnd(200, FW - 200), y: rnd(150, FH - 150), vx: rnd(-60, 60), vy: rnd(-40, 40), alive: true, respawn: 0, ph: rnd(TAU) }));
    // ground texture
    const ground = mkCanvas(FW, FH), gx = ground.getContext('2d');
    { const g = gx.createRadialGradient(FW / 2, FH / 2, 100, FW / 2, FH / 2, FW * .7); g.addColorStop(0, '#2f4a46'); g.addColorStop(1, '#16252a'); gx.fillStyle = g; gx.fillRect(0, 0, FW, FH);
      for (let i = 0; i < 1400; i++) { gx.fillStyle = `rgba(${rnd() < .5 ? '120,170,140' : '10,20,20'},${rnd(.05, .15)})`; gx.beginPath(); gx.ellipse(rnd(FW), rnd(FH), rnd(3, 14), rnd(2, 8), rnd(TAU), 0, TAU); gx.fill(); }
      for (let i = 0; i < 40; i++) { gx.strokeStyle = 'rgba(80,120,100,.35)'; gx.lineWidth = rnd(2, 5); gx.beginPath(); let x = rnd(FW), y = rnd(FH); gx.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rnd(-40, 40); y += rnd(-40, 40); gx.lineTo(x, y); } gx.stroke(); } }
    const shrooms = Array.from({ length: 22 }, (_, i) => { const side = i % 4; const u = rnd(); return { x: side === 0 ? u * FW : side === 1 ? FW + 20 : side === 2 ? u * FW : -20, y: side === 0 ? -20 : side === 1 ? u * FH : FH + 10, s: rnd(.8, 1.6), hue: pick([190, 280, 320, 160]) }; }).filter(s => s.y < FH);
    function splat(pi, x, y, r) {
      const col = pc(players[pi].col, 58, 95);
      pctx.fillStyle = col; pctx.beginPath(); const n = 18; const pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = r * rnd(.8, 1.12); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } for (let i = 0; i <= n; i++) { const p0 = pts[i % n], p1 = pts[(i + 1) % n]; const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2; i ? pctx.quadraticCurveTo(p0[0], p0[1], mx, my) : pctx.moveTo(mx, my); } pctx.fill();
      for (let i = 0; i < 8; i++) { const a = rnd(TAU), d = r * rnd(1, 1.7); pctx.beginPath(); pctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * rnd(.08, .2), 0, TAU); pctx.fill(); }
      pctx.fillStyle = 'rgba(255,255,255,.18)'; pctx.beginPath(); pctx.arc(x - r * .25, y - r * .25, r * .4, 0, TAU); pctx.fill();
      const c0 = Math.max(0, Math.floor((x - r) / CS)), c1 = Math.min(GW - 1, Math.floor((x + r) / CS)), r0 = Math.max(0, Math.floor((y - r) / CS)), r1 = Math.min(GH - 1, Math.floor((y + r) / CS));
      for (let gy = r0; gy <= r1; gy++) for (let gxx = c0; gxx <= c1; gxx++) { const ccx = gxx * CS + CS / 2, ccy = gy * CS + CS / 2; if ((ccx - x) ** 2 + (ccy - y) ** 2 <= (r * .92) ** 2) { const k = gy * GW + gxx; const o = grid[k]; if (o !== pi) { if (o >= 0) counts[o]--; grid[k] = pi; counts[pi]++; } } }
    }
    function fire(s, bomb) {
      const pi = players.indexOf(s.p); const tx = s.cx + (bomb ? 0 : rnd(-14, 14)), ty = s.cy + (bomb ? 0 : rnd(-14, 14));
      shots.push({ pi, sx: s.cannon.x, sy: s.cannon.y, tx, ty, t: 0, T: bomb ? .6 : .32, r: bomb ? 95 : rnd(26, 34), bomb });
      if (bomb) Audio.sfx.whoosh(); else if (Math.random() < .5) Audio.sfx.click();
    }
    const I = {
      t: 0, done: false,
      ui(p) { const s = st.find(s => s.p === p); return { type: 'aim', bomb: true, bombReady: s.bombCd <= 0, label: 'Zielen & Feuer halten' }; },
      input(p, m) { const s = st.find(s => s.p === p); if (!s) return; if (m.a === 'bomb' && s.bombCd <= 0) { fire(s, true); s.bombCd = 7; vib(p, [80]); HOST.pushUI(p); } },
      botTick(p, dt) {
        const s = st.find(s => s.p === p); const pi = players.indexOf(p); s.bt = (s.bt || 0) - dt;
        if (s.bt <= 0 || !s.goal) { s.bt = rnd(.5, 1.2); let best = null; for (let k = 0; k < 12; k++) { const gxx = irnd(1, GW - 2), gy = irnd(1, GH - 2); if (grid[gy * GW + gxx] !== pi) { best = { x: gxx * CS, y: gy * CS }; if (grid[gy * GW + gxx] >= 0) break; } } const j = jellies.find(j => j.alive && Math.random() < .3); s.goal = j ? { x: j.x, y: j.y } : best || { x: rnd(FW), y: rnd(FH) }; }
        const tx = (s.goal.x / FW) * 2 - 1, ty = (s.goal.y / FH) * 2 - 1; const cur = p.ax || { x: 0, y: 0 };
        p.ax = { x: lerp(cur.x, tx, dt * 3), y: lerp(cur.y, ty, dt * 3), f: 1 };
        if (s.bombCd <= 0 && Math.random() < dt) I.input(p, { a: 'bomb' });
      },
      update(dt) {
        I.t += dt;
        for (const s of st) {
          const ax = s.p.ax || { x: 0, y: 0, f: 0 }; const tx = (clamp(ax.x, -1, 1) + 1) / 2 * FW, ty = (clamp(ax.y, -1, 1) + 1) / 2 * FH;
          s.cx = lerp(s.cx, tx, Math.min(1, dt * 18)); s.cy = lerp(s.cy, ty, Math.min(1, dt * 18));
          const wasReady = s.bombCd <= 0; s.bombCd -= dt; if (!wasReady && s.bombCd <= 0) HOST.pushUI(s.p);
          s.fireT -= dt; if (ax.f && s.fireT <= 0) { fire(s, false); s.fireT = 1 / 7; }
        }
        for (const sh of shots) {
          sh.t += dt; if (sh.t >= sh.T && !sh.hit) {
            sh.hit = 1; splat(sh.pi, sh.tx, sh.ty, sh.r);
            FX.burst(FX0 + sh.tx, FY0 + sh.ty, sh.bomb ? 30 : 6, pc(players[sh.pi].col, 60, 95), sh.bomb ? 500 : 180, .5, sh.bomb ? 12 : 6, 300);
            if (sh.bomb) { Audio.sfx.boom(); HOST.shake(.4); } else if (Math.random() < .4) Audio.sfx.splat();
            for (const j of jellies) if (j.alive && dist(j.x, j.y, sh.tx, sh.ty) < 46 + sh.r * .4) { j.alive = false; j.respawn = 5; splat(sh.pi, j.x, j.y, 140); Audio.sfx.boom(); FX.float(FX0 + j.x, FY0 + j.y, 'QUALLENKLECKS!', pc(players[sh.pi].col, 75, 95), 44); FX.burst(FX0 + j.x, FY0 + j.y, 50, pc(players[sh.pi].col, 60, 95), 700, .9, 12, 300); vib(players[sh.pi], [60, 40, 60]); }
          }
        }
        for (let i = shots.length - 1; i >= 0; i--) if (shots[i].hit) shots.splice(i, 1);
        for (const j of jellies) { if (!j.alive) { j.respawn -= dt; if (j.respawn <= 0) { j.alive = true; j.x = rnd(200, FW - 200); j.y = rnd(150, FH - 150); } continue; } j.ph += dt; j.x += j.vx * dt; j.y += j.vy * dt + Math.sin(j.ph * 2) * 20 * dt; if (j.x < 60 || j.x > FW - 60) j.vx *= -1; if (j.y < 60 || j.y > FH - 60) j.vy *= -1; }
        if (I.t >= 40) I.done = true;
      },
      result() { return { order: MG.rankBy(players, p => counts[players.indexOf(p)]), scores: Object.fromEntries(players.map((p, i) => [p.id, Math.round(counts[i] / total * 100) + ' %'])), records: players.map((p, i) => ({ p, v: Math.round(counts[i] / total * 100), key: 'paint', label: 'Farbsturm: Fläche %' })) }; },
      draw(c) {
        c.fillStyle = '#0c171b'; c.fillRect(0, 0, LW, LH);
        c.save(); c.translate(FX0, FY0);
        c.drawImage(ground, 0, 0); c.save(); c.globalAlpha = .92; c.drawImage(paint, 0, 0); c.restore();
        // glow of paint (cheap): additive faint copy
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .12 + Math.sin(I.t * 2) * .03; c.drawImage(paint, 0, 0); c.restore();
        c.strokeStyle = 'rgba(180,255,230,.25)'; c.lineWidth = 4; c.strokeRect(0, 0, FW, FH);
        for (const s of shrooms) { c.fillStyle = '#efe6cf'; c.fillRect(s.x - 6 * s.s, s.y - 30 * s.s, 12 * s.s, 30 * s.s); const gl = c.createRadialGradient(s.x, s.y - 34 * s.s, 2, s.x, s.y - 34 * s.s, 70 * s.s); gl.addColorStop(0, hsl(s.hue, 90, 70, .5)); gl.addColorStop(1, hsl(s.hue, 90, 60, 0)); c.fillStyle = gl; c.beginPath(); c.arc(s.x, s.y - 34 * s.s, 70 * s.s, 0, TAU); c.fill(); c.fillStyle = hsl(s.hue, 75, 60); c.beginPath(); c.ellipse(s.x, s.y - 30 * s.s, 30 * s.s, 18 * s.s, 0, Math.PI, TAU); c.fill(); }
        // jellies
        for (const j of jellies) { if (!j.alive) continue; const pul = Math.sin(j.ph * 4) * .1; c.save(); c.translate(j.x, j.y); const gl = c.createRadialGradient(0, 0, 4, 0, 0, 70); gl.addColorStop(0, 'rgba(255,180,255,.6)'); gl.addColorStop(1, 'rgba(255,120,255,0)'); c.fillStyle = gl; c.beginPath(); c.arc(0, 0, 70, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,190,250,.85)'; c.beginPath(); c.ellipse(0, 0, 36 * (1 + pul), 28 * (1 - pul), 0, Math.PI, TAU); c.fill(); c.strokeStyle = 'rgba(255,190,250,.7)'; c.lineWidth = 3; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(-24 + k * 12, 0); c.quadraticCurveTo(-24 + k * 12 + Math.sin(j.ph * 3 + k) * 8, 20, -24 + k * 12, 38); c.stroke(); } c.fillStyle = '#402040'; c.beginPath(); c.arc(-10, -10, 3.5, 0, TAU); c.arc(10, -10, 3.5, 0, TAU); c.fill(); c.restore(); }
        // shots in flight
        for (const sh of shots) { const u = sh.t / sh.T; const x = lerp(sh.sx, sh.tx, u), y = lerp(sh.sy, sh.ty, u) - Math.sin(u * Math.PI) * (sh.bomb ? 260 : 120); c.fillStyle = pc(players[sh.pi].col, 60, 95); c.beginPath(); c.arc(x, y, sh.bomb ? 20 : 9, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(x - 3, y - 3, sh.bomb ? 7 : 3, 0, TAU); c.fill(); }
        // cursors
        for (const s of st) { c.save(); c.translate(s.cx, s.cy); c.strokeStyle = pc(s.p.col, 65, 95); c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.stroke(); c.beginPath(); for (const a of [0, 1, 2, 3]) { const an = a * Math.PI / 2; c.moveTo(Math.cos(an) * 16, Math.sin(an) * 16); c.lineTo(Math.cos(an) * 36, Math.sin(an) * 36); } c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 4, 0, TAU); c.fill(); G.text(c, s.p.name, 0, -50, 20, pc(s.p.col, 80, 95)); c.restore(); }
        c.restore();
        // cannons with avatars along bottom
        for (const s of st) { const x = FX0 + s.cannon.x, y = FY0 + FH + 70; AV.draw(c, s.p.av, x, y + 40, .75, { t: I.t, seed: s.p.id, mood: s.p.ax && s.p.ax.f ? 'cheer' : 'idle' }); }
        // coverage bar
        const bx = 300, bw = LW - 600, by = 112; c.fillStyle = 'rgba(0,0,0,.4)'; G.rr(c, bx, by, bw, 16, 8); c.fill(); let acc = 0; players.forEach((p, i) => { const w = counts[i] / total * bw; c.fillStyle = pc(p.col, 58, 95); c.fillRect(bx + acc, by, w, 16); acc += w; });
        MG.hud(c, players, p => Math.round(counts[players.indexOf(p)] / total * 100) + ' %', I.t);
        MG.timer(c, 40 - I.t, 40, LW - 70, 200);
      }
    };
    return I;
  }
});

/* ---------- 3. Krabbenkanonen (artillery, destructible islands) ---------- */
MG.reg({
  id: 'cannon', name: 'Krabbenkanonen', icon: '💣', tag: 'Zielen · Taktik', minP: 2, dur: 80,
  story: 'Auf den Wackelfelsen vor dem Glutkegel haben die Krabben Kanonen vergessen. Schießt euch die Inseln unter den Füßen weg, bevor der Meeresspiegel steigt!',
  howto: 'Auf dem Handy zurückziehen wie eine Schleuder: Richtung = Winkel, Länge = Kraft. Loslassen sperrt den Schuss. Alle feuern gleichzeitig. Achte auf den Wind!',
  ctrl: 'sling',
  create(players) {
    const CELL = 4, GW = LW / CELL, GH = LH / CELL; const mask = new Uint8Array(GW * GH);
    const terr = mkCanvas(LW, LH), tc = terr.getContext('2d'); const n = players.length;
    let water = 905, volley = 0, phase = 'aim', phaseT = 0, wind = 0; const VOLLEYS = 4, AIMT = 11; const shots = [];
    const xs = players.map((_, i) => n === 1 ? LW / 2 : 230 + i * (LW - 460) / (n - 1));
    const surf = new Float32Array(GW);
    for (let gx = 0; gx < GW; gx++) { const x = gx * CELL; let h = 1000 + Noise.fbm(x * .004, 3) * 60; xs.forEach((cx, i) => { const w = 150 + (i % 2) * 30, top = 600 - Math.sin(i * 2.1) * 50; const d = (x - cx) / w; h = Math.min(h, top + d * d * 260 + Noise.fbm(x * .02, i) * 30); }); surf[gx] = h; for (let gy = 0; gy < GH; gy++) if (gy * CELL >= h) mask[gy * GW + gx] = 1; }
    // paint terrain
    tc.beginPath(); tc.moveTo(0, LH); for (let gx = 0; gx < GW; gx++) tc.lineTo(gx * CELL, surf[gx]); tc.lineTo(LW, LH); tc.closePath();
    const rg = tc.createLinearGradient(0, 520, 0, LH); rg.addColorStop(0, '#8d6e5a'); rg.addColorStop(.5, '#6c5244'); rg.addColorStop(1, '#3e2f29'); tc.fillStyle = rg; tc.fill();
    tc.save(); tc.clip(); for (let i = 0; i < 500; i++) { tc.fillStyle = `rgba(${rnd() < .5 ? '255,230,200' : '30,20,10'},${rnd(.05, .14)})`; tc.beginPath(); tc.ellipse(rnd(LW), rnd(500, LH), rnd(4, 18), rnd(3, 10), 0, 0, TAU); tc.fill(); } tc.restore();
    tc.lineWidth = 16; tc.strokeStyle = '#5fbf48'; tc.beginPath(); for (let gx = 0; gx < GW; gx++) gx ? tc.lineTo(gx * CELL, surf[gx] + 6) : tc.moveTo(0, surf[0] + 6); tc.stroke();
    tc.lineWidth = 5; tc.strokeStyle = '#8be06a'; tc.beginPath(); for (let gx = 0; gx < GW; gx++) gx ? tc.lineTo(gx * CELL, surf[gx]) : tc.moveTo(0, surf[0]); tc.stroke();
    for (let i = 0; i < n; i++) { const x = xs[i] + (i % 2 ? -90 : 90); const gx = Math.floor(x / CELL); WORLD.drawPalm(tc, { x, y: surf[gx] + 4, s: 1.2, ph: 0 }, 0); }
    const solid = (x, y) => { const gx = Math.floor(x / CELL), gy = Math.floor(y / CELL); if (gx < 0 || gx >= GW || gy < 0) return false; if (gy >= GH) return true; return mask[gy * GW + gx] === 1; };
    const groundY = (x, y0) => { for (let y = Math.max(0, y0); y < LH; y += 2) if (solid(x, y)) return y; return LH + 100; };
    const P = players.map((p, i) => ({ p, x: xs[i], y: groundY(xs[i], 0), vy: 0, hp: 100, alive: true, ang: i < n / 2 ? -Math.PI / 4 : -Math.PI * 3 / 4, pow: .6, locked: false, outAt: 0, dmgFlash: 0 }));
    let outOrder = [];
    function carve(x, y, r) {
      tc.save(); tc.globalCompositeOperation = 'destination-out'; tc.beginPath(); tc.arc(x, y, r, 0, TAU); tc.fill(); tc.restore();
      tc.save(); tc.globalCompositeOperation = 'source-atop'; tc.strokeStyle = 'rgba(30,15,10,.55)'; tc.lineWidth = 10; tc.beginPath(); tc.arc(x, y, r + 4, 0, TAU); tc.stroke(); tc.restore();
      const g0 = Math.floor((x - r) / CELL), g1 = Math.ceil((x + r) / CELL), h0 = Math.floor((y - r) / CELL), h1 = Math.ceil((y + r) / CELL);
      for (let gy = Math.max(0, h0); gy <= Math.min(GH - 1, h1); gy++) for (let gx = Math.max(0, g0); gx <= Math.min(GW - 1, g1); gx++) if ((gx * CELL - x) ** 2 + (gy * CELL - y) ** 2 < r * r) mask[gy * GW + gx] = 0;
    }
    function explode(x, y, owner, big = 1) {
      const r = 72 * big; if (y < water - 5) carve(x, y, r);
      Audio.sfx.boom(); HOST.shake(.5);
      FX.burst(x, y, 40, () => pick(['#ffdf6b', '#ff8a3d', '#ff4d3d', '#fff']), 520, .7, 12, 400); FX.burst(x, y, 20, 'rgba(90,70,60,.8)', 300, 1.2, 14, 200);
      for (const q of P) { if (!q.alive) continue; const d = dist(x, y, q.x, q.y - 25); if (d < r + 30) { const dmg = Math.round(48 * (1 - d / (r + 30)) + 8); q.hp -= dmg; q.dmgFlash = .5; q.vy = -260; q.x += Math.sign(q.x - x || 1) * 30; FX.float(q.x, q.y - 90, '-' + dmg, '#ff7a7a', 44); vib(q.p, [120, 50, 120]); if (q.hp <= 0) kill(q, 'ko'); } }
    }
    function kill(q, why) { if (!q.alive) return; q.alive = false; q.hp = Math.max(0, q.hp); q.why = why; outOrder.push(q.p.id); FX.float(q.x, q.y - 120, why === 'water' ? 'Abgesoffen!' : 'K.O.!', '#fff', 50); }
    function newVolley() { volley++; phase = 'aim'; phaseT = 0; wind = Math.round(rnd(-1, 1) * 160); for (const q of P) q.locked = false; players.forEach(p => HOST.pushUI(p)); }
    newVolley();
    function simulate(q, ang, pow, steps = 400) { let x = q.x + Math.cos(ang) * 40, y = q.y - 40 + Math.sin(ang) * 40, vx = Math.cos(ang) * pow * 1250, vy = Math.sin(ang) * pow * 1250; const dt = 1 / 60; for (let i = 0; i < steps; i++) { vx += wind * dt; vy += 900 * dt; x += vx * dt; y += vy * dt; if (x < -50 || x > LW + 50 || y > water || solid(x, y)) return { x, y }; } return { x, y }; }
    const I = {
      t: 0, done: false,
      ui(p) { const q = P.find(q => q.p === p); return { type: 'sling', out: !q.alive, locked: q.locked || phase !== 'aim', wind, volley, label: !q.alive ? 'Du bist raus – feuere die anderen an!' : phase === 'aim' ? (q.locked ? 'Schuss gesperrt ✔' : 'Zurückziehen & loslassen') : 'Feuer!' }; },
      input(p, m) { const q = P.find(q => q.p === p); if (!q || !q.alive || phase !== 'aim') return; if (m.a === 'aim') { q.ang = clamp(+m.ang || 0, -Math.PI, 0); q.pow = clamp(+m.pow || 0, .15, 1); } if (m.a === 'lock') { q.locked = true; Audio.sfx.click(); vib(p, [30]); HOST.pushUI(p); } },
      botTick(p, dt) {
        const q = P.find(q => q.p === p); if (!q.alive || phase !== 'aim' || q.locked) return; q.bt = (q.bt || 0) + dt; if (q.bt < rnd(2, 5)) return; q.bt = 0;
        const foes = P.filter(o => o.alive && o !== q); if (!foes.length) return; const tgt = pick(foes); let best = null, bd = 1e9;
        for (let a = -Math.PI * .95; a < -Math.PI * .05; a += .06) for (let pw = .3; pw <= 1; pw += .05) { const r = simulate(q, a, pw, 300); const d = dist(r.x, r.y, tgt.x, tgt.y - 20); if (d < bd) { bd = d; best = [a, pw]; } }
        if (best) I.input(p, { a: 'aim', ang: best[0] + rnd(-.06, .06), pow: best[1] + rnd(-.04, .04) }); I.input(p, { a: 'lock' });
      },
      update(dt) {
        I.t += dt; phaseT += dt;
        for (const q of P) { q.dmgFlash -= dt; if (!q.alive && q.why === 'water') continue; const gy = groundY(q.x, Math.floor(q.y - 30)); if (q.y < gy - 1 || q.vy < 0) { q.vy += 900 * dt; q.y += q.vy * dt; if (q.y >= gy && q.vy > 0) { q.y = gy; q.vy = 0; } } else { q.y = gy; q.vy = 0; } if (q.alive && q.y > water - 8) { kill(q, 'water'); Audio.sfx.splash(); FX.burst(q.x, water, 30, 'rgba(220,245,255,.9)', 300, .8, 8, 500); } }
        if (phase === 'aim') { if (phaseT > AIMT || P.every(q => !q.alive || q.locked)) { phase = 'fire'; phaseT = 0; for (const q of P) if (q.alive) { shots.push({ q, x: q.x + Math.cos(q.ang) * 40, y: q.y - 40 + Math.sin(q.ang) * 40, vx: Math.cos(q.ang) * q.pow * 1250, vy: Math.sin(q.ang) * q.pow * 1250, trail: [] }); } Audio.sfx.boom(); players.forEach(p => HOST.pushUI(p)); } }
        else if (phase === 'fire') {
          for (const s of shots) { if (s.dead) continue; const sub = 4; for (let k = 0; k < sub && !s.dead; k++) { const d2 = dt / sub; s.vx += wind * d2; s.vy += 900 * d2; s.x += s.vx * d2; s.y += s.vy * d2; if (s.x < -100 || s.x > LW + 100) s.dead = 1; else if (s.y > water) { s.dead = 1; Audio.sfx.splash(); FX.burst(s.x, water, 25, 'rgba(220,245,255,.9)', 350, .8, 8, 600); } else if (solid(s.x, s.y) || P.some(q => q.alive && q !== s.q && dist(q.x, q.y - 25, s.x, s.y) < 28)) { s.dead = 1; explode(s.x, s.y, s.q); } } s.trail.push([s.x, s.y]); if (s.trail.length > 18) s.trail.shift(); }
          if (shots.every(s => s.dead) && phaseT > 1.2) { shots.length = 0; phase = 'rise'; phaseT = 0; }
        } else if (phase === 'rise') { water -= dt * 34; if (phaseT > 1.2) { const alive = P.filter(q => q.alive); if (alive.length <= 1 || volley >= VOLLEYS) { phase = 'end'; phaseT = 0; } else newVolley(); } }
        else if (phase === 'end' && phaseT > 1.5) I.done = true;
      },
      result() {
        const alive = P.filter(q => q.alive).sort((a, b) => b.hp - a.hp); const groups = []; const seen = new Set();
        for (const q of alive) { const last = groups[groups.length - 1]; if (last && P.find(o => o.p.id === last[0]).hp === q.hp) last.push(q.p.id); else groups.push([q.p.id]); seen.add(q.p.id); }
        for (let i = outOrder.length - 1; i >= 0; i--) groups.push([outOrder[i]]);
        return { order: groups, scores: Object.fromEntries(P.map(q => [q.p.id, q.alive ? q.hp + ' LP' : 'raus'])) };
      },
      draw(c) {
        // sky
        const g = c.createLinearGradient(0, 0, 0, LH); g.addColorStop(0, '#5b4b8a'); g.addColorStop(.45, '#e07a5f'); g.addColorStop(.7, '#f2cc8f'); c.fillStyle = g; c.fillRect(0, 0, LW, LH);
        // volcano backdrop
        c.fillStyle = '#4a3a50'; c.beginPath(); c.moveTo(500, 700); c.lineTo(860, 260); c.lineTo(1000, 250); c.lineTo(1400, 700); c.fill(); c.fillStyle = 'rgba(255,100,40,.7)'; c.beginPath(); c.ellipse(930, 258, 70, 14, 0, 0, TAU); c.fill();
        for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(80,70,80,${.25 - i * .03})`; c.beginPath(); c.arc(930 + i * 40 + Math.sin(I.t + i) * 10, 220 - i * 45, 40 + i * 14, 0, TAU); c.fill(); }
        c.drawImage(terr, 0, 0);
        // aim previews
        if (phase === 'aim') for (const q of P) { if (!q.alive) continue; c.strokeStyle = pc(q.p.col, 70, 95, .8); c.setLineDash([6, 10]); c.lineWidth = 4; c.beginPath(); let x = q.x + Math.cos(q.ang) * 40, y = q.y - 40 + Math.sin(q.ang) * 40, vx = Math.cos(q.ang) * q.pow * 1250, vy = Math.sin(q.ang) * q.pow * 1250; c.moveTo(x, y); for (let k = 0; k < 12; k++) { const d = 1 / 60; for (let j = 0; j < 2; j++) { vx += wind * d; vy += 900 * d; x += vx * d; y += vy * d; } c.lineTo(x, y); } c.stroke(); c.setLineDash([]); }
        // players
        for (const q of P) {
          if (!q.alive && q.why === 'water') continue; c.save(); if (!q.alive) c.globalAlpha = .5;
          c.save(); c.translate(q.x, q.y - 40); c.rotate(q.ang); c.fillStyle = '#2b2d42'; G.rr(c, 0, -9, 52, 18, 6); c.fill(); c.fillStyle = pc(q.p.col, 55, 80); c.fillRect(40, -10, 10, 20); c.restore();
          c.fillStyle = '#6b4220'; c.beginPath(); c.arc(q.x, q.y - 26, 18, 0, TAU); c.fill();
          AV.draw(c, q.p.av, q.x - 30 * (Math.cos(q.ang) > 0 ? 1 : -1), q.y, .9, { t: I.t, mood: q.dmgFlash > 0 ? 'sad' : q.alive ? 'idle' : 'sad', face: Math.cos(q.ang) > 0 ? 1 : -1, seed: q.p.id });
          // hp bar
          c.fillStyle = 'rgba(0,0,0,.5)'; G.rr(c, q.x - 40, q.y - 112, 80, 12, 6); c.fill(); c.fillStyle = q.hp > 50 ? '#5fd35f' : q.hp > 25 ? '#ffc93c' : '#ff5a5a'; G.rr(c, q.x - 40, q.y - 112, 80 * Math.max(0, q.hp) / 100, 12, 6); c.fill();
          if (phase === 'aim' && q.locked) G.text(c, '✔', q.x + 52, q.y - 106, 26, '#8f8');
          c.restore();
        }
        // shots
        for (const s of shots) { if (s.dead) continue; c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); s.trail.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.fillStyle = '#222'; c.beginPath(); c.arc(s.x, s.y, 10, 0, TAU); c.fill(); c.fillStyle = '#ff8a3d'; c.beginPath(); c.arc(s.x - 3, s.y - 3, 3, 0, TAU); c.fill(); }
        // water
        const wg = c.createLinearGradient(0, water, 0, LH); wg.addColorStop(0, 'rgba(40,140,200,.85)'); wg.addColorStop(1, 'rgba(10,40,90,.95)'); c.fillStyle = wg; c.beginPath(); c.moveTo(0, LH); for (let x = 0; x <= LW; x += 20) c.lineTo(x, water + Math.sin(x * .02 + I.t * 2) * 6); c.lineTo(LW, LH); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= LW; x += 20) c.lineTo(x, water + Math.sin(x * .02 + I.t * 2) * 6); c.stroke();
        // wind
        G.panel(c, LW / 2 - 150, 100, 300, 60, 30); G.text(c, 'Wind', LW / 2 - 90, 130, 24, '#fff'); c.save(); c.translate(LW / 2 + 40, 130); c.fillStyle = '#bfe8ff'; const wl = wind / 160 * 70; c.fillRect(Math.min(0, wl), -5, Math.abs(wl), 10); c.beginPath(); c.moveTo(wl + Math.sign(wl || 1) * 16, 0); c.lineTo(wl, -14); c.lineTo(wl, 14); c.fill(); c.restore();
        MG.hud(c, players, p => { const q = P.find(q => q.p === p); return q.alive ? q.hp + ' LP' : 'raus'; }, I.t, { out: p => !P.find(q => q.p === p).alive });
        G.text(c, `Salve ${volley}/${VOLLEYS}`, 140, 130, 30, '#fff');
        if (phase === 'aim') MG.timer(c, AIMT - phaseT, AIMT);
      }
    };
    return I;
  }
});

/* ---------- 4. Ruderrennen (shake / alternate tap) ---------- */
MG.reg({
  id: 'row', name: 'Ruderrennen zur Nebelbucht', icon: '🚣', tag: 'Schütteln · Rhythmus', minP: 2, dur: 35, duel: true,
  story: 'Der Nebel kommt! Rudert eure Nussschalen um die Wette in die sichere Bucht.',
  howto: 'Schüttle dein Handy kräftig im Takt (oder tippe abwechselnd LINKS und RECHTS). Gleichmäßig ist schneller als hektisch!',
  ctrl: 'row',
  create(players) {
    const GOAL = 1400; const B = players.map((p, i) => ({ p, d: 0, v: 0, last: 0, lastSide: 0, stroke: 0, fin: 0, ft: 0 })); let finOrder = [];
    const laneH = Math.min(190, 760 / players.length), top = 280;
    const I = {
      t: 0, done: false,
      ui(p) { const b = B.find(b => b.p === p); return { type: 'row', fin: !!b.fin, label: b.fin ? 'Im Ziel! Platz ' + (finOrder.indexOf(p.id) + 1) : 'Schütteln oder L/R abwechselnd tippen' }; },
      input(p, m) {
        const b = B.find(b => b.p === p); if (!b || b.fin || m.a !== 'stroke') return; const t = I.t; const gap = t - b.last; if (gap < .09) return;
        const alt = m.side !== b.lastSide; const rhythm = gap > .14 && gap < .45 ? 1 : .7; b.v += (alt ? 46 : 18) * rhythm; b.last = t; b.lastSide = m.side; b.stroke = .3;
        if (Math.random() < .5) Audio.sfx.row();
      },
      botTick(p, dt) { const b = B.find(b => b.p === p); b.bt = (b.bt || 0) - dt; if (b.bt <= 0) { b.bt = rnd(.16, .28); I.input(p, { a: 'stroke', side: Math.random() < .88 ? -b.lastSide || 1 : b.lastSide }); } },
      update(dt) {
        I.t += dt; for (const b of B) { b.stroke -= dt; b.v *= Math.pow(.35, dt); b.v = Math.min(b.v, 320); if (!b.fin) { b.d += b.v * dt; if (b.d >= GOAL) { b.fin = 1; b.ft = I.t; finOrder.push(b.p.id); Audio.sfx.ding(); vib(b.p, [100, 50, 100]); FX.confetti(LW - 180, top + B.indexOf(b) * laneH + laneH / 2, 30); HOST.pushUI(b.p); } } }
        if (B.every(b => b.fin) || I.t > 35) I.done = true;
      },
      result() { const fin = finOrder.map(id => [id]); const rest = MG.rankBy(B.filter(b => !b.fin).map(b => b.p), p => B.find(b => b.p === p).d); return { order: fin.concat(rest), scores: Object.fromEntries(B.map(b => [b.p.id, b.fin ? b.ft.toFixed(2) + ' s' : Math.round(b.d / 10) + ' m'])), records: B.filter(b => b.fin).map(b => ({ p: b.p, v: +b.ft.toFixed(2), key: 'row', label: 'Ruderrennen: Zeit (s)', low: true })) }; },
      draw(c) {
        const g = c.createLinearGradient(0, 0, 0, LH); g.addColorStop(0, '#9fd8f0'); g.addColorStop(.22, '#d8f1fa'); g.addColorStop(.23, '#2e8fc2'); g.addColorStop(1, '#0f4c80'); c.fillStyle = g; c.fillRect(0, 0, LW, LH);
        // fog bank chasing from left
        const fogX = 100 + I.t * 18; const fg = c.createLinearGradient(0, 0, fogX + 200, 0); fg.addColorStop(0, 'rgba(240,245,255,.95)'); fg.addColorStop(1, 'rgba(240,245,255,0)');
        // far islands
        c.fillStyle = '#5a8a6a'; c.beginPath(); c.ellipse(1500, 240, 200, 40, 0, Math.PI, TAU); c.fill(); c.fillStyle = '#4a7a5a'; c.beginPath(); c.ellipse(300, 242, 140, 30, 0, Math.PI, TAU); c.fill();
        const mx = (d) => 160 + d / GOAL * (LW - 380);
        // finish line
        c.fillStyle = '#fff'; for (let y = top - 20; y < top + laneH * B.length; y += 20) { c.fillStyle = (Math.floor(y / 20) % 2) ? '#fff' : '#222'; c.fillRect(mx(GOAL) + 20, y, 14, 20); }
        G.text(c, 'ZIEL', mx(GOAL) + 27, top - 50, 30, '#fff');
        B.forEach((b, i) => {
          const y = top + i * laneH + laneH / 2; c.strokeStyle = 'rgba(255,255,255,.25)'; c.setLineDash([20, 20]); c.lineWidth = 2; c.beginPath(); c.moveTo(0, y + laneH / 2); c.lineTo(LW, y + laneH / 2); c.stroke(); c.setLineDash([]);
          for (let k = 0; k < 8; k++) { const wx = ((k * 260 - I.t * 40 * (1 + i * .1)) % (LW + 200) + LW + 200) % (LW + 200) - 100; c.strokeStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(wx, y + 30, 14, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
          const x = mx(b.d); const bob = Math.sin(I.t * 3 + i) * 3;
          if (b.v > 60) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 40, y + 12); c.lineTo(x - 40 - b.v * .4, y + 6); c.moveTo(x - 40, y + 20); c.lineTo(x - 40 - b.v * .4, y + 26); c.stroke(); }
          c.save(); c.translate(x, y + bob);
          const sc = Math.min(1.7, laneH / 95);
          c.scale(sc, sc);
          AV.draw(c, b.p.av, -4, 6, .6, { t: I.t, mood: b.fin ? 'cheer' : 'idle', seed: i });
          c.fillStyle = pc(b.p.col, 45, 70); c.beginPath(); c.moveTo(-60, 0); c.quadraticCurveTo(0, 36, 60, 0); c.lineTo(52, -12); c.lineTo(-52, -12); c.closePath(); c.fill(); c.fillStyle = pc(b.p.col, 65, 80); c.fillRect(-52, -14, 104, 5);
          const pa = b.stroke > 0 ? (b.lastSide > 0 ? 1 : -1) * Math.sin(b.stroke / .3 * Math.PI) * .9 : 0; c.save(); c.translate(0, -16); c.rotate(.5 + pa); c.fillStyle = '#8b5a2b'; c.fillRect(-4, 0, 8, 60); c.fillStyle = '#6b4220'; c.beginPath(); c.ellipse(0, 64, 9, 16, 0, 0, TAU); c.fill(); c.restore();
          if (b.stroke > .15) FX.burst(x - 20, y + 20, 2, 'rgba(255,255,255,.8)', 120, .4, 5, 300);
          c.restore();
          G.text(c, b.p.name, 80, y - 10, 22, pc(b.p.col, 80, 95), 'left');
        });
        // fog overlay
        c.fillStyle = fg; c.fillRect(0, 240, fogX + 200, LH);
        MG.hud(c, players, p => { const b = B.find(b => b.p === p); return b.fin ? 'Platz ' + (finOrder.indexOf(p.id) + 1) : Math.round(b.d / 10) + ' m'; }, I.t);
        MG.timer(c, 35 - I.t, 35, LW - 70, 200);
      }
    };
    return I;
  }
});

/* ---------- 5. Inselreich (territory / risk-lite) ---------- */
MG.reg({
  id: 'realm', name: 'Inselreich', icon: '🚩', tag: 'Gebiet · Strategie', minP: 2, dur: 50,
  story: 'Auf Ommos Panzer gibt es freies Land! Steckt Flaggen, erobert Felder und schnappt euch die Schatzhügel.',
  howto: 'Joystick bewegt deine Flagge. Bleib auf einem Feld neben deinem Gebiet, um es einzunehmen. Feindliche Felder dauern länger. Goldfelder zählen dreifach. STURM erobert schneller (Abklingzeit).',
  ctrl: 'stick',
  create(players) {
    const HR = 46, cols = 17, rows = 10; const W3 = Math.sqrt(3) * HR; const ox = LW / 2 - (cols - .5) * W3 / 2, oy = 230;
    const hexes = []; for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const x = ox + q * W3 + (r % 2) * W3 / 2, y = oy + r * HR * 1.5; const n = Noise.fbm(q * .35 + 7, r * .35 + 3); hexes.push({ q, r, x, y, water: n < .33, owner: -1, prog: {}, val: 1, home: -1, h: n }); }
    const at = (q, r) => (q < 0 || r < 0 || q >= cols || r >= rows) ? null : hexes[r * cols + q];
    const neigh = h => { const odd = h.r % 2; const d = odd ? [[1, 0], [-1, 0], [0, -1], [1, -1], [0, 1], [1, 1]] : [[1, 0], [-1, 0], [-1, -1], [0, -1], [-1, 1], [0, 1]]; return d.map(([dq, dr]) => at(h.q + dq, h.r + dr)).filter(Boolean); };
    const homes = [[0, 0], [cols - 1, rows - 1], [cols - 1, 0], [0, rows - 1], [8, 0], [8, rows - 1], [0, 5], [cols - 1, 4]];
    players.forEach((p, i) => { const [q, r] = homes[i]; const h = at(q, r); h.water = false; h.owner = i; h.home = i; neigh(h).forEach(n => { n.water = false; }); });
    // connectivity: carve land path between homes via center
    const ctr = at(8, 5); ctr.water = false; players.forEach((p, i) => { let h = at(...homes[i]); for (let k = 0; k < 30 && h !== ctr; k++) { h = neigh(h).sort((a, b) => dist(a.x, a.y, ctr.x, ctr.y) - dist(b.x, b.y, ctr.x, ctr.y))[0]; h.water = false; } });
    shuffle(hexes.filter(h => !h.water && h.home < 0)).slice(0, 9).forEach(h => h.val = 3);
    const S = players.map((p, i) => { const h = at(...homes[i]); return { p, i, x: h.x, y: h.y, cd: 0, storm: 0 }; });
    const hexAt = (x, y) => { let best = null, bd = 1e9; for (const h of hexes) { const d = (h.x - x) ** 2 + (h.y - y) ** 2; if (d < bd) { bd = d; best = h; } } return bd < HR * HR ? best : null; };
    const score = i => hexes.reduce((s, h) => s + (h.owner === i ? h.val : 0), 0);
    const canTake = (h, i) => h && !h.water && h.owner !== i && h.home < 0 && neigh(h).some(n => n.owner === i);
    const I = {
      t: 0, done: false,
      ui(p) { const s = S.find(s => s.p === p); return { type: 'stick', action: 'STURM', actionReady: s.cd <= 0, label: 'Flagge bewegen, auf Feldern stehen bleiben' }; },
      input(p, m) { const s = S.find(s => s.p === p); if (m.a === 'act' && s.cd <= 0) { s.cd = 8; s.storm = 3; Audio.sfx.whoosh(); vib(p, [60]); HOST.pushUI(p); } },
      botTick(p, dt) {
        const s = S.find(s => s.p === p); s.bt = (s.bt || 0) - dt;
        if (s.bt <= 0 || !s.goal || s.goal.owner === s.i) { s.bt = rnd(.6, 1.4); let best = null, bv = -1e9; for (const h of hexes) if (canTake(h, s.i)) { const v = h.val * 120 - dist(h.x, h.y, s.x, s.y) * (.7 + Math.random() * .4) - (h.owner >= 0 ? 60 : 0); if (v > bv) { bv = v; best = h; } } s.goal = best; }
        if (s.goal) { const dx = s.goal.x - s.x, dy = s.goal.y - s.y, l = Math.hypot(dx, dy); p.ax = l > 10 ? { x: dx / l, y: dy / l } : { x: 0, y: 0 }; if (s.cd <= 0 && Math.random() < dt * .4) I.input(p, { a: 'act' }); }
      },
      update(dt) {
        I.t += dt;
        for (const s of S) {
          const ax = s.p.ax || { x: 0, y: 0 }; s.x = clamp(s.x + clamp(ax.x, -1, 1) * 420 * dt, ox - 20, ox + cols * W3); s.y = clamp(s.y + clamp(ax.y, -1, 1) * 420 * dt, oy - 30, oy + rows * HR * 1.5);
          const wasCd = s.cd > 0; s.cd -= dt; s.storm -= dt; if (wasCd && s.cd <= 0) HOST.pushUI(s.p);
          const h = hexAt(s.x, s.y); if (!canTake(h, s.i)) continue;
          const defenders = h.owner >= 0 ? S.filter(o => o.i === h.owner && hexAt(o.x, o.y) === h).length : 0; if (defenders) continue;
          const need = h.owner >= 0 ? 1.7 : .85; const rate = (s.storm > 0 ? 2.2 : 1) / need;
          h.prog[s.i] = (h.prog[s.i] || 0) + dt * rate;
          if (h.prog[s.i] >= 1) { if (h.owner >= 0) vib(players[h.owner], [40]); h.owner = s.i; h.prog = {}; Audio.sfx.pop(); FX.burst(h.x, h.y, h.val > 1 ? 30 : 10, pc(s.p.col, 60, 95), 260, .6, 7, 100); if (h.val > 1) { FX.float(h.x, h.y - 40, '+3', '#ffe14a', 40); Audio.sfx.coin(); } }
        }
        if (I.t >= 50) I.done = true;
      },
      result() { return { order: MG.rankBy(players, p => score(players.indexOf(p))), scores: Object.fromEntries(players.map((p, i) => [p.id, score(i) + ' Land'])) }; },
      draw(c) {
        const g = c.createLinearGradient(0, 0, 0, LH); g.addColorStop(0, '#1d6f8f'); g.addColorStop(1, '#0d3a5a'); c.fillStyle = g; c.fillRect(0, 0, LW, LH);
        c.strokeStyle = 'rgba(255,255,255,.15)'; for (let i = 0; i < 40; i++) { const x = (i * 211 + I.t * 20) % LW, y = (i * 97) % LH; c.beginPath(); c.arc(x, y, 12, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
        const hexP = (x, y, r) => { c.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); };
        for (const h of hexes) {
          if (h.water) { c.fillStyle = 'rgba(120,220,240,.12)'; hexP(h.x, h.y, HR - 3); c.fill(); continue; }
          c.fillStyle = 'rgba(0,30,20,.4)'; hexP(h.x, h.y + 8, HR - 2); c.fill();
          const base = h.owner >= 0 ? pc(players[h.owner].col, 50 + h.h * 20, 70) : `hsl(${100 + h.h * 30},45%,${42 + h.h * 18}%)`;
          c.fillStyle = base; hexP(h.x, h.y, HR - 2); c.fill(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2; c.stroke();
          const pr = Object.entries(h.prog).sort((a, b) => b[1] - a[1])[0]; if (pr && pr[1] > 0) { c.strokeStyle = pc(players[+pr[0]].col, 70, 95); c.lineWidth = 7; c.beginPath(); c.arc(h.x, h.y, HR * .55, -Math.PI / 2, -Math.PI / 2 + TAU * pr[1]); c.stroke(); }
          if (h.val > 1) { G.shard(c, h.x, h.y, 1, I.t + h.q); }
          if (h.home >= 0) { c.fillStyle = '#6b4220'; c.fillRect(h.x - 3, h.y - 40, 5, 44); c.fillStyle = pc(players[h.home].col, 55, 90); c.beginPath(); c.moveTo(h.x + 2, h.y - 40); c.lineTo(h.x + 34 + Math.sin(I.t * 5) * 4, h.y - 30); c.lineTo(h.x + 2, h.y - 20); c.fill(); c.fillStyle = '#ddd'; c.fillRect(h.x - 18, h.y - 4, 36, 14); }
        }
        for (const s of S) { AV.draw(c, s.p.av, s.x, s.y + 16, .85, { t: I.t, seed: s.i, mood: s.storm > 0 ? 'cheer' : 'idle' }); c.strokeStyle = pc(s.p.col, 70, 95); c.lineWidth = 3; c.beginPath(); c.ellipse(s.x, s.y + 16, 30, 12, 0, 0, TAU); c.stroke(); if (s.storm > 0) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(s.x, s.y - 10, 50 + Math.sin(I.t * 20) * 4, 0, TAU); c.stroke(); } }
        MG.hud(c, players, p => score(players.indexOf(p)) + ' Land', I.t);
        MG.timer(c, 50 - I.t, 50, LW - 70, 170);
      }
    };
    return I;
  }
});
