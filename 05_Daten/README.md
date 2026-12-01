# 05_Daten – Datenpaket für den Prototyp

Teilprojekt Daten (Yu Zhaoze, Jonas Flütebonies). Stand 01.12.2026.

Das Datenpaket ist die Schnittstelle zwischen Daten und Prototyp: eine JSON-Datei pro Unternehmen bzw. Produktgruppe. Der Prototyp liest sie in Schritt 1 „Daten“ ein und prüft sie.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `datenpaket_v1.schema.json` | Datenvertrag (JSON Schema, Draft 2020-12): Blöcke, Felder, Pflichtfelder, erlaubte Werte |
| `datenpaket_beispiel.json` | Vollständiges Beispielpaket mit **Testwerten** (14 technische Testvarianten, als `SYNTHETIC` gekennzeichnet). Die Struktur ist endgültig. |
| `datenpaket_fehlerbeispiel.json` | Dasselbe Paket mit drei absichtlichen Fehlern – zum Testen der Prüfung bzw. des Buttons |
| `pruefe_datenpaket.js` | Prüfung als JavaScript, ohne Bibliotheken – für das Frontend ohne Backend |
| `pruefe_json.py` | Dieselbe Prüfung in Python (für ein späteres Backend oder die Kommandozeile) |

Die echten Kartonagen-Daten (18 Varianten nach RAJA-Katalog mit dokumentierten Annahmen, von Jonas) folgen bis 04.12.2026 als eigene Datei in diesem Ordner, zusammen mit einer Quellenübersicht.

## Blöcke

| Kernblöcke (immer gefüllt) | Optionale Blöcke |
| --- | --- |
| `unternehmen`, `varianten`, `kunden`, `kosten` | `stueckliste`, `arbeitsplan`, `auftraege`, `kundenanforderungen`, `wettbewerb` |

Dazu `meta` (Version, Kennzeichnung, Datum). Die Strategie ist **nicht** Teil der Daten, sie wird in der Oberfläche gewählt. Feldbeschreibungen stehen direkt im Schema (`description`).

## Was die Prüfung prüft

**Fehler** (Datei nicht verwenden):
- Schema: Pflichtfelder, Datentypen, erlaubte Werte, Muster für Kennungen, Datumsformat, keine unbekannten Felder
- Eindeutige Kennungen (Variante, Kunde, Auftrag; je Variante höchstens eine Kostenzeile)
- Verweise zwischen Blöcken: Kosten, Stückliste, Arbeitsplan und Aufträge zeigen auf existierende Varianten; Aufträge und Kundenanforderungen auf existierende Kunden

**Hinweise** (fachlich auffällig, Datei bleibt nutzbar):
- Umsatz passt nicht zu Absatz × Preis
- Summe der Auftragsmengen passt nicht zum Absatz, Anzahl der Kunden oder Anteil des Hauptkunden weicht ab
- Variante ohne Kostenzeile, mehr als ein variantenbildender Schritt im Arbeitsplan
- Daten sind als `SYNTHETIC` gekennzeichnet

## Benutzung

Im Browser (z. B. in `js/daten/schnittstelle.js`):

```html
<script src="pruefe_datenpaket.js"></script>
```

```js
const schema = await (await fetch("datenpaket_v1.schema.json")).json();
const ergebnis = Datenpruefung.pruefe(daten, schema);   // daten = Objekt oder JSON-Text
// { ok: true/false, fehler: ["varianten, Zeile 1 (K01_…), Feld Status: …"], hinweise: [...] }
```

Kommandozeile:

```
node pruefe_datenpaket.js datenpaket_beispiel.json        -> OK, Exit-Code 0
node pruefe_datenpaket.js datenpaket_fehlerbeispiel.json  -> 3 Fehler, Exit-Code 1
python pruefe_json.py datenpaket_beispiel.json            (braucht: pip install "jsonschema>=4")
```

## Herkunft und Tests

Die Dateien werden im Repository des Teilprojekts Daten erzeugt (Generator mit festem Seed, nichts von Hand). Dort laufen automatische Tests, unter anderem: Beispielpaket besteht die Prüfung, Fehlerfälle werden erkannt, JavaScript- und Python-Prüfung liefern bei denselben Fällen dasselbe Ergebnis. Änderungen am Schema bekommen eine neue Versionsnummer und werden im Team angekündigt.
