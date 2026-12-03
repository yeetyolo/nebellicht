/* ============ Mind / social minigames (studio scene) ============ */
const QUIZ = [
  ['Was ist ein „Späti“?', 'Ein Spätkauf-Kiosk', 'Ein verspäteter Zug', 'Ein Mitternachtsdöner', 'Eine Bierkiste'],
  ['Wie hoch ist das Pfand auf eine Einweg-Plastikflasche in Deutschland?', '25 Cent', '8 Cent', '15 Cent', '50 Cent'],
  ['Welches Tier heißt wissenschaftlich „Rattus norvegicus“?', 'Wanderratte', 'Hausratte', 'Bisamratte', 'Nacktmull'],
  ['Wie viele Stunden schläft eine Hauskatze im Schnitt pro Tag?', '12 bis 16', '6 bis 8', '20 bis 22', '3 bis 5'],
  ['Woher stammt der Waschbär ursprünglich?', 'Nordamerika', 'Japan', 'Australien', 'Sibirien'],
  ['Welche Stadt hat die älteste U-Bahn der Welt?', 'London', 'Paris', 'Berlin', 'New York'],
  ['Wofür steht „DJ“?', 'Disc Jockey', 'Digital Jukebox', 'Dance Joker', 'Disco-Jäger'],
  ['Welcher Street-Art-Künstler ist bis heute anonym?', 'Banksy', 'Keith Haring', 'Andy Warhol', 'Jean-Michel Basquiat'],
  ['Wie heißt die Angst, ohne Handy zu sein?', 'Nomophobie', 'Telefobie', 'Akkuphobie', 'Netzangst'],
  ['Wie viele Zehen hat eine Katze normalerweise insgesamt?', '18', '16', '20', '22'],
  ['Was bedeutet „Gentrifizierung“?', 'Aufwertung eines Viertels, Alteingesessene werden verdrängt', 'Ein Gin-Cocktail', 'Ein neues Mietgesetz', 'Ein Fitnesstrend'],
  ['Bier mit Zitronenlimo heißt im Norden …', 'Alsterwasser', 'Diesel', 'Goaß', 'Krefelder'],
  ['Wie viele Beine hat der Tausendfüßer-Rekordhalter?', '1306', '1000', '742', '480'],
  ['Welche Stadt heißt „Big Apple“?', 'New York', 'Chicago', 'Los Angeles', 'Boston'],
  ['In welchem Jahr kam das erste iPhone auf den Markt?', '2007', '2005', '2009', '2010'],
  ['Von welcher Wildart stammt die Stadttaube ab?', 'Felsentaube', 'Ringeltaube', 'Turteltaube', 'Hohltaube'],
  ['Was vergleicht der „Big-Mac-Index“?', 'Die Kaufkraft von Währungen', 'Kalorien pro Euro', 'Burger pro Kopf', 'Die Laune von Kunden'],
  ['Wofür steht „LOL“ meistens?', 'Laughing out loud', 'Lots of love', 'Lost online', 'Look out left'],
  ['Wer hat das World Wide Web erfunden?', 'Tim Berners-Lee', 'Bill Gates', 'Steve Jobs', 'Linus Torvalds'],
  ['Wie viel Alkohol hat ein typisches Pils ungefähr?', '4,8 %', '2,5 %', '7 %', '9 %'],
  ['Welches Tier ist das Wappentier von Berlin?', 'Bär', 'Adler', 'Löwe', 'Fuchs'],
  ['Welcher Fluss fließt durch Hamburg?', 'Elbe', 'Rhein', 'Weser', 'Spree'],
  ['Welche Kryptowährung gab es zuerst?', 'Bitcoin', 'Ethereum', 'Dogecoin', 'Litecoin'],
  ['Was ist umgangssprachlich der „Lappen“?', 'Der Führerschein', 'Das Fahrrad', 'Ein Bierdeckel', 'Das Sofa'],
  ['Wie heißt der Kiosk in Köln?', 'Büdchen', 'Späti', 'Trinkhalle', 'Tante-Emma-Box'],
  ['Wer trägt eine „Maske“ im Gesicht und Ringel am Schwanz?', 'Der Waschbär', 'Der Dachs', 'Der Fuchs', 'Der Marder'],
  ['Wofür steht „ÖPNV“?', 'Öffentlicher Personennahverkehr', 'Örtlicher Parkplatz-Notverband', 'Öffentliches Pfand-Netz-Verfahren', 'Öko-Personal-Nachtverkehr'],
  ['Was ist „Ghosting“?', 'Plötzlicher Kontaktabbruch', 'Ein Graffiti-Stil', 'Schwarzfahren', 'Nachtschicht im Späti'],
  ['Wie viele Stunden am Tag hat der Späti am Eck in Hit offen?', 'Er hat noch nie zugemacht', '12', '18', 'Nur wenn der Chef Lust hat'],
  ['Was kostet in Hit ein Clout?', '20 Kohle', '10 Kohle', '5 Kohle', 'Deine Würde'],
  ['Auf welcher Frequenz sendet Hit-Radio?', '66,6', '99,9', '101,3', '42,0'],
  ['Wem gehören die Laternen in Hit?', 'Der LUMEN AG', 'Der Stadt', 'Den Ratten', 'Niemandem'],
  ['Was macht ein Waschbär wirklich mit seinem Essen?', 'Er ertastet es gründlich', 'Er wäscht es mit Seife', 'Er friert es ein', 'Er teilt es fair'],
  ['Wie viele Herzen hat ein Oktopus?', '3', '1', '2', '8'],
  ['Was heißt „Wallah“ auf dem Schulhof?', 'Ich schwöre', 'Hallo', 'Los geht’s', 'Keine Ahnung'],
  ['Wie heißt die schnelle Graffiti-Signatur?', 'Tag', 'Piece', 'Burner', 'Throw-up'],
  ['Wie schnell rennt eine Hauskatze maximal (ca.)?', '48 km/h', '15 km/h', '80 km/h', '30 km/h'],
  ['Wo wurde der Döner im Brot laut Legende populär?', 'In Berlin', 'In Istanbul', 'In Athen', 'In Beirut'],
  ['Was ist ein „Pfandring“?', 'Eine Halterung für Pfandflaschen am Mülleimer', 'Ein Verlobungsring auf Raten', 'Ein Ring aus Kronkorken', 'Eine Boxliga'],
  ['Was war das Wort des Jahres 2025 (Gesellschaft für deutsche Sprache)?', 'KI-Ära', 'Zollhammer', 'Sondervermögen', 'Hitzesommer'],
  ['Was war das Wort des Jahres 2024?', 'Ampel-Aus', 'Klimaangst', 'Rizz', 'Kanzlerwumms'],
  ['Was war das Wort des Jahres 2023?', 'Krisenmodus', 'Doppelwumms', 'Wellenbrecher', 'Heißzeit'],
  ['Was war das Wort des Jahres 2022?', 'Zeitenwende', 'Krisenmodus', 'Jamaika-Aus', 'Respektrente'],
  ['Was war das Wort des Jahres 2018?', 'Heißzeit', 'Hitzefrei', 'Klimakrise', 'Dürresommer'],
  ['Was wurde zum Unwort des Jahres 2025 gekürt?', 'Sondervermögen', 'KI-Ära', 'Remigration', 'Klimakleber'],
  ['Was ist das Jugendwort des Jahres 2025?', 'Das crazy', 'Tuff', 'Sybau', 'Schere'],
  ['Was war das Jugendwort des Jahres 2024?', 'Aura', 'Goofy', 'Smash', 'Cringe'],
  ['Was war das Jugendwort des Jahres 2021?', 'Cringe', 'Lost', 'Sus', 'Ehrenmann'],
  ['Wie heißt der Nahverkehrsbetrieb in Berlin?', 'BVG', 'BSR', 'MVG', 'BVB'],
  ['Wie heißt der Nahverkehrsbetrieb in München?', 'MVG', 'MVV-Bahn', 'BMG', 'SWM-Tram'],
  ['Wie heißt der Nahverkehrsbetrieb in Köln?', 'KVB', 'KVG', 'Rheinbahn', 'DVB'],
  ['Welche Stadt fährt mit der „Rheinbahn“?', 'Düsseldorf', 'Köln', 'Bonn', 'Mainz'],
  ['Wie heißt der Nahverkehrsbetrieb in Braunschweig?', 'BSVG', 'üstra', 'BSAG', 'VAG'],
  ['Welche Stadt fährt mit der „üstra“?', 'Hannover', 'Kassel', 'Braunschweig', 'Göttingen'],
  ['Wofür steht „BSAG“?', 'Bremer Straßenbahn AG', 'Berliner Stadtautobahn GmbH', 'Bochumer S-Bahn AG', 'Bayerische Schienen AG'],
  ['Wie heißt der Nahverkehrsbetrieb in Stuttgart?', 'SSB', 'VVS-Tram', 'SWS', 'SBG'],
  ['In welcher Stadt fährt die „DVB“?', 'Dresden', 'Dortmund', 'Duisburg', 'Darmstadt'],
  ['In welcher Stadt fährt die „VAG“ U-Bahn?', 'Nürnberg', 'Augsburg', 'Wiesbaden', 'Aachen'],
  ['Welche Großstadt hatte im Oktober 2026 laut immowelt die höchste Angebotsmiete pro m²?', 'München', 'Frankfurt am Main', 'Hamburg', 'Stuttgart'],
  ['Welche der 15 größten Städte war im Oktober 2026 laut immowelt am günstigsten zur Miete?', 'Duisburg', 'Leipzig', 'Dortmund', 'Dresden'],
  ['Was kostet das Deutschlandticket im Jahr 2026 pro Monat?', '63 €', '49 €', '58 €', '69 €'],
  ['In welchem Jahr startete das Deutschlandticket?', '2023', '2021', '2022', '2024'],
  ['Wie viel kostete die teuerste Maß auf dem Oktoberfest 2025?', '15,80 €', '12,90 €', '17,50 €', '19,99 €'],
  ['Welches ist das höchste Gebäude Deutschlands?', 'Commerzbank Tower (Frankfurt)', 'Messeturm (Frankfurt)', 'Berliner Fernsehturm', 'Kölner Dom'],
  ['Welche Kirche hat den höchsten Kirchturm der Welt?', 'Ulmer Münster', 'Kölner Dom', 'Petersdom', 'Sagrada Família'],
  ['Welche Stadt nennt man scherzhaft „Mainhattan“?', 'Frankfurt am Main', 'Mainz', 'Würzburg', 'Offenbach'],
  ['Welche Stadt bekam wegen ihres Booms den Spitznamen „Hypezig“?', 'Leipzig', 'Halle', 'Chemnitz', 'Jena'],
  ['In welcher Stadt wurde die Currywurst 1949 laut Legende erfunden?', 'Berlin', 'Hamburg', 'Bochum', 'Hannover'],
  ['Welches Bundesland hat die meisten Einwohner?', 'Nordrhein-Westfalen', 'Bayern', 'Baden-Württemberg', 'Niedersachsen'],
  ['Welches ist das kleinste Bundesland?', 'Bremen', 'Hamburg', 'Saarland', 'Berlin'],
  ['Wann wurde die Elbphilharmonie eröffnet?', '2017', '2010', '2014', '2020'],
  ['In welchem Jahr ging der Flughafen BER endlich in Betrieb?', '2020', '2012', '2017', '2023'],
  ['Woher stammt das Ampelmännchen mit Hut?', 'Aus der DDR', 'Aus Österreich', 'Aus der Schweiz', 'Aus Bayern'],
  ['Was ist in Berlin ein „Kiez“?', 'Ein Wohnviertel', 'Ein Kiosk', 'Eine Kneipe', 'Ein Hinterhof'],
  ['Wie heißt das Büdchen im Ruhrgebiet auch?', 'Trinkhalle', 'Kiezladen', 'Standl', 'Kabäuschen'],
  ['Wie viele U-Bahn-Linien hat Berlin?', '9', '6', '12', '16'],
  ['Welche Stadt hat die meisten Brücken Deutschlands (und mehr als Venedig)?', 'Hamburg', 'Berlin', 'Duisburg', 'Potsdam'],
  ['Was ist ein „Hackenporsche“?', 'Ein Einkaufstrolley', 'Ein Rollator mit Motor', 'Ein Lastenrad', 'Ein Bobbycar'],
  ['Welche Farbe hat die Mittellinie auf deutschen Straßen normalerweise?', 'Weiß', 'Gelb', 'Rot', 'Blau']
];
const ESTIM = [
  ['Wie hoch ist der Berliner Fernsehturm?', 368, 'm'], ['Wie hoch ist das Empire State Building (bis zum Dach)?', 381, 'm'], ['Wie viele Bezirke hat Berlin?', 12, ''],
  ['Wie viele Zähne hat eine Ratte?', 16, ''], ['Wie viele Beine hat der Tausendfüßer-Rekordhalter?', 1306, 'Beine'], ['Wie viele Tasten hat ein Klavier?', 88, ''],
  ['In welchem Jahr fiel die Berliner Mauer?', 1989, ''], ['In welchem Jahr kam das erste iPhone?', 2007, ''], ['Wie lang ist die Chinesische Mauer mit allen Abschnitten (ca.)?', 21196, 'km'],
  ['Wie viele Stunden schläft ein Koala am Tag (ca.)?', 20, 'h'], ['Wie viele Sekunden hat ein Tag?', 86400, 's'], ['Wie viele Länder sind in der EU?', 27, ''],
  ['Wie hoch ist der Mount Everest?', 8849, 'm'], ['Wie viele Felder hat ein Schachbrett?', 64, ''], ['Wie lang ist ein Marathon?', 42195, 'm'],
  ['Wie viele Kalorien hat ein Liter Cola (ca.)?', 420, 'kcal'], ['Wie viel Kohle kostet in Hit ein Clout?', 20, 'Kohle'], ['Wie tief ist der Marianengraben (ca.)?', 10935, 'm'],
  ['Wie weit ist der Mond im Mittel entfernt?', 384400, 'km'], ['Wie viele Zeichen durfte ein Tweet ursprünglich haben?', 140, ''], ['Wie viele Stockwerke hat der Burj Khalifa?', 163, ''],
  ['Wie viele Minuten dauert ein Fußballspiel ohne Nachspielzeit?', 90, 'min'], ['Wie viele Stufen hat der Eiffelturm bis ganz oben (ca.)?', 1665, ''], ['Wie viele Herzen hat ein Oktopus?', 3, ''], ['Durchschnittliche Angebotsmiete in München im Oktober 2026 (immowelt, gerundet)?', 22, '€/m²'], ['Durchschnittliche Angebotsmiete in Berlin im Oktober 2026 (immowelt, gerundet)?', 15, '€/m²'],
  ['Durchschnittliche Angebotsmiete in Frankfurt am Main im Oktober 2026 (immowelt, gerundet)?', 17, '€/m²'], ['Durchschnittliche Angebotsmiete in Leipzig im Oktober 2026 (immowelt, gerundet)?', 10, '€/m²'],
  ['Durchschnittliche Angebotsmiete in Duisburg im Oktober 2026 (immowelt, gerundet)?', 8, '€/m²'], ['Was kostet das Deutschlandticket 2026 pro Monat?', 63, '€'],
  ['Wie viel kostete die teuerste Maß auf der Wiesn 2025?', 1580, 'Cent'], ['Wie hoch ist der Kölner Dom?', 157, 'm'], ['Wie hoch ist der Turm des Ulmer Münsters (gerundet)?', 162, 'm'],
  ['Wie hoch ist der Commerzbank Tower in Frankfurt (ohne Antenne)?', 259, 'm'], ['Wie hoch ist die Elbphilharmonie?', 110, 'm'], ['In welchem Jahr wurde die Berliner Mauer gebaut?', 1961, ''],
  ['Wie viele Bundesländer hat Deutschland?', 16, ''], ['Wie viele Einwohner hat Berlin (ca.)?', 3900000, ''], ['Wie viele Einwohner hat München (ca.)?', 1600000, ''],
  ['Wie viele Einwohner hat Hamburg (ca.)?', 1900000, ''], ['Wie viele Brücken hat Hamburg (ca.)?', 2500, ''], ['Wie viele U-Bahnhöfe hat Berlin (ca.)?', 175, ''],
  ['In welchem Jahr wurde die Elbphilharmonie eröffnet?', 2017, ''], ['In welchem Jahr wurde die Currywurst laut Legende erfunden?', 1949, '']
];
const HEADLINES = ['EILMELDUNG: Ratte gewinnt ___', 'Bürgermeister verbietet ___', 'LUMEN AG verkauft ab sofort auch ___', 'Taube klaut ___ aus Café', 'Neuer Trend in Hit: ___ to go', 'Polizei sucht ___. Belohnung: 3 Pfandflaschen', 'Waschbär eröffnet ___', 'Studie: ___ macht glücklicher als Clout', 'Späti führt ___ ein', 'Hit-Radio verlost ___', 'Mops wird Chef von ___', 'Skandal: ___ im Döner gefunden', 'Hitmarkt ruft ___ zurück', 'U6 fährt ab sofort nur noch mit ___'];
const HL_BOT = ['einen Kühlschrank', 'die Stadtverwaltung', 'Gefühle', 'Bürgermeister Hahn', 'WLAN', 'ein Pferd', 'die Steuererklärung', 'Hafermilch', 'die U6', 'tausend Füße', 'Pfandflaschen', 'einen Influencer', 'Rechtsberatung', 'Zahnseide', 'einen Oscar', 'Mietpreisbremse', 'Omas Rezept', 'Clout auf Raten'];
let quizBag = [], estBag = [], hlBag = [];
const drawQ = (bag, src) => { if (!bag.length) bag.push(...shuffle(src.map((_, i) => i))); return src[bag.pop()]; };

