/* ============ Mind / social minigames ============ */
const QUIZ = [
  ['Wie viele Herzen hat ein Oktopus?', '3', '1', '2', '8'],
  ['Welcher Planet ist der größte unseres Sonnensystems?', 'Jupiter', 'Saturn', 'Neptun', 'Uranus'],
  ['Welches Tier schläft mit einer wachen Gehirnhälfte?', 'Delfin', 'Koala', 'Faultier', 'Pinguin'],
  ['Wie heißt die Hauptstadt von Australien?', 'Canberra', 'Sydney', 'Melbourne', 'Perth'],
  ['Welcher ist der größte Ozean der Erde?', 'Pazifik', 'Atlantik', 'Indischer Ozean', 'Arktischer Ozean'],
  ['Wie viele Beine hat eine Spinne?', '8', '6', '10', '12'],
  ['Welches Element hat das Symbol „O“?', 'Sauerstoff', 'Gold', 'Osmium', 'Silber'],
  ['Welche Farbe hat Hummerblut?', 'Bläulich', 'Rot', 'Grün', 'Gelb'],
  ['Was ist das schnellste Landtier?', 'Gepard', 'Löwe', 'Gabelbock', 'Windhund'],
  ['Wie viele Minuten hat ein Tag?', '1440', '1240', '1600', '960'],
  ['Welcher Vogel kann rückwärts fliegen?', 'Kolibri', 'Spatz', 'Möwe', 'Adler'],
  ['In welchem Jahr fiel die Berliner Mauer?', '1989', '1990', '1987', '1991'],
  ['Welches ist ein Holzblasinstrument?', 'Klarinette', 'Trompete', 'Posaune', 'Tuba'],
  ['Was bildet eine Muschel um ein eingedrungenes Sandkorn?', 'Perle', 'Bernstein', 'Koralle', 'Kristall'],
  ['Wie viele Zähne hat ein Erwachsener normalerweise?', '32', '28', '36', '30'],
  ['Welches ist das größte Tier, das je gelebt hat?', 'Blauwal', 'Argentinosaurus', 'Pottwal', 'Mammut'],
  ['Wer malte „Die Sternennacht“?', 'Vincent van Gogh', 'Claude Monet', 'Pablo Picasso', 'Paul Cézanne'],
  ['Welcher Fluss durch Deutschland ist insgesamt am längsten?', 'Donau', 'Rhein', 'Elbe', 'Main'],
  ['Woraus bestehen Korallenriffe hauptsächlich?', 'Kalkskeletten winziger Tiere', 'Vulkangestein', 'Seetang', 'Muschelsand'],
  ['Was misst ein Barometer?', 'Luftdruck', 'Temperatur', 'Windstärke', 'Luftfeuchte'],
  ['Welches Gas nehmen Pflanzen zur Photosynthese auf?', 'Kohlendioxid', 'Sauerstoff', 'Stickstoff', 'Helium'],
  ['Welche ist die größte Insel der Welt?', 'Grönland', 'Neuguinea', 'Borneo', 'Madagaskar'],
  ['Wie nennt man ein Känguru-Baby?', 'Joey', 'Kitz', 'Welpe', 'Fohlen'],
  ['Welcher Planet hat die meisten bekannten Monde?', 'Saturn', 'Jupiter', 'Uranus', 'Mars'],
  ['Wie viele Seiten hat ein Sechseck?', '6', '5', '7', '8'],
  ['Wo stand der antike Leuchtturm von Pharos?', 'Alexandria', 'Athen', 'Rom', 'Karthago'],
  ['Welches Tier hat menschenähnliche Fingerabdrücke?', 'Koala', 'Panda', 'Otter', 'Waschbär'],
  ['Was ist die Hauptzutat von Guacamole?', 'Avocado', 'Erbse', 'Gurke', 'Limette'],
  ['Welches Meerestier hat kein Gehirn?', 'Qualle', 'Krake', 'Hai', 'Delfin'],
  ['Was ergibt Blau gemischt mit Gelb?', 'Grün', 'Lila', 'Orange', 'Braun'],
  ['Wie heißt die Hauptstadt von Kanada?', 'Ottawa', 'Toronto', 'Vancouver', 'Montreal'],
  ['Wie lange braucht Sonnenlicht bis zur Erde?', 'ca. 8 Minuten', 'ca. 8 Sekunden', 'ca. 1 Stunde', 'ca. 1 Tag'],
  ['Wie viele Arme hat ein Seestern meistens?', '5', '4', '6', '8'],
  ['Wer erfand das Basketballspiel?', 'James Naismith', 'Thomas Edison', 'Pierre de Coubertin', 'Walter Camp'],
  ['Wie heißt der höchste Berg Afrikas?', 'Kilimandscharo', 'Mount Kenya', 'Atlas', 'Ruwenzori'],
  ['Wie viele Saiten hat eine normale Gitarre?', '6', '4', '5', '7'],
  ['Welcher Ozean umgibt die Antarktis?', 'Südpolarmeer', 'Arktischer Ozean', 'Atlantik', 'Indischer Ozean'],
  ['Wie viele Ecken hat ein Würfel?', '8', '6', '12', '4'],
  ['Welches Tier ist ein Säugetier?', 'Wal', 'Hai', 'Rochen', 'Thunfisch'],
  ['Wie heißt der Gefrierpunkt von Wasser in Fahrenheit?', '32 °F', '0 °F', '100 °F', '-32 °F']
];
const ESTIM = [
  ['Wie hoch ist der Eiffelturm (mit Antennen)?', 330, 'm'], ['Wie viele Knochen hat ein erwachsener Mensch?', 206, 'Knochen'],
  ['Wie viele Länder sind in der EU (Stand 2025)?', 27, 'Länder'], ['Wie weit ist der Mond im Mittel von der Erde entfernt?', 384400, 'km'],
  ['Wie tief ist der Marianengraben an seiner tiefsten Stelle (ca.)?', 10935, 'm'], ['Wie viele Tasten hat ein Klavier?', 88, 'Tasten'],
  ['In welchem Jahr wurde das erste iPhone vorgestellt?', 2007, ''], ['Wie hoch ist der Mount Everest?', 8849, 'm'],
  ['Wie viele Sekunden hat ein Tag?', 86400, 's'], ['Wie lang ist der Äquator (ca.)?', 40075, 'km'],
  ['Wie viele Inseln hat Indonesien (ca.)?', 17500, 'Inseln'], ['Wie schnell wird ein Wanderfalke im Sturzflug (ca.)?', 390, 'km/h'],
  ['In welchem Jahr betraten Menschen erstmals den Mond?', 1969, ''], ['Wie lang ist ein Marathon?', 42195, 'm'],
  ['Wie viele Sterne hat die Flagge der USA?', 50, 'Sterne'], ['Bei wie viel Grad kocht Wasser auf dem Mount Everest (ca.)?', 71, '°C'],
  ['Wie viele Beine hat der Tausendfüßer-Rekordhalter?', 1306, 'Beine'], ['Wie viele Stunden schläft ein Koala pro Tag (ca.)?', 20, 'h'],
  ['Wie viele Millionen Menschen leben in Deutschland (ca.)?', 84, 'Mio.'], ['Wie lang ist ein WM-Fußballfeld?', 105, 'm'],
  ['Wie viele Liter Blut hat ein Erwachsener (ca.)?', 5, 'Liter'], ['Wie alt wurde der älteste bekannte Baum (ca., Jahre)?', 4850, 'Jahre'],
  ['Wie viele Tage hat ein Jahr auf dem Mars (ca.)?', 687, 'Erdtage'], ['Wie viel Prozent der Erdoberfläche sind mit Wasser bedeckt (ca.)?', 71, '%']
];
let quizBag = [], estBag = [];
const drawQ = (bag, src) => { if (!bag.length) bag.push(...shuffle(src.map((_, i) => i))); return src[bag.pop()]; };

