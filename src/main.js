/* ============ Boot ============ */
window.addEventListener('DOMContentLoaded', () => {
  const m = location.hash.match(/join-([A-Za-z]{4})/i);
  if (m || location.hash === '#join') { document.getElementById('cv').hidden = true; CTRL.init(m && m[1].toUpperCase()); return; }
  document.body.classList.add('host'); HOST.init(); LOBBY.init(); MENU.init();
  const cv = document.getElementById('cv');
  cv.addEventListener('pointerdown', () => {
    Audio.init();
    if (HOST.story) { HOST.story.skip = true; return; }
    if (HOST.scene === 'title') { Audio.music('chill'); Audio.amb(.45); Audio.sfx.star(); HOST.scene = 'lobby'; LOBBY.show(); }
  });
  document.getElementById('rules').addEventListener('click', e => { if (e.target.closest('[data-close]') || e.target.id === 'rules') document.getElementById('rules').hidden = true; });
  if (NET.qs.has('autobots')) { const n = +NET.qs.get('autobots') || 3; HOST.scene = 'lobby'; LOBBY.show(); for (let i = 0; i < n; i++) HOST.addPlayer({ bot: true }); LOBBY.render(); if (NET.qs.has('autostart')) setTimeout(() => HOST.startGame(NET.qs.get('arcade') || undefined), 500); }
  window.addEventListener('beforeunload', e => { if (HOST.running) { e.preventDefault(); e.returnValue = ''; } });
});
