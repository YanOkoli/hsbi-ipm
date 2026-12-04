# Quellen und fachliche Prüfung der Prompt-Textbausteine

> **Status:** Fachliche Prüfung vom 30.11.2026, KI-gestützt (Copilot). Bibliografische Angaben wurden online geprüft (Crossref, Verlagsseiten, OpenLibrary). Ob eine Quelle zur jeweiligen Aussage passt, wurde anhand von Abstract bzw. Verlagsseite geprüft. Seitenangaben für Zitate in der Hausarbeit müssen am Original bestätigt werden. Die **Freigabe der Texte durch das Team steht aus.**

**Gegenstand:** Die am 30.11.2026 ergänzten Textbausteine in [`06_Prototyp/js/prompt/prompt-bausteine.js`](../06_Prototyp/js/prompt/prompt-bausteine.js) (markiert mit `entwurf: true`). Die übrigen Bausteine stammen aus [Infos für Prompt.txt](../02_Planung/Infos%20für%20Prompt.txt) und wurden nur dort geprüft, wo sie mit den ergänzten Texten zusammenhängen.

## 1. Befunde und Änderungen

| Baustein | Befund | Änderung | Belege |
| --- | --- | --- | --- |
| Make-to-stock | Kern korrekt: OPP am Fertigwarenlager, prognosegetriebene Fertigung, kurze Lieferzeit. „Setzt standardisierte Produkte voraus“ war zu absolut; Olhager nennt Nachfragevolumen und -schwankung als maßgebliche Faktoren. | Formuliert als „eignet sich vor allem für … hohem, gut prognostizierbarem Absatz“. Wirkung zusätzlicher Varianten bei hohen Rüstzeiten ergänzt. | Olhager (2003); Thonemann & Bradley (2002); Pil & Holweg (2004) |
| Preisführer / Kostenführerschaft | Fachlich ungenau: „gewinnt über den niedrigsten Preis“. Kostenführerschaft nach Porter bedeutet die niedrigsten Kosten der Branche; günstige Preise sind eine mögliche Folge. | Auf Kostenführerschaft umformuliert. | Porter (1980) |
| Qualitäts- & Innovationsführer | In Porters Typologie keine eigene Grundstrategie, sondern Differenzierung über Qualität und Technologie. Überschneidet sich daher mit „Differenzierungsstrategie“. | Als Differenzierung über Qualität und technologischen Vorsprung formuliert; höhere Kosten werden ausdrücklich in Kauf genommen. | Porter (1980, 1985) |
| Differenzierungsstrategie | Korrekt. Zur Abgrenzung vom Qualitätsführer fehlten konkrete Differenzierungsmerkmale. | Ausstattung, Individualisierung und Service als Merkmale ergänzt; externe vs. interne Vielfalt benannt. | Porter (1980); Pil & Holweg (2004); Ulrich (1995) |
| Nischenstrategie (Fokus) | Porter unterscheidet Kosten- und Differenzierungsfokus; das fehlte. „Varianten außerhalb der Nische bereinigen“ war zu pauschal. | Beide Fokusvarianten ergänzt; Ausnahme für Varianten, die die Kernkunden binden. | Porter (1980, 1985) |
| Make or Buy, Stufe 1 | Unrealistisch: Auch bei reiner Eigenfertigung werden Rohmaterial und Normteile zugekauft. | Zukauf von Rohmaterial, Norm- und Katalogteilen als Grundannahme ergänzt. | Quinn & Hilmer (1994) |
| Make or Buy, Stufe 2 | Nach der Korrektur von Stufe 1 zu wenig Abstand zwischen beiden Stufen. | Fremdbezug für C-Teile und einfache Standardteile, die eigene Kapazität binden. | Quinn & Hilmer (1994) |
| Make or Buy, Stufe 3 | Unpräzise: Fremdbezug senkt die Vielfalt in der eigenen Fertigung, nicht automatisch die Teilevielfalt in Stückliste, Einkauf und Lager. „Günstiger“ verengte die Entscheidung auf Kosten. | Wirkung auf Fertigungs- vs. Teilevielfalt präzisiert; „vorteilhafter“ und Lieferantenabhängigkeit als Kriterium ergänzt. | Quinn & Hilmer (1994) |
| Make or Buy, Stufe 4 | Korrekt: Kernkompetenzen intern, übrige Leistungen strategisch fremd beziehen. | Keine Änderung. | Quinn & Hilmer (1994); Prahalad & Hamel (1990) |
| Make or Buy, Stufe 5 | Entwicklung fehlte als verbleibende Eigenleistung (vgl. Nike-Beispiel bei Quinn & Hilmer: F&E und Marketing intern, Produktion vollständig extern). | Entwicklung ergänzt. | Quinn & Hilmer (1994) |
| Magisches Dreieck | Zielgrößen entsprechen dem Lehrbrief (Leistung/Qualität, Zeit/Termine, Kosten/Ressourcen); die Wechselwirkung der Zielgrößen fehlte. „Nachhaltig wirken“ war mit dem Nachhaltigkeitsregler verwechselbar. | Wechselwirkung in der Einleitung ergänzt, Kostenachse um „Ressourcen“ erweitert, „nachhaltig“ durch „dauerhaft“ ersetzt. | Lehrbrief IPM, LE 1–3; Atkinson (1999) |

**Eigene Festlegungen ohne Literaturbeleg:** Die Auslegung des Magischen Dreiecks als Zielsystem für die *Umsetzung* der Portfolioänderung sowie die Schwellenwerte (ab 40 % mittel, ab 70 % hoch) sind Entscheidungen des Projekts. Sie sollten in der Hausarbeit als solche begründet werden. Atkinson (1999) kritisiert Kosten, Zeit und Qualität als alleinige Erfolgskriterien von Projekten; das eignet sich als Hinweis auf die Grenzen des Modells.