function stageBG(c, t, hue = 220) {
  const g = c.createLinearGradient(0, 0, 0, LH); g.addColorStop(0, hsl(hue, 55, 22)); g.addColorStop(1, hsl(hue + 20, 60, 10)); c.fillStyle = g; c.fillRect(0, 0, LW, LH);
  G.rays(c, LW / 2, LH * .45, 1400, t, hsl(hue, 80, 70, .05), 18);
  c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 60; i++) { const x = (i * 331) % LW, y = (i * 173) % (LH * .6); c.globalAlpha = (Math.sin(t * 2 + i) + 1) / 3; c.fillRect(x, y, 2, 2); } c.globalAlpha = 1;
}

/* ---------- 6. Möwenorakel (quiz) ---------- */
MG.reg({
  id: 'quiz', name: 'Das Möwenorakel', icon: '❓', tag: 'Quiz · Tempo', minP: 2, dur: 90, duel: true,
  story: 'Madame Kreischa, die weiseste Möwe des Archipels, stellt Fragen. Richtig und schnell antworten bringt Punkte!',
  howto: 'Tippe auf deinem Handy die richtige Antwort. Je schneller, desto mehr Punkte. Falsch gibt nichts.',
  ctrl: 'abcd',
  create(players, opt = {}) {
    const N = opt.rounds || 5, QT = 12; let qi = -1, phase = 'q', phaseT = 0, cur = null; const pts = Object.fromEntries(players.map(p => [p.id, 0])); let answers = {};
    const COLS = ['#ff5a6a', '#2fa7ff', '#ffc93c', '#33c46b'];
    function next() { qi++; if (qi >= N) { I.done = true; return; } const q = drawQ(quizBag, QUIZ); const order = shuffle([0, 1, 2, 3]); cur = { q: q[0], a: order.map(i => q[1 + i]), correct: order.indexOf(0) }; answers = {}; phase = 'q'; phaseT = 0; players.forEach(p => HOST.pushUI(p)); Audio.sfx.gull(); }
    next();
    const I = {
      t: 0, done: false,
      ui(p) { if (!cur) return { type: 'watch' }; const a = answers[p.id]; return { type: 'abcd', k: qi, q: cur.q, answers: cur.a, locked: a != null || phase !== 'q', picked: a ? a.i : -1, reveal: phase === 'reveal' ? cur.correct : -1, label: phase === 'reveal' ? (a && a.i === cur.correct ? 'Richtig! +' + a.pts : 'Leider nicht') : '' }; },
      input(p, m) { if (phase !== 'q' || m.a !== 'pick' || answers[p.id]) return; const i = clamp(m.i | 0, 0, 3); const ok = i === cur.correct; const pts_ = ok ? Math.round(500 + 500 * (1 - phaseT / QT)) : 0; answers[p.id] = { i, t: phaseT, pts: pts_ }; Audio.sfx.click(); HOST.pushUI(p); },
      botTick(p, dt) { if (phase !== 'q' || answers[p.id]) return; p.bthink = (p.bthink ?? rnd(2, 8)) - dt; if (p.bthink <= 0) { p.bthink = undefined; I.input(p, { a: 'pick', i: Math.random() < .6 ? cur.correct : irnd(0, 3) }); } },
      update(dt) {
        I.t += dt; phaseT += dt;
        if (phase === 'q' && (phaseT > QT || players.every(p => answers[p.id]))) { phase = 'reveal'; phaseT = 0; for (const p of players) { const a = answers[p.id]; if (a && a.i === cur.correct) { pts[p.id] += a.pts; vib(p, [50, 30, 50]); } else vib(p, [200]); } Audio.sfx.ding(); players.forEach(p => HOST.pushUI(p)); }
        else if (phase === 'reveal' && phaseT > 3.6) next();
      },
      result() { return { order: MG.rankBy(players, p => pts[p.id]), scores: Object.fromEntries(players.map(p => [p.id, pts[p.id] + ' P'])) }; },
      draw(c) {
        stageBG(c, I.t, 230);
        // the gull oracle
        const gx = 260, gy = 640 + Math.sin(I.t * 2) * 8; c.save(); c.translate(gx, gy); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 0, 90, 70, 0, 0, TAU); c.fill(); c.fillStyle = '#ccd'; c.beginPath(); c.ellipse(-50, 10, 60, 32, -.4 + Math.sin(I.t * 4) * .1, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(40, -80, 48, 0, TAU); c.fill(); c.fillStyle = '#ffb02e'; c.beginPath(); c.moveTo(80, -84); c.lineTo(130, -74); c.lineTo(80, -64); c.fill(); c.fillStyle = '#1b1530'; c.beginPath(); c.arc(56, -92, 7, 0, TAU); c.fill(); c.fillStyle = '#7a3fd0'; c.beginPath(); c.moveTo(0, -120); c.lineTo(40, -190); c.lineTo(80, -120); c.fill(); c.fillStyle = '#ffe14a'; AV.star(c, 40, -150, 10, 4, 5); c.fill(); c.fillStyle = '#ffb02e'; c.fillRect(-20, 60, 8, 40); c.fillRect(20, 60, 8, 40); c.restore();
        G.text(c, `Frage ${Math.min(qi + 1, N)} / ${N}`, LW / 2, 140, 30, '#ffe14a');
        if (cur) {
          G.panel(c, 460, 180, 1240, 190, 30, 'rgba(255,255,255,.95)'); G.wrap(c, cur.q, 1080, 275 - (G.lines(c, cur.q, 1150, 46, 800, FONT_D) - 1) * 28, 1150, 56, 46, '#1d2350', 'center', 800, FONT_D);
          cur.a.forEach((a, i) => {
            const x = 460 + (i % 2) * 630, y = 410 + Math.floor(i / 2) * 150; const rev = phase === 'reveal'; const right = i === cur.correct;
            c.globalAlpha = rev && !right ? .35 : 1; G.panel(c, x, y, 610, 128, 24, COLS[i]); G.text(c, 'ABCD'[i], x + 50, y + 64, 50, 'rgba(255,255,255,.7)'); G.wrap(c, a, x + 330, y + 64 - (a.length > 26 ? 18 : 0), 470, 38, 36, '#fff', 'center', 800, FONT_D); c.globalAlpha = 1;
            if (rev) { const who = players.filter(p => answers[p.id] && answers[p.id].i === i); who.forEach((p, k) => AV.draw(c, p.av, x + 60 + k * 70, y + 140, .6, { t: I.t, mood: right ? 'cheer' : 'sad', seed: k })); }
          });
          if (phase === 'q') { MG.timer(c, QT - phaseT, QT, 1780, 600); players.forEach((p, k) => { const done = !!answers[p.id]; G.text(c, (done ? '✔ ' : '… ') + p.name, 1780, 700 + k * 36, 24, done ? '#8f8' : 'rgba(255,255,255,.6)'); }); }
        }
        MG.hud(c, players, p => pts[p.id] + ' P', I.t);
      }
    };
    return I;
  }
});