// Shared TV studio: podiums, big screen, spotlights
function studio(I, players, moodOf, o = {}) {
  const n = players.length; const sp = Math.min(150, 1100 / n); const cam = R3.orthoCam({ target: [0, 120, 0], yaw: 0, pitch: .26, size: 330 }); const L = [];
  MG.box(0, -10, 0, 2400, 10, 1200, { t: .72 }); MG.box(0, 0, -330, 1700, 700, 40, { t: .66 });
  R3.draw(PROPS.M.cube, MG.m(0, 330, -305, 0, 900, 300, 6), { tint: [.55, .56, .6, 1], emis: (o.screen || [.12, .12, .14]).map(v => v * .5) });
  for (let k = 0; k < 9; k++) { const x = -700 + k * 175; MG.box(x, 0, -280, 10, 640, 10, { t: .8 }); }
  players.forEach((p, i) => {
    const x = (i - (n - 1) / 2) * sp; const m = moodOf(p) || 'idle';
    MG.box(x, 0, 60, sp * .7, 70, 60, { t: .88, cham: true }); MG.box(x, 70, 60, sp * .74, 6, 66, { tint: MG.pastel(p, .85), emis: MG.col(p, .35) });
    AV.draw(p.av, x, 0, 10, 1.6, { t: I.t, ry: 0, mood: m, ph: I.t * 10, col: p.col, seed: p.seed });
    L.push({ x, y: 260, z: 140, r: 260, c: MG.col(p), i: m === 'cheer' ? 1.8 : .9 });
  });
  for (const x of [-500, 0, 500]) { R3.glow(PROPS.M.beam, MG.m(x, 0, 120, 0, 90, 560, 90), { tint: [1, .97, .9, .08] }); }
  return MG.env(cam, L, { sunDir: [-.2, -1, -.6], shadowCenter: [0, 0, 0], shadowR: 900, exposure: 1 });
}
function qCard(c, kicker, text, y = 150, h = 210) {
  G.paper(c, 260, y, 1400, h, -.006); G.t(c, kicker, 310, y + 40, 20, '#666', 'left', 700); G.wrap(c, text, LW / 2, y + 100, 1240, 50, 44, INK, 'center', 400, FONT_H);
}

