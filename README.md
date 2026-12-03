# Hit the Town

Partyspiel für Tablet und Handys im Browser. Das Tablet öffnet `index.html` und ist Spielbrett und Host. Handys treten per QR-Code bei (WebRTC über PeerJS, kein eigener Server).

- 2–8 Leute, eigene WebGL2-Engine (Papier/Ton-Look, Licht bei den Figuren), Tag und Nacht
- Handy als Controller („HitOS“): 3D-Würfel mit Schüttel-Physik, Figuren-Editor, Pads
- Minispiele: Parkdeck-Derby, Kurier-Rallye, Dachschaden, Tag-Revier, Dachartillerie, Kurier-Sprint, Ampel-Duell, Besserwisser-Show, Pi mal Daumen, Der Deal, Der Hit-Bote
- Build: `node build.js` erzeugt `dist/index.html` aus `src/` (für Pages nach `index.html` kopieren)
- Test-Flags: `?nopeer&autobots=4&autostart&fast=3&arcade=kart`

Die alte Version (Nebellicht) liegt unter [`/classic/`](classic/).
