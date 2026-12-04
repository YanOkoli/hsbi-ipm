# Umsetzungsplan Frontend / Prototyp „vArIanz“

> **Status:** Arbeitsplan, Stand 30.11.2026. Phasen und Termine sind Vorschläge; bestätigte Entscheidungen sind als solche markiert.

**Ausgangsbasis:** [varianz_intelligentes_varianzmanagement-v3.html](varianz_intelligentes_varianzmanagement-v3.html) (Klick-Prototyp mit 5 Schritten, über `main` eingespielt) und [Infos für Prompt.txt](Infos%20für%20Prompt.txt) (Textbausteine für den KI-Prompt). Der Prototyp bleibt als historischer Stand unverändert; weiterentwickelt wird in [../06_Prototyp/](../06_Prototyp/).

## Entscheidungen

| Datum | Entscheidung | Quelle |
| --- | --- | --- |
| 30.11.2026 | Frontend bleibt einfaches HTML/CSS/JavaScript ohne Build-Schritt, aufgeteilt in Dateien. | Projektleitung (Yannick O.) |
| 30.11.2026 | KI-Anbindung zuerst nur als Demo-Modus ohne Modellaufruf; Modell und Anbieter werden später entschieden. | Projektleitung (Yannick O.) |
| 30.11.2026 | Ein JSON-Schema für die Produktgruppen-Daten existiert „mehr oder weniger“, liegt aber noch nicht im Repository. | Projektleitung (Yannick O.) |
| 30.11.2026 | Nachhaltigkeitsregler: Beschriftung gedreht auf 1 = vernachlässigbar, 5 = relevant, passend zu den Textbausteinen. | Projektleitung (Yannick O.) |
| 30.11.2026 | Magisches Dreieck beschreibt die Ziele für die **Umsetzung** der empfohlenen Portfolioänderung (Qualität/Vollständigkeit, Umsetzungskosten, Umsetzungsdauer); Achsen ab 70 % = hoch, ab 40 % = mittel. | Projektleitung (Yannick O.), Texte als Entwurf |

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
| `js/daten/schnittstelle.js` | Einlesen und Prüfen der JSON-Daten; hier wird das Schema eingehängt |
| `js/prompt/prompt-bausteine.js` | Textbausteine aus „Infos für Prompt.txt“ |
| `js/prompt/prompt-builder.js` | Baut den Prompt aus dem Zustand und sammelt offene Punkte |
| `js/ki/antwortformat.js` | Antwortformat der KI (Vertrag für Demo-Modus und späteres Backend) samt Formatprüfung |
| `js/ki/ki-client.js` | Schnittstelle zum KI-Modell, aktuell Demo-Modus mit Beispielantwort |
| `js/ui/*.js` | Je Schritt die Oberflächenlogik |
| `vendor/` | Tailwind, Chart.js und Annotation-Plugin lokal, damit die Demo offline läuft |

## Phasen

| Phase | Inhalt | Status / Zeitraum (Vorschlag) |
| --- | --- | --- |
| 0 Grundgerüst | Prototyp aufteilen, zentraler Zustand, alle Eingaben verdrahtet, Bibliotheken lokal, Demo-Ergebnis mit Prompt-Vorschau | **erledigt** am 30.11.2026 |
| 1 Datenschnittstelle | Vorhandenes JSON-Schema ins Repo legen, Prüfung gegen Schema und Querverweise (z. B. Stückliste verweist auf existierendes Teil), konkrete Fehlerstellen, synthetischer Beispieldatensatz (als synthetisch gekennzeichnet) | bis 06.12.2026 |
| 2 Eingaben schärfen | Pflichtfelder, Zusammenfassung vor der Synthese, Entwurfstexte abstimmen | **erledigt** am 30.11.2026 bis auf die Abstimmung der Entwurfstexte |
| 3 Kennzahlen | ABC nach Umsatz/Deckungsbeitrag, Gleichteile-Analyse über Stücklisten, Kapazität vs. Deckungsbeitrag, Normierungskandidaten; die Radikalitätsstufe steuert die Schwellenwerte | KW50 |
| 4 KI-Anbindung | Modell/Anbieter entscheiden (Datenschutz!), kleines Backend; das Antwortformat steht bereits (`js/ki/antwortformat.js`), Demo-Modus bleibt als Rückfallebene | KW50 |
| 5 Ergebnis | Drei Darstellungsformate (Matrix, Stichpunkte, Bericht), Zielkonflikte, Annahmen und Datenlücken, Export als JSON und Druck | **erledigt** am 30.11.2026 mit Beispielantwort; mit echten Daten erneut prüfen |
| 6 Testen und Probelauf | Testdatensätze (konsistent, fehlerhaft, Grenzfälle), Plausibilitätsprüfung, Probelauf für die Präsentation am 17.12.2026 | KW51 |