## 2. Weitere Befunde (nicht geändert)

1. **CTO-Darstellung im Prototyp:** Die Grafik in Schritt 2 setzt den OPP bei Configure-to-order an dieselbe Stelle wie bei Assemble-to-order (vor der Endmontage). Die zitierte Definition nach Seiler, Greve & Krause (2019) – Module sind bei CTO „nur konstruiert“, bei ATO „bereits gefertigt“ – legt den OPP jedoch vor die Teilefertigung, also wie bei Make-to-order. In anderen Quellen wird CTO als Variante von ATO behandelt. **Das Team sollte sich für eine Definition entscheiden und Grafik und Text angleichen.**
2. **Bausteine aus „Infos für Prompt.txt“ ohne Quellen:** Lebenszyklus, Unternehmenstyp, Radikalität, Nachhaltigkeit (Scope 1–3, SDG 12.2/12.5) und Losgrößenflexibilität. Für die Hausarbeit ergänzen.

## 3. Literaturverzeichnis

Format: APA. **Prüfstatus** steht jeweils darunter.

**Atkinson, R. (1999).** Project management: Cost, time and quality, two best guesses and a phenomenon, its time to accept other success criteria. *International Journal of Project Management, 17*(6), 337–342. https://doi.org/10.1016/S0263-7863(98)00069-6
- Angaben über Crossref und Verlagsseite geprüft; Abstract bestätigt den Inhalt.

**Lehrbrief IPM, LE 1–3.** *Innovations- und Projektmanagement, Lerneinheiten 1–3* [Lehrbrief]. Abschnitt „Magisches Dreieck des Projektmanagements“.
- Inhalt laut [Zusammenfassung der Lehrbriefe](../99_Referenzen/Lehrbriefe_zusammenfassung.md), Abschnitt 2. **Autor bzw. Herausgeber, Jahr und Seite aus dem Original ergänzen.**

**Olhager, J. (2003).** Strategic positioning of the order penetration point. *International Journal of Production Economics, 85*(3), 319–329. https://doi.org/10.1016/S0925-5273(03)00119-1
- Angaben über Crossref und Verlagsseite geprüft; Abstract bestätigt den Inhalt. Vervollständigt das bisherige Kurzzitat „Olhager, 2003“.

**Pil, F. K., & Holweg, M. (2004).** Linking product variety to order-fulfillment strategies. *Interfaces, 34*(5), 394–403. https://doi.org/10.1287/inte.1040.0092
- Angaben über Crossref geprüft. Abstract nicht abrufbar (Verlagsseite gesperrt); **Zuordnung zu externer und interner Vielfalt am Original bestätigen.**

**Porter, M. E. (1980).** *Competitive strategy: Techniques for analyzing industries and competitors.* Free Press.
- Titel, Jahr und Verlag über OpenLibrary geprüft. **Kapitel und Seiten zu den generischen Wettbewerbsstrategien am Original ergänzen.**

**Porter, M. E. (1985).** *Competitive advantage: Creating and sustaining superior performance.* Free Press.
- Titel, Jahr und Verlag über OpenLibrary geprüft. **Seiten zur Fokusstrategie (Kosten- und Differenzierungsfokus) am Original ergänzen.**

**Prahalad, C. K., & Hamel, G. (1990).** The core competence of the corporation. *Harvard Business Review, 68*(3), 79–91.
- Titel, Autoren und Heft (Mai–Juni 1990) auf hbr.org geprüft. **Jahrgang, Heftnummer und Seiten stammen aus der gängigen Zitierweise und sind am Original zu prüfen.**

**Quinn, J. B., & Hilmer, F. G. (1994).** Strategic outsourcing. *Sloan Management Review, 35*(4), 43–55.
- Titel, Autoren sowie Jahrgang 35, Heft 4 (Sommer 1994) auf sloanreview.mit.edu geprüft; Inhalt (Kernkompetenzen und strategisches Outsourcing) dort bestätigt. **Seiten aus der gängigen Zitierweise, am Original prüfen.**

**Seiler, F. M., Greve, E., & Krause, D. (2019).** Development of a configure-to-order-based process for the implementation of modular product architectures: A case study. *Proceedings of the Design Society: International Conference on Engineering Design, 1*(1), 2971–2980. https://doi.org/10.1017/dsi.2019.304
- Angaben über Crossref geprüft; Abstract bestätigt den Inhalt. Vervollständigt das bisherige Kurzzitat „Seiler et al., 2019“.

**Thonemann, U. W., & Bradley, J. R. (2002).** The effect of product variety on supply-chain performance. *European Journal of Operational Research, 143*(3), 548–569. https://doi.org/10.1016/S0377-2217(01)00343-5
- Angaben über Crossref und Verlagsseite geprüft; Abstract bestätigt den Inhalt (mehr Varianten erhöhen Wiederbeschaffungszeit und Kosten, bei hohen Rüstzeiten deutlich stärker).

**Ulrich, K. (1995).** The role of product architecture in the manufacturing firm. *Research Policy, 24*(3), 419–440. https://doi.org/10.1016/0048-7333(94)00775-3
- Angaben über Crossref geprüft; Abstract bestätigt den Inhalt. Wird bereits in [variantenmanagement.md](variantenmanagement.md) zitiert.

## 4. Hinweis für die Hausarbeit

Laut Lehrbrief-Checkliste sind „Quellen und verwendete Tools“ zu dokumentieren. Die ergänzten Texte und diese Prüfung sind KI-gestützt entstanden. Das sollte in der Hausarbeit als Hilfsmittel angegeben werden; maßgeblich bleiben die Originalquellen.