/* ---------- Hit-Quiz ---------- */
MG.reg({
  id: 'quiz', name: 'Besserwisser-Show', icon: '❓', tag: 'Quiz · Tempo', minP: 2, duel: true, ctrl: 'abcd', gest: ['abcd'],
  story: 'Hit-TV präsentiert die einzige Quizshow, bei der der Moderator selbst keine Antworten kennt. Gewinne gibt es trotzdem. Also Kohle. Keine Würde.',
  howto: 'Frage auf dem Tablet, Antworten auf dem Handy. Richtig und schnell gibt am meisten Punkte. Falsch gibt nichts.',
  create(players, opt = {}) {
    const N = opt.rounds || 5, QT = 12; let qi = -1, phase = 'q', pt = 0, cur = null; const pts = Object.fromEntries(players.map(p => [p.id, 0])); let answers = {};
    function next() { qi++; if (qi >= N) { I.done = true; return; } const q = drawQ(quizBag, QUIZ); const order = shuffle([0, 1, 2, 3]); cur = { q: q[0], a: order.map(i => q[1 + i]), correct: order.indexOf(0) }; answers = {}; phase = 'q'; pt = 0; players.forEach(p => HOST.pushUI(p)); Audio.sfx.ding(); }
    const I = {
      t: 0, done: false,
      start() { next(); },
      ui(p) { if (!cur) return { type: 'wait', text: 'Gleich …' }; const a = answers[p.id]; return { type: 'abcd', k: qi, q: cur.q, answers: cur.a, locked: a != null || phase !== 'q', picked: a ? a.i : -1, reveal: phase === 'reveal' ? cur.correct : -1, label: phase === 'reveal' ? (a && a.i === cur.correct ? 'Richtig! +' + a.pts : 'Leider nein') : `Frage ${qi + 1}/${N}` }; },
      input(p, d) { if (phase !== 'q' || answers[p.id] || d.a !== 'ans') return; const i = clamp(d.i | 0, 0, 3); answers[p.id] = { i, t: pt, pts: i === cur.correct ? Math.round(50 + 50 * (1 - pt / QT)) : 0 }; Audio.sfx.click(); HOST.pushUI(p); },
      botTick(p, dt) { if (phase === 'q' && !answers[p.id] && pt > (p._qt || (p._qt = rnd(2, 8)))) { p._qt = 0; I.input(p, { a: 'ans', i: Math.random() < .55 ? cur.correct : irnd(0, 3) }); } },
      update(dt) {
        I.t += dt; pt += dt; if (!cur) return;
        if (phase === 'q' && (pt > QT || players.every(p => answers[p.id]))) { phase = 'reveal'; pt = 0; for (const p of players) { const a = answers[p.id]; if (a) pts[p.id] += a.pts; vib(p, a && a.pts ? [60, 40, 60] : [200]); } Audio.sfx[players.some(p => answers[p.id] && answers[p.id].pts) ? 'coin' : 'bad'](); players.forEach(p => HOST.pushUI(p)); }
        else if (phase === 'reveal' && pt > 3.4) next();
      },
      result() { const order = MG.rankBy(players, p => pts[p.id]); const scores = {}; players.forEach(p => scores[p.id] = pts[p.id] + ' Punkte'); return { order, scores }; },
      scene() { return studio(I, players, p => { const a = answers[p.id]; if (phase === 'reveal') return a && a.pts ? 'cheer' : 'sad'; return a ? 'idle' : 'phone'; }, { screen: phase === 'reveal' ? [.3, .32, .3] : [.12, .12, .14] }); },
      hud(c) {
        MG.chips(c, players, p => pts[p.id] + ' Pkt'); if (!cur) return;
        qCard(c, `FRAGE ${qi + 1} VON ${N}`, cur.q, 110, 200);
        cur.a.forEach((a, i) => { const x = 260 + (i % 2) * 710, y = 340 + Math.floor(i / 2) * 92; const rv = phase === 'reveal'; const right = rv && i === cur.correct; c.globalAlpha = rv && !right ? .35 : 1; G.panel(c, x, y, 690, 78, 3, right ? 'rgba(242,239,232,.97)' : 'rgba(255,253,248,.95)'); G.text(c, 'ABCD'[i], x + 40, y + 40, 36, right ? INK : '#fff', 'center', null); G.t(c, a, x + 80, y + 40, 26, right ? INK : '#fff', 'left', 600); const who = players.filter(p => answers[p.id] && answers[p.id].i === i); if (rv) who.forEach((p, k) => { c.fillStyle = pRGBs(p.col); c.beginPath(); c.arc(x + 670 - k * 26, y + 40, 10, 0, TAU); c.fill(); }); c.globalAlpha = 1; });
        if (phase === 'q') MG.timer(c, QT - pt, QT, LW - 110, 210);
      }
    };
    return I;
  }
});