/* ---------- 7. Ommos Schätzfrage (estimation) ---------- */
MG.reg({
  id: 'estimate', name: 'Ommos Schätzfrage', icon: '🔢', tag: 'Schätzen · Bauchgefühl', minP: 2, dur: 100,
  story: 'Ommo, die uralte Schildkröte, hat schon alles gesehen. Sie stellt Fragen, die niemand genau weiß. Wer am nächsten dran ist, gewinnt!',
  howto: 'Tippe deine Schätzung als Zahl ein und bestätige. Wer am nächsten liegt, bekommt 3 Punkte, dann 2 und 1.',
  ctrl: 'number',
  create(players) {
    const N = 4, QT = 22; let qi = -1, phase = 'q', phaseT = 0, cur = null; const pts = Object.fromEntries(players.map(p => [p.id, 0])); let ans = {}, ranked = [];
    function next() { qi++; if (qi >= N) { I.done = true; return; } const q = drawQ(estBag, ESTIM); cur = { q: q[0], v: q[1], unit: q[2] }; ans = {}; phase = 'q'; phaseT = 0; players.forEach(p => HOST.pushUI(p)); }
    next();
    const I = {
      t: 0, done: false,
      ui(p) { return { type: 'number', k: qi, q: cur ? cur.q : '', unit: cur ? cur.unit : '', locked: ans[p.id] != null || phase !== 'q', label: phase === 'reveal' ? `Richtig: ${fmt(cur.v)} ${cur.unit}` : ans[p.id] != null ? 'Gespeichert: ' + fmt(ans[p.id]) : '' }; },
      input(p, m) { if (phase !== 'q' || m.a !== 'num' || ans[p.id] != null) return; const v = Number(m.v); if (!isFinite(v)) return; ans[p.id] = v; Audio.sfx.click(); HOST.pushUI(p); },
      botTick(p, dt) { if (phase !== 'q' || ans[p.id] != null) return; p.bthink = (p.bthink ?? rnd(3, 12)) - dt; if (p.bthink <= 0) { p.bthink = undefined; let g = cur.v * Math.exp(rnd(-.6, .6)); g = cur.v > 1000 && cur.v < 2100 ? Math.round(cur.v + rnd(-15, 15)) : Math.round(g); I.input(p, { a: 'num', v: g }); } },
      update(dt) {
        I.t += dt; phaseT += dt;
        if (phase === 'q' && (phaseT > QT || players.every(p => ans[p.id] != null))) {
          phase = 'reveal'; phaseT = 0; const withA = players.filter(p => ans[p.id] != null).map(p => ({ p, d: Math.abs(ans[p.id] - cur.v) })).sort((a, b) => a.d - b.d);
          ranked = []; let place = 0, prev = null; withA.forEach((e, i) => { if (prev == null || e.d !== prev) place = i; prev = e.d; const award = [3, 2, 1][place] || 0; pts[e.p.id] += award; ranked.push({ ...e, award }); if (award) vib(e.p, [50, 30, 50]); });
          Audio.sfx.ding(); players.forEach(p => HOST.pushUI(p));
        } else if (phase === 'reveal' && phaseT > 5.5) next();
      },
      result() { return { order: MG.rankBy(players, p => pts[p.id]), scores: Object.fromEntries(players.map(p => [p.id, pts[p.id] + ' P'])) }; },
      draw(c) {
        stageBG(c, I.t, 165);
        // Ommo
        c.save(); c.translate(1660, 820); const b = Math.sin(I.t) * 4; c.fillStyle = '#6f8f4f'; c.beginPath(); c.ellipse(0, b, 200, 110, 0, Math.PI, TAU); c.fill(); c.fillStyle = '#86ad73'; c.beginPath(); c.ellipse(-200, -40 + b, 70, 55, 0, 0, TAU); c.fill(); c.fillStyle = '#1b1530'; c.beginPath(); c.arc(-225, -55 + b, 8, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-222, -58 + b, 3, 0, TAU); c.fill(); c.strokeStyle = '#1b1530'; c.lineWidth = 3; c.beginPath(); c.arc(-215, -25 + b, 16, .1 * Math.PI, .7 * Math.PI); c.stroke(); c.restore();
        G.text(c, `Schätzfrage ${Math.min(qi + 1, N)} / ${N}`, LW / 2, 140, 30, '#ffe14a');
        if (!cur) return;
        G.panel(c, 260, 190, 1400, 170, 30, 'rgba(255,255,255,.95)'); G.wrap(c, cur.q, 960, 275 - (G.lines(c, cur.q, 1300, 46, 800, FONT_D) - 1) * 28, 1300, 56, 46, '#1d2350', 'center', 800, FONT_D);
        if (phase === 'q') { MG.timer(c, QT - phaseT, QT, LW / 2, 470); players.forEach((p, k) => { const done = ans[p.id] != null; AV.draw(c, p.av, 360 + k * (1200 / players.length), 720, 1.3, { t: I.t, mood: done ? 'happy' : 'idle', seed: k }); G.text(c, done ? '✔ Geschätzt' : 'denkt …', 360 + k * (1200 / players.length), 740, 24, done ? '#8f8' : '#ccc'); }); }
        else {
          // number line
          const vals = players.filter(p => ans[p.id] != null).map(p => ans[p.id]).concat([cur.v]); const lo = Math.min(...vals), hi = Math.max(...vals); const pad = (hi - lo) * .12 || Math.max(1, cur.v * .2); const L0 = lo - pad, L1 = hi + pad; const X = v => 220 + (v - L0) / (L1 - L0) * 1480; const k = ease.out(clamp(phaseT / 1.2, 0, 1));
          c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.moveTo(200, 640); c.lineTo(1720, 640); c.stroke();
          const tx = X(cur.v); c.fillStyle = '#ffe14a'; c.fillRect(tx - 4, 560, 8, 160); G.text(c, fmt(cur.v) + ' ' + cur.unit, tx, 520, 44, '#ffe14a');
          players.forEach((p, i) => { if (ans[p.id] == null) return; const x = lerp(tx, X(ans[p.id]), k); const r = ranked.find(r => r.p === p); const up = i % 2; AV.draw(c, p.av, x, up ? 620 : 800, .7, { t: I.t, mood: r && r.award ? 'cheer' : 'idle', seed: i }); G.text(c, fmt(ans[p.id]), x, up ? 470 + (i % 4) * 0 : 840, 26, pc(p.col, 80, 95)); if (r && r.award && phaseT > 1.3) G.text(c, '+' + r.award, x + 40, up ? 540 : 760, 34, '#8f8'); });
        }
        MG.hud(c, players, p => pts[p.id] + ' P', I.t);
      }
    };
    return I;
  }
});
function fmt(v) { return Number(v).toLocaleString('de-DE'); }

