# Umsetzungsplan Frontend / Prototyp „vArIanz“

> **Status:** Arbeitsplan, Stand 04.12.2026 (erstellt am 30.11.2026). Phasen und Termine sind Vorschläge; bestätigte Entscheidungen sind als solche markiert.

**Ausgangsbasis:** [varianz_intelligentes_varianzmanagement-v3.html](varianz_intelligentes_varianzmanagement-v3.html) (Klick-Prototyp mit 5 Schritten, über `main` eingespielt) und [Infos für Prompt.txt](Infos%20für%20Prompt.txt) (Textbausteine für den KI-Prompt). Der Prototyp bleibt als historischer Stand unverändert; weiterentwickelt wird in [../06_Prototyp/](../06_Prototyp/).

## Entscheidungen

| Datum | Entscheidung | Quelle |
| --- | --- | --- |
| 30.11.2026 | Frontend bleibt einfaches HTML/CSS/JavaScript ohne Build-Schritt, aufgeteilt in Dateien. | Projektleitung (Yannick O.) |
| 30.11.2026 | KI-Anbindung zuerst nur als Demo-Modus ohne Modellaufruf; Modell und Anbieter werden später entschieden. | Projektleitung (Yannick O.) |
| 30.11.2026 | Ein JSON-Schema für die Produktgruppen-Daten existiert „mehr oder weniger“, liegt aber noch nicht im Repository. | Projektleitung (Yannick O.) |
| 30.11.2026 | Nachhaltigkeitsregler: Beschriftung gedreht auf 1 = vernachlässigbar, 5 = relevant, passend zu den Textbausteinen. | Projektleitung (Yannick O.) |
| 30.11.2026 | Magisches Dreieck beschreibt die Ziele für die **Umsetzung** der empfohlenen Portfolioänderung (Qualität/Vollständigkeit, Umsetzungskosten, Umsetzungsdauer); Achsen ab 70 % = hoch, ab 40 % = mittel. | Projektleitung (Yannick O.), Texte als Entwurf |
| 04.12.2026 | Das Schema liegt seit 01.12.2026 in `05_Daten/`. Für den Prototyp wird `datenpaket_kartonagen.json` verwendet; geprüft wird mit `pruefe_datenpaket.js` ohne Backend. | Teilprojekt Daten (PR #1, [05_Daten/README.md](../05_Daten/README.md)) |
| 04.12.2026 | OpenRouter über lokales Backend (`POST /api/synthesize`) angebunden; API-Schlüssel serverseitig aus `.env`, Antwortprüfung aktiv, Demo-Modus bleibt als Alternative. | Projektumsetzung (Linus D.) |

## Zielbild

```text
JSON-Datei ──► Prüfung (Schema + Querverweise) ──► Kennzahlen-Berechnung (Code, ohne KI)
                                                          │
Kontext + Strategien + PM-Ziele ──► Prompt-Baukasten ◄────┘
                                          │
                              KI-Client (Demo-Modus, später Backend ──► KI-Modell)
                                          │
                              strukturierte Antwort ──► Matrix / Stichpunkte / Bericht
```

Leitlinien aus dem [Pflichtenheft-Entwurf](../01_Projektgrundlagen/entwurf_pflichtenheft_ki_variantenmanagement.md): Kennzahlen werden nachvollziehbar im Code berechnet, nicht vom Sprachmodell geschätzt. Die KI ordnet ein und erklärt. Annahmen und Datenlücken werden ausgewiesen, die Entscheidung bleibt beim Menschen. Ein API-Schlüssel darf nie im Browser liegen; eine echte Modellanbindung läuft deshalb über ein kleines Backend.

## Aufbau des Prototyps

| Datei | Aufgabe |
| --- | --- |
| `index.html` | Oberfläche der 5 Schritte (aus dem Klick-Prototyp übernommen) |
| `js/state.js` | Zentraler Zustand aller Eingaben (`Varianz.state`) |
| `js/daten/schnittstelle.js` | Einlesen und Prüfen der Datenpakete mit `05_Daten/pruefe_datenpaket.js`; Datenübersicht |
| `js/daten/datenpaket-schema.js` | Kopie des Schemas, weil unter `file://` kein `fetch()` möglich ist; Erzeugung mit `werkzeuge/schema-uebernehmen.js` |
| `js/analyse/kennzahlen.js` | Kennzahlen ohne KI: DB I/II, ABC, Zeitbedarf, Kundenstruktur, Ersatzkandidaten, Gleichteile; Rechenannahmen und Datenlücken |
| `js/prompt/prompt-bausteine.js` | Textbausteine aus „Infos für Prompt.txt“ |
| `js/prompt/prompt-builder.js` | Baut den Prompt aus dem Zustand und den Kennzahlen und sammelt offene Punkte |
| `js/ki/antwortformat.js` | Antwortformat der KI (Vertrag für Demo-Modus und späteres Backend) samt Formatprüfung |
| `js/ki/ki-client.js` | Schnittstelle zum KI-Modell, aktuell Demo-Modus mit Regeln je Radikalitätsstufe |
| `js/ui/*.js` | Je Schritt die Oberflächenlogik, gemeinsame DOM-Hilfen |
| `tests/` | Node-Tests der Logik: `node --test "06_Prototyp/tests/*.test.js"` |
| `vendor/` | Tailwind, Chart.js und Annotation-Plugin lokal, damit die Demo offline läuft |

## Phasen

| Phase | Inhalt | Status / Zeitraum (Vorschlag) |
| --- | --- | --- |
| 0 Grundgerüst | Prototyp aufteilen, zentraler Zustand, alle Eingaben verdrahtet, Bibliotheken lokal, Demo-Ergebnis mit Prompt-Vorschau | **erledigt** am 30.11.2026 |
| 1 Datenschnittstelle | Vorhandenes JSON-Schema ins Repo legen, Prüfung gegen Schema und Querverweise (z. B. Stückliste verweist auf existierendes Teil), konkrete Fehlerstellen, synthetischer Beispieldatensatz (als synthetisch gekennzeichnet) | **erledigt** am 04.12.2026 (Schema, Prüfung und Datensätze vom Teilprojekt Daten) |
| 2 Eingaben schärfen | Pflichtfelder, Zusammenfassung vor der Synthese, Entwurfstexte abstimmen | **erledigt** am 30.11.2026 bis auf die Abstimmung der Entwurfstexte |
| 3 Kennzahlen | ABC nach Umsatz/Deckungsbeitrag, Gleichteile-Analyse über Stücklisten, Kapazität vs. Deckungsbeitrag, Normierungskandidaten; die Radikalitätsstufe steuert die Schwellenwerte | **erledigt** am 04.12.2026; Kapazität vs. Deckungsbeitrag nur als DB I je Fertigungsstunde, weil Kapazitäten fehlen; die Radikalität steuert das zulässige Mehrvolumen von Ersatzformaten |
| 4 KI-Anbindung | Modell/Anbieter entscheiden (Datenschutz!), kleines Backend; das Antwortformat steht bereits (`js/ki/antwortformat.js`), Demo-Modus bleibt als Rückfallebene | KW50; der Prompt enthält seit 04.12.2026 die berechneten Kennzahlen |
| 5 Ergebnis | Drei Darstellungsformate (Matrix, Stichpunkte, Bericht), Zielkonflikte, Annahmen und Datenlücken, Export als JSON und Druck | **erledigt** am 30.11.2026; am 04.12.2026 mit dem Kartonagen-Paket geprüft und um die Kennzahlentabelle ergänzt |
| 6 Testen und Probelauf | Testdatensätze (konsistent, fehlerhaft, Grenzfälle), Plausibilitätsprüfung, Probelauf für die Präsentation am 17.12.2026 | teilweise am 04.12.2026: 32 automatische Tests und Durchlauf im Browser; Probelauf für die Präsentation in KW51 |

Sobald das JSON-Schema im Repo liegt, können Daten-, Frontend- und Methodik-Arbeit parallel laufen: Das Schema ist der gemeinsame Vertrag.

## Offene Punkte

Punkt 1 zeigt der Prototyp zusätzlich unter „Annahmen und offene Punkte“ an, solange er nicht geklärt ist.

1. **Ergänzte Textbausteine freigeben:** Am 30.11.2026 wurden in `js/prompt/prompt-bausteine.js` Texte ergänzt, die nicht aus „Infos für Prompt.txt“ stammen (markiert mit `entwurf: true`): Make or Buy (Stufen 1–5), Make-to-stock, Marktpositionierung (4 Strategien) und das Magische Dreieck (Profile und Achsen). Sie wurden am selben Tag KI-gestützt fachlich geprüft, korrigiert und mit Quellen hinterlegt; Befunde und Literatur stehen in [quellen_prompt_bausteine.md](../03_Recherche/quellen_prompt_bausteine.md). Offen: Freigabe durch das Team (danach `entwurf` entfernen) und Seitenangaben am Original.
2. **Definition von Configure-to-order:** Die Grafik in Schritt 2 setzt den OPP bei CTO wie bei ATO; die zitierte Definition nach Seiler et al. (2019) legt ihn vor die Teilefertigung. Eine Definition festlegen und Grafik und Text angleichen (Details in [quellen_prompt_bausteine.md](../03_Recherche/quellen_prompt_bausteine.md), Abschnitt 2).
3. **Demo-Beispielmaßnahmen:** ~~Die Beispielantwort im Demo-Modus nutzt Platzhalter-Varianten.~~ Erledigt am 04.12.2026: Die Demo-Antwort leitet Maßnahmen regelbasiert aus den Kennzahlen des Datenpakets ab.
4. **Branche/Produktgruppe:** Der Prototyp bietet nur „Verpackungsindustrie“ an; eine dokumentierte Entscheidung zur Produktgruppe fehlt in [PROJEKTKONTEXT.md](../PROJEKTKONTEXT.md).
5. **Internetrecherche:** Die Ideen „Mitbewerber abgleichen“ und „Innovationen suchen“ bräuchten ein Modell mit Websuche; sie sind vorgemerkt, aber im Demo-Modus nicht aktiv.
6. **Schrift:** Die Schrift „Inter“ wird weiterhin von Google Fonts geladen; offline fällt die Seite auf eine Systemschrift zurück.
7. **Kapazitäten und Losbildung (Rückfrage Teilprojekt Daten):** Für Auslastung und Engpassbewertung fehlen verfügbare Netto-Kapazitäten je Arbeitsplatz und Zeitraum. Außerdem ist offen, wie Kundenaufträge zu Fertigungsaufträgen gebündelt werden; bis dahin gilt die Obergrenze „ein Rüstvorgang je Kundenauftrag“.
8. **Fachliche Festlegungen im Team abstimmen:** ABC-Grenzen (80/95 %), Rangfolge der Wellenarten (E < B < C < EB < BC), Ersatzkriterien und zulässiges Mehrvolumen je Radikalitätsstufe (0/15/25/40/60 %) sind eigene Festlegungen ohne Literaturbeleg. Sie stehen in `js/analyse/kennzahlen.js` und `js/ki/ki-client.js` und werden im Ergebnis als Annahmen ausgewiesen.
9. **Kundenanforderungen und Wettbewerb:** Beide Blöcke fließen noch nicht in die Bewertung ein; im Kartonagen-Paket enthalten sie nur Platzhalter.
10. **JSON-Download:** Der Inhalt des Exports ist geprüft; der Download selbst ließ sich im integrierten Browser von VS Code nicht auslösen und sollte einmal in Edge, Chrome oder Firefox getestet werden.

**Erledigt am 30.11.2026:** Widerspruch beim Nachhaltigkeitsregler behoben; fehlende Textbausteine für Make or Buy, Make-to-stock und Marktpositionierung als Entwurf ergänzt; Magisches Dreieck in den Prompt eingebunden. ERP-Button als „geplant“ gekennzeichnet; er zeigt nur einen Hinweis und verändert keine Daten.

**Erledigt am 04.12.2026:** Datenpakete werden mit der Prüfung des Teilprojekts Daten eingelesen (Fehlerliste bzw. Datenübersicht, Simulationsknöpfe entfernt). Kennzahlen werden im Code berechnet, im Ergebnis als Tabelle gezeigt und mit Rechenannahmen und Datenlücken an den Prompt übergeben. Die Demo-Antwort ist datenbasiert.

