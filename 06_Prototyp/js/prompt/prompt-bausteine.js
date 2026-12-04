// Textbausteine für den KI-Prompt, übernommen aus 02_Planung/Infos für Prompt.txt.
// Bausteine mit `entwurf: true` stehen nicht in der Notiz, sondern wurden am 30.11.2026
// ergänzt und fachlich geprüft; die Freigabe durch das Team steht aus. Sie werden im
// Ergebnis als offener Punkt gemeldet. `quellen` enthält Kurzbelege; die vollständigen
// Angaben stehen in 03_Recherche/quellen_prompt_bausteine.md.
var Varianz = window.Varianz || {};
window.Varianz = Varianz;

Varianz.PROMPT_BAUSTEINE = {
    lebenszyklus: {
        titel: 'Produktsituation (Lebenszyklusphase)',
        werte: {
            gruendung: { label: 'Gründung', text: 'Hohe Vorabkosten (Entwicklung, Werbung) und noch keine Gewinne. Ziel ist die schnelle Marktakzeptanz. Die Phase endet, sobald der Break-Even-Punkt erreicht ist.' },
            wachstum: { label: 'Wachstum', text: 'Gekennzeichnet durch starkes Wachstum und die ersten Gewinne, trotz weiterhin hoher Ausgaben für Personal und Vertrieb. Neue Wettbewerber drängen in den Markt, weshalb die Preispolitik an Bedeutung gewinnt.' },
            reife: { label: 'Reife', text: 'Die profitabelste Phase mit enger Kundenbindung. Der Wettbewerbsdruck ist hoch, kann aber durch Kostenvorteile (Economies of Scale) aus der frühen Marktführerschaft gut abgefedert werden. Laufende Modifikationen halten das Produkt attraktiv.' },
            saettigung: { label: 'Sättigung', text: 'Das Marktwachstum stagniert (Sättigung), Umsätze und Gewinne brechen ein. Sobald keine positiven Deckungsbeiträge mehr erzielt werden, beginnt die Degeneration (Marktschrumpfung). Ein Relaunch oder starke Modifikationen sind die einzigen Alternativen zur Produktaufgabe.' }
        }
    },

    unternehmenstyp: {
        titel: 'Unternehmenstyp',
        werte: {
            'Start Up': { label: 'Startup', text: 'Jung, agil, hohes Wachstumspotenzial, aber hohe Marktunsicherheit und knappes Kapital. Variantenmanagement: Radikale Vermeidung (MVP). Fokus auf eine Standardvariante und schnelle zeitliche Iterationen statt vieler gleichzeitiger Produktvarianten.' },
            'KMU': { label: 'KMU', text: 'Wenig Ressourcen, flache Hierarchien, extrem kundenorientiert. Variantenmanagement: Ad-hoc-Anpassung. Jeder Kundenwunsch wird pragmatisch erfüllt – oft ohne teure IT, was schnell zu unkontrolliertem Varianten-Wildwuchs führt.' },
            'mittelständisch': { label: 'Mittelstand', text: 'Eigentümergeführt, langfristig denkend, oft spezialisierte B2B-Weltmarktführer („Hidden Champions“). Variantenmanagement: Baukastensysteme. Standardisierte Module werden flexibel kombiniert, um individuelle Kundenlösungen wirtschaftlich abzubilden – oft belastet durch viele Alt-Varianten im Service.' },
            'Konzern': { label: 'Konzern', text: 'Große, komplexe Strukturen, hohe Kapitalkraft, globale Massenmärkte. Variantenmanagement: Plattform- & Gleichteilestrategie. Strikte IT-Regelwerke und Konfiguratoren sichern maximale Skaleneffekte trotz globaler Länder- und Gesetzesvarianten.' }
        }
    },

    auftragsabwicklung: {
        titel: 'Auftragsabwicklungsstrategie',
        werte: {
            mts: { label: 'Make-to-stock (MTS)', entwurf: true, quellen: ['Olhager (2003)', 'Thonemann & Bradley (2002)', 'Pil & Holweg (2004)'], text: 'Der OPP liegt beim Fertigwarenlager: Produkte werden vollständig prognosebasiert gefertigt und ab Lager ausgeliefert. Das ermöglicht sehr kurze Lieferzeiten und eignet sich vor allem für standardisierte Produkte mit hohem, gut prognostizierbarem Absatz. Jede zusätzliche Variante muss eigens bevorratet werden und erhöht Lagerbestände, Prognoseaufwand und das Risiko von Restbeständen; bei hohen Rüstzeiten steigen zudem Wiederbeschaffungszeit und Kosten.' },
            cto: { label: 'Configure-to-order (CTO)', quellen: ['Seiler, Greve & Krause (2019)'], text: 'Kundenindividuelle Produktrealisierung auf Basis standardisierter und wiederverwendbarer Module. Die Module sind bei CTO nur konstruiert, bei ATO bereits gefertigt. Die Realisierung erfolgt auf Basis eines definierten Baukastens standardisierter Module und Komponenten. Ziel ist es, die wirtschaftlichen Vorteile standardisierter Produktstrukturen mit einer hohen Kundenorientierung zu verbinden (vgl. Seiler et al., 2019, S. 2972 f.).' },
            ato: { label: 'Assemble-to-order (ATO)', quellen: ['Olhager (2003)'], text: 'Der Order Penetration Point (OPP) liegt auf der Ebene der Endmontage. Standardisierte Komponenten und Baugruppen werden prognosebasiert beschafft und gefertigt. Erst nach Eingang eines Kundenauftrags erfolgt die Endmontage zum individuellen Endprodukt. Dadurch sind kürzere Lieferzeiten bei begrenzter Variantenvielfalt möglich (vgl. Olhager, 2003, S. 320; 328).' },
            mto: { label: 'Make-to-order (MTO)', quellen: ['Olhager (2003)'], text: 'Der OPP verschiebt sich im Vergleich zu ATO in Richtung Beschaffung und Fertigung. Die Fertigung erfolgt auftragsbezogen und ermöglicht einen höheren Grad an Kundenindividualisierung. Die Lieferzeit ist länger als bei ATO, da die Fertigung erst nach Auftragseingang beginnt (vgl. Olhager, 2003, S. 319 f.).' },
            eto: { label: 'Engineer-to-order (ETO)', quellen: ['Olhager (2003)'], text: 'Der OPP verschiebt sich bis in die Entwicklungs- und Konstruktionsphase, die bereits durch den Kundenauftrag ausgelöst wird. ETO ermöglicht den höchsten Grad an Kundenindividualisierung, ist jedoch mit höherem Entwicklungs- und Konstruktionsaufwand und längeren Lieferzeiten verbunden (vgl. Olhager, 2003, S. 320; 328).' }
        }
    },

    marktpositionierung: {
        titel: 'Marktpositionierung',
        entwurf: true,
        werte: {
            'Preisführer/Kostenführerschaft': { label: 'Preisführer / Kostenführerschaft', quellen: ['Porter (1980)'], text: 'Ziel ist die Kostenführerschaft: die niedrigsten Kosten der Branche, die günstige Preise bei auskömmlicher Marge ermöglichen. Varianten müssen hohe Stückzahlen und Skaleneffekte ermöglichen; Vielfalt, die Kosten verursacht, ohne vom Kunden bezahlt zu werden, ist zu vermeiden.' },
            'Qualitäts- & Innovationsführer': { label: 'Qualitäts- & Innovationsführer', quellen: ['Porter (1980)', 'Porter (1985)'], text: 'Das Unternehmen differenziert sich über Produktqualität und technologischen Vorsprung. Varianten, die den Qualitäts- oder Innovationsanspruch sichtbar machen, haben Vorrang, auch wenn sie höhere Kosten verursachen; ältere Varianten können zugunsten neuer Produktgenerationen auslaufen.' },
            'Differenzierungsstrategie': { label: 'Differenzierungsstrategie', quellen: ['Porter (1980)', 'Pil & Holweg (2004)', 'Ulrich (1995)'], text: 'Das Unternehmen hebt sich durch für den Kunden wahrnehmbare Unterschiede wie Ausstattung, Individualisierung oder Service ab, für die er einen Preisaufschlag zahlt. Kundenrelevante (externe) Vielfalt ist erwünscht; interne, für den Kunden nicht sichtbare Vielfalt soll über Gleichteile und Module reduziert werden.' },
            'Nischenstrategie (Fokusstrategie)': { label: 'Nischenstrategie (Fokusstrategie)', quellen: ['Porter (1980)', 'Porter (1985)'], text: 'Das Unternehmen konzentriert sich auf ein klar abgegrenztes Kundensegment und konkurriert dort über Kosten oder über Differenzierung. Varianten richten sich am Bedarf dieses Segments aus; Varianten außerhalb der Nische sind Kandidaten für die Bereinigung, sofern sie nicht zur Bindung der Kernkunden beitragen.' }
        }
    },

    makeOrBuy: {
        titel: 'Eigenerstellung oder Fremdbezug',
        skala: '1 = Make, 5 = Buy',
        entwurf: true,
        quellen: ['Quinn & Hilmer (1994)', 'Prahalad & Hamel (1990)'],
        stufen: {
            1: 'Eigenfertigung: Gehe davon aus, dass alle selbst herstellbaren Teile und Baugruppen selbst gefertigt werden; nur Rohmaterial sowie Norm- und Katalogteile werden zugekauft. Bewerte Varianten nach ihrer Wirkung auf eigene Kapazitäten, Rüstaufwand und Fertigungs-Know-how. Schlage weiteren Zukauf nur vor, wenn Eigenfertigung technisch nicht möglich ist.',
            2: 'Überwiegend Eigenfertigung: Kernteile und variantenbestimmende Komponenten bleiben in Eigenfertigung. Prüfe Fremdbezug für C-Teile und einfache Standardteile, die eigene Kapazität binden, und nenne jeweils den Kosten- und Kapazitätseffekt.',
            3: 'Ausgewogen: Prüfe je Teil bzw. Baugruppe, ob Eigenfertigung oder Fremdbezug vorteilhafter ist (Stückkosten, Rüstkosten, Kapazität, Lieferzeit, Know-how-Schutz, Abhängigkeit von Lieferanten). Kennzeichne Teile, bei denen Fremdbezug die Vielfalt in der eigenen Fertigung (Rüstvorgänge, Werkzeuge) senkt; die Teilevielfalt in Stückliste, Einkauf und Lager bleibt dabei bestehen, solange nicht auf Norm- oder Katalogteile umgestellt wird.',
            4: 'Überwiegend Fremdbezug: Konzentriere die Eigenfertigung auf Kernkompetenzen und differenzierende Komponenten. Schlage für standardisierbare Teile und Baugruppen Fremdbezug vor, bevorzugt Katalog- und Normteile, und zeige die Abhängigkeit von Lieferanten.',
            5: 'Weitgehender Fremdbezug: Gehe davon aus, dass Teile und Baugruppen möglichst zugekauft werden und sich die Eigenleistung auf Entwicklung, Endmontage, Konfiguration und Vertrieb beschränkt. Richte Vorschläge an verfügbaren Lieferantenstandards aus und kennzeichne Risiken für Lieferzeit, Qualität und Abhängigkeit.'
        }
    },

    radikalitaet: {
        titel: 'Radikalität der Portfoliobereinigung',
        skala: '1 = gering / schrittweise, 5 = radikal',
        stufen: {
            1: 'Hygiene: Bereinige im Produktportfolio und Sortiment nur offensichtliche Altlasten, also Varianten ohne Absatz im letzten Jahr und Doppelungen ohne eigenen Kundennutzen. Ändere den Kern des Sortiments nicht. Nenne jede Änderung mit Begründung und zeige, dass Umsatz und Kundenbindung unverändert bleiben.',
            2: 'Behutsam: Streiche im Produktportfolio und Sortiment nur Varianten im unteren Umsatzbereich, deren Kunden auf eine andere Variante ausweichen können. Prüfe jeden Vorschlag auf Umsatzverlust unter einer festen Grenze, trenne Streichen von Ersatzangeboten und zeige die Wirkung auf Lagerbestände.',
            3: 'Spürbar: Lege Streichungen und Zusammenlegungen je Produktgruppe vor, mit Wirkung auf Lagerbestände und Lagerkosten, Produktion und Rüstaufwand sowie Umsatz und Kundenbindung. Kennzeichne Varianten, die Kunden nicht ersetzen können, und schlage für diese Alternativen vor.',
            4: 'Deutlich: Schlage vor, ganze Produktlinien zusammenzulegen oder auslaufen zu lassen. Zeige die Wirkung auf Produktion und Rüstaufwand sowie Lagerbestände und Lagerkosten über drei Jahre und kennzeichne jede Annahme zur Kundenbindung.',
            5: 'Radikal: Stelle das Produktportfolio und Sortiment grundlegend neu auf, auch wenn Kernprodukte betroffen sind. Entwirf ein schlankeres Portfolio mit weniger Rüstvorgängen und zeige Szenarien für Lagerbestände, Umsatz und Kundenbindung bis zum Verlust von Kunden. Kennzeichne alle Annahmen und nenne die Bedingungen, unter denen die Empfehlung kippt.'
        }
    },

    nachhaltigkeit: {
        titel: 'Nachhaltigkeit',
        skala: '1 = vernachlässigbar, 5 = hoch relevant',
        stufen: {
            1: 'Keine eigene Beachtung: Umwelt bleibt bei der Variantenentscheidung außen vor. Entscheide nach Umsatz, Kosten und Kundenwunsch, ohne Emissionen oder Ressourcen zu erfassen.',
            2: 'Gesetzliche Mindestpflichten: Prüfe je Variante in Produktion und Energieverbrauch, Einkauf und Lieferkette sowie Logistik und Transport die gesetzlichen Vorgaben. Kennzeichne Varianten mit Lücken und nenne die Kosten der Anpassung.',
            3: 'Scope 1 erfassen: Erfasse im Bereich Produktion und Energieverbrauch die direkten Emissionen je Produktgruppe, besonders für Rüsten und Anfahren. Zeige, wie Variantenzahl und Losgröße sie verändern.',
            4: 'Scope 1 und 2 steuern: Erfasse im Bereich Produktion und Energieverbrauch die direkten Emissionen je Produktgruppe (Scope 1) sowie den eingekauften Strom und die Wärme (Scope 2). Erfasse im Bereich Logistik und Transport die Fahrten eigener Fahrzeuge. Bewerte jede Streichung oder Zusammenlegung von Varianten nach ihrer Wirkung auf diese Emissionen, gewichte Varianten mit hohem Energie- und Rüstaufwand vorrangig und kennzeichne alle Annahmen.',
            5: 'Scope 1 bis 3 erfüllen und SDG 12 verfolgen: Erfasse im Bereich Produktion und Energieverbrauch die direkten Emissionen (Scope 1) sowie Ressourceneinsatz und Abfall je Variante, im Bereich Einkauf und Lieferkette die Emissionen der Zulieferer je Variante (Scope 3) und im Bereich Logistik und Transport die vor- und nachgelagerten Transporte (Scope 3). Ordne die Ergebnisse den Zielen 12.2 und 12.5 zu, gewichte Varianten mit dem größten Anteil an Emissionen und Abfall vorrangig und kennzeichne jede Datenlücke als Annahme.'
        }
    },

    losgroessenflexibilitaet: {
        titel: 'Losgrößenflexibilität',
        skala: '1 = gering, 5 = hoch',
        stufen: {
            1: 'Große, feste Serien: Der Betrieb strebt lange, feste Serien mit wenigen Formatwechseln an, damit die Maschinen gut ausgelastet sind.',
            2: 'Überwiegend große Lose: Der Betrieb will die meisten Aufträge in großen Losen fertigen, kleinere Aufträge bündeln und den Rüstaufwand je Stück niedrig halten.',
            3: 'Gemischte Losgrößen: Der Betrieb will große und kleine Lose gleichwertig beherrschen und die Reihenfolge so planen, dass Rüstzeiten gering bleiben.',
            4: 'Überwiegend kleine Lose: Der Betrieb will kleine Lose als Normalfall fahren, mit schnellem Umrüsten und einer flexiblen Auftragsreihenfolge.',
            5: 'Losgröße eins: Kunden sollen jeden Auftrag in beliebiger Menge und mit eigenem Format bestellen können, ohne dass Rüstzeiten die Kosten bestimmen.'
        }
    },

    // Das Magische Dreieck beschreibt die Ziele für die Umsetzung der empfohlenen
    // Portfolioänderung als Projekt. Achsenwerte 0–100: ab 70 hoch, ab 40 mittel, sonst niedrig
    // (Schwellen sind eine eigene Festlegung des Projekts, keine Literaturvorgabe).
    projektmanagement: {
        titel: 'Zielsystem für die Umsetzung (Magisches Dreieck)',
        entwurf: true,
        quellen: ['Lehrbrief IPM, LE 1–3', 'Atkinson (1999)'],
        einleitung: 'Betrachte die Umsetzung deiner Empfehlungen als Projekt im Spannungsfeld von Leistung, Kosten und Zeit: Eine Verbesserung bei einer Zielgröße geht meist zulasten mindestens einer anderen. Ordne jeder Maßnahme Umsetzungsaufwand (gering/mittel/hoch) und Zeithorizont (kurz-/mittel-/langfristig) zu. Stehen die Ziele in Konflikt, entscheide nach der folgenden Gewichtung und benenne den Zielkonflikt.',
        presets: {
            schnellschuss: { label: 'Quick & Dirty', text: 'Schnelle und günstige Umsetzung; Gründlichkeit und Vollständigkeit sind zweitrangig.' },
            overengineering: { label: 'Overengineering', text: 'Maximale Gründlichkeit und Vollständigkeit; Kosten und Dauer treten zurück.' },
            express: { label: 'Fast-Track-Exzellenz', text: 'Hohe Qualität in kurzer Zeit; dafür darf die Umsetzung mehr kosten.' },
            ausgewogen: { label: 'Balanced', text: 'Ausgewogenes Verhältnis von Qualität, Kosten und Zeit.' },
            gutguenstig: { label: 'Smart Budget', text: 'Hohe Qualität bei niedrigen Kosten; dafür darf die Umsetzung länger dauern.' }
        },
        achsen: {
            qualitaet: {
                label: 'Leistungsziel (Qualität und Vollständigkeit)',
                hoch: 'Empfiehl gründlich abgesicherte, vollständige Maßnahmen und prüfe Auswirkungen auf alle betroffenen Varianten, auch wenn das aufwendiger ist.',
                mittel: 'Empfiehl solide Maßnahmen für die wichtigsten Varianten; Detailabsicherung für Randfälle ist nachrangig.',
                niedrig: 'Beschränke dich auf Maßnahmen mit geringem Analyse- und Änderungsaufwand; Detailtiefe ist zweitrangig.'
            },
            kosten: {
                label: 'Kostenziel (geringe Umsetzungskosten und Ressourcen)',
                hoch: 'Bevorzuge Maßnahmen ohne nennenswerte Investitionen, etwa ohne neue Werkzeuge oder Konstruktionsänderungen, und weise die Umsetzungskosten je Maßnahme aus.',
                mittel: 'Wäge Umsetzungskosten gegen den erwarteten Nutzen ab; moderate Investitionen sind zulässig, wenn sie sich begründet amortisieren.',
                niedrig: 'Umsetzungskosten sind nachrangig; auch investitionsintensive Maßnahmen sind zulässig, wenn ihr Nutzen überwiegt.'
            },
            zeit: {
                label: 'Terminziel (kurze Umsetzungsdauer)',
                hoch: 'Bevorzuge Maßnahmen, die innerhalb weniger Wochen wirksam werden, und ordne die Empfehlungen nach Umsetzungsdauer.',
                mittel: 'Plane Maßnahmen über einen Zeitraum von einigen Monaten; schnelle Erfolge sollten früh sichtbar sein.',
                niedrig: 'Langfristige Maßnahmen über mehrere Jahre sind zulässig, wenn sie dauerhaft wirken.'
            }
        }
    },

    analyseauftraege: [
        'Analysiere nach Produkten mit deckungsgleichen Stückteilen.',
        'Suche nach Produkten, die viel Kapazität in Anspruch nehmen, aber verhältnismäßig wenig Gewinn bringen.',
        'Mache Vorschläge zu möglichen innerbetrieblichen Normierungen, z. B. viele ähnliche Schrauben.',
        'Wenn Anpassungen vorgenommen werden: Schätze die Kosten über ein Verfahren zur Bestimmung der A-, B- und C-Teilkosten (Schätzung aus ähnlichen Artikeln im Portfolio oder Vergleich am Markt) und beachte die kalkulierte Menge.'
    ],

    // Ideen aus der Notiz, die eine Internetrecherche bräuchten; im Demo-Modus nicht aktiv.
    analyseauftraegeMitRecherche: [
        'Suche im Internet nach Mitbewerbern, gleiche das Produktportfolio ab und finde Lücken.',
        'Suche im Internet nach Innovationen in der Produktart.'
    ]
};