/* ---------- Schätzen ---------- */
MG.reg({
  id: 'estimate', name: 'Pi mal Daumen', icon: '🤏', tag: 'Schätzen', minP: 2, ctrl: 'number', gest: ['number'],
  story: 'Niemand in Hit weiß irgendwas genau. Aber alle haben eine Meinung. Jetzt wird gemessen, wessen Meinung am wenigsten daneben liegt.',
  howto: 'Zahl auf dem Handy eintippen und abschicken. Wer am nächsten dran ist, bekommt 3 Punkte, dann 2, dann 1. Genau getroffen: +3 extra.',
  create(players) {
    const N = 4, QT = 20; let qi = -1, phase = 'q', pt = 0, cur = null; const pts = Object.fromEntries(players.map(p => [p.id, 0])); let ans = {}, rank = [];
    function next() { qi++; if (qi >= N) { I.done = true; return; } cur = drawQ(estBag, ESTIM); ans = {}; rank = []; phase = 'q'; pt = 0; players.forEach(p => HOST.pushUI(p)); Audio.sfx.ding(); }
    const I = {
      t: 0, done: false,
      start() { next(); },
      ui(p) { if (!cur) return { type: 'wait', text: 'Gleich …' }; const a = ans[p.id]; return { type: 'number', k: qi, q: cur[0], unit: cur[2], locked: a != null || phase !== 'q', label: phase === 'reveal' ? `Richtig: ${cur[1].toLocaleString('de-DE')} ${cur[2]}` : a != null ? 'Abgeschickt: ' + a.toLocaleString('de-DE') : `Frage ${qi + 1}/${N}` }; },
      input(p, d) { if (phase !== 'q' || ans[p.id] != null || d.a !== 'num') return; const v = Math.max(0, Math.min(1e9, Math.round(+d.v || 0))); ans[p.id] = v; Audio.sfx.click(); HOST.pushUI(p); },
      botTick(p, dt) { if (phase === 'q' && ans[p.id] == null && pt > (p._qt || (p._qt = rnd(3, 12)))) { p._qt = 0; I.input(p, { a: 'num', v: Math.round(cur[1] * Math.exp(rnd(-.5, .5))) }); } },
      update(dt) {
        I.t += dt; pt += dt; if (!cur) return;
        if (phase === 'q' && (pt > QT || players.every(p => ans[p.id] != null))) {
          phase = 'reveal'; pt = 0; const t = cur[1]; rank = players.filter(p => ans[p.id] != null).sort((a, b) => Math.abs(ans[a.id] - t) - Math.abs(ans[b.id] - t)); players.forEach(p => vib(p, rank[0] === p ? [60, 40, 60, 40, 120] : [180]));
          let pl = 0, last = null; rank.forEach((p, i) => { const d = Math.abs(ans[p.id] - t); if (d !== last) pl = i; last = d; pts[p.id] += Math.max(0, 3 - pl) + (d === 0 ? 3 : 0); });
          Audio.sfx.coin(); players.forEach(p => HOST.pushUI(p));
        } else if (phase === 'reveal' && pt > 5) next();
      },
      result() { const order = MG.rankBy(players, p => pts[p.id]); const scores = {}; players.forEach(p => scores[p.id] = pts[p.id] + ' Punkte'); return { order, scores }; },
      scene() { return studio(I, players, p => phase === 'reveal' ? (rank[0] === p ? 'cheer' : 'idle') : ans[p.id] != null ? 'idle' : 'phone'); },
      hud(c) {
        MG.chips(c, players, p => pts[p.id] + ' Pkt'); if (!cur) return;
        qCard(c, `SCHÄTZFRAGE ${qi + 1} VON ${N}`, cur[0] + (cur[2] ? ` (in ${cur[2]})` : ''), 110, 200);
        if (phase === 'q') { MG.timer(c, QT - pt, QT, LW - 110, 210); G.t(c, `${Object.keys(ans).length} von ${players.length} haben geschätzt`, LW / 2, 360, 24, '#fff', 'center'); }
        else {
          const k = ease.out(clamp(pt / 1.2, 0, 1)); G.text(c, Math.round(cur[1] * k).toLocaleString('de-DE') + ' ' + cur[2], LW / 2, 380, 72, '#fff', 'center');
          rank.forEach((p, i) => { if (pt < .8 + i * .3) return; const y = 450 + i * 54; G.panel(c, LW / 2 - 330, y, 660, 46, 3); c.fillStyle = pRGBs(p.col); c.fillRect(LW / 2 - 330, y, 6, 46); G.text(c, `${i + 1}. ${p.name.toUpperCase()}`, LW / 2 - 310, y + 24, 24, '#fff', 'left', null); G.m(c, ans[p.id].toLocaleString('de-DE'), LW / 2 + 310, y + 24, 22, '#fff', 'right'); });
        }
      }
    };
    return I;
  }
});