/* ---------- 8. Leuchtfeuer-Reflex (reaction buzzer) ---------- */
MG.reg({
  id: 'reflex', name: 'Leuchtfeuer-Reflex', icon: '⚡', tag: 'Reaktion · Buzzer', minP: 2, dur: 50, duel: true,
  story: 'Die alte Leuchtturmlampe flackert. Sobald sie GRÜN aufleuchtet: drücken! Aber Vorsicht vor dem roten Fehlalarm.',
  howto: 'Großen Knopf drücken, sobald die Lampe grün wird. Zu früh = 0 Punkte für die Runde. Bei Rot NICHT drücken!',
  ctrl: 'buzzer',
  create(players, opt = {}) {
    const N = opt.rounds || 5; let round = 0, phase = 'wait', phaseT = 0, waitFor = 0, fake = false, fakeShown = false; const pts = Object.fromEntries(players.map(p => [p.id, 0])); let res = {}; const best = {}; let goSeq = 0;
    function start() { round++; if (round > N) { I.done = true; return; } phase = 'wait'; phaseT = 0; waitFor = rnd(1.8, 4.6); fake = Math.random() < .35; fakeShown = false; res = {}; players.forEach(p => HOST.pushUI(p)); }
    start();
    const I = {
      t: 0, done: false,
      ui(p) { const r = res[p.id]; return { type: 'buzzer', state: phase === 'go' && !r ? 'go' : phase === 'wait' && !r ? (fakeShown && phaseT < waitFor ? 'fake' : 'wait') : 'done', go: goSeq, result: r ? (r.early ? 'Zu früh!' : r.ms + ' ms') : '', round, N }; },
      input(p, m) {
        if (m.a !== 'buzz' || res[p.id]) return;
        if (phase === 'wait') { res[p.id] = { early: true }; Audio.sfx.buzz(); vib(p, [300]); FX.float(0, 0, '', '#fff'); HOST.pushUI(p); return; }
        if (phase === 'go') { const ms = clamp(Math.round(+m.ms || phaseT * 1000), 80, 5000); res[p.id] = { ms }; Audio.sfx.pop(); vib(p, [40]); if (!best[p.id] || ms < best[p.id]) best[p.id] = ms; HOST.pushUI(p); }
      },
      botTick(p, dt) { if (res[p.id]) return; if (phase === 'wait' && !p._early) { p._early = Math.random() < .05 ? rnd(.5, 2) : 99; } if (phase === 'wait' && phaseT > p._early) { I.input(p, { a: 'buzz' }); } if (phase === 'go') { p._rt = p._rt ?? rnd(.21, .45); if (phaseT > p._rt) { I.input(p, { a: 'buzz', ms: Math.round(p._rt * 1000) }); p._rt = undefined; } } },
      update(dt) {
        I.t += dt; phaseT += dt;
        if (phase === 'wait') { if (fake && !fakeShown && phaseT > waitFor * .55) { fakeShown = true; players.forEach(p => HOST.pushUI(p)); } if (phaseT > waitFor) { phase = 'go'; phaseT = 0; goSeq++; Audio.sfx.go(); players.forEach(p => { p._early = undefined; HOST.pushUI(p); }); } }
        else if (phase === 'go') { if (phaseT > 2.5 || players.every(p => res[p.id])) { phase = 'score'; phaseT = 0; const ok = players.filter(p => res[p.id] && !res[p.id].early).sort((a, b) => res[a.id].ms - res[b.id].ms); ok.forEach((p, i) => { const a = Math.max(0, players.length - i); pts[p.id] += a; res[p.id].award = a; }); players.forEach(p => HOST.pushUI(p)); } }
        else if (phase === 'score' && phaseT > 2.6) start();
      },
      result() { return { order: MG.rankBy(players, p => pts[p.id]), scores: Object.fromEntries(players.map(p => [p.id, pts[p.id] + ' P'])), records: players.filter(p => best[p.id]).map(p => ({ p, v: best[p.id], key: 'reflex', label: 'Reflex: schnellste Reaktion (ms)', low: true })) }; },
      draw(c) {
        const lit = phase === 'go' ? 'go' : (phase === 'wait' && fakeShown && phaseT < waitFor && phaseT - waitFor * .55 < .7) ? 'fake' : 'off';
        const g = c.createLinearGradient(0, 0, 0, LH); g.addColorStop(0, '#0b1030'); g.addColorStop(1, '#1d2a5a'); c.fillStyle = g; c.fillRect(0, 0, LW, LH);
        c.fillStyle = '#fff'; for (let i = 0; i < 80; i++) { c.globalAlpha = (Math.sin(I.t + i) + 1) / 3; c.fillRect((i * 263) % LW, (i * 149) % 600, 2, 2); } c.globalAlpha = 1;
        c.fillStyle = '#fdf6d8'; c.beginPath(); c.arc(1620, 170, 70, 0, TAU); c.fill(); c.fillStyle = '#0b1030'; c.beginPath(); c.arc(1650, 150, 62, 0, TAU); c.fill();
        c.fillStyle = '#1a2550'; c.beginPath(); c.moveTo(0, 820); c.quadraticCurveTo(300, 700, 620, 800); c.lineTo(620, 900); c.lineTo(0, 900); c.fill(); c.beginPath(); c.moveTo(1300, 810); c.quadraticCurveTo(1650, 690, 1920, 780); c.lineTo(1920, 900); c.lineTo(1300, 900); c.fill();
        { const sg = c.createLinearGradient(0, 860, 0, LH); sg.addColorStop(0, '#16306a'); sg.addColorStop(1, '#07122e'); c.fillStyle = sg; c.fillRect(0, 860, LW, 220); c.strokeStyle = 'rgba(180,210,255,.25)'; c.lineWidth = 3; for (let i = 0; i < 26; i++) { const wx = (i * 151 + I.t * 30) % LW, wy = 880 + (i * 37) % 180; c.beginPath(); c.arc(wx, wy, 16, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } }
        // lighthouse big
        const x = LW / 2, y = 900; c.fillStyle = '#5b6a7a'; c.beginPath(); c.ellipse(x, y, 260, 60, 0, 0, TAU); c.fill();
        c.beginPath(); c.moveTo(x - 110, y); c.lineTo(x - 70, y - 520); c.lineTo(x + 70, y - 520); c.lineTo(x + 110, y); c.closePath(); c.fillStyle = '#e8e2d8'; c.fill(); c.save(); c.clip(); c.fillStyle = '#c8453a'; for (let i = 0; i < 4; i++) c.fillRect(x - 200, y - 100 - i * 120, 400, 50); c.restore();
        c.fillStyle = '#2b2d42'; c.fillRect(x - 95, y - 545, 190, 26);
        const col = lit === 'go' ? '#3dff7a' : lit === 'fake' ? '#ff3d4d' : '#3a4560'; c.fillStyle = col; c.fillRect(x - 60, y - 640, 120, 96); c.fillStyle = '#2b2d42'; c.beginPath(); c.moveTo(x - 80, y - 640); c.lineTo(x, y - 720); c.lineTo(x + 80, y - 640); c.fill();
        if (lit !== 'off') { c.save(); c.globalCompositeOperation = 'lighter'; const gg = c.createRadialGradient(x, y - 590, 10, x, y - 590, 600); gg.addColorStop(0, lit === 'go' ? 'rgba(60,255,120,.7)' : 'rgba(255,60,70,.6)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.beginPath(); c.arc(x, y - 590, 600, 0, TAU); c.fill(); c.restore(); }
        G.text(c, phase === 'go' ? 'JETZT!' : lit === 'fake' ? 'NICHT DRÜCKEN!' : phase === 'wait' ? 'Wartet …' : '', x, 170, 80, lit === 'go' ? '#3dff7a' : lit === 'fake' ? '#ff5a6a' : '#fff');
        G.text(c, `Runde ${Math.min(round, N)} / ${N}`, 140, 130, 30, '#ffe14a');
        players.forEach((p, i) => { const px = 200 + i * ((LW - 400) / Math.max(1, players.length - 1 || 1)), r = res[p.id]; const side = px < x ? -1 : 1; const ppx = Math.abs(px - x) < 200 ? px + side * 220 : px; AV.draw(c, p.av, ppx, 1010, 1.3, { t: I.t, seed: i, mood: r ? (r.early ? 'sad' : 'cheer') : 'idle' }); if (r) G.text(c, r.early ? 'zu früh!' : r.ms + ' ms' + (r.award ? '  +' + r.award : ''), ppx, 830, 32, r.early ? '#ff7a7a' : '#8f8'); });
        MG.hud(c, players, p => pts[p.id] + ' P', I.t);
      }
    };
    return I;
  }
});

/* ---------- 9. Teilen oder Stehlen (betrayal) ---------- */
MG.reg({
  id: 'betray', name: 'Ommos Schatztruhe', icon: '🤝', tag: 'Vertrauen · Verrat', minP: 2, dur: 90, payout: true,
  story: 'Ommo hat eine Truhe voller Muscheln gefunden. Teilt ihr fair? Oder stehlt jemand? Wenn alle stehlen, nimmt Ommo alles zurück.',
  howto: 'Erst reden, dann geheim wählen: TEILEN oder STEHLEN. Alle teilen: jeder bekommt gleich viel plus Bonus. Einige stehlen: nur die Diebe teilen sich die Truhe. Alle stehlen: niemand bekommt etwas.',
  ctrl: 'choice2',
  create(players) {
    const N = 3; let round = 0, phase = 'talk', phaseT = 0, pot = 0; const got = Object.fromEntries(players.map(p => [p.id, 0])); let ch = {}, last = null;
    function start() { round++; if (round > N) { I.done = true; return; } pot = players.length * 4 + round * 3; ch = {}; phase = 'talk'; phaseT = 0; last = null; players.forEach(p => HOST.pushUI(p)); }
    start();
    const I = {
      t: 0, done: false,
      ui(p) { return { type: 'choice2', k: round, phase, pot, options: ['Teilen', 'Stehlen'], locked: ch[p.id] != null || phase !== 'choose', picked: ch[p.id] ?? -1, label: phase === 'talk' ? 'Redet miteinander! Gleich wird gewählt …' : phase === 'choose' ? 'Geheim wählen!' : (last && last[p.id] != null ? `Du bekommst ${last[p.id]} Muscheln` : '') }; },
      input(p, m) { if (phase !== 'choose' || m.a !== 'pick' || ch[p.id] != null) return; ch[p.id] = m.i ? 1 : 0; Audio.sfx.card(); HOST.pushUI(p); },
      botTick(p, dt) { if (phase !== 'choose' || ch[p.id] != null) return; p.bthink = (p.bthink ?? rnd(1, 5)) - dt; if (p.bthink <= 0) { p.bthink = undefined; I.input(p, { a: 'pick', i: Math.random() < .35 ? 1 : 0 }); } },
      update(dt) {
        I.t += dt; phaseT += dt;
        if (phase === 'talk' && phaseT > 10) { phase = 'choose'; phaseT = 0; Audio.sfx.tick(); players.forEach(p => HOST.pushUI(p)); }
        else if (phase === 'choose' && (phaseT > 10 || players.every(p => ch[p.id] != null))) {
          phase = 'reveal'; phaseT = 0; for (const p of players) if (ch[p.id] == null) ch[p.id] = 0;
          const thieves = players.filter(p => ch[p.id] === 1); last = {};
          if (!thieves.length) { const each = Math.floor(pot / players.length) + 2; players.forEach(p => { last[p.id] = each; got[p.id] += each; vib(p, [60, 40, 60]); }); Audio.sfx.star(); }
          else if (thieves.length === players.length) { players.forEach(p => { last[p.id] = 0; vib(p, [400]); }); Audio.sfx.lose(); }
          else { const each = Math.floor(pot / thieves.length); players.forEach(p => { last[p.id] = ch[p.id] ? each : 0; got[p.id] += last[p.id]; vib(p, ch[p.id] ? [60] : [300]); }); Audio.sfx.bad(); }
          players.forEach(p => HOST.pushUI(p));
        } else if (phase === 'reveal' && phaseT > 6) start();
      },
      result() { return { order: MG.rankBy(players, p => got[p.id]), scores: Object.fromEntries(players.map(p => [p.id, got[p.id] + ' 🐚'])), payout: got }; },
      draw(c) {
        stageBG(c, I.t, 260);
        // shell back of Ommo
        c.fillStyle = '#556b3f'; c.beginPath(); c.ellipse(LW / 2, 860, 760, 200, 0, 0, TAU); c.fill(); c.fillStyle = '#6f8f4f'; c.beginPath(); c.ellipse(LW / 2, 840, 720, 170, 0, 0, TAU); c.fill();
        // chest
        const cx = LW / 2, cy = 640; const open = phase === 'reveal' ? ease.out(clamp(phaseT * 2, 0, 1)) : 0;
        if (open) G.rays(c, cx, cy - 40, 500, I.t, 'rgba(255,230,120,.12)');
        c.fillStyle = '#7a4a28'; G.rr(c, cx - 140, cy - 60, 280, 140, 16); c.fill(); c.fillStyle = '#ffcf3c'; c.fillRect(cx - 140, cy - 10, 280, 14); c.fillRect(cx - 14, cy - 60, 28, 140);
        c.save(); c.translate(cx, cy - 60); c.rotate(-open * .9); c.fillStyle = '#8b5a2b'; G.rr(c, -140, -60, 280, 64, 20); c.fill(); c.fillStyle = '#ffcf3c'; c.fillRect(-14, -60, 28, 64); c.restore();
        for (let i = 0; i < 12; i++) G.shell(c, cx - 100 + (i % 6) * 40, cy - 70 - Math.floor(i / 6) * 16 - open * 30, 1.4);
        G.text(c, pot + ' Muscheln', cx, cy + 130, 44, '#ffe14a');
        G.text(c, phase === 'talk' ? `Runde ${round}/${N} · Redet miteinander! ${Math.ceil(10 - phaseT)}` : phase === 'choose' ? 'Geheim wählen …' : '', LW / 2, 160, 44, '#fff');
        players.forEach((p, i) => {
          const a = Math.PI + (i + .5) / players.length * Math.PI; const x = cx + Math.cos(a) * 640, y = 800 + Math.sin(a) * -140 * -1 - 60;
          AV.draw(c, p.av, x, y + 80, 1.45, { t: I.t, seed: i, mood: phase === 'reveal' ? (last && last[p.id] > 0 ? 'cheer' : 'sad') : 'idle' });
          // card above head
          const cy2 = y - 110; const flip = phase === 'reveal' ? clamp(phaseT * 2 - i * .2, 0, 1) : 0; const sx = Math.abs(Math.cos(flip * Math.PI));
          c.save(); c.translate(x, cy2); c.scale(sx || .02, 1);
          if (flip < .5) { c.fillStyle = ch[p.id] != null ? '#3d4a8a' : 'rgba(255,255,255,.15)'; G.rr(c, -40, -55, 80, 110, 12); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); G.text(c, ch[p.id] != null ? '?' : '…', 0, 0, 50, '#fff'); }
          else { const st = ch[p.id] === 1; c.fillStyle = st ? '#d33a4a' : '#2fae5f'; G.rr(c, -40, -55, 80, 110, 12); c.fill(); G.text(c, st ? '🗡' : '🤝', 0, -8, 46, '#fff', 'center', null); G.text(c, st ? 'Stehlen' : 'Teilen', 0, 36, 16, '#fff', 'center', null, 900, FONT_B); }
          c.restore();
          if (phase === 'reveal' && last && phaseT > 1) G.text(c, '+' + last[p.id], x, y + 120, 32, last[p.id] ? '#8f8' : '#f88');
        });
        MG.hud(c, players, p => got[p.id] + ' 🐚', I.t);
      }
    };
    return I;
  }
});
