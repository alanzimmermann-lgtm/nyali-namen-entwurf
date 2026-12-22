# Vier Namen für Nyali

Vier Test-Webseiten für ein türkisch-kurdisches Restaurant in Nyali, Mombasa.

- `dilanbul/`: warm und gesellig, Granatapfelrot und Gold
- `dilan-wave/`: hell und am Meer, Petrol und Sand
- `bosfire/`: hell und sonnig, Terrakotta und Sand, Feuervideo im Kopfbild, Logo als SVG, Team und Geschirr in Szenen
- `bosphorus-fire/`: vierte Namensoption im Bosfire-Design, eigener Schriftzug mit zwei Flammen, Tiefblau statt Dunkelrot
- `shared/`: gemeinsame Schriften, Kopfzeile, Formular und Fußzeile
- `index.html`: Übersicht mit allen vier Entwürfen

Reines HTML, CSS und JavaScript ohne Build-Schritt. Lokal ansehen: `python3 -m http.server`, dann `http://localhost:8000` öffnen.

Funken und Glut auf den beiden Feuer-Seiten kommen aus `embers.js`. Die Pause-Taste im Kopfbild hält alles an. Bei „Bewegung reduzieren“ bleibt die Seite ruhig.

Nach Änderungen an CSS oder JavaScript die Kennung `?v=…` in den HTML-Dateien ändern, sonst zeigen Browser bis zu zehn Minuten lang alte Dateien.

Speisen, Zeiten und Ideen sind Vorschläge. Die Bilder sind mit KI erzeugt und zeigen nicht das echte Restaurant. Die Reservierungsformulare senden nichts. Die Schriften stehen unter der SIL Open Font License (siehe `fonts/`).