/* ---------- Der Deal ---------- */
MG.reg({
  id: 'deal', name: 'Der Deal', icon: '🤝', tag: 'Vertrauen · Verrat', minP: 3, ctrl: 'deal', gest: ['deal'],
  story: 'Ein Typ im Hinterhof hat einen Koffer voller Kohle. Wenn alle teilen, kriegen alle was. Wenn einer abzockt, kriegt der alles. Wenn alle abzocken, kriegt die Polizei alles.',
  howto: 'Wähle geheim TEILEN oder ABZOCKEN. Alle teilen: jeder +4. Ein paar zocken ab: die teilen sich 12, der Rest geht leer aus. Alle zocken ab: alle −2. 3 Runden. Redet ruhig vorher. Lügen ist erlaubt.',
  create(players) {
    const N = 3, QT = 18; let r = 0, phase = 'talk', pt = 0; const pts = Object.fromEntries(players.map(p => [p.id, 0])); let ch = {}, gain = {};
    function next() { r++; if (r > N) { I.done = true; return; } ch = {}; gain = {}; phase = 'choose'; pt = 0; players.forEach(p => HOST.pushUI(p)); Audio.sfx.ding(); }
    const I = {
      t: 0, done: false,
      start() { next(); },
      ui(p) { return { type: 'deal', k: r, locked: ch[p.id] != null || phase !== 'choose', picked: ch[p.id] || '', label: phase === 'reveal' ? (gain[p.id] > 0 ? `+${gain[p.id]} Punkte` : gain[p.id] < 0 ? `${gain[p.id]} Punkte` : 'Leer ausgegangen') : `Runde ${r}/${N}` }; },
      input(p, d) { if (phase !== 'choose' || ch[p.id] || d.a !== 'deal') return; ch[p.id] = d.v === 'steal' ? 'steal' : 'share'; Audio.sfx.click(); HOST.pushUI(p); },
      botTick(p, dt) { if (phase === 'choose' && !ch[p.id] && pt > (p._qt || (p._qt = rnd(2, 9)))) { p._qt = 0; I.input(p, { a: 'deal', v: Math.random() < .35 + r * .08 ? 'steal' : 'share' }); } },
      update(dt) {
        I.t += dt; pt += dt;
        if (phase === 'choose' && (pt > QT || players.every(p => ch[p.id]))) {
          players.forEach(p => { if (!ch[p.id]) ch[p.id] = 'share'; }); const st = players.filter(p => ch[p.id] === 'steal');
          players.forEach(p => { gain[p.id] = st.length === 0 ? 4 : st.length === players.length ? -2 : ch[p.id] === 'steal' ? Math.floor(12 / st.length) : 0; pts[p.id] += gain[p.id]; });
          phase = 'reveal'; pt = 0; Audio.sfx[st.length === 0 ? 'star' : st.length === players.length ? 'siren' : 'bad'](); players.forEach(p => { HOST.pushUI(p); vib(p, gain[p.id] > 0 ? [60, 40, 60] : [250]); });
        } else if (phase === 'reveal' && pt > 5) next();
      },
      result() { const order = MG.rankBy(players, p => pts[p.id]); const scores = {}; players.forEach(p => scores[p.id] = pts[p.id] + ' Punkte'); return { order, scores }; },
      scene() { return studio(I, players, p => phase === 'reveal' ? (gain[p.id] > 0 ? 'cheer' : 'sad') : ch[p.id] ? 'idle' : 'phone', { screen: [.08, .08, .09] }); },
      hud(c) {
        MG.chips(c, players, p => pts[p.id] + ' Pkt'); G.panel(c, 30, 100, 220, 60, 4); G.text(c, `RUNDE ${Math.min(r, N)}/${N}`, 50, 130, 26, '#fff', 'left', null);
        if (phase === 'choose') { qCard(c, 'DER KOFFER', 'Teilen oder abzocken?', 160, 160); G.t(c, `${Object.keys(ch).length} von ${players.length} haben sich entschieden`, LW / 2, 380, 26, '#fff', 'center'); MG.timer(c, QT - pt, QT, LW - 110, 210); }
        if (phase === 'reveal') {
          const st = players.filter(p => ch[p.id] === 'steal').length; G.text(c, st === 0 ? 'ALLE TEILEN. RÜHREND.' : st === players.length ? 'ALLE ZOCKEN AB. POLIZEI!' : `${st}× ABZOCKE`, LW / 2, 200, 70, '#fff', 'center');
          const n = players.length, w = Math.min(220, 1600 / n); players.forEach((p, i) => { const flip = clamp((pt - .4 - i * .25) * 3, 0, 1); const x = LW / 2 + (i - (n - 1) / 2) * w; c.save(); c.translate(x, 380); c.scale(Math.abs(Math.cos(flip * Math.PI)), 1); const shown = flip > .5; const steal = ch[p.id] === 'steal'; G.panel(c, -w / 2 + 10, -70, w - 20, 140, 3, shown ? (steal ? '#2a0c10' : PAPER) : 'rgba(10,10,12,.9)', pRGBs(p.col)); if (shown) { G.text(c, steal ? 'ABZOCKEN' : 'TEILEN', 0, -14, 30, steal ? '#ff8a92' : INK, 'center', null); G.m(c, (gain[p.id] > 0 ? '+' : '') + gain[p.id], 0, 34, 26, steal ? '#ff8a92' : INK, 'center'); } else G.text(c, '?', 0, 0, 60, '#fff', 'center', null); c.restore(); G.t(c, p.name, x, 470, 20, '#fff', 'center', 700); });
        }
      }
    };
    return I;
  }
});

