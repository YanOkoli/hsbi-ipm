# Prototyp vArIanz

Weiterentwicklung des Klick-Prototyps aus `02_Planung/`. Plan, Entscheidungen und offene Punkte stehen in [../02_Planung/frontend_umsetzungsplan.md](../02_Planung/frontend_umsetzungsplan.md).

## Starten

`index.html` im Browser öffnen (Doppelklick genügt, kein Server und kein Build nötig). In Schritt 1 das Datenpaket `05_Daten/datenpaket_kartonagen.json` hochladen. Der Prototyp lädt die Prüfung aus `../05_Daten/` und muss deshalb im Repository neben diesem Ordner liegen.

## Tests

```
node --test "06_Prototyp/tests/*.test.js"
```

Die Tests laden die Browser-Skripte in Node (Node 18 oder neuer, keine Abhängigkeiten) und prüfen die Logik ohne Oberfläche.

## Erweitern

- Alle Eingaben stehen in `Varianz.state` (`js/state.js`). Neue Eingaben dort anlegen und im passenden `js/ui/schrittN-*.js` mit `Varianz.setze(...)` füllen.
- Datenpakete prüft `Varianz.daten.pruefe` (`js/daten/schnittstelle.js`) mit `05_Daten/pruefe_datenpaket.js`. Das Schema liegt als Kopie in `js/daten/datenpaket-schema.js`, weil unter `file://` kein `fetch()` möglich ist. Nach einer Schemaänderung neu erzeugen: `node 06_Prototyp/werkzeuge/schema-uebernehmen.js` (ein Test meldet Abweichungen).
- Kennzahlen (DB I/II, ABC, Zeitbedarf, Kundenstruktur, Ersatzkandidaten, Gleichteile) berechnet `Varianz.kennzahlen.berechne` (`js/analyse/kennzahlen.js`) ohne KI. Rechenannahmen und Datenlücken liefert das Modul mit; sie werden im Ergebnis ausgewiesen.
- Neue oder geänderte Textbausteine gehören in `js/prompt/prompt-bausteine.js`.
- Eine echte KI-Anbindung ersetzt `Varianz.kiClient.synthetisiere` (`js/ki/ki-client.js`) und muss das Antwortformat aus `js/ki/antwortformat.js` liefern; die Darstellung prüft Antworten mit `Varianz.antwortformat.pruefe`.
- Im Demo-Modus leiten feste Regeln (`Varianz.demoRegeln` in `js/ki/ki-client.js`) die Maßnahmen je Radikalitätsstufe aus den Kennzahlen ab; die zulässigen Mehrvolumen für Ersatzformate stehen in `Varianz.DEMO_MEHRVOLUMEN_GRENZE`.
- Pflichtfelder für die Synthese stehen in `Varianz.PFLICHTFELDER` (`js/state.js`).
- Skripte werden klassisch (ohne ES-Module) geladen, damit die Seite auch per `file://` läuft. Die Reihenfolge in `index.html` ist relevant.

## Fremdbibliotheken (`vendor/`)

| Datei | Version | Lizenz | Quelle |
| --- | --- | --- | --- |
| `tailwindcss-play-3.4.17.js` | 3.4.17 | MIT | https://cdn.tailwindcss.com/3.4.17 |
| `chart.umd.min.js` | 4.4.1 | MIT | https://cdn.jsdelivr.net/npm/chart.js@4.4.1 |
| `chartjs-plugin-annotation.min.js` | 3.0.1 | MIT | https://cdn.jsdelivr.net/npm/chartjs-plugin-annotation@3.0.1 |

Die Tailwind-Play-Variante erzeugt das CSS im Browser und meldet in der Konsole einen Hinweis „should not be used in production“. Für eine Demo ist das unkritisch.