Sobald das JSON-Schema im Repo liegt, können Daten-, Frontend- und Methodik-Arbeit parallel laufen: Das Schema ist der gemeinsame Vertrag.

## Offene Punkte

Die Punkte 1 und 3 zeigt der Prototyp zusätzlich unter „Offene Punkte und Annahmen“ an, solange sie nicht geklärt sind.

1. **Ergänzte Textbausteine freigeben:** Am 30.11.2026 wurden in `js/prompt/prompt-bausteine.js` Texte ergänzt, die nicht aus „Infos für Prompt.txt“ stammen (markiert mit `entwurf: true`): Make or Buy (Stufen 1–5), Make-to-stock, Marktpositionierung (4 Strategien) und das Magische Dreieck (Profile und Achsen). Sie wurden am selben Tag KI-gestützt fachlich geprüft, korrigiert und mit Quellen hinterlegt; Befunde und Literatur stehen in [quellen_prompt_bausteine.md](../03_Recherche/quellen_prompt_bausteine.md). Offen: Freigabe durch das Team (danach `entwurf` entfernen) und Seitenangaben am Original.
2. **Definition von Configure-to-order:** Die Grafik in Schritt 2 setzt den OPP bei CTO wie bei ATO; die zitierte Definition nach Seiler et al. (2019) legt ihn vor die Teilefertigung. Eine Definition festlegen und Grafik und Text angleichen (Details in [quellen_prompt_bausteine.md](../03_Recherche/quellen_prompt_bausteine.md), Abschnitt 2).
3. **Demo-Beispielmaßnahmen:** Die Beispielantwort im Demo-Modus (`Varianz.DEMO_MASSNAHMEN` in `js/ki/ki-client.js`) nutzt Platzhalter-Varianten und ist im Ergebnis als Beispiel gekennzeichnet. Vor der Präsentation entscheiden, ob sie durch Ergebnisse aus dem Beispieldatensatz ersetzt wird.
4. **Branche/Produktgruppe:** Der Prototyp bietet nur „Verpackungsindustrie“ an; eine dokumentierte Entscheidung zur Produktgruppe fehlt in [PROJEKTKONTEXT.md](../PROJEKTKONTEXT.md).
5. **Internetrecherche:** Die Ideen „Mitbewerber abgleichen“ und „Innovationen suchen“ bräuchten ein Modell mit Websuche; sie sind vorgemerkt, aber im Demo-Modus nicht aktiv.
6. **Schrift:** Die Schrift „Inter“ wird weiterhin von Google Fonts geladen; offline fällt die Seite auf eine Systemschrift zurück.

**Erledigt am 30.11.2026:** Widerspruch beim Nachhaltigkeitsregler behoben; fehlende Textbausteine für Make or Buy, Make-to-stock und Marktpositionierung als Entwurf ergänzt; Magisches Dreieck in den Prompt eingebunden. ERP-Button als „geplant“ gekennzeichnet; er zeigt nur einen Hinweis und verändert keine Daten.