/* ---------- Schlagzeile ---------- */
MG.reg({
  id: 'headline', name: 'Der Hit-Bote', icon: '📰', tag: 'Kreativ · Abstimmen', minP: 3, ctrl: 'type', gest: ['type', 'vote'],
  story: 'Die Lokalzeitung hat keine Journalisten mehr, nur noch Lücken. Ihr füllt die Schlagzeile. Die Stadt stimmt ab, welche Lüge am besten klingt.',
  howto: 'Füll die Lücke in der Schlagzeile auf deinem Handy. Danach stimmt ihr ab (nicht für dich selbst). Jede Stimme = 1 Punkt, die beliebteste Schlagzeile +2 extra. 2 Runden.',
  create(players) {
    const N = 2, WT = 45, VT = 20; let r = 0, phase = 'write', pt = 0, hl = ''; const pts = Object.fromEntries(players.map(p => [p.id, 0])); let txt = {}, votes = {}, order = [];
    function next() { r++; if (r > N) { I.done = true; return; } hl = drawQ(hlBag, HEADLINES); txt = {}; votes = {}; phase = 'write'; pt = 0; players.forEach(p => HOST.pushUI(p)); Audio.sfx.ding(); }
    const vcount = id => Object.values(votes).filter(v => v === id).length;
    const I = {
      t: 0, done: false,
      start() { next(); },
      ui(p) {
        if (phase === 'write') return { type: 'text', k: 'w' + r, prompt: hl, locked: txt[p.id] != null, label: txt[p.id] != null ? 'Abgeschickt. Warte auf die anderen …' : 'Lücke füllen', max: 40 };
        if (phase === 'vote') return { type: 'vote', k: 'v' + r, prompt: hl, options: order.filter(id => id !== p.id).map(id => ({ id, text: txt[id] })), locked: votes[p.id] != null, picked: votes[p.id] ?? -1, label: votes[p.id] != null ? 'Abgestimmt.' : 'Welche ist die beste?' };
        return { type: 'wait', text: txt[p.id] ? `Deine Schlagzeile: ${vcount(p.id)} Stimmen` : 'Ergebnis auf dem Tablet' };
      },
      input(p, d) {
        if (phase === 'write' && d.a === 'text' && txt[p.id] == null) { const s = String(d.v || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40); txt[p.id] = s || pick(HL_BOT); Audio.sfx.click(); HOST.pushUI(p); }
        if (phase === 'vote' && d.a === 'vote' && votes[p.id] == null) { const id = d.id | 0; if (id !== p.id && txt[id] != null) { votes[p.id] = id; Audio.sfx.click(); HOST.pushUI(p); } }
      },
      botTick(p, dt) {
        if (phase === 'write' && txt[p.id] == null && pt > (p._qt || (p._qt = rnd(3, 14)))) { p._qt = 0; I.input(p, { a: 'text', v: pick(HL_BOT) }); }
        if (phase === 'vote' && votes[p.id] == null && pt > (p._qt || (p._qt = rnd(2, 8)))) { p._qt = 0; const o = order.filter(id => id !== p.id); if (o.length) I.input(p, { a: 'vote', id: pick(o) }); }
      },
      update(dt) {
        I.t += dt; pt += dt;
        if (phase === 'write' && (pt > WT || players.every(p => txt[p.id] != null))) { players.forEach(p => { if (txt[p.id] == null) txt[p.id] = pick(HL_BOT); }); order = shuffle(players.map(p => p.id)); phase = 'vote'; pt = 0; players.forEach(p => HOST.pushUI(p)); Audio.sfx.card(); }
        else if (phase === 'vote' && (pt > VT || players.every(p => votes[p.id] != null))) { phase = 'reveal'; pt = 0; let best = 0; players.forEach(p => { const v = vcount(p.id); pts[p.id] += v; best = Math.max(best, v); }); if (best > 0) players.forEach(p => { if (vcount(p.id) === best) pts[p.id] += 2; }); Audio.sfx.star(); players.forEach(p => HOST.pushUI(p)); }
        else if (phase === 'reveal' && pt > 7) next();
      },
      result() { const o = MG.rankBy(players, p => pts[p.id]); const scores = {}; players.forEach(p => scores[p.id] = pts[p.id] + ' Punkte'); return { order: o, scores }; },
      scene() { return studio(I, players, p => phase === 'reveal' ? (vcount(p.id) > 0 ? 'cheer' : 'sad') : phase === 'write' ? (txt[p.id] != null ? 'idle' : 'phone') : (votes[p.id] != null ? 'idle' : 'phone'), { screen: [.2, .2, .2] }); },
      hud(c) {
        MG.chips(c, players, p => pts[p.id] + ' Pkt');
        G.paper(c, 300, 100, 1320, phase === 'write' ? 260 : 170, .004); G.text(c, 'DER HIT-BOTE', LW / 2, 140, 40, INK, 'center', null, 400, FONT_G); c.fillStyle = INK; c.fillRect(340, 170, 1240, 3);
        if (phase === 'write') { G.wrap(c, hl, LW / 2, 240, 1200, 56, 50, INK, 'center', 400, FONT_H); MG.timer(c, WT - pt, WT, LW - 110, 220); G.t(c, `${Object.keys(txt).length} von ${players.length} haben geschrieben`, LW / 2, 420, 24, '#fff', 'center'); }
        else {
          G.t(c, hl.replace('___', '…'), LW / 2, 220, 26, '#444', 'center', 600); if (phase === 'vote') MG.timer(c, VT - pt, VT, LW - 110, 220);
          const n = order.length, cols = n > 4 ? 2 : 1; order.forEach((id, i) => { const col = i % cols, row = Math.floor(i / cols); const w = cols > 1 ? 720 : 1000; const x = cols > 1 ? 220 + col * 760 : LW / 2 - 500; const y = 300 + row * 92; const p = players.find(q => q.id === id); const rv = phase === 'reveal';
            G.panel(c, x, y, w, 78, 3, 'rgba(242,239,232,.96)'); G.text(c, hl.replace('___', txt[id]).toUpperCase(), x + 20, y + 39, Math.min(30, 1400 / Math.max(20, hl.length + txt[id].length)), INK, 'left', null);
            if (rv) { c.fillStyle = pRGBs(p.col); c.fillRect(x, y, 8, 78); G.t(c, p.name, x + w - 20, y + 22, 15, '#555', 'right', 700); G.m(c, '★'.repeat(vcount(id)) || '–', x + w - 20, y + 54, 20, INK, 'right'); } });
        }
      }
    };
    return I;
  }
});
